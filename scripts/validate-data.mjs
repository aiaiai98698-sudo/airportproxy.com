#!/usr/bin/env node
/**
 * 统一数据完整性与口径校验脚本 (scripts/validate-data.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'src', 'data');

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'));
}

const errors = [];
function assert(cond, msg) {
  if (!cond) errors.push(msg);
}

const siteConfig = readJson('site-config.json');
const brands = readJson('brands.json');
const plans = readJson('plans.json');
const performance = readJson('performance.json');
const study = readJson('study-region.json');
const clients = readJson('clients.json');
const affiliates = readJson('affiliates.json');
const aiTools = readJson('ai-tools.json');
const aiDrama = readJson('ai-short-drama.json');
const freeResources = readJson('free-resources.json');
const softwareTasks = readJson('software-tasks.json');

// 1. Site identity
assert(siteConfig.domain === 'airportproxy.com', 'domain must be airportproxy.com');
assert(siteConfig.brandNameZh === '机场代理', 'brandNameZh must be 机场代理');
assert(siteConfig.webmasterTg === '@XXFF555333', 'webmasterTg must be @XXFF555333');
assert(typeof siteConfig.affiliatesEnabled === 'boolean', 'affiliatesEnabled must be boolean');
assert(typeof siteConfig.publicIndexingAuthorized === 'boolean', 'publicIndexingAuthorized must be boolean');
assert(typeof siteConfig.productionPublishAuthorized === 'boolean', 'productionPublishAuthorized must be boolean');

// 2. Brands & order
assert(brands.length === 34, `Expected 34 brands, got ${brands.length}`);
const expectedTop15 = [
  '光速云', '暮光加速', '飞猫云', '微风网络', '大佬云',
  '星岛梦', '极连云', '速界', '隐形人', 'U1S1',
  '唯兔云', '光年梯', '快狸', '二猫云', 'Roxi',
];
for (let i = 0; i < expectedTop15.length; i++) {
  assert(brands[i]?.name === expectedTop15[i], `Commercial order #${i + 1} expected ${expectedTop15[i]}, got ${brands[i]?.name}`);
}
const brandIds = new Set(brands.map((b) => b.brandId));
assert(brandIds.size === 34, 'Duplicate brandId detected');

// 3. Plans & exact null hygiene
assert(plans.length === 231, `Expected 231 normalized plans from raw price rows, got ${plans.length}`);
const gsyPlans = plans.filter((p) => p.brandId === 'guangsuyun');
assert(gsyPlans.length === 7, `Expected 7 Guangsuyun plans, got ${gsyPlans.length}`);
const gsyLite = gsyPlans.find((p) => p.planName.includes('轻量版'));
assert(gsyLite && gsyLite.firstPayment === 99 && gsyLite.monthlyEquivalent === 8.25, 'Guangsuyun 轻量版 must have firstPayment=99 and monthlyEquivalent=8.25');
const gsy147 = gsyPlans.find((p) => p.planName.includes('147'));
assert(gsy147 && gsy147.firstPayment === 147 && gsy147.trafficGb === 247 && gsy147.trafficScope === 'onetime_total', 'Guangsuyun 147 plan must be 147元/247GB onetime_total');

// 4. Performance & study recompute exact verification
assert(performance.length === 80, `Expected 80 performance records, got ${performance.length}`);
assert(study.brandCount === 16 && study.recordCount === 80, 'Study must have 16 brands and 80 records');
const statByReg = Object.fromEntries(study.regionStats.map((s) => [s.region, s]));
assert(statByReg['新加坡'].medianRatioVsHkPct === 81.45, `SG ratio expected 81.45, got ${statByReg['新加坡'].medianRatioVsHkPct}`);
assert(statByReg['日本'].medianRatioVsHkPct === 27.09, `JP ratio expected 27.09, got ${statByReg['日本'].medianRatioVsHkPct}`);
assert(statByReg['台湾'].medianRatioVsHkPct === 21.8, `TW ratio expected 21.80, got ${statByReg['台湾'].medianRatioVsHkPct}`);
assert(statByReg['美国'].medianRatioVsHkPct === 3.51, `US ratio expected 3.51, got ${statByReg['美国'].medianRatioVsHkPct}`);
assert(statByReg['台湾'].medianLatencyDeltaVsHkMs === 15, `TW delta expected 15, got ${statByReg['台湾'].medianLatencyDeltaVsHkMs}`);
assert(statByReg['新加坡'].medianLatencyDeltaVsHkMs === 19, `SG delta expected 19, got ${statByReg['新加坡'].medianLatencyDeltaVsHkMs}`);
assert(statByReg['日本'].medianLatencyDeltaVsHkMs === 30.5, `JP delta expected 30.5, got ${statByReg['日本'].medianLatencyDeltaVsHkMs}`);
assert(statByReg['美国'].medianLatencyDeltaVsHkMs === 121.5, `US delta expected 121.5, got ${statByReg['美国'].medianLatencyDeltaVsHkMs}`);

const dualByOther = Object.fromEntries(study.dualRegion300Mbps.map((d) => [d.regionB, d.passingCount]));
assert(dualByOther['新加坡'] === 15, `HK+SG >=300 expected 15, got ${dualByOther['新加坡']}`);
assert(dualByOther['日本'] === 0, `HK+JP >=300 expected 0, got ${dualByOther['日本']}`);
assert(dualByOther['台湾'] === 0, `HK+TW >=300 expected 0, got ${dualByOther['台湾']}`);
assert(dualByOther['美国'] === 0, `HK+US >=300 expected 0, got ${dualByOther['美国']}`);

// 5. Clients
assert(clients.length === 28, `Expected 28 clients, got ${clients.length}`);
const cvr = clients.find((c) => c.clientId === 'clash-verge-rev');
assert(cvr && cvr.platforms.includes('windows') && cvr.platforms.includes('macos') && cvr.platforms.includes('linux'), 'Clash Verge Rev platforms mismatch');
const v2ng = clients.find((c) => c.clientId === 'v2rayng');
assert(v2ng && v2ng.platforms.length === 1 && v2ng.platforms[0] === 'android', 'v2rayNG must only list android');

// 6. Affiliates exact URL preservation & safe exclusion of missing/historical records
const gsyAff = affiliates.find((a) => a.brandId === 'guangsuyun');
assert(
  gsyAff && gsyAff.originalUrl === 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y',
  'Guangsuyun original affiliate URL must match verbatim'
);
const historicalIds = new Set(brands.filter((b) => b.isHistoricalArchive).map((b) => b.brandId));
for (const a of affiliates) {
  if (!a.originalUrl || historicalIds.has(a.brandId)) {
    assert(a.enabled === false, `Affiliate ${a.brandId} (missing URL or historical) must remain disabled`);
  }
  assert(a.relAttr === 'nofollow sponsored noopener', `Affiliate ${a.brandId} relAttr mismatch`);
  assert(a.targetAttr === '_blank', `Affiliate ${a.brandId} targetAttr mismatch`);
}

// 7. Four extended knowledge hubs
assert(aiTools.length === 45, `Expected 45 AI tools, got ${aiTools.length}`);
assert(aiDrama.length === 40, `Expected 40 AI short drama tools, got ${aiDrama.length}`);
assert(freeResources.length === 48, `Expected 48 free resources, got ${freeResources.length}`);
assert(softwareTasks.length === 50, `Expected 50 software tasks, got ${softwareTasks.length}`);
const swPrimaryIds = new Set(softwareTasks.map((t) => t.primaryEntityId));
assert(swPrimaryIds.size === 48, `Expected 48 unique software primary IDs, got ${swPrimaryIds.size}`);

// 8. Check no absolute machine paths leaked into src/data
for (const f of fs.readdirSync(DATA_DIR)) {
  const txt = fs.readFileSync(path.join(DATA_DIR, f), 'utf8');
  assert(!txt.includes('/Users/'), `Machine-local path /Users/ leaked into src/data/${f}`);
}

if (errors.length > 0) {
  console.error('DATA VALIDATION FAILED:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log('=== DATA VALIDATION PASSED (ALL ASSERTIONS GREEN) ===');
