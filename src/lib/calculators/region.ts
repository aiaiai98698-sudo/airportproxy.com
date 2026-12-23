import type { PerformanceRecord } from '../research/study';
import { round2 } from '../research/study';

export interface RegionComparisonResult {
  status: 'ok' | 'no_data' | 'invalid_input';
  errorMessage: string | null;
  brandId: string;
  brandName: string | null;
  baseRegion: string;
  targetRegion: string;
  thresholdMbps: number;
  baseRecord: { latencyMs: number; downloadMbps: number } | null;
  targetRecord: { latencyMs: number; downloadMbps: number } | null;
  downloadDiffMbps: number | null;
  downloadRatioPct: number | null;
  latencyDiffMs: number | null;
  minDualDownloadMbps: number | null;
  meetsThreshold: boolean | null;
  observedAt: string | null;
  timeWindow: string | null;
  caveat: string;
}

export function compareRegions(
  records: PerformanceRecord[],
  brandId: string,
  baseRegion: string,
  targetRegion: string,
  thresholdMbps = 300
): RegionComparisonResult {
  const caveat = '仅基于 2026-10-19 非晚高峰历史文字资料复算，不代表实时可用性、晚高峰表现或故障切换冗余。';

  if (!brandId || !baseRegion || !targetRegion) {
    return {
      status: 'invalid_input',
      errorMessage: '请完整选择品牌、基准地区与对照地区。',
      brandId,
      brandName: null,
      baseRegion,
      targetRegion,
      thresholdMbps,
      baseRecord: null,
      targetRecord: null,
      downloadDiffMbps: null,
      downloadRatioPct: null,
      latencyDiffMs: null,
      minDualDownloadMbps: null,
      meetsThreshold: null,
      observedAt: null,
      timeWindow: null,
      caveat,
    };
  }

  if (typeof thresholdMbps !== 'number' || Number.isNaN(thresholdMbps) || thresholdMbps < 0 || thresholdMbps > 100000) {
    return {
      status: 'invalid_input',
      errorMessage: '下载门槛须为 0 至 100000 Mbps 之间的有效数值。',
      brandId,
      brandName: null,
      baseRegion,
      targetRegion,
      thresholdMbps,
      baseRecord: null,
      targetRecord: null,
      downloadDiffMbps: null,
      downloadRatioPct: null,
      latencyDiffMs: null,
      minDualDownloadMbps: null,
      meetsThreshold: null,
      observedAt: null,
      timeWindow: null,
      caveat,
    };
  }

  const base = records.find((r) => r.brandId === brandId && r.region === baseRegion) || null;
  const target = records.find((r) => r.brandId === brandId && r.region === targetRegion) || null;

  if (!base || !target) {
    return {
      status: 'no_data',
      errorMessage: '缺少所选品牌或地区的历史性能记录，显示无数据（不以 0 填补）。',
      brandId,
      brandName: base?.brandName || target?.brandName || null,
      baseRegion,
      targetRegion,
      thresholdMbps,
      baseRecord: base ? { latencyMs: base.latencyMs, downloadMbps: base.downloadMbps } : null,
      targetRecord: target ? { latencyMs: target.latencyMs, downloadMbps: target.downloadMbps } : null,
      downloadDiffMbps: null,
      downloadRatioPct: null,
      latencyDiffMs: null,
      minDualDownloadMbps: null,
      meetsThreshold: null,
      observedAt: base?.observedAt || target?.observedAt || null,
      timeWindow: base?.timeWindow || target?.timeWindow || null,
      caveat,
    };
  }

  const downloadDiffMbps = round2(target.downloadMbps - base.downloadMbps);
  const latencyDiffMs = round2(target.latencyMs - base.latencyMs);
  const downloadRatioPct = base.downloadMbps > 0 ? round2((target.downloadMbps / base.downloadMbps) * 100) : null;
  const minDualDownloadMbps = Math.min(base.downloadMbps, target.downloadMbps);
  const meetsThreshold = minDualDownloadMbps >= thresholdMbps;

  return {
    status: 'ok',
    errorMessage: null,
    brandId,
    brandName: base.brandName,
    baseRegion,
    targetRegion,
    thresholdMbps,
    baseRecord: { latencyMs: base.latencyMs, downloadMbps: base.downloadMbps },
    targetRecord: { latencyMs: target.latencyMs, downloadMbps: target.downloadMbps },
    downloadDiffMbps,
    downloadRatioPct,
    latencyDiffMs,
    minDualDownloadMbps,
    meetsThreshold,
    observedAt: base.observedAt,
    timeWindow: base.timeWindow,
    caveat,
  };
}
