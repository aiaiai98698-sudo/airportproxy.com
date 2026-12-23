#!/usr/bin/env node
/**
 * 可手动运行的定期周检脚本 (scripts/maintenance-check.mjs)
 * 不擅自启动远程定时任务，不自动批量发文，无实质内容变化不刷新 lastmod。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'brands.json'), 'utf8'));
const affiliates = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'affiliates.json'), 'utf8'));
const aiTools = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'ai-tools.json'), 'utf8'));
const clients = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'clients.json'), 'utf8'));

const report = {
  checkedAt: '2026-12-22',
  gscIntegrationStatus: 'NOT_CONNECTED',
  bingWebmasterIntegrationStatus: 'NOT_CONNECTED',
  schedules: [
    { cadence: '每周', target: '优惠码与推广入口核验', count: affiliates.length, pendingCount: affiliates.filter((a) => a.linkValidity !== 'verified').length },
    { cadence: '每周至每月', target: '品牌套餐与首付核对', count: brands.length, pendingCount: brands.filter((b) => b.availabilityStatus !== 'verified').length },
    { cadence: '每两周', target: '客户端与 AI 工具版本复核', count: clients.length + aiTools.length, pendingCount: clients.length + aiTools.length },
    { cadence: '每月', target: '34 家品牌运营状态与历史归档复核', count: brands.length, historicalCount: brands.filter((b) => b.isHistoricalArchive).length },
    { cadence: '每季度', target: '核心接入与故障排查教程复核', count: 10 },
    { cadence: '每半年', target: '协议与线路基础知识复核', count: 3 },
  ],
  malformedOrMultiCandidateLinks: affiliates
    .filter((a) => a.linkValidity === 'invalid_format' || a.linkValidity === 'multi_candidate')
    .map((a) => ({ brandId: a.brandId, brandName: a.brandName, status: a.linkValidity, candidateCount: a.candidateUrls.length })),
};

fs.mkdirSync(path.join(ROOT, 'private', 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'private', 'reports', 'maintenance-check.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

console.log('=== MAINTENANCE CHECK COMPLETE ===');
console.log(`GSC: ${report.gscIntegrationStatus} | Bing Webmaster: ${report.bingWebmasterIntegrationStatus}`);
console.log(`Pending affiliate verifications: ${affiliates.filter((a) => a.linkValidity !== 'verified').length}/${affiliates.length}`);
console.log(`Malformed/Multi-candidate links flagged: ${report.malformedOrMultiCandidateLinks.length}`);
