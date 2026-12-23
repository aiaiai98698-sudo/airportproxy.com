#!/usr/bin/env node
/**
 * 预览站 Pagefind 独立索引构建脚本 (scripts/search-preview.mjs)
 * 仅索引 artifacts/preview/，与正式索引完全隔离，并核查无私有标记泄漏。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const SITE_DIR = path.join(ROOT, 'artifacts', 'preview');
const PF_DIR = path.join(SITE_DIR, 'pagefind');

if (!fs.existsSync(SITE_DIR)) {
  console.error('artifacts/preview/ not found. Run npm run build:preview first.');
  process.exit(1);
}

execSync('npx pagefind --site artifacts/preview --output-subdir pagefind --force-language zh-cn', {
  cwd: ROOT,
  stdio: 'inherit',
});

// Verify Pagefind outputs and check zero private leakage
const pfFiles = fs.readdirSync(PF_DIR);
if (!pfFiles.includes('pagefind.js')) {
  console.error('Missing pagefind.js in artifacts/preview/pagefind');
  process.exit(1);
}

// Verify zero /Users/ or private/sources strings inside pagefind artifacts
for (const f of pfFiles) {
  const full = path.join(PF_DIR, f);
  if (fs.statSync(full).isDirectory()) continue;
  const buf = fs.readFileSync(full);
  const txt = buf.toString('utf8');
  if (txt.includes('/Users/') || txt.includes('private/sources/')) {
    console.error(`Private marker leaked into Pagefind artifact: ${f}`);
    process.exit(1);
  }
}

console.log(`=== PREVIEW PAGEFIND INDEX READY (${pfFiles.length} root files in artifacts/preview/pagefind/) ===`);
