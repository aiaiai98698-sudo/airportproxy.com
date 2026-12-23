#!/usr/bin/env node
/**
 * 全站技术 SEO 与发布前质量审计脚本 (scripts/audit-seo.mjs)
 * 逐页核查 Title、Description、H1、无重复 H2、无未解析 **、无 T00:00:00.000Z、
 * Canonical、JSON-LD、preview noindex、内链有效性、推广原始链接与零私有泄漏。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const siteConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'site-config.json'), 'utf8'));
const targetName = process.env.AUDIT_TARGET || (siteConfig.productionPublishAuthorized && fs.existsSync(path.join(ROOT, 'artifacts', 'release')) ? 'release' : 'preview');
const SITE_DIR = path.join(ROOT, 'artifacts', targetName);
const expectIndexable = process.env.INDEXABLE !== 'false' && Boolean(siteConfig.publicIndexingAuthorized);
const AUDIT_DIR = path.join(ROOT, 'private', 'audit');
fs.mkdirSync(AUDIT_DIR, { recursive: true });

if (!fs.existsSync(SITE_DIR)) {
  console.error(`artifacts/${targetName}/ missing. Run build first.`);
  process.exit(1);
}

function walkHtml(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(p, acc);
    else if (ent.name.endsWith('.html')) acc.push(p);
  }
  return acc;
}

const files = walkHtml(SITE_DIR).sort();
const existingPaths = new Set();
for (const f of files) {
  const rel = path.relative(SITE_DIR, f).split(path.sep).join('/');
  if (rel === 'index.html') existingPaths.add('/');
  else if (rel === '404.html') existingPaths.add('/404.html');
  else if (rel.endsWith('/index.html')) existingPaths.add('/' + rel.slice(0, -'index.html'.length));
}

const errors = [];
const warnings = [];
const titles = new Map();
let totalLinksChecked = 0;

for (const f of files) {
  const rel = path.relative(SITE_DIR, f).split(path.sep).join('/');
  const html = fs.readFileSync(f, 'utf8');
  const urlPath = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : '/' + rel.replace(/index\.html$/, '');

  // 1. Title
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim() || '';
  if (!title) errors.push(`[${urlPath}] Missing <title>`);
  else {
    if (titles.has(title)) warnings.push(`[${urlPath}] Duplicate title with ${titles.get(title)}: ${title}`);
    titles.set(title, urlPath);
  }

  // 2. Meta description
  const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1]?.trim() || '';
  if (!desc) errors.push(`[${urlPath}] Missing meta description`);

  // 3. Robots meta verification (public pages index, follow when authorized; 404 & /search/ always noindex)
  const robots = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1]?.trim() || '';
  const mustNoindex = !expectIndexable || urlPath === '/404.html' || urlPath.startsWith('/search');
  if (mustNoindex && !robots.includes('noindex')) {
    errors.push(`[${urlPath}] Expected noindex (got "${robots}")`);
  }
  if (!mustNoindex && robots !== 'index, follow') {
    errors.push(`[${urlPath}] Expected "index, follow" on public page (got "${robots}")`);
  }
  if (expectIndexable && html.includes('class="preview-bar"')) {
    errors.push(`[${urlPath}] Preview warning banner must not appear when public indexing is enabled`);
  }

  // 4. Canonical
  const canon = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1]?.trim() || '';
  if (!canon.startsWith('https://airportproxy.com/')) {
    errors.push(`[${urlPath}] Invalid canonical: ${canon}`);
  }

  // 5. Exactly 1 H1
  const h1s = [...html.matchAll(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi)];
  if (h1s.length !== 1) errors.push(`[${urlPath}] Expected 1 H1, found ${h1s.length}`);

  // 6. Zero duplicate H2 on same page
  const h2s = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
  const seenH2 = new Set();
  for (const h of h2s) {
    if (seenH2.has(h)) errors.push(`[${urlPath}] Duplicate H2: "${h}"`);
    seenH2.add(h);
  }

  // 7. JSON-LD valid JSON
  for (const jm of html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      JSON.parse(jm[1]);
    } catch (err) {
      errors.push(`[${urlPath}] Invalid JSON-LD: ${err.message}`);
    }
  }

  // 8. Check main body for unparsed **, ISO timestamp leakage, or private path leakage
  const mainBody = (html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');
  if (/\*\*[^*\n<]{2,60}\*\*/.test(mainBody)) {
    errors.push(`[${urlPath}] Unparsed markdown ** detected in rendered HTML`);
  }
  if (/T00:00:00\.000Z/.test(mainBody)) {
    errors.push(`[${urlPath}] Unformatted ISO timestamp T00:00:00.000Z detected`);
  }
  if (/\/Users\/[a-zA-Z0-9_-]+\//.test(html)) {
    errors.push(`[${urlPath}] Machine-local path /Users/... leaked into HTML`);
  }
  if (/private\/sources\//.test(html)) {
    errors.push(`[${urlPath}] Private source path leaked into public HTML`);
  }

  // 9. Check internal links resolve
  for (const lm of html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)(?:[#?][^"]*)?"/gi)) {
    const href = lm[1];
    if (href.startsWith('/assets/') || href.startsWith('/pagefind/')) continue;
    totalLinksChecked++;
    if (!existingPaths.has(href)) {
      errors.push(`[${urlPath}] Broken internal link: ${href}`);
    }
  }

  // 10. Check external links have noopener
  for (const am of html.matchAll(/<a\b([^>]*href="https?:\/\/[^"]*"[^>]*)>/gi)) {
    const attrs = am[1];
    if (attrs.includes('target="_blank"') && !attrs.includes('noopener')) {
      errors.push(`[${urlPath}] External target=_blank link missing noopener: ${attrs.slice(0, 100)}`);
    }
  }
}

// 11. Check robots.txt & sitemap.xml
const robotsTxt = fs.readFileSync(path.join(SITE_DIR, 'robots.txt'), 'utf8');
if (expectIndexable) {
  if (!robotsTxt.includes('Allow: /') || !robotsTxt.includes('Sitemap: https://airportproxy.com/sitemap.xml')) {
    errors.push('Production robots.txt must contain Allow: / and Sitemap: https://airportproxy.com/sitemap.xml');
  }
} else if (!robotsTxt.includes('Disallow: /')) {
  errors.push('Preview robots.txt must contain Disallow: /');
}
const sitemapXml = fs.readFileSync(path.join(SITE_DIR, 'sitemap.xml'), 'utf8');
if (sitemapXml.includes('/search/') || sitemapXml.includes('/404.html')) {
  errors.push('sitemap.xml must exclude /search/ and /404.html');
}

// 12. Verify Guangsuyun affiliate original URL attribute & live link preserved verbatim
const gsyHtml = fs.readFileSync(path.join(SITE_DIR, 'brands', 'guangsuyun', 'index.html'), 'utf8');
if (!gsyHtml.includes('data-affiliate-original-url="https://sahude.gsyvipaff.com/#/?code=keqgvT5Y"')) {
  errors.push('Guangsuyun page missing exact verbatim affiliate original URL metadata');
}
if (siteConfig.affiliatesEnabled) {
  if (!gsyHtml.includes('href="https://sahude.gsyvipaff.com/#/?code=keqgvT5Y"')) {
    errors.push('Guangsuyun page missing live verbatim affiliate href');
  }
  if (!gsyHtml.includes('rel="nofollow sponsored noopener"')) {
    errors.push('Guangsuyun page missing rel="nofollow sponsored noopener"');
  }
  if (!gsyHtml.includes('含推广链接，通过链接注册可能为本站带来佣金。')) {
    errors.push('Guangsuyun page missing required affiliate disclosure text');
  }
}

// 13. Scan built client JS/JSON bundles for machine-local paths or private/sources/ leaks
function walkAssets(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkAssets(p, acc);
    else if (ent.name.endsWith('.js') || ent.name.endsWith('.mjs') || ent.name.endsWith('.json')) acc.push(p);
  }
  return acc;
}
for (const af of walkAssets(SITE_DIR)) {
  const rel = path.relative(SITE_DIR, af).split(path.sep).join('/');
  const txt = fs.readFileSync(af, 'utf8');
  if (/\/Users\/[a-zA-Z0-9_-]+\//.test(txt)) {
    errors.push(`[${rel}] Machine-local path /Users/... leaked into built bundle`);
  }
  if (/private\/sources\//.test(txt)) {
    errors.push(`[${rel}] Private source path private/sources/ leaked into built bundle`);
  }
}

// 14. Check release .htaccess does not contain unconditional sitewide X-Robots-Tag: noindex
const htaccessPath = path.join(SITE_DIR, '.htaccess');
if (expectIndexable && fs.existsSync(htaccessPath)) {
  const ht = fs.readFileSync(htaccessPath, 'utf8');
  const strippedFilesBlocks = ht.replace(/<Files\b[\s\S]*?<\/Files>/gi, '');
  if (/^\s*Header\s+always\s+set\s+X-Robots-Tag\s+"noindex/im.test(strippedFilesBlocks)) {
    errors.push('[.htaccess] Unconditional sitewide X-Robots-Tag: noindex detected in indexable build');
  }
}

const report = {
  auditedAt: '2026-12-23',
  target: targetName,
  indexable: expectIndexable,
  pagesAudited: files.length,
  internalLinksChecked: totalLinksChecked,
  errorsCount: errors.length,
  warningsCount: warnings.length,
  status: errors.length === 0 ? 'PASS' : 'FAIL',
  errors,
  warnings,
};

fs.writeFileSync(path.join(AUDIT_DIR, 'seo-audit-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

if (errors.length > 0) {
  console.error(`SEO AUDIT FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 30)) console.error('  -', e);
  process.exit(1);
}

console.log(`=== SEO AUDIT PASSED: ${files.length} pages, ${totalLinksChecked} internal links, 0 errors, ${warnings.length} warnings ===`);
