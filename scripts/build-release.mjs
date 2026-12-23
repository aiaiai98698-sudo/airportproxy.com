#!/usr/bin/env node
/**
 * 隔离正式发布构建脚本 (scripts/build-release.mjs)
 * 严格校验：
 * 1) site-config.json 中 productionPublishAuthorized === true
 * 2) CONTENT-STATUS.csv 中至少存在 1 条真实人工审核通过（reviewStatus=approved, publicAllowed=true, reviewer非空）的页面
 * 3) 仅保留经批准公开的页面至 artifacts/release/，独立运行正式 Pagefind 索引，
 *    并根据 publicIndexingAuthorized 输出真实 robots.txt 与正式 sitemap.xml。
 * 不满足条件时严格返回 BLOCKED 且不产出空正式包。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'artifacts', 'release');
const siteConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'site-config.json'), 'utf8'));
const csvLines = fs.readFileSync(path.join(ROOT, 'CONTENT-STATUS.csv'), 'utf8').trim().split('\n');
const headers = csvLines[0].split(',');
const rows = csvLines.slice(1).map((l) => {
  const c = l.split(',');
  return Object.fromEntries(headers.map((h, i) => [h, (c[i] || '').trim()]));
});

const approved = rows.filter(
  (r) => r.reviewStatus === 'approved' && r.publicAllowed === 'true' && r.reviewer.length > 0
);

if (!siteConfig.productionPublishAuthorized || approved.length === 0) {
  console.error('=== RELEASE BUILD BLOCKED ===');
  if (!siteConfig.productionPublishAuthorized) {
    console.error('  - productionPublishAuthorized is false (正式发布未授权)');
  }
  if (approved.length === 0) {
    console.error(`  - 0 human-approved public pages in CONTENT-STATUS.csv (${rows.length} pending_human_review)`);
  }
  console.error('No release bundle was created. Use npm run build:preview for local preview.');
  process.exit(2);
}

const indexable = Boolean(siteConfig.publicIndexingAuthorized && process.env.INDEXABLE !== 'false');
fs.rmSync(OUT_DIR, { recursive: true, force: true });

execSync('npx astro build', {
  cwd: ROOT,
  stdio: 'inherit',
  env: {
    ...process.env,
    BUILD_TARGET: 'release',
    INDEXABLE: indexable ? 'true' : 'false',
  },
});

// Prune any HTML page not explicitly approved in CONTENT-STATUS.csv (except 404.html)
const approvedSet = new Set(approved.map((r) => r.url));
approvedSet.add('/404.html');

function walkHtml(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(p, acc);
    else if (ent.name.endsWith('.html')) acc.push(p);
  }
  return acc;
}

for (const f of walkHtml(OUT_DIR)) {
  const rel = path.relative(OUT_DIR, f).split(path.sep).join('/');
  const u = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : '/' + rel.replace(/index\.html$/, '');
  if (!approvedSet.has(u)) {
    fs.rmSync(f, { force: true });
  }
}

// Write release robots.txt
const robotsContent = indexable
  ? `User-agent: *\nAllow: /\n\nSitemap: https://airportproxy.com/sitemap.xml\n`
  : `User-agent: *\nDisallow: /\n`;
fs.writeFileSync(path.join(OUT_DIR, 'robots.txt'), robotsContent, 'utf8');

// Write release sitemap.xml (approved & indexable pages only, excluding /search/ and /404.html)
// Extract each page's actual content modification date from built HTML (JSON-LD dateModified or <time datetime>)
function extractPageLastmod(urlPath) {
  const filePath = urlPath === '/'
    ? path.join(OUT_DIR, 'index.html')
    : path.join(OUT_DIR, urlPath.replace(/^\//, ''), 'index.html');
  if (fs.existsSync(filePath)) {
    const html = fs.readFileSync(filePath, 'utf8');
    const jsonLdMod = html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})"/)?.[1];
    if (jsonLdMod) return jsonLdMod;
    const timeMod = html.match(/<time\s+datetime="(\d{4}-\d{2}-\d{2})">/)?.[1];
    if (timeMod) return timeMod;
  }
  return '2026-12-22';
}

const indexableUrls = approved.filter(
  (r) => r.indexable === 'true' && r.url !== '/404.html' && !r.url.startsWith('/search')
);
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexableUrls
  .map(
    (r) => `  <url>
    <loc>https://airportproxy.com${r.url}</loc>
    <lastmod>${extractPageLastmod(r.url)}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

// Copy Apache .htaccess into release output with safety check against sitewide noindex
const htaccessSrc = path.join(ROOT, 'deploy', 'apache', '.htaccess');
if (fs.existsSync(htaccessSrc)) {
  const htContent = fs.readFileSync(htaccessSrc, 'utf8');
  const strippedFilesBlocks = htContent.replace(/<Files\b[\s\S]*?<\/Files>/gi, '');
  if (indexable && /^\s*Header\s+always\s+set\s+X-Robots-Tag\s+"noindex/im.test(strippedFilesBlocks)) {
    console.error('Refusing to copy deploy/apache/.htaccess: unconditional sitewide X-Robots-Tag noindex detected in indexable release build!');
    process.exit(1);
  }
  fs.copyFileSync(htaccessSrc, path.join(OUT_DIR, '.htaccess'));
}

// Build isolated production Pagefind index strictly from approved HTML
execSync('npx pagefind --site artifacts/release --output-subdir pagefind --force-language zh-cn', {
  cwd: ROOT,
  stdio: 'inherit',
});

console.log(`=== RELEASE BUILD COMPLETE: ${approved.length} approved pages (${indexableUrls.length} indexable in sitemap.xml) -> artifacts/release/ (INDEXABLE=${indexable}) ===`);
