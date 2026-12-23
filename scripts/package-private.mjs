#!/usr/bin/env node
/**
 * 私有工程交付 ZIP 打包脚本 (scripts/package-private.mjs)
 * 严格排除：node_modules/、.astro/、private/sources/（原始未授权公开发布 TXT）、
 * .DS_Store、*.log、.env*、artifacts/release/、artifacts/private-delivery/。
 * 保留：完整源码、锁文件、结构化数据、脚本、测试、文档、Apache 配置、预览静态站与浏览器验收截图。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'artifacts', 'private-delivery');
const ZIP_PATH = path.join(OUT_DIR, 'airportproxy-engineering-delivery.zip');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.rmSync(ZIP_PATH, { force: true });

// Ensure no machine-local paths in key markdown/json files before packaging
const checkFiles = ['README.md', 'PROJECT.md', 'SITE-DNA.md', 'DECISIONS.md', 'DATA-AUDIT.md', 'ACCEPTANCE.md', 'HANDOFF.md'];
for (const cf of checkFiles) {
  const full = path.join(ROOT, cf);
  if (fs.existsSync(full)) {
    const txt = fs.readFileSync(full, 'utf8');
    if (/\/Users\/[a-zA-Z0-9_-]+\//.test(txt)) {
      console.error(`Refusing to package: machine-local path /Users/... detected in ${cf}`);
      process.exit(1);
    }
  }
}

const excludes = [
  'node_modules/*',
  '.astro/*',
  'private/sources/*',
  'artifacts/release/*',
  'artifacts/private-delivery/*',
  '*.DS_Store',
  '.DS_Store',
  '*/.DS_Store',
  '*.log',
  '.env',
  '.env.*',
  'playwright-report/*',
  'test-results/*',
];

const exArgs = excludes.map((e) => `-x "${e}"`).join(' ');
execSync(`zip -r -q "${ZIP_PATH}" . ${exArgs}`, { cwd: ROOT, stdio: 'inherit' });

// Verify zip contents do not contain excluded directories
const listing = execSync(`unzip -l "${ZIP_PATH}"`, { cwd: ROOT, encoding: 'utf8' });
for (const forbidden of ['node_modules/', 'private/sources/', '.env']) {
  if (listing.includes(forbidden)) {
    console.error(`Forbidden entry found in ZIP: ${forbidden}`);
    process.exit(1);
  }
}

const sizeBytes = fs.statSync(ZIP_PATH).size;
console.log(`=== PRIVATE DELIVERY ZIP CREATED: artifacts/private-delivery/airportproxy-engineering-delivery.zip (${(sizeBytes / 1024 / 1024).toFixed(2)} MB) ===`);
