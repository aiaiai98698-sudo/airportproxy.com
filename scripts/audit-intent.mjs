#!/usr/bin/env node
/**
 * 搜索意图与关键词归属审计脚本 (scripts/audit-intent.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CSV_PATH = path.join(ROOT, 'KEYWORD-OWNERSHIP.csv');
const SITE_DIR = path.join(ROOT, 'artifacts', 'preview');

const lines = fs.readFileSync(CSV_PATH, 'utf8').trim().split('\n');
const headers = lines[0].split(',');
const rows = lines.slice(1).map((line) => {
  const cols = line.split(',');
  return Object.fromEntries(headers.map((h, i) => [h, (cols[i] || '').trim()]));
});

const errors = [];
const seenQuery = new Set();
const primaryByIntent = new Map();

for (const r of rows) {
  if (seenQuery.has(r.query)) {
    errors.push(`Duplicate keyword ownership entry: ${r.query}`);
  }
  seenQuery.add(r.query);

  if (r.action === 'keep_primary') {
    if (primaryByIntent.has(r.intentId) && primaryByIntent.get(r.intentId) !== r.canonicalUrl) {
      errors.push(`Intent cannibalization for ${r.intentId}: ${primaryByIntent.get(r.intentId)} vs ${r.canonicalUrl}`);
    }
    primaryByIntent.set(r.intentId, r.canonicalUrl);
  }

  // Verify target exists in preview build if built
  if (fs.existsSync(SITE_DIR)) {
    const clean = r.canonicalUrl.replace(/^\/|\/$/g, '');
    const targetFile = clean ? path.join(SITE_DIR, clean, 'index.html') : path.join(SITE_DIR, 'index.html');
    if (!fs.existsSync(targetFile)) {
      errors.push(`Canonical URL missing in built preview: ${r.canonicalUrl} (for keyword "${r.query}")`);
    }
  }
}

if (errors.length > 0) {
  console.error('INTENT AUDIT FAILED:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(`=== INTENT AUDIT PASSED: ${rows.length} primary/merged keywords checked, 0 cannibalization, 0 missing URLs ===`);
