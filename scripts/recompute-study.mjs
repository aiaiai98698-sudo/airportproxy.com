#!/usr/bin/env node
/**
 * 同品牌地区性能对照研究复算脚本 (scripts/recompute-study.mjs)
 * 从 src/data/performance.json 读取 16 家品牌 × 5 地区 = 80 条 2026-10-19 非晚高峰历史记录，
 * 复算各地区下载速度比例中位数、相对延迟差值中位数与 300Mbps 双地区门槛达标数，
 * 输出至 src/data/study-region.json 与 private/reports/study-recompute-report.json。
 * 与前端共用相同数学定义，杜绝硬编码结论。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PERF_PATH = path.join(ROOT, 'src', 'data', 'performance.json');
const OUT_PATH = path.join(ROOT, 'src', 'data', 'study-region.json');
const REPORT_PATH = path.join(ROOT, 'private', 'reports', 'study-recompute-report.json');

const REGIONS_ORDER = ['香港', '台湾', '新加坡', '日本', '美国'];

function round2(n) {
  return Math.round(n * 100) / 100;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const records = JSON.parse(fs.readFileSync(PERF_PATH, 'utf8'));

// Group by brand
const byBrand = new Map();
for (const r of records) {
  if (r.observedAt !== '2026-10-19') continue;
  if (typeof r.downloadMbps !== 'number' || typeof r.latencyMs !== 'number') continue;
  if (!byBrand.has(r.brandId)) {
    byBrand.set(r.brandId, {
      brandId: r.brandId,
      brandName: r.brandName,
      displayOrder: r.displayOrder,
      regions: {},
    });
  }
  byBrand.get(r.brandId).regions[r.region] = {
    latencyMs: r.latencyMs,
    downloadMbps: r.downloadMbps,
  };
}

const completeBrands = [...byBrand.values()]
  .filter((b) => REGIONS_ORDER.every((reg) => Boolean(b.regions[reg])))
  .sort((a, b) => a.displayOrder - b.displayOrder);

const brandMatrix = completeBrands.map((b) => {
  const hk = b.regions['香港'];
  const ratiosVsHk = {};
  const latencyDeltaVsHk = {};
  for (const reg of REGIONS_ORDER) {
    const cur = b.regions[reg];
    ratiosVsHk[reg] = hk.downloadMbps > 0 ? (cur.downloadMbps / hk.downloadMbps) * 100 : null;
    latencyDeltaVsHk[reg] = cur.latencyMs - hk.latencyMs;
  }
  return {
    brandId: b.brandId,
    brandName: b.brandName,
    displayOrder: b.displayOrder,
    regions: b.regions,
    ratiosVsHk,
    latencyDeltaVsHk,
  };
});

const regionStats = REGIONS_ORDER.map((reg) => {
  const ratios = brandMatrix.map((row) => row.ratiosVsHk[reg]);
  const deltas = brandMatrix.map((row) => row.latencyDeltaVsHk[reg]);
  const downloads = brandMatrix.map((row) => row.regions[reg].downloadMbps);
  const latencies = brandMatrix.map((row) => row.regions[reg].latencyMs);
  return {
    region: reg,
    sampleCount: brandMatrix.length,
    medianRatioVsHkPct: round2(median(ratios)),
    medianLatencyDeltaVsHkMs: round2(median(deltas)),
    medianDownloadMbps: round2(median(downloads)),
    medianLatencyMs: round2(median(latencies)),
    minDownloadMbps: Math.min(...downloads),
    maxDownloadMbps: Math.max(...downloads),
  };
});

const dualRegion300Mbps = ['新加坡', '日本', '台湾', '美国'].map((other) => {
  const passingBrandIds = brandMatrix
    .filter((row) => Math.min(row.regions['香港'].downloadMbps, row.regions[other].downloadMbps) >= 300)
    .map((row) => row.brandId);
  return {
    regionA: '香港',
    regionB: other,
    thresholdMbps: 300,
    passingCount: passingBrandIds.length,
    totalBrands: brandMatrix.length,
    passingBrandIds,
  };
});

const study = {
  studyId: 'study-region-comparison-2026-10-19',
  title: '同一机场，不同地区的下载性能差多少？',
  observedAt: '2026-10-19',
  timeWindow: '非晚高峰',
  sourceNote: '用户提供的推广机场品牌清单 V2.2 各品牌 2026-10-19 非晚高峰历史文字测速资料',
  baseRegion: '香港',
  brandCount: brandMatrix.length,
  recordCount: brandMatrix.length * REGIONS_ORDER.length,
  regionsOrder: REGIONS_ORDER,
  regionStats,
  dualRegion300Mbps,
  brandMatrix,
  limitations: [
    '缺少原始完整测试截图，仅为历史文字记录。',
    '缺少完整测试设备、本地运营商、测速服务器、时区及客户端版本记录。',
    '同品牌各地区记录具有相关性，属于单日非晚高峰记录。',
    '不属于实际连续切换实验，不能证明线路独立冗余或预测故障时的实际切换效果。',
    '不能作为当前实时速度或稳定性排名依据。',
  ],
};

fs.writeFileSync(OUT_PATH, JSON.stringify(study, null, 2) + '\n', 'utf8');
fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
fs.writeFileSync(
  REPORT_PATH,
  JSON.stringify(
    {
      recomputedAt: '2026-12-22',
      brandCount: study.brandCount,
      recordCount: study.recordCount,
      regionStats: study.regionStats,
      dualRegion300Mbps: study.dualRegion300Mbps,
    },
    null,
    2
  ) + '\n',
  'utf8'
);

console.log('=== RESEARCH STUDY RECOMPUTED ===');
for (const s of study.regionStats) {
  console.log(`  ${s.region}: 比例中位数=${s.medianRatioVsHkPct}% | 延迟差中位数=${s.medianLatencyDeltaVsHkMs}ms | 下载中位数=${s.medianDownloadMbps}Mbps`);
}
for (const d of study.dualRegion300Mbps) {
  console.log(`  双地区>=300Mbps (${d.regionA}+${d.regionB}): ${d.passingCount}/${d.totalBrands}`);
}
