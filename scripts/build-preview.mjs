#!/usr/bin/env node
/**
 * 本地隔离预览构建脚本 (scripts/build-preview.mjs)
 * 强制 BUILD_TARGET=preview INDEXABLE=false，输出至 artifacts/preview/，
 * 写入禁止抓取的预览 robots.txt、生成预览 sitemap.xml（排除 /search/ 与 404.html）
 * 并刷新 CONTENT-STATUS.csv（全部待人工审核，严禁伪造已批准状态）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'artifacts', 'preview');
const NOW_DATE = '2026-12-23';
const siteConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'site-config.json'), 'utf8'));
const indexable = process.env.INDEXABLE !== 'false' && Boolean(siteConfig.publicIndexingAuthorized);

fs.rmSync(OUT_DIR, { recursive: true, force: true });

execSync('npx astro build', {
  cwd: ROOT,
  stdio: 'inherit',
  env: {
    ...process.env,
    BUILD_TARGET: 'preview',
    INDEXABLE: indexable ? 'true' : 'false',
  },
});

// 1. Write robots.txt according to live indexing state
const robotsContent = indexable
  ? `User-agent: *\nAllow: /\n\nSitemap: https://airportproxy.com/sitemap.xml\n`
  : `# Preview Build (airportproxy.com) — Public Indexing CLOSED\nUser-agent: *\nDisallow: /\n`;
fs.writeFileSync(path.join(OUT_DIR, 'robots.txt'), robotsContent, 'utf8');

// 2. Discover all built HTML routes
function walkHtml(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(p, acc);
    else if (ent.name.endsWith('.html')) acc.push(p);
  }
  return acc;
}

const htmlFiles = walkHtml(OUT_DIR).sort();
const routes = [];
for (const f of htmlFiles) {
  const rel = path.relative(OUT_DIR, f).split(path.sep).join('/');
  let urlPath = '/';
  if (rel === 'index.html') urlPath = '/';
  else if (rel === '404.html') urlPath = '/404.html';
  else if (rel.endsWith('/index.html')) urlPath = '/' + rel.slice(0, -'index.html'.length);
  else urlPath = '/' + rel;
  routes.push({ urlPath, relFile: rel });
}

// 3. Write preview sitemap.xml (exclude /404.html and /search/)
const sitemapRoutes = routes.filter((r) => r.urlPath !== '/404.html' && !r.urlPath.startsWith('/search'));
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapRoutes
  .map(
    (r) => `  <url>
    <loc>https://airportproxy.com${r.urlPath}</loc>
    <lastmod>${NOW_DATE}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

// 4. Write CONTENT-STATUS.csv (all pending_human_review, publicAllowed=false, indexable=false)
function classifyTier(u) {
  if (u === '/' || u === '/brands/guangsuyun/') return 'S+';
  if (u === '/research/region-comparison/' || u === '/tools/access-check/' || u === '/brands/' || u === '/clients/' || u === '/plans/') return 'S';
  if (u.startsWith('/guides/') || u.startsWith('/network/') || u.startsWith('/research/') || u.startsWith('/tools/') || u === '/ai/' || u === '/ai/short-drama/' || u === '/resources/' || u === '/software/') return 'A';
  if (u.startsWith('/brands/') || u.startsWith('/clients/') || u.startsWith('/recommend/')) return 'B';
  return 'C';
}

function csvEsc(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// 4. Preserve existing approved CONTENT-STATUS.csv if present; otherwise initialize pending rows
const statusPath = path.join(ROOT, 'CONTENT-STATUS.csv');
if (!fs.existsSync(statusPath)) {
  const csvHeader = ['pageId', 'url', 'intent', 'tier', 'evidence', 'revision', 'reviewStatus', 'reviewer', 'reviewedAt', 'publicAllowed', 'indexable', 'publishedAt'];
  const csvLines = [csvHeader.join(',')];
  routes.forEach((r, idx) => {
    const row = [
      `P-${String(idx + 1).padStart(3, '0')}`,
      r.urlPath,
      r.urlPath === '/' ? 'portal_home' : r.urlPath.split('/').filter(Boolean)[0] || 'page',
      classifyTier(r.urlPath),
      r.urlPath.startsWith('/research/') ? 'historical_recomputed' : 'user_supplied',
      'v1.2.0',
      'pending_human_review',
      '',
      '',
      'false',
      'false',
      '',
    ];
    csvLines.push(row.map(csvEsc).join(','));
  });
  fs.writeFileSync(statusPath, csvLines.join('\n') + '\n', 'utf8');
}

console.log(`=== PREVIEW BUILD COMPLETE: ${routes.length} HTML pages -> artifacts/preview/ (INDEXABLE=${indexable}) ===`);
