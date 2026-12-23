import { describe, it, expect } from 'vitest';
import brands from '../src/data/brands.json';
import plans from '../src/data/plans.json';
import performance from '../src/data/performance.json';
import clients from '../src/data/clients.json';
import affiliates from '../src/data/affiliates.json';
import aiTools from '../src/data/ai-tools.json';
import aiDrama from '../src/data/ai-short-drama.json';
import freeResources from '../src/data/free-resources.json';
import softwareTasks from '../src/data/software-tasks.json';
import { computeRegionStudy } from '../src/lib/research/study';
import { runAccessCheck } from '../src/lib/compatibility/engine';
import { compareRegions } from '../src/lib/calculators/region';
import { matchPlans, calculateTraffic } from '../src/lib/calculators/plans';
import { calculateDramaCost } from '../src/lib/calculators/drama-cost';

describe('1. Unified Data Integrity & Source Counts', () => {
  it('imports exact counts across all authorized sources', () => {
    expect(brands).toHaveLength(34);
    expect(plans).toHaveLength(231);
    expect(performance).toHaveLength(80);
    expect(clients).toHaveLength(28);
    expect(aiTools).toHaveLength(45);
    expect(aiDrama).toHaveLength(40);
    expect(freeResources).toHaveLength(48);
    expect(softwareTasks).toHaveLength(50);
    expect(new Set(softwareTasks.map((t) => t.primaryEntityId)).size).toBe(48);
  });

  it('preserves exact affiliate URLs verbatim and keeps missing/historical brands disabled', () => {
    const gsy = affiliates.find((a) => a.brandId === 'guangsuyun');
    expect(gsy?.originalUrl).toBe('https://sahude.gsyvipaff.com/#/?code=keqgvT5Y');
    expect(gsy?.enabled).toBe(true);
    const historicalIds = new Set(brands.filter((b) => b.isHistoricalArchive).map((b) => b.brandId));
    for (const a of affiliates) {
      if (!a.originalUrl || historicalIds.has(a.brandId)) {
        expect(a.enabled).toBe(false);
      }
    }
    expect(affiliates.filter((a) => a.enabled).length).toBe(29);
  });
});

describe('2. Region Performance Study Exact Recomputation', () => {
  const study = computeRegionStudy(performance);

  it('reproduces exact median ratios and latency deltas for 16 brands x 5 regions', () => {
    expect(study.brandCount).toBe(16);
    expect(study.recordCount).toBe(80);
    const byReg = Object.fromEntries(study.regionStats.map((s) => [s.region, s]));
    expect(byReg['香港'].medianRatioVsHkPct).toBe(100);
    expect(byReg['新加坡'].medianRatioVsHkPct).toBe(81.45);
    expect(byReg['日本'].medianRatioVsHkPct).toBe(27.09);
    expect(byReg['台湾'].medianRatioVsHkPct).toBe(21.8);
    expect(byReg['美国'].medianRatioVsHkPct).toBe(3.51);

    expect(byReg['台湾'].medianLatencyDeltaVsHkMs).toBe(15);
    expect(byReg['新加坡'].medianLatencyDeltaVsHkMs).toBe(19);
    expect(byReg['日本'].medianLatencyDeltaVsHkMs).toBe(30.5);
    expect(byReg['美国'].medianLatencyDeltaVsHkMs).toBe(121.5);
  });

  it('computes exact dual-region 300Mbps threshold pass counts', () => {
    const byOther = Object.fromEntries(study.dualRegion300Mbps.map((d) => [d.regionB, d.passingCount]));
    expect(byOther['新加坡']).toBe(15);
    expect(byOther['日本']).toBe(0);
    expect(byOther['台湾']).toBe(0);
    expect(byOther['美国']).toBe(0);
  });
});

describe('3. Region Comparison Calculator (Swap, Same, Zero Base, Missing)', () => {
  it('computes Guangsuyun HK vs SG and reverses cleanly when swapped', () => {
    const fwd = compareRegions(performance, 'guangsuyun', '香港', '新加坡', 300);
    expect(fwd.status).toBe('ok');
    expect(fwd.downloadRatioPct).toBe(73.16);
    expect(fwd.downloadDiffMbps).toBe(-142);
    expect(fwd.latencyDiffMs).toBe(24);
    expect(fwd.meetsThreshold).toBe(true);

    const rev = compareRegions(performance, 'guangsuyun', '新加坡', '香港', 300);
    expect(rev.status).toBe('ok');
    expect(rev.downloadDiffMbps).toBe(142);
    expect(rev.latencyDiffMs).toBe(-24);
    expect(rev.downloadRatioPct).toBe(136.69);
  });

  it('handles same region, missing brand records, and zero base download safely', () => {
    const same = compareRegions(performance, 'guangsuyun', '香港', '香港', 300);
    expect(same.downloadDiffMbps).toBe(0);
    expect(same.latencyDiffMs).toBe(0);
    expect(same.downloadRatioPct).toBe(100);

    const missing = compareRegions(performance, 'dalaoyun', '香港', '新加坡', 300);
    expect(missing.status).toBe('no_data');

    const zeroBase = compareRegions(
      [
        { ...performance[0], brandId: 'zero-test', region: '香港', downloadMbps: 0, latencyMs: 20 },
        { ...performance[0], brandId: 'zero-test', region: '新加坡', downloadMbps: 100, latencyMs: 40 },
      ],
      'zero-test',
      '香港',
      '新加坡',
      300
    );
    expect(zeroBase.status).toBe('ok');
    expect(zeroBase.downloadRatioPct).toBeNull();
  });
});

describe('4. Six-Layer Proxy Access & Compatibility Checker', () => {
  it('normal case: Windows + Clash Verge Rev documents client platform while keeping brand/format pending', () => {
    const res = runAccessCheck(
      {
        os: 'windows',
        osVersion: 'Windows 11',
        architecture: 'x64',
        clientId: 'clash-verge-rev',
        subscriptionFormat: 'clash_yaml',
        brandId: 'guangsuyun',
      },
      clients,
      brands,
      plans
    );
    expect(res.valid).toBe(true);
    expect(res.steps[1].status).toBe('needs_verification'); // client version not provided -> never overclaims
    expect(res.steps[2].status).toBe('documented');
    expect(res.overallStatus).toBe('needs_verification');
  });

  it('platform mismatch: Windows + v2rayNG returns incompatible, never confirmed Windows support', () => {
    const res = runAccessCheck(
      {
        os: 'windows',
        osVersion: 'Windows 11',
        architecture: 'x64',
        clientId: 'v2rayng',
        subscriptionFormat: 'v2ray_uri',
        brandId: 'guangsuyun',
      },
      clients,
      brands,
      plans
    );
    expect(res.valid).toBe(true);
    expect(res.steps[1].status).toBe('incompatible');
    expect(res.overallStatus).toBe('incompatible');
    expect(res.steps[1].summary).toContain('平台暂无支持依据');
  });

  it('unknown case: Windows + Clash Verge Rev + unknown + guangsuyun flags missing format & plan conditions', () => {
    const res = runAccessCheck(
      {
        os: 'windows',
        clientId: 'clash-verge-rev',
        subscriptionFormat: 'unknown',
        brandId: 'guangsuyun',
      },
      clients,
      brands,
      plans
    );
    expect(res.valid).toBe(true);
    expect(res.overallStatus).toBe('needs_verification');
    expect(res.missingConfirmations.length).toBeGreaterThan(0);
  });

  it('boundary cases: historical brand & no brand distinguish unknown vs unsupported', () => {
    const hist = runAccessCheck(
      {
        os: 'windows',
        clientId: 'clash-verge-rev',
        subscriptionFormat: 'unknown',
        brandId: 'lingdongcloud',
      },
      clients,
      brands,
      plans
    );
    expect(hist.valid).toBe(true);
    expect(hist.steps[3].status).toBe('historical');
    expect(hist.overallStatus).toBe('historical');

    const noBrand = runAccessCheck(
      {
        os: 'macos',
        architecture: '未知架构',
        clientId: 'none',
        subscriptionFormat: 'unknown',
        brandId: 'none',
      },
      clients,
      brands,
      plans
    );
    expect(noBrand.valid).toBe(true);
    expect(noBrand.steps[1].status).toBe('no_data');
    expect(noBrand.steps[3].status).toBe('no_data');
  });

  it('error cases: illegal OS, invalid entity IDs, and conflicting brand/plan reject cleanly', () => {
    const badOs = runAccessCheck(
      { os: 'msdos', clientId: 'clash-verge-rev', subscriptionFormat: 'unknown', brandId: 'guangsuyun' },
      clients,
      brands,
      plans
    );
    expect(badOs.valid).toBe(false);
    expect(badOs.overallStatus).toBe('invalid_input');

    const badClient = runAccessCheck(
      { os: 'windows', clientId: 'nonexistent-client', subscriptionFormat: 'unknown', brandId: 'guangsuyun' },
      clients,
      brands,
      plans
    );
    expect(badClient.valid).toBe(false);

    const twilightPlan = plans.find((p) => p.brandId === 'twilight')!;
    const conflictPlan = runAccessCheck(
      {
        os: 'windows',
        clientId: 'clash-verge-rev',
        subscriptionFormat: 'unknown',
        brandId: 'guangsuyun',
        planId: twilightPlan.planId,
      },
      clients,
      brands,
      plans
    );
    expect(conflictPlan.valid).toBe(false);
    expect(conflictPlan.errorMessage).toContain('字段冲突');
  });
});

describe('5. Budget Matcher, Traffic Multiplier & Drama Cost Calculators', () => {
  it('never matches 99元 annual plan to a 10元 cash budget', () => {
    const res = matchPlans(plans, {
      maxFirstPayment: 10,
      billingCycle: 'all',
      minMonthlyTrafficGb: 0,
    });
    expect(res.valid).toBe(true);
    expect(res.matchedCurrentRecords.some((p) => p.brandId === 'guangsuyun' && p.firstPayment === 99)).toBe(false);
    expect(res.matchedCurrentRecords.every((p) => (p.firstPayment ?? 999) <= 10)).toBe(true);
  });

  it('never matches 247GB onetime pack as a monthly 200GB plan', () => {
    const res = matchPlans(plans, {
      maxFirstPayment: 200,
      billingCycle: 'all',
      minMonthlyTrafficGb: 200,
    });
    expect(res.valid).toBe(true);
    expect(res.matchedCurrentRecords.some((p) => p.trafficScope === 'onetime_total')).toBe(false);
  });

  it('computes traffic multiplier properly and never double-multiplies already_billed usage', () => {
    const actual = calculateTraffic({
      inputMode: 'actual_transfer',
      usageGb: 10,
      multiplier: 2,
      quotaGb: 168,
      resetCycle: 'monthly',
    });
    expect(actual.valid).toBe(true);
    expect(actual.billedUsageGb).toBe(20);
    expect(actual.remainingGb).toBe(148);

    const billed = calculateTraffic({
      inputMode: 'already_billed',
      usageGb: 20,
      multiplier: 2,
      quotaGb: 168,
      resetCycle: 'unknown',
    });
    expect(billed.valid).toBe(true);
    expect(billed.billedUsageGb).toBe(20);
    expect(billed.actualTransferGb).toBe(10);
    expect(billed.resetNote).toContain('不自动预测');
  });

  it('validates AI short drama cost estimator', () => {
    const ok = calculateDramaCost({
      episodeCount: 10,
      shotsPerEpisode: 20,
      retryFactor: 3,
      costPerGenerationCny: 0.5,
      subscriptionMonthlyCny: 200,
      audioAndAssetsCny: 100,
      manualHours: 10,
      hourlyRateCny: 50,
    });
    expect(ok.valid).toBe(true);
    expect(ok.totalGenerations).toBe(600);
    expect(ok.generationCostCny).toBe(300);
    expect(ok.totalEstimatedCny).toBe(1100);

    const bad = calculateDramaCost({
      episodeCount: 0,
      shotsPerEpisode: 20,
      retryFactor: 3,
      costPerGenerationCny: 0.5,
      subscriptionMonthlyCny: 0,
      audioAndAssetsCny: 0,
      manualHours: 0,
      hourlyRateCny: 0,
    });
    expect(bad.valid).toBe(false);
  });
});
