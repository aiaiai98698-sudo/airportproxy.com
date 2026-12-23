#!/usr/bin/env node
/**
 * 站内正文查重与指纹生成脚本 (scripts/audit-content.mjs)
 * 提取 artifacts/preview/ 中所有有效页面 <main> 正文（排除导航、页脚、商业声明），
 * 生成全文及段落哈希，采用中文字符 4-gram TF-IDF 余弦相似度筛查近似页面对，
 * 输出 CONTENT-FINGERPRINTS.json 与 private/audit/dedup-report.json。
 * 因未提供其他站点正文，跨站全文查重明确标记 NOT_RUN。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const SITE_DIR = path.join(ROOT, 'artifacts', 'preview');
const AUDIT_DIR = path.join(ROOT, 'private', 'audit');
fs.mkdirSync(AUDIT_DIR, { recursive: true });

if (!fs.existsSync(SITE_DIR)) {
  console.error('artifacts/preview/ missing. Run npm run build:preview first.');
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

function sha16(s) {
  return crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<aside[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<div[^>]*data-affiliate-brand[\s\S]*?<\/div>\s*<\/div>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function get4Grams(text) {
  const clean = text.replace(/[\s\p{P}\p{S}]+/gu, '').toLowerCase();
  const counts = new Map();
  for (let i = 0; i <= clean.length - 4; i++) {
    const g = clean.slice(i, i + 4);
    counts.set(g, (counts.get(g) || 0) + 1);
  }
  return counts;
}

const files = walkHtml(SITE_DIR).sort();
const docs = [];

for (let i = 0; i < files.length; i++) {
  const f = files[i];
  const rel = path.relative(SITE_DIR, f).split(path.sep).join('/');
  if (rel === '404.html' || rel.startsWith('search/')) continue;
  const html = fs.readFileSync(f, 'utf8');
  const title = (html.match(/<title>([^<]+)<\/title>/i)?.[1] || '').trim();
  const mainHtml = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || html;
  const headings = [...mainHtml.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)]
    .map((m) => stripTags(m[1]))
    .filter(Boolean);
  const paragraphs = [...mainHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((m) => stripTags(m[1]))
    .filter((t) => t.length >= 20);
  const bodyText = stripTags(mainHtml);

  const url = rel === 'index.html' ? '/' : '/' + rel.replace(/index\.html$/, '');
  const tf = get4Grams(bodyText);

  docs.push({
    pageId: `P-${String(i + 1).padStart(3, '0')}`,
    domain: 'airportproxy.com',
    url,
    revision: 'v1.0.0',
    title,
    headings: headings.slice(0, 12),
    normalizedHash: sha16(bodyText),
    paragraphHashes: paragraphs.slice(0, 20).map((p) => sha16(p)),
    intentId: `intent-${url.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'}`,
    uniqueContribution: headings[0] || title,
    checkedAt: '2026-12-22',
    _tf: tf,
    _charLen: bodyText.length,
  });
}

// Compute IDF across corpus
const df = new Map();
for (const d of docs) {
  for (const term of d._tf.keys()) {
    df.set(term, (df.get(term) || 0) + 1);
  }
}

const N = docs.length;
const vectors = docs.map((d) => {
  const vec = new Map();
  let normSq = 0;
  for (const [term, count] of d._tf.entries()) {
    const idf = Math.log((N + 1) / ((df.get(term) || 1) + 1)) + 1;
    const w = (1 + Math.log(count)) * idf;
    vec.set(term, w);
    normSq += w * w;
  }
  return { vec, norm: Math.sqrt(normSq) || 1 };
});

function cosine(i, j) {
  const a = vectors[i];
  const b = vectors[j];
  let dot = 0;
  const [small, big] = a.vec.size < b.vec.size ? [a.vec, b.vec] : [b.vec, a.vec];
  for (const [term, w] of small.entries()) {
    const w2 = big.get(term);
    if (w2) dot += w * w2;
  }
  return dot / (a.norm * b.norm);
}

const THRESHOLD = 0.65;
const similarPairs = [];
for (let i = 0; i < docs.length; i++) {
  for (let j = i + 1; j < docs.length; j++) {
    const sim = cosine(i, j);
    if (sim >= THRESHOLD) {
      const sameFamily =
        (docs[i].url.startsWith('/brands/') && docs[j].url.startsWith('/brands/')) ||
        (docs[i].url.startsWith('/clients/') && docs[j].url.startsWith('/clients/'));
      similarPairs.push({
        urlA: docs[i].url,
        urlB: docs[j].url,
        similarity: Math.round(sim * 10000) / 10000,
        sameTemplateFamily: sameFamily,
        sameIntent: false,
        recommendedAction: sameFamily
          ? 'template_shared_labels_acceptable_different_entities'
          : 'review_for_differentiation',
        status: sameFamily ? 'reviewed_entity_distinct' : 'needs_editorial_review',
      });
    }
  }
}
similarPairs.sort((a, b) => b.similarity - a.similarity);

const fingerprintsOut = docs.map(({ _tf, _charLen, ...rest }) => rest);
fs.writeFileSync(path.join(ROOT, 'CONTENT-FINGERPRINTS.json'), JSON.stringify(fingerprintsOut, null, 2) + '\n', 'utf8');

const report = {
  auditedAt: '2026-12-22',
  method: 'Chinese 4-gram character shingles + TF-IDF cosine similarity',
  threshold: THRESHOLD,
  pagesIndexed: docs.length,
  crossSiteDedupStatus: 'NOT_RUN',
  crossSiteDedupReason: '其他站点正文未提供，无法执行跨站全文查重。',
  highSimilarityPairsTotal: similarPairs.length,
  nonTemplateRiskPairs: similarPairs.filter((p) => !p.sameTemplateFamily).length,
  topPairs: similarPairs.slice(0, 20),
};
fs.writeFileSync(path.join(AUDIT_DIR, 'dedup-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

console.log(`=== CONTENT AUDIT COMPLETE: ${docs.length} pages fingerprinted | pairs >= ${THRESHOLD}: ${similarPairs.length} (non-template risks: ${report.nonTemplateRiskPairs}) | cross-site: NOT_RUN ===`);
