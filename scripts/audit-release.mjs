#!/usr/bin/env node
/**
 * 正式发布打包资格审查脚本 (scripts/audit-release.mjs)
 * 严格核查：1) 正式发布是否授权；2) 公开索引是否授权；3) CONTENT-STATUS.csv 中是否有真实人工批准公开页面。
 * 不满足条件时清晰标记 BLOCKED，绝不伪造空正式包宣称成功。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const AUDIT_DIR = path.join(ROOT, 'private', 'audit');
fs.mkdirSync(AUDIT_DIR, { recursive: true });

const siteConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'site-config.json'), 'utf8'));
const csvLines = fs.readFileSync(path.join(ROOT, 'CONTENT-STATUS.csv'), 'utf8').trim().split('\n');
const headers = csvLines[0].split(',');
const rows = csvLines.slice(1).map((l) => {
  const c = l.split(',');
  return Object.fromEntries(headers.map((h, i) => [h, (c[i] || '').trim()]));
});

const approvedPublicPages = rows.filter(
  (r) => r.reviewStatus === 'approved' && r.publicAllowed === 'true' && r.reviewer.length > 0
);

const blockReasons = [];
if (!siteConfig.productionPublishAuthorized) {
  blockReasons.push('正式发布未授权（productionPublishAuthorized: false）');
}
if (!siteConfig.publicIndexingAuthorized) {
  blockReasons.push('公开索引已关闭（publicIndexingAuthorized: false）');
}
if (approvedPublicPages.length === 0) {
  blockReasons.push(`经人工审核批准公开的页面数为 0（共 ${rows.length} 页处于 pending_human_review）`);
}

const eligibility = {
  checkedAt: '2026-12-23',
  releasePackagingStatus: blockReasons.length > 0 ? 'BLOCKED' : 'ELIGIBLE',
  productionPublishAuthorized: siteConfig.productionPublishAuthorized,
  publicIndexingAuthorized: siteConfig.publicIndexingAuthorized,
  affiliatesEnabled: siteConfig.affiliatesEnabled,
  totalPreviewPages: rows.length,
  approvedPublicPagesCount: approvedPublicPages.length,
  blockReasons,
  note: blockReasons.length === 0
    ? '已获站长正式发布与公开索引授权，可通过 npm run build:release 生成 artifacts/release/ 正式静态发布产物。'
    : '当前仅交付完整本地预览静态站（artifacts/preview/）与私有工程包，不生成空正式发布包。',
};

fs.writeFileSync(path.join(AUDIT_DIR, 'release-eligibility.json'), JSON.stringify(eligibility, null, 2) + '\n', 'utf8');

console.log('=== RELEASE ELIGIBILITY AUDIT ===');
console.log(`Status: ${eligibility.releasePackagingStatus}`);
for (const r of blockReasons) console.log(`  [BLOCKED] ${r}`);
