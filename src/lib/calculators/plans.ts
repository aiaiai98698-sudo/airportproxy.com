export interface NormalizedPlan {
  planId: string;
  brandId: string;
  brandName: string;
  displayOrder: number;
  commercialTier: string;
  planName: string;
  rawCycle: string | null;
  rawPrice: string | null;
  firstPayment: number | null;
  currency: string;
  billingCycle: string;
  durationDays: number | null;
  monthlyEquivalent: number | null;
  rawTraffic: string | null;
  trafficGb: number | null;
  trafficScope: string;
  rawPeriod: string | null;
  resetCycle: string | null;
  rollover: boolean | null;
  multiplier: number | null;
  deviceLimit: string | null;
  sourceStatus: string;
  availabilityStatus: string;
}

export interface PlanMatchQuery {
  maxFirstPayment: number;
  billingCycle: 'all' | 'monthly' | 'annual' | 'onetime' | 'quarterly' | 'semiannual';
  minMonthlyTrafficGb?: number;
  minOnetimeTrafficGb?: number;
  includeHistorical?: boolean;
}

export interface PlanMatchResult {
  valid: boolean;
  errorMessage: string | null;
  matchedCurrentRecords: NormalizedPlan[];
  matchedHistoricalRecords: NormalizedPlan[];
  excludedReasonNote: string;
}

/**
 * 套餐与预算匹配（严格按首次实际现金支付过滤，不因年付月均折算绕过现金预算；
 * 一次性流量包严禁冒充每月重置流量）
 */
export function matchPlans(plans: NormalizedPlan[], query: PlanMatchQuery): PlanMatchResult {
  if (typeof query.maxFirstPayment !== 'number' || Number.isNaN(query.maxFirstPayment) || query.maxFirstPayment < 0) {
    return {
      valid: false,
      errorMessage: '现金预算须为大于等于 0 的有效数字。',
      matchedCurrentRecords: [],
      matchedHistoricalRecords: [],
      excludedReasonNote: '',
    };
  }
  if ((query.minMonthlyTrafficGb !== undefined && query.minMonthlyTrafficGb < 0) || (query.minOnetimeTrafficGb !== undefined && query.minOnetimeTrafficGb < 0)) {
    return {
      valid: false,
      errorMessage: '流量需求不能为负数。',
      matchedCurrentRecords: [],
      matchedHistoricalRecords: [],
      excludedReasonNote: '',
    };
  }

  const matchedCurrent: NormalizedPlan[] = [];
  const matchedHistorical: NormalizedPlan[] = [];

  for (const p of plans) {
    if (p.firstPayment === null) continue;
    // Strict cash firstPayment check — NEVER use monthlyEquivalent!
    if (p.firstPayment > query.maxFirstPayment) continue;

    if (query.billingCycle !== 'all' && p.billingCycle !== query.billingCycle) continue;

    // Strict traffic scope check: if user asks for monthly traffic, NEVER match onetime_total or annual_total!
    if (query.minMonthlyTrafficGb && query.minMonthlyTrafficGb > 0) {
      if (p.trafficScope !== 'monthly_reset' || p.trafficGb === null || p.trafficGb < query.minMonthlyTrafficGb) {
        continue;
      }
    }

    if (query.minOnetimeTrafficGb && query.minOnetimeTrafficGb > 0) {
      if (p.trafficScope !== 'onetime_total' || p.trafficGb === null || p.trafficGb < query.minOnetimeTrafficGb) {
        continue;
      }
    }

    if (p.sourceStatus === 'historical') {
      if (query.includeHistorical !== false) matchedHistorical.push(p);
    } else {
      matchedCurrent.push(p);
    }
  }

  const sortFn = (a: NormalizedPlan, b: NormalizedPlan) =>
    (a.firstPayment ?? Infinity) - (b.firstPayment ?? Infinity) || (b.trafficGb ?? 0) - (a.trafficGb ?? 0);

  matchedCurrent.sort(sortFn);
  matchedHistorical.sort(sortFn);

  return {
    valid: true,
    errorMessage: null,
    matchedCurrentRecords: matchedCurrent,
    matchedHistoricalRecords: matchedHistorical,
    excludedReasonNote:
      '筛选严格按「首次实际付款 <= 现金预算」执行（如 10 元预算不会匹配 99 元年付）；按每月流量筛选时已自动排除一次性总量包与年度总量包；所有价格均属未核验在售状态，历史归档记录单列展示。',
  };
}

export interface TrafficCalcInput {
  inputMode: 'actual_transfer' | 'already_billed';
  usageGb: number;
  multiplier: number;
  quotaGb: number | null;
  resetCycle: 'monthly' | 'onetime' | 'unknown';
}

export interface TrafficCalcResult {
  valid: boolean;
  errorMessage: string | null;
  actualTransferGb: number | null;
  billedUsageGb: number | null;
  remainingGb: number | null;
  utilizationPct: number | null;
  overQuota: boolean;
  resetNote: string;
}

/**
 * 流量与倍率计算器：
 * - actual_transfer: 10GB实际传输 × 2倍率 = 20GB计费量
 * - already_billed: 已有计费量 20GB 不得重复乘倍率！
 * - unknown resetCycle: 不自动预测重置日期！
 */
export function calculateTraffic(input: TrafficCalcInput): TrafficCalcResult {
  if (typeof input.usageGb !== 'number' || Number.isNaN(input.usageGb) || input.usageGb < 0) {
    return invalidTraffic('流量数值须为非负数。');
  }
  if (typeof input.multiplier !== 'number' || Number.isNaN(input.multiplier) || input.multiplier <= 0 || input.multiplier > 50) {
    return invalidTraffic('节点倍率须在 0（不含）至 50 之间。');
  }
  if (input.quotaGb !== null && (typeof input.quotaGb !== 'number' || Number.isNaN(input.quotaGb) || input.quotaGb < 0)) {
    return invalidTraffic('套餐总额度须为非负数或留空。');
  }

  const billedUsageGb =
    input.inputMode === 'already_billed'
      ? Math.round(input.usageGb * 100) / 100
      : Math.round(input.usageGb * input.multiplier * 100) / 100;

  const actualTransferGb =
    input.inputMode === 'already_billed'
      ? Math.round((input.usageGb / input.multiplier) * 100) / 100
      : Math.round(input.usageGb * 100) / 100;

  const remainingGb =
    input.quotaGb !== null ? Math.round((input.quotaGb - billedUsageGb) * 100) / 100 : null;
  const utilizationPct =
    input.quotaGb !== null && input.quotaGb > 0
      ? Math.round((billedUsageGb / input.quotaGb) * 10000) / 100
      : null;

  let resetNote = '重置周期未知：不自动预测下次流量重置日期，请以服务商后台账单周期为准。';
  if (input.resetCycle === 'monthly') {
    resetNote = '按月重置套餐通常在每月账单日清零重置（具体按自然月或购买日重置须核对服务商规则，未用完一般不结转）。';
  } else if (input.resetCycle === 'onetime') {
    resetNote = '一次性总量包不按月重置，消耗完即止，且需核对服务商实际有效期条款。';
  }

  return {
    valid: true,
    errorMessage: null,
    actualTransferGb,
    billedUsageGb,
    remainingGb,
    utilizationPct,
    overQuota: remainingGb !== null && remainingGb < 0,
    resetNote,
  };
}

function invalidTraffic(msg: string): TrafficCalcResult {
  return {
    valid: false,
    errorMessage: msg,
    actualTransferGb: null,
    billedUsageGb: null,
    remainingGb: null,
    utilizationPct: null,
    overQuota: false,
    resetNote: '',
  };
}

export function computeUnitPricePerGb(plan: NormalizedPlan): number | null {
  if (plan.firstPayment === null || plan.trafficGb === null || plan.trafficGb <= 0) return null;
  if (plan.billingCycle === 'monthly' && plan.trafficScope === 'monthly_reset') {
    return Math.round((plan.firstPayment / plan.trafficGb) * 1000) / 1000;
  }
  if (plan.billingCycle === 'annual' && plan.trafficScope === 'monthly_reset') {
    return Math.round((plan.firstPayment / (plan.trafficGb * 12)) * 1000) / 1000;
  }
  if (plan.billingCycle === 'annual' && plan.trafficScope === 'annual_total') {
    return Math.round((plan.firstPayment / plan.trafficGb) * 1000) / 1000;
  }
  if (plan.billingCycle === 'onetime' && plan.trafficScope === 'onetime_total') {
    return Math.round((plan.firstPayment / plan.trafficGb) * 1000) / 1000;
  }
  return null;
}
