export interface PerformanceRecord {
  recordId: string;
  brandId: string;
  brandName: string;
  displayOrder: number;
  region: string;
  latencyMs: number;
  downloadMbps: number;
  observedAt: string;
  timeWindow: string;
  sourceType: string;
  sourceFile?: string;
  verifiedAt: string | null;
  status: string;
}

export interface BrandRegionMatrixRow {
  brandId: string;
  brandName: string;
  displayOrder: number;
  regions: Record<string, { latencyMs: number; downloadMbps: number }>;
  ratiosVsHk: Record<string, number | null>;
  latencyDeltaVsHk: Record<string, number | null>;
}

export interface RegionSummaryStat {
  region: string;
  sampleCount: number;
  medianRatioVsHkPct: number;
  medianLatencyDeltaVsHkMs: number;
  medianDownloadMbps: number;
  medianLatencyMs: number;
  minDownloadMbps: number;
  maxDownloadMbps: number;
}

export interface DualRegionThresholdStat {
  regionA: string;
  regionB: string;
  thresholdMbps: number;
  passingCount: number;
  totalBrands: number;
  passingBrandIds: string[];
}

export interface RegionStudyResult {
  studyId: string;
  title: string;
  observedAt: string;
  timeWindow: string;
  sourceNote: string;
  baseRegion: string;
  brandCount: number;
  recordCount: number;
  regionsOrder: string[];
  regionStats: RegionSummaryStat[];
  dualRegion300Mbps: DualRegionThresholdStat[];
  brandMatrix: BrandRegionMatrixRow[];
  limitations: string[];
}

export const REGIONS_ORDER = ['香港', '台湾', '新加坡', '日本', '美国'] as const;

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function median(values: number[]): number {
  if (values.length === 0) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

export function computeDualRegionThreshold(
  brandMatrix: BrandRegionMatrixRow[],
  regionA: string,
  regionB: string,
  thresholdMbps: number
): DualRegionThresholdStat {
  const passingBrandIds: string[] = [];
  for (const row of brandMatrix) {
    const a = row.regions[regionA];
    const b = row.regions[regionB];
    if (!a || !b) continue;
    if (Math.min(a.downloadMbps, b.downloadMbps) >= thresholdMbps) {
      passingBrandIds.push(row.brandId);
    }
  }
  return {
    regionA,
    regionB,
    thresholdMbps,
    passingCount: passingBrandIds.length,
    totalBrands: brandMatrix.length,
    passingBrandIds,
  };
}

export function computeRegionStudy(records: PerformanceRecord[], baseRegion = '香港'): RegionStudyResult {
  const byBrand = new Map<string, { brandId: string; brandName: string; displayOrder: number; regions: Record<string, { latencyMs: number; downloadMbps: number }> }>();

  for (const r of records) {
    if (r.observedAt !== '2026-10-19') continue;
    if (typeof r.downloadMbps !== 'number' || typeof r.latencyMs !== 'number') continue;
    let entry = byBrand.get(r.brandId);
    if (!entry) {
      entry = { brandId: r.brandId, brandName: r.brandName, displayOrder: r.displayOrder, regions: {} };
      byBrand.set(r.brandId, entry);
    }
    entry.regions[r.region] = { latencyMs: r.latencyMs, downloadMbps: r.downloadMbps };
  }

  // Inclusion rule: complete 5-region records on 2026-10-19 non-peak
  const completeBrands = [...byBrand.values()]
    .filter((b) => REGIONS_ORDER.every((reg) => Boolean(b.regions[reg])))
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const brandMatrix: BrandRegionMatrixRow[] = completeBrands.map((b) => {
    const base = b.regions[baseRegion];
    const ratiosVsHk: Record<string, number | null> = {};
    const latencyDeltaVsHk: Record<string, number | null> = {};
    for (const reg of REGIONS_ORDER) {
      const cur = b.regions[reg];
      ratiosVsHk[reg] = base && base.downloadMbps > 0 ? (cur.downloadMbps / base.downloadMbps) * 100 : null;
      latencyDeltaVsHk[reg] = base ? cur.latencyMs - base.latencyMs : null;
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

  const regionStats: RegionSummaryStat[] = REGIONS_ORDER.map((reg) => {
    const ratios = brandMatrix
      .map((row) => row.ratiosVsHk[reg])
      .filter((v): v is number => typeof v === 'number');
    const deltas = brandMatrix
      .map((row) => row.latencyDeltaVsHk[reg])
      .filter((v): v is number => typeof v === 'number');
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

  const dualRegion300Mbps: DualRegionThresholdStat[] = ['新加坡', '日本', '台湾', '美国'].map((other) =>
    computeDualRegionThreshold(brandMatrix, '香港', other, 300)
  );

  return {
    studyId: 'study-region-comparison-2026-10-19',
    title: '同一机场，不同地区的下载性能差多少？',
    observedAt: '2026-10-19',
    timeWindow: '非晚高峰',
    sourceNote: '用户提供的推广机场品牌清单 V2.2 历史文字测速资料（未附原始测速截图与完整环境记录）',
    baseRegion,
    brandCount: brandMatrix.length,
    recordCount: brandMatrix.length * REGIONS_ORDER.length,
    regionsOrder: [...REGIONS_ORDER],
    regionStats,
    dualRegion300Mbps,
    brandMatrix,
    limitations: [
      '缺少原始完整测试截图，仅为历史文字记录。',
      '缺少完整测试设备、本地运营商、测速服务器、时区及客户端版本记录。',
      '同品牌各地区记录具有相关性，且属于单日非晚高峰样本。',
      '不属于实际连续切换实验，不能证明线路独立冗余或预测故障时的实际切换效果。',
      '不能作为当前实时速度、晚高峰表现或稳定性排名依据。',
    ],
  };
}
