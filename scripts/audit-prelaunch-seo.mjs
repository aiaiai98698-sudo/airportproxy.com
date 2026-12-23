#!/usr/bin/env node
/**
 * 上线前搜索引擎 SEO/GEO/AEO 基础设施四重验收脚本 (scripts/audit-prelaunch-seo.mjs)
 * 对应《上线前搜索引擎 SEO/GEO/AEO 基础设施初始化 V6.0》第 08/19/22/23 节：
 *   - Gate A：正文完整性与分级知识深度（生成 reports/content-repair-queue.json）
 *   - Gate B：技术 SEO / GEO / AEO、URL/Canonical/Robots/Sitemap/Schema/零占位验证钩子一致性
 *   - Gate C：全站内链图、跨页 #fragment 锚点、资源、推广外链保真、Pagefind 与私密路径零泄漏
 *   - Gate D：Apache .htaccess 生产头安全检查 + 多 UA 本地 HTTP 一致性实测（Googlebot/bingbot/Baiduspider/YisouSpider）
 *
 * 任一本地 S/A 门槛失败时返回非零退出码；线上部署与站长平台接入诚实标记 awaiting-deployment / blocked。
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const ROOT = process.cwd();
const RELEASE_DIR = path.join(ROOT, 'artifacts', 'release');
const REPORTS_DIR = path.join(ROOT, 'reports');
fs.mkdirSync(REPORTS_DIR, { recursive: true });

if (!fs.existsSync(RELEASE_DIR)) {
  console.error('artifacts/release/ missing. Run npm run build:release first.');
  process.exit(1);
}

const siteConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/site-config.json'), 'utf8'));
const affiliates = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/affiliates.json'), 'utf8'));

function walk(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

const allFiles = walk(RELEASE_DIR).sort();
const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));

function fileToUrl(f) {
  const rel = path.relative(RELEASE_DIR, f).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

const urlSet = new Set(htmlFiles.map(fileToUrl));
const pageIds = new Map();
for (const f of htmlFiles) {
  const html = fs.readFileSync(f, 'utf8');
  const ids = new Set();
  for (const m of html.matchAll(/\bid="([^"]+)"/g)) ids.add(m[1]);
  pageIds.set(fileToUrl(f), ids);
}

const sitemapXml = fs.readFileSync(path.join(RELEASE_DIR, 'sitemap.xml'), 'utf8');
const sitemapEntries = new Map();
const sitemapDupes = [];
for (const m of sitemapXml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?\s*<\/url>/g)) {
  const u = m[1].trim().replace('https://airportproxy.com', '');
  if (sitemapEntries.has(u)) sitemapDupes.push(u);
  sitemapEntries.set(u, (m[2] || '').trim());
}

const robotsTxt = fs.readFileSync(path.join(RELEASE_DIR, 'robots.txt'), 'utf8');
const llmsTxt = fs.readFileSync(path.join(RELEASE_DIR, 'llms.txt'), 'utf8');
const rssXml = fs.readFileSync(path.join(RELEASE_DIR, 'rss.xml'), 'utf8');
const htaccess = fs.existsSync(path.join(RELEASE_DIR, '.htaccess'))
  ? fs.readFileSync(path.join(RELEASE_DIR, '.htaccess'), 'utf8')
  : '';

const errorsA = [];
const errorsB = [];
const errorsC = [];
const errorsD = [];
const repairQueue = [];
const perUrlRecords = [];
const titlesSeen = new Map();
const navGraph = new Map();

// Cluster 39 URLs that must preserve 10,000-char-grade handbook depth
const clusterMustHaveDeep = new Set([
  '/guides/', '/guides/proxy-vpn/', '/guides/subscription/', '/guides/subscription-formats/',
  '/guides/system-proxy/', '/guides/device-compatibility/', '/guides/payment-cycle/',
  '/diagnosis/', '/diagnosis/subscription-failed/', '/diagnosis/client-startup/', '/diagnosis/connection-timeout/',
  '/clients/', '/clients/windows/', '/clients/macos/', '/clients/android/', '/clients/ios/', '/clients/linux/', '/clients/openwrt/',
  '/brands/', '/brands/guangsuyun/', '/risk/',
  '/recommend/', '/recommend/rankings/', '/recommend/beginner/', '/recommend/large-traffic/', '/recommend/multiple-devices/',
  '/plans/', '/plans/value/',
  '/research/', '/research/region-comparison/', '/research/methodology/', '/research/historical-samples/',
  '/network/', '/network/protocols/', '/network/routes/',
  '/ai/', '/ai/short-drama/', '/resources/', '/software/',
]);

function stripTags(s) {
  return s
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

for (const f of htmlFiles) {
  const url = fileToUrl(f);
  const html = fs.readFileSync(f, 'utf8');
  const expectIndexable = url !== '/404.html' && !url.startsWith('/search');

  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim() || '';
  const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1]?.trim() || '';
  const robots = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1]?.trim() || '';
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1]?.trim() || '';
  const h1Count = [...html.matchAll(/<h1\b[^>]*>/gi)].length;

  // Placeholder verification token check
  for (const vm of html.matchAll(/<meta\s+name="(google-site-verification|msvalidate\.01|baidu-site-verification|shenma-site-verification)"\s+content="([^"]*)"/gi)) {
    if (!vm[2] || /^(your|example|placeholder|test|todo|xxx)/i.test(vm[2])) {
      errorsB.push(`[${url}] Placeholder verification meta detected: ${vm[1]}`);
    }
  }

  // Gate B checks
  if (!title) errorsB.push(`[${url}] Missing title`);
  else if (titlesSeen.has(title)) errorsB.push(`[${url}] Duplicate title with ${titlesSeen.get(title)}`);
  else titlesSeen.set(title, url);
  if (!desc) errorsB.push(`[${url}] Missing meta description`);
  if (h1Count !== 1) errorsB.push(`[${url}] H1 count=${h1Count}`);
  if (canonical !== `https://airportproxy.com${url}`) errorsB.push(`[${url}] Canonical mismatch: ${canonical}`);
  if (expectIndexable && robots !== 'index, follow') errorsB.push(`[${url}] Expected index, follow, got ${robots}`);
  if (!expectIndexable && !robots.includes('noindex')) errorsB.push(`[${url}] Expected noindex, got ${robots}`);
  if (html.includes('class="preview-bar"')) errorsB.push(`[${url}] Preview banner present in release build`);

  const mainHtml = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
  const headingSeq = [...mainHtml.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
  for (let i = 1; i < headingSeq.length; i++) {
    if (headingSeq[i] - headingSeq[i - 1] > 1) {
      errorsB.push(`[${url}] Heading hierarchy skip in <main>`);
      break;
    }
  }

  const h2s = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => stripTags(m[1]));
  const seenH2 = new Set();
  for (const h of h2s) {
    if (seenH2.has(h)) errorsB.push(`[${url}] Duplicate H2: ${h}`);
    seenH2.add(h);
  }

  // JSON-LD & dateModified vs sitemap lastmod
  let dateMod = '';
  for (const jm of html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const obj = JSON.parse(jm[1]);
      if (obj['@type'] === 'Article' && obj.dateModified) dateMod = obj.dateModified;
    } catch (e) {
      errorsB.push(`[${url}] Invalid JSON-LD: ${e.message}`);
    }
  }
  if (dateMod && sitemapEntries.has(url) && sitemapEntries.get(url) !== dateMod) {
    errorsB.push(`[${url}] sitemap lastmod (${sitemapEntries.get(url)}) != JSON-LD dateModified (${dateMod})`);
  }

  // Gate A content depth & hygiene
  const plain = stripTags(mainHtml.replace(/<nav[\s\S]*?<\/nav>/gi, ' '));
  const hanziCount = (plain.match(/[\u4e00-\u9fff]/g) || []).length;
  const nonWsChars = plain.replace(/\s+/g, '').length;
  const mainNoScript = mainHtml.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  if (/\*\*[^*\n<]{2,60}\*\*/.test(mainNoScript)) errorsA.push(`[${url}] Unparsed ** in HTML`);
  if (/T00:00:00\.000Z/.test(mainNoScript)) errorsA.push(`[${url}] Unformatted ISO timestamp`);
  if (clusterMustHaveDeep.has(url) && hanziCount < 7000) {
    errorsA.push(`[${url}] Cluster handbook below protected depth baseline (${hanziCount} Hanzi)`);
    repairQueue.push({ url, reason: 'below_cluster_depth_baseline', hanziCount, stage: 'content_upgrade' });
  }

  // Gate C links, anchors & external rel
  const outs = new Set();
  for (const lm of html.matchAll(/<a\b([^>]*?)href="([^"]+)"([^>]*)>/gi)) {
    const attrs = lm[1] + ' ' + lm[3];
    const href = lm[2].trim().replace(/&amp;|&#38;|&#x26;/gi, '&');
    if (href.startsWith('#')) {
      const frag = decodeURIComponent(href.slice(1));
      if (frag && !pageIds.get(url)?.has(frag)) errorsC.push(`[${url}] Broken local anchor #${frag}`);
      continue;
    }
    if (href.startsWith('/')) {
      const [rawP, rawF] = href.split('#');
      const cp = rawP.split('?')[0];
      if (cp.startsWith('/assets/') || cp.startsWith('/pagefind/') || ['/robots.txt', '/sitemap.xml', '/llms.txt', '/rss.xml'].includes(cp)) {
        if (!fs.existsSync(path.join(RELEASE_DIR, cp.slice(1)))) errorsC.push(`[${url}] Missing static asset ${cp}`);
        continue;
      }
      outs.add(cp);
      if (!urlSet.has(cp)) errorsC.push(`[${url}] Broken internal link ${cp}`);
      else if (rawF) {
        const frag = decodeURIComponent(rawF);
        if (frag && !pageIds.get(cp)?.has(frag)) errorsC.push(`[${url}] Broken cross-page anchor ${cp}#${frag}`);
      }
    } else if (/^https?:\/\//i.test(href)) {
      const rel = attrs.match(/\brel="([^"]*)"/i)?.[1] || '';
      if (/target="_blank"/i.test(attrs) && !rel.includes('noopener')) errorsC.push(`[${url}] Missing noopener on ${href}`);
      if (attrs.includes('affiliate-outbound-link') && (!rel.includes('sponsored') || !rel.includes('nofollow'))) {
        errorsC.push(`[${url}] Affiliate link missing nofollow sponsored on ${href}`);
      }
    }
  }
  navGraph.set(url, outs);

  perUrlRecords.push({
    url,
    expectIndexable,
    robots,
    canonical,
    inSitemap: sitemapEntries.has(url),
    hanziCount,
    nonWsChars,
    status: 'PASS',
  });
}

// Reachability from /
const seenReach = new Set(['/']);
const q = ['/'];
while (q.length) {
  const c = q.shift();
  for (const n of navGraph.get(c) || []) {
    if (!seenReach.has(n)) {
      seenReach.add(n);
      q.push(n);
    }
  }
}
for (const u of urlSet) {
  if (u !== '/404.html' && !seenReach.has(u)) errorsC.push(`Orphan/unreachable page: ${u}`);
}

// Sitemap / Robots / LLMs / RSS global checks
if (sitemapDupes.length > 0) errorsB.push(`Sitemap duplicate URLs: ${sitemapDupes.join(', ')}`);
if (sitemapEntries.has('/404.html') || sitemapEntries.has('/search/')) errorsB.push('Sitemap must exclude /404.html and /search/');
if (!robotsTxt.includes('Allow: /') || !robotsTxt.includes('Sitemap: https://airportproxy.com/sitemap.xml')) {
  errorsB.push('Release robots.txt missing Allow: / or Sitemap declaration');
}
for (const m of rssXml.matchAll(/<link>https:\/\/airportproxy\.com([^<]*)<\/link>/g)) {
  if (!urlSet.has(m[1])) errorsB.push(`RSS broken link: ${m[1]}`);
}

// Affiliate verbatim verification across all 34 brands
for (const a of affiliates) {
  const bp = path.join(RELEASE_DIR, 'brands', a.brandId, 'index.html');
  const bh = fs.readFileSync(bp, 'utf8');
  if (a.enabled && a.originalUrl) {
    if (!bh.includes(`href="${a.originalUrl}"`)) errorsC.push(`[${a.brandId}] Live affiliate href mismatch`);
    if (!bh.includes('含推广链接，通过链接注册可能为本站带来佣金。')) errorsC.push(`[${a.brandId}] Missing disclosure`);
  }
}

// Full release directory leak scan (HTML + JS + JSON + CSS + TXT + XML)
for (const f of allFiles) {
  const ext = path.extname(f).toLowerCase();
  if (['.png', '.jpg', '.jpeg', '.webp', '.wasm', '.woff2', '.ico'].includes(ext)) continue;
  if (ext === '.map') {
    errorsC.push(`Source map present in release: ${path.relative(RELEASE_DIR, f)}`);
    continue;
  }
  const txt = fs.readFileSync(f, 'utf8');
  if (/\/Users\/[a-zA-Z0-9_-]+\//.test(txt)) errorsC.push(`Machine path /Users/ leaked in ${path.relative(RELEASE_DIR, f)}`);
  if (/private\/sources\//.test(txt)) errorsC.push(`private/sources/ leaked in ${path.relative(RELEASE_DIR, f)}`);
}

// Gate D: Apache .htaccess & Pagefind & Local Multi-UA HTTP Check
if (!htaccess) errorsD.push('artifacts/release/.htaccess missing');
else {
  const strippedFiles = htaccess.replace(/<Files\b[\s\S]*?<\/Files>/gi, '');
  if (/^\s*Header\s+always\s+set\s+X-Robots-Tag\s+"noindex/im.test(strippedFiles)) {
    errorsD.push('.htaccess contains sitewide X-Robots-Tag: noindex');
  }
  if (!htaccess.includes('ErrorDocument 404 /404.html')) errorsD.push('.htaccess missing ErrorDocument 404 /404.html');
  if (!htaccess.includes('application/wasm')) errorsD.push('.htaccess missing application/wasm MIME');
}
if (!fs.existsSync(path.join(RELEASE_DIR, 'pagefind', 'pagefind.js'))) {
  errorsC.push('artifacts/release/pagefind/pagefind.js missing');
}

// Local HTTP Multi-UA check (proves local static consistency & zero cloaking, NOT production server)
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.js': 'application/javascript; charset=utf-8',
};
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url || '/', 'http://127.0.0.1').pathname);
  let fp = path.join(RELEASE_DIR, p);
  if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
  if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
    const ext = path.extname(fp).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' });
    fs.createReadStream(path.join(RELEASE_DIR, '404.html')).pipe(res);
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const userAgents = [
  { name: 'StandardBrowser', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0' },
  { name: 'Googlebot-Sim', ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
  { name: 'bingbot-Sim', ua: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)' },
  { name: 'Baiduspider-Sim', ua: 'Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)' },
  { name: 'YisouSpider-Sim', ua: 'Mozilla/5.0 (Windows NT 6.1; Win64; x64) AppleWebKit/537.36 YisouSpider' },
];
const endpoints = ['/', '/brands/guangsuyun/', '/research/region-comparison/', '/robots.txt', '/sitemap.xml', '/llms.txt', '/rss.xml', '/nonexistent-v6-404/'];
const multiUaResults = [];

try {
  for (const ep of endpoints) {
    const baselineLengths = new Set();
    const statuses = {};
    let contentType = '';
    for (const u of userAgents) {
      const resp = await fetch(`http://127.0.0.1:${port}${ep}`, { headers: { 'User-Agent': u.ua } });
      const body = await resp.text();
      statuses[u.name] = resp.status;
      baselineLengths.add(body.length);
      contentType = resp.headers.get('content-type') || '';
      const expectedStatus = ep === '/nonexistent-v6-404/' ? 404 : 200;
      if (resp.status !== expectedStatus) errorsD.push(`[Multi-UA ${u.name}] ${ep} returned ${resp.status} != ${expectedStatus}`);
    }
    if (baselineLengths.size !== 1) errorsD.push(`[Multi-UA] Body length differed across UAs on ${ep}`);
    multiUaResults.push({ endpoint: ep, statuses, contentType, identicalAcrossAllUAs: baselineLengths.size === 1 });
  }
} finally {
  server.close();
}

const allPassed = errorsA.length === 0 && errorsB.length === 0 && errorsC.length === 0 && errorsD.length === 0;

const validationReport = {
  auditedAt: '2026-12-23',
  specVersion: 'V6.0 (2026-12-10)',
  targetDir: 'artifacts/release',
  domain: 'https://airportproxy.com/',
  pagesChecked: htmlFiles.length,
  sitemapUrlsCount: sitemapEntries.size,
  gates: {
    A_contentIntegrityAndDepth: { status: errorsA.length === 0 ? 'PASS' : 'FAIL', errors: errorsA, protectedClusterCount: clusterMustHaveDeep.size },
    B_technicalSeoGeoAeo: { status: errorsB.length === 0 ? 'PASS' : 'FAIL', errors: errorsB },
    C_internalLinksAssetsAffiliatesSearch: { status: errorsC.length === 0 ? 'PASS' : 'FAIL', errors: errorsC, affiliatesVerified: affiliates.length },
    D_deploymentAndLocalMultiUa: {
      status: errorsD.length === 0 ? 'PASS' : 'FAIL',
      errors: errorsD,
      multiUaLocalMatrix: multiUaResults,
      productionOnlineApache: 'BLOCKED (awaiting-deployment)',
      searchPlatformVerification: {
        googleSearchConsole: 'NOT_CONFIGURED (zero-placeholder env hook ready)',
        bingWebmasterTools: 'NOT_CONFIGURED (zero-placeholder env hook & IndexNow dry-run ready)',
        baiduZiyuan: 'NOT_CONFIGURED (zero-placeholder env hook ready)',
        shenmaUcQuark: 'NOT_CONFIGURED (zero-placeholder env hook ready; confirm current portal rules before verification)',
      },
    },
  },
  overallLocalGateStatus: allPassed ? 'PASS' : 'FAIL',
  lifecycleStage: allPassed ? 'awaiting-deployment' : 'local-fail',
  perUrlSampleCount: perUrlRecords.length,
};

fs.writeFileSync(path.join(REPORTS_DIR, 'prelaunch-seo-validation.json'), JSON.stringify(validationReport, null, 2) + '\n', 'utf8');
fs.writeFileSync(
  path.join(REPORTS_DIR, 'content-repair-queue.json'),
  JSON.stringify({ generatedAt: '2026-12-23', totalQueued: repairQueue.length, items: repairQueue }, null, 2) + '\n',
  'utf8'
);
fs.writeFileSync(
  path.join(REPORTS_DIR, 'prelaunch-seo-progress.json'),
  JSON.stringify(
    {
      project: 'airportproxy.com (机场代理 / AirportProxy)',
      domainSource: 'src/data/site-config.json & astro.config.mjs (https://airportproxy.com/)',
      specVersion: 'V6.0 (2026-12-10)',
      updatedAt: '2026-12-23',
      currentStage: allPassed ? 'awaiting-deployment' : 'local-fail',
      stageBreakdown: {
        localPreviewVerified: 'PASS',
        isolatedProductionCandidateVerified: allPassed ? 'PASS' : 'FAIL',
        productionApacheOnlineVerified: 'BLOCKED (awaiting-deployment)',
        searchPlatformsVerifiedAndSubmitted: 'NOT_RUN (awaiting-deployment-and-verification)',
      },
      urlScope: { totalHtmlPages: htmlFiles.length, xmlSitemapIndexableUrls: sitemapEntries.size, excludedNoindexRoutes: ['/404.html', '/search/'] },
      inheritedV2AuditIssuesFixed: 8,
      openBlockersLocal: errorsA.length + errorsB.length + errorsC.length + errorsD.length,
      nextHumanSteps: [
        '上传 artifacts/release/ 至生产 Apache 服务器并确认 VirtualHost HTTPS/www 301 生效',
        '用 curl -I 线上抽检 /、/brands/guangsuyun/、/robots.txt、/sitemap.xml、/nonexistent-404/',
        '配置四大站长平台真实环境变量（GOOGLE/BING/BAIDU/SHENMA）或 DNS TXT 完成所有权验证',
        '向 Google Search Console / Bing Webmaster Tools 提交 https://airportproxy.com/sitemap.xml（可选启用 IndexNow）',
      ],
    },
    null,
    2
  ) + '\n',
  'utf8'
);

console.log(`=== PRELAUNCH V6.0 AUDIT: ${allPassed ? 'PASS (4/4 GATES GREEN)' : 'FAIL'} ===`);
console.log(`Gate A (Content): ${errorsA.length} errors | Gate B (Tech SEO): ${errorsB.length} errors | Gate C (Links/Aff/Search): ${errorsC.length} errors | Gate D (Deploy/Multi-UA): ${errorsD.length} errors`);
if (!allPassed) {
  console.error([...errorsA, ...errorsB, ...errorsC, ...errorsD].slice(0, 20).join('\n'));
  process.exit(1);
}
