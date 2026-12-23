#!/usr/bin/env node
/**
 * IndexNow 提交与干跑校验工具 (scripts/indexnow-submit.mjs)
 * - 默认严格执行 --dry-run，不发送任何外部网络请求。
 * - 仅在显式传入 --execute 且提供真实 INDEXNOW_KEY 时，才向 IndexNow 官方端点提交实际变更 URL。
 * - 绝不编造 key，绝不把非规范域名、/404.html、/search/ 或重复 URL 送入队列。
 *
 * 用法：
 *   npm run indexnow:dry
 *   INDEXNOW_KEY="<your-real-key>" node scripts/indexnow-submit.mjs --dry-run --urls="/,/brands/guangsuyun/"
 *   INDEXNOW_KEY="<your-real-key>" node scripts/indexnow-submit.mjs --execute --urls="/brands/guangsuyun/"
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const HOST = 'airportproxy.com';
const SITE_ORIGIN = `https://${HOST}`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const SITEMAP_PATH = path.join(ROOT, 'artifacts', 'release', 'sitemap.xml');
const LOG_PATH = path.join(ROOT, 'reports', 'indexnow-last-run.json');
fs.mkdirSync(path.dirname(LOG_PATH), { recursive: true });

const args = process.argv.slice(2);
const executeMode = args.includes('--execute') && !args.includes('--dry-run');
const urlsArg = args.find((a) => a.startsWith('--urls='))?.slice('--urls='.length) || '';

const key = (process.env.INDEXNOW_KEY || '').trim();
const isValidKey = /^[a-zA-Z0-9-]{8,128}$/.test(key) && !/^(your|example|placeholder|test|todo|xxx)/i.test(key);

function collectUrls() {
  if (urlsArg) {
    return urlsArg
      .split(',')
      .map((u) => u.trim())
      .filter(Boolean)
      .map((u) => (u.startsWith('http') ? u : `${SITE_ORIGIN}${u.startsWith('/') ? u : `/${u}`}`));
  }
  if (!fs.existsSync(SITEMAP_PATH)) {
    throw new Error('artifacts/release/sitemap.xml not found. Run npm run build:release first.');
  }
  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

const rawUrls = collectUrls();
const dedupedUrls = [...new Set(rawUrls)].filter((u) => {
  if (!u.startsWith(`${SITE_ORIGIN}/`)) return false;
  if (u.endsWith('/404.html') || u.includes('/search')) return false;
  return true;
});

const keyLocation = isValidKey ? `${SITE_ORIGIN}/${key}.txt` : null;
const payload = {
  host: HOST,
  key: isValidKey ? '<REDACTED_IN_LOG>' : null,
  keyLocation,
  urlList: dedupedUrls,
};

const result = {
  executedAt: new Date().toISOString().slice(0, 10),
  mode: executeMode ? 'execute' : 'dry_run',
  endpoint: ENDPOINT,
  host: HOST,
  keyConfigured: isValidKey,
  keyLocation,
  urlCount: dedupedUrls.length,
  sampleUrls: dedupedUrls.slice(0, 10),
  networkSent: false,
  httpStatus: null,
  note: '',
};

if (!executeMode) {
  result.note = isValidKey
    ? 'DRY-RUN PASSED: payload validated locally without external submission.'
    : 'DRY-RUN PASSED (INDEXNOW_KEY not set): validated canonical URL queue locally; set INDEXNOW_KEY and deploy <key>.txt to site root before using --execute.';
  fs.writeFileSync(LOG_PATH, JSON.stringify(result, null, 2) + '\n', 'utf8');
  console.log(`=== INDEXNOW DRY-RUN COMPLETE: ${dedupedUrls.length} canonical URLs validated (networkSent=false) ===`);
  console.log(`Log written to reports/indexnow-last-run.json`);
  process.exit(0);
}

if (!isValidKey) {
  result.note = 'BLOCKED: --execute requires a valid non-placeholder INDEXNOW_KEY (8-128 alphanumeric/hyphen chars) and deployed https://airportproxy.com/<key>.txt.';
  fs.writeFileSync(LOG_PATH, JSON.stringify(result, null, 2) + '\n', 'utf8');
  console.error(result.note);
  process.exit(2);
}

const res = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key, keyLocation, urlList: dedupedUrls }),
});
result.networkSent = true;
result.httpStatus = res.status;
result.note = res.ok
  ? 'HTTP submission accepted by IndexNow endpoint (acceptance != confirmed indexing).'
  : `IndexNow submission returned HTTP ${res.status}.`;
fs.writeFileSync(LOG_PATH, JSON.stringify(result, null, 2) + '\n', 'utf8');
console.log(`=== INDEXNOW EXECUTE RESULT: HTTP ${res.status} (${dedupedUrls.length} URLs) ===`);
if (!res.ok) process.exit(1);
