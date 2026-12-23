#!/usr/bin/env node
/**
 * 第二期授权受控实测（Wave 2）导入与严格证据校验脚本 (scripts/import-wave2.mjs)
 * 严禁编造或注入虚构实测数据；仅在用户提供真实授权测试记录 JSON 时校验并写入 src/data/performance-wave2.json。
 * 用法：node scripts/import-wave2.mjs --file=private/evidence/wave2-measurements.json
 */
import fs from 'node:fs';
import path from 'node:path';

const REQUIRED = [
  'brandId',
  'brandName',
  'region',
  'observedDate',
  'timeWindow',
  'isp',
  'clientName',
  'clientVersion',
  'deviceSpec',
  'testTarget',
  'latencyMs',
  'downloadMbps',
  'screenshotRef',
];
const VALID_WINDOWS = new Set(['早间09:00', '午后15:00', '晚高峰21:30']);
const VALID_REGIONS = new Set(['香港', '台湾', '新加坡', '日本', '美国']);

export function validateWave2Records(rows) {
  const errors = [];
  if (!Array.isArray(rows) || rows.length === 0) {
    return { valid: false, errors: ['Wave 2 dataset must be a non-empty array'] };
  }
  rows.forEach((r, idx) => {
    for (const k of REQUIRED) {
      if (r[k] === undefined || r[k] === null || String(r[k]).trim() === '') {
        errors.push(`Row ${idx + 1}: missing required evidence field "${k}"`);
      }
    }
    if (!VALID_WINDOWS.has(r.timeWindow)) {
      errors.push(`Row ${idx + 1}: timeWindow must be one of ${[...VALID_WINDOWS].join(' / ')}`);
    }
    if (!VALID_REGIONS.has(r.region)) {
      errors.push(`Row ${idx + 1}: invalid region "${r.region}"`);
    }
    if (typeof r.latencyMs !== 'number' || r.latencyMs <= 0 || r.latencyMs > 5000) {
      errors.push(`Row ${idx + 1}: invalid latencyMs`);
    }
    if (typeof r.downloadMbps !== 'number' || r.downloadMbps < 0 || r.downloadMbps > 10000) {
      errors.push(`Row ${idx + 1}: invalid downloadMbps`);
    }
    if (String(r.screenshotRef || '').includes('/Users/')) {
      errors.push(`Row ${idx + 1}: screenshotRef must be a relative path under private/evidence/`);
    }
  });
  return { valid: errors.length === 0, errors };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const fileArg = process.argv.find((a) => a.startsWith('--file='));
  if (!fileArg) {
    console.log('Wave 2 Controlled Measurement Status: NOT_RUN (awaiting real authorized 3-window measurements).');
    console.log('Template available at: private/evidence/wave2-template.json');
    process.exit(0);
  }
  const inputPath = path.resolve(fileArg.slice('--file='.length));
  const data = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const res = validateWave2Records(data);
  if (!res.valid) {
    console.error('Wave 2 validation FAILED:', res.errors);
    process.exit(1);
  }
  const outPath = path.join(process.cwd(), 'src', 'data', 'performance-wave2.json');
  fs.writeFileSync(outPath, JSON.stringify({ waveId: 'wave2-controlled', records: data }, null, 2) + '\n', 'utf8');
  console.log(`Wave 2 validated and imported: ${data.length} measured records -> src/data/performance-wave2.json`);
}
