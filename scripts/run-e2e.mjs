#!/usr/bin/env node
/**
 * 真实浏览器 Playwright E2E 验收与多视口截图脚本 (scripts/run-e2e.mjs)
 * - 自动分配本地临时 TCP 端口（127.0.0.1），启动静态预览服务
 * - 使用本机 Chrome 运行无头真实浏览器验收
 * - 覆盖 360 / 390 / 768 / 1280 / 1440px 截图、零控制台错误、零网络请求失败、零水平溢出
 * - 验证完整用户路径、兼容性工具、地区比较、预算匹配、四大扩展知识库筛选、18组 Pagefind 中文检索、深层刷新与真实 404
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = process.cwd();
const SITE_DIR = path.join(ROOT, 'artifacts', 'preview');
const SHOTS_DIR = path.join(ROOT, 'private', 'audit', 'screenshots');
const REPORT_PATH = path.join(ROOT, 'private', 'audit', 'e2e-report.json');

fs.mkdirSync(SHOTS_DIR, { recursive: true });

if (!fs.existsSync(SITE_DIR)) {
  console.error('artifacts/preview/ missing. Run npm run build:preview && npm run search:preview first.');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlObj = new URL(req.url || '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(urlObj.pathname);
      let filePath = path.join(SITE_DIR, pathname);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        const nf = path.join(SITE_DIR, '404.html');
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        fs.createReadStream(nf).pipe(res);
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

const { server, baseUrl } = await startServer();
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await chromium.launch({
  executablePath: fs.existsSync(chromePath) ? chromePath : undefined,
  channel: fs.existsSync(chromePath) ? undefined : 'chrome',
  headless: true,
});

const results = {
  executedAt: '2026-12-22',
  baseUrl: 'http://127.0.0.1:<ephemeral>',
  viewportsChecked: [360, 390, 768, 1280, 1440],
  consoleErrors: [],
  failedRequests: [],
  overflowIssues: [],
  checks: [],
  pagefindQueries: [],
  screenshots: [],
};

function record(name, pass, detail = '') {
  results.checks.push({ name, status: pass ? 'PASS' : 'FAIL', detail });
  if (!pass) console.error(`[FAIL] ${name}: ${detail}`);
  else console.log(`[PASS] ${name}${detail ? ` — ${detail}` : ''}`);
}

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  let expectingIntentional404 = false;
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      if (expectingIntentional404 && msg.text().includes('status of 404')) return;
      results.consoleErrors.push(`${page.url()} :: ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => {
    results.consoleErrors.push(`${page.url()} :: PAGEERROR ${err.message}`);
  });
  page.on('requestfailed', (req) => {
    results.failedRequests.push(`${req.url()} :: ${req.failure()?.errorText || 'failed'}`);
  });

  // 1. Multi-viewport Homepage checks & screenshots (360, 390, 768, 1280, 1440)
  for (const w of [1440, 1280, 768, 390, 360]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 2) results.overflowIssues.push(`Home @ ${w}px overflow=${overflow}px`);
    const shotName = `home-${w}px.png`;
    await page.screenshot({ path: path.join(SHOTS_DIR, shotName), fullPage: w === 1440 || w === 390 });
    results.screenshots.push(`private/audit/screenshots/${shotName}`);
  }
  record('Homepage multi-viewport render & overflow check', results.overflowIssues.length === 0, `checked 360/390/768/1280/1440px`);

  // Test mobile menu toggle & Esc close at 390px
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
  await page.click('#mobile-menu-toggle');
  const mobileOpen = await page.evaluate(() => !document.getElementById('mobile-nav-drawer')?.hidden);
  await page.keyboard.press('Escape');
  const mobileClosed = await page.evaluate(() => Boolean(document.getElementById('mobile-nav-drawer')?.hidden));
  record('Mobile menu open & Escape close (390px)', mobileOpen && mobileClosed);

  // Switch back to 1440px for full user journey
  await page.setViewportSize({ width: 1440, height: 900 });

  // 2. User journey: Homepage -> Hero checker submit -> /tools/access-check/
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
  const h1Text = await page.textContent('h1');
  record('Homepage H1 matches spec', h1Text?.trim() === '机场代理，先弄清接入条件', h1Text?.trim());
  await page.click('#home-access-form button[type="submit"]');
  await page.waitForURL(/\/tools\/access-check\//);
  const acOverall = await page.textContent('#ac-overall-badge');
  record('Homepage -> Access Checker hydration', acOverall?.includes('待核实'), `badge=${acOverall}`);
  await page.screenshot({ path: path.join(SHOTS_DIR, 'tool-access-check-1440px.png'), fullPage: true });
  results.screenshots.push('private/audit/screenshots/tool-access-check-1440px.png');

  // Test platform mismatch in browser: Windows + v2rayNG
  await page.selectOption('#ac-os', 'windows');
  await page.selectOption('#ac-client', 'v2rayng');
  const mismatchBadge = await page.textContent('#ac-overall-badge');
  const mismatchText = await page.textContent('#ac-steps-list');
  record(
    'Access Checker mismatch (Windows + v2rayNG)',
    mismatchBadge?.includes('明确不兼容') && mismatchText?.includes('平台暂无支持依据'),
    `badge=${mismatchBadge}`
  );
  await page.click('#ac-reset');
  const afterReset = await page.inputValue('#ac-client');
  record('Access Checker reset button', afterReset === 'clash-verge-rev');

  // 3. Six platform pages + client archive
  for (const plat of ['windows', 'macos', 'android', 'ios', 'linux', 'openwrt']) {
    const resp = await page.goto(`${baseUrl}/clients/${plat}/`, { waitUntil: 'networkidle' });
    record(`Platform page /clients/${plat}/`, resp?.status() === 200);
  }

  // 4. Guangsuyun flagship review + deep reload + live verbatim affiliate DOM href & disclosure + indexing checks
  await page.goto(`${baseUrl}/brands/guangsuyun/`, { waitUntil: 'networkidle' });
  await page.reload({ waitUntil: 'networkidle' });
  const gsyOrigUrl = await page.getAttribute('[data-affiliate-brand="guangsuyun"]', 'data-affiliate-original-url');
  const gsyEnabled = await page.getAttribute('[data-affiliate-brand="guangsuyun"]', 'data-affiliate-enabled');
  const gsyLiveHref = await page.getAttribute('[data-affiliate-brand="guangsuyun"] a.affiliate-outbound-link', 'href');
  const gsyRel = await page.getAttribute('[data-affiliate-brand="guangsuyun"] a.affiliate-outbound-link', 'rel');
  const gsyTarget = await page.getAttribute('[data-affiliate-brand="guangsuyun"] a.affiliate-outbound-link', 'target');
  const gsyDisclosure = await page.textContent('[data-affiliate-brand="guangsuyun"] .affiliate-disclosure');
  const previewBarCount = await page.locator('.preview-bar').count();
  const gsyRobotsMeta = await page.getAttribute('meta[name="robots"]', 'content');
  record(
    'Guangsuyun flagship reload, live verbatim affiliate DOM href & index, follow',
    gsyOrigUrl === 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y' &&
      gsyEnabled === 'true' &&
      gsyLiveHref === 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y' &&
      gsyRel === 'nofollow sponsored noopener' &&
      gsyTarget === '_blank' &&
      Boolean(gsyDisclosure?.includes('含推广链接')) &&
      previewBarCount === 0 &&
      gsyRobotsMeta === 'index, follow',
    `href=${gsyLiveHref}, enabled=${gsyEnabled}, robots=${gsyRobotsMeta}, previewBar=${previewBarCount}`
  );
  const robotsResp = await page.request.get(`${baseUrl}/robots.txt`);
  const robotsBody = await robotsResp.text();
  record(
    '/robots.txt production Allow: / & Sitemap',
    robotsResp.status() === 200 && robotsBody.includes('Allow: /') && robotsBody.includes('Sitemap: https://airportproxy.com/sitemap.xml'),
    `HTTP ${robotsResp.status()}`
  );
  await page.screenshot({ path: path.join(SHOTS_DIR, 'brand-guangsuyun-1440px.png'), fullPage: true });
  results.screenshots.push('private/audit/screenshots/brand-guangsuyun-1440px.png');

  // Verify zero horizontal overflow on Guangsuyun flagship at 390px mobile viewport
  await page.setViewportSize({ width: 390, height: 844 });
  const gsyMobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  record('Guangsuyun flagship zero overflow at 390px mobile', gsyMobileOverflow <= 2, `overflow=${gsyMobileOverflow}px`);
  await page.setViewportSize({ width: 1440, height: 900 });

  // 5. Region comparison study + interactive threshold
  await page.goto(`${baseUrl}/research/region-comparison/`, { waitUntil: 'networkidle' });
  const studyBody = await page.textContent('main');
  record(
    'Region study exact numbers in DOM',
    Boolean(studyBody?.includes('81.45%') && studyBody?.includes('27.09%') && studyBody?.includes('21.80%') && studyBody?.includes('3.51%') && studyBody?.includes('15/16')),
    '81.45% / 27.09% / 21.80% / 3.51% / 15/16 verified'
  );
  await page.screenshot({ path: path.join(SHOTS_DIR, 'research-region-1440px.png'), fullPage: true });
  results.screenshots.push('private/audit/screenshots/research-region-1440px.png');

  // 6. Region Compare Tool + Swap Regions
  await page.goto(`${baseUrl}/tools/region-compare/`, { waitUntil: 'networkidle' });
  const beforeSwap = await page.textContent('#rc-output');
  await page.click('#rc-swap');
  const afterSwap = await page.textContent('#rc-output');
  record(
    'Region Compare Tool & Swap Regions',
    Boolean(beforeSwap?.includes('73.16%') && beforeSwap?.includes('-142') && afterSwap?.includes('+142') && afterSwap?.includes('136.69%')),
    'HK<->SG swapped cleanly'
  );

  // 7. Plan Match Tool (10元 budget must NOT include 99元 annual)
  await page.goto(`${baseUrl}/tools/plan-match/`, { waitUntil: 'networkidle' });
  await page.click('#pm-preset-10');
  const pm10 = await page.textContent('#pm-output');
  record('Plan Match 10元 budget excludes 99元 annual', !pm10?.includes('光速云·轻量版') && !pm10?.includes('¥99'));

  // 8. Traffic Calculator (already_billed does not double multiply)
  await page.goto(`${baseUrl}/tools/traffic/`, { waitUntil: 'networkidle' });
  await page.selectOption('#tr-mode', 'already_billed');
  await page.fill('#tr-usage', '20');
  await page.fill('#tr-mult', '2');
  const trOut = await page.textContent('#tr-output');
  record('Traffic Calculator already_billed no double-multiply', Boolean(trOut?.includes('20 GB') && trOut?.includes('10 GB')));

  // 9. Four Extended Knowledge Hubs (filter, search, no-result, clear)
  const hubs = [
    { path: '/ai/', search: '#ai-search', reset: '#ai-reset', empty: '#ai-empty', count: '#ai-count', hit: 'ChatGPT', shot: 'hub-ai-1440px.png' },
    { path: '/ai/short-drama/', search: '#sd-search', reset: '#sd-reset', empty: '#sd-empty', count: '#sd-count', hit: 'Runway', shot: 'hub-ai-drama-1440px.png' },
    { path: '/resources/', search: '#fr-search', reset: '#fr-reset', empty: '#fr-empty', count: '#fr-count', hit: 'Cloudflare', shot: 'hub-resources-1440px.png' },
    { path: '/software/', search: '#sw-search', reset: '#sw-reset', empty: '#sw-empty', count: '#sw-count', hit: 'SW-W1', shot: 'hub-software-1440px.png' },
  ];
  for (const h of hubs) {
    await page.goto(`${baseUrl}${h.path}`, { waitUntil: 'networkidle' });
    await page.fill(h.search, h.hit);
    const hitText = await page.textContent(h.count);
    await page.fill(h.search, 'zz_nonexistent_query_999');
    const emptyVisible = await page.evaluate((sel) => !document.querySelector(sel)?.hasAttribute('hidden'), h.empty);
    await page.click(h.reset);
    const resetText = await page.textContent(h.count);
    record(`Extended Hub ${h.path} filter/empty/reset`, Boolean(emptyVisible && hitText && resetText), `${hitText} -> reset: ${resetText}`);
    await page.screenshot({ path: path.join(SHOTS_DIR, h.shot), fullPage: false });
    results.screenshots.push(`private/audit/screenshots/${h.shot}`);
  }

  // 10. Pagefind Search Verification (all 18 required queries!)
  await page.goto(`${baseUrl}/search/`, { waitUntil: 'networkidle' });
  const pfQueries = [
    { q: '机场代理', expectResults: true },
    { q: '光速云', expectResults: true },
    { q: 'Clash Verge Rev', expectResults: true },
    { q: 'Windows', expectResults: true },
    { q: 'Shadowrocket', expectResults: true },
    { q: '订阅失败', expectResults: true },
    { q: 'Clash YAML', expectResults: true },
    { q: '99元年付', expectResults: true },
    { q: '147元', expectResults: true },
    { q: '下载速度', expectResults: true },
    { q: '新加坡', expectResults: true },
    { q: '300Mbps', expectResults: true },
    { q: '免费资源', expectResults: true },
    { q: 'AI短剧', expectResults: true },
    { q: 'SW-W1', expectResults: true },
    { q: 'AirportProxy', expectResults: true },
    { q: '247GB', expectResults: true },
    { q: 'zqxjkvbwpfmh', expectResults: false },
  ];

  for (const item of pfQueries) {
    await page.fill('#pf-input', item.q);
    await page.click('#pf-search-form button[type="submit"]');
    await page.waitForFunction(
      (q) => {
        const s = document.getElementById('pf-status')?.textContent || '';
        return s.includes(q) && (s.includes('共找到') || s.includes('未找到'));
      },
      item.q,
      { timeout: 8000 }
    );
    const statusText = (await page.textContent('#pf-status')) || '';
    const found = statusText.includes('共找到');
    const ok = item.expectResults ? found : statusText.includes('未找到');
    results.pagefindQueries.push({ query: item.q, expectResults: item.expectResults, statusText, status: ok ? 'PASS' : 'FAIL' });
    record(`Pagefind query "${item.q}"`, ok, statusText);
  }
  await page.screenshot({ path: path.join(SHOTS_DIR, 'search-pagefind-1440px.png'), fullPage: false });
  results.screenshots.push('private/audit/screenshots/search-pagefind-1440px.png');

  // 11. Quick-Search Modal (Cmd/Ctrl+K) + GEO/RSS/OG endpoints + Tier-A entity deep manuals
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
  await page.click('#quick-search-open');
  const modalOpened = await page.evaluate(() => !document.getElementById('quick-search-modal')?.hidden);
  await page.fill('#qs-input', '光速云');
  await page.waitForFunction(
    () => (document.getElementById('qs-status')?.textContent || '').includes('条相关结果'),
    null,
    { timeout: 8000 }
  );
  const qsStatus = (await page.textContent('#qs-status')) || '';
  await page.keyboard.press('Escape');
  const modalClosed = await page.evaluate(() => Boolean(document.getElementById('quick-search-modal')?.hidden));
  record('Quick-search modal open, live Pagefind & Esc close', modalOpened && qsStatus.includes('条相关结果') && modalClosed, qsStatus);

  const llmsResp = await page.request.get(`${baseUrl}/llms.txt`);
  const llmsText = await llmsResp.text();
  record('/llms.txt GEO index endpoint', llmsResp.status() === 200 && llmsText.includes('机场代理') && llmsText.includes('81.45%'), `HTTP ${llmsResp.status()}, ${llmsText.length} chars`);

  const rssResp = await page.request.get(`${baseUrl}/rss.xml`);
  const rssText = await rssResp.text();
  record('/rss.xml RSS 2.0 feed endpoint', rssResp.status() === 200 && rssText.includes('<rss version="2.0"') && rssText.includes('<channel>') && rssText.includes('<item>'), `HTTP ${rssResp.status()}, ${rssText.length} chars`);

  const ogResp = await page.request.get(`${baseUrl}/assets/og-default.png`);
  const ogBytes = (await ogResp.body()).length;
  record('/assets/og-default.png Open Graph PNG card', ogResp.status() === 200 && ogBytes > 10000, `HTTP ${ogResp.status()}, ${ogBytes} bytes`);

  await page.goto(`${baseUrl}/brands/twilight/`, { waitUntil: 'networkidle' });
  const twDeep = await page.locator('#entity-deep-review').count();
  await page.goto(`${baseUrl}/clients/clash-verge-rev/`, { waitUntil: 'networkidle' });
  const cvrDeep = await page.locator('#entity-deep-review').count();
  const copyBtnCount = await page.locator('.prose pre .copy-code-btn').count();
  record('Tier-A entity deep manuals & unified copy-code buttons', twDeep === 1 && cvrDeep === 1 && copyBtnCount > 0, `twilight=${twDeep}, clash-verge-rev=${cvrDeep}, copyBtns=${copyBtnCount}`);

  // 12. Real HTTP 404 check
  expectingIntentional404 = true;
  const resp404 = await page.goto(`${baseUrl}/nonexistent-route-verify-404/`, { waitUntil: 'networkidle' });
  expectingIntentional404 = false;
  const body404 = await page.textContent('h1');
  record('Real HTTP 404 status & page', resp404?.status() === 404 && Boolean(body404?.includes('未找到')), `HTTP ${resp404?.status()}`);
  await page.screenshot({ path: path.join(SHOTS_DIR, 'page-404-1440px.png'), fullPage: false });
  results.screenshots.push('private/audit/screenshots/page-404-1440px.png');

  record('Zero console errors across entire E2E run', results.consoleErrors.length === 0, `${results.consoleErrors.length} errors`);
  record('Zero failed network requests across E2E run', results.failedRequests.length === 0, `${results.failedRequests.length} failed`);
} finally {
  await browser.close();
  server.close();
}

fs.writeFileSync(REPORT_PATH, JSON.stringify(results, null, 2) + '\n', 'utf8');

const failed = results.checks.filter((c) => c.status === 'FAIL');
console.log(`\n=== E2E SUMMARY: ${results.checks.length - failed.length}/${results.checks.length} PASSED | Screenshots: ${results.screenshots.length} ===`);
if (failed.length > 0) {
  process.exit(1);
}
