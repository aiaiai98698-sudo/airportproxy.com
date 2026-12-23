#!/usr/bin/env node
/**
 * Google Search Console / Bing Webmaster Tools 数据导入与校验工具 (scripts/gsc-bing-import.mjs)
 * 当前状态：未接入真实线上站长数据（NOT_CONNECTED）。
 * 用法：node scripts/gsc-bing-import.mjs --source=gsc --file=path/to/export.csv
 */
import fs from 'node:fs';
import path from 'node:path';

const REQUIRED_FIELDS = ['query', 'landingUrl', 'date', 'impressions', 'clicks', 'ctr', 'avgPosition', 'device', 'country', 'source'];

export function validateSearchConsoleRows(rows) {
  const errors = [];
  const normalized = [];
  rows.forEach((row, idx) => {
    for (const f of REQUIRED_FIELDS) {
      if (row[f] === undefined || row[f] === null || String(row[f]).trim() === '') {
        errors.push(`Row ${idx + 1}: missing required field "${f}"`);
      }
    }
    const impressions = Number(row.impressions);
    const clicks = Number(row.clicks);
    const ctr = Number(row.ctr);
    const avgPosition = Number(row.avgPosition);
    if (Number.isNaN(impressions) || impressions < 0) errors.push(`Row ${idx + 1}: invalid impressions`);
    if (Number.isNaN(clicks) || clicks < 0 || clicks > impressions) errors.push(`Row ${idx + 1}: invalid clicks`);
    if (Number.isNaN(ctr) || ctr < 0 || ctr > 1) errors.push(`Row ${idx + 1}: ctr must be between 0 and 1`);
    if (Number.isNaN(avgPosition) || avgPosition <= 0) errors.push(`Row ${idx + 1}: invalid avgPosition`);
    normalized.push({
      query: String(row.query || '').trim(),
      landingUrl: String(row.landingUrl || '').trim(),
      date: String(row.date || '').trim(),
      impressions,
      clicks,
      ctr,
      avgPosition,
      device: String(row.device || '').trim(),
      country: String(row.country || '').trim(),
      source: String(row.source || '').trim(),
      followUpAction: clicks === 0 && impressions >= 100 ? 'review_title_description_and_intent' : 'monitor',
    });
  });
  return { valid: errors.length === 0, errors, normalized };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const fileArg = process.argv.find((a) => a.startsWith('--file='));
  if (!fileArg) {
    console.log('GSC/Bing Search Console Status: NOT_CONNECTED (no export file provided).');
    console.log('Provide --file=private/evidence/gsc-export.json to validate & import real search performance data.');
    process.exit(0);
  }
  const filePath = path.resolve(fileArg.slice('--file='.length));
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const res = validateSearchConsoleRows(Array.isArray(raw) ? raw : []);
  if (!res.valid) {
    console.error('Search Console import validation failed:', res.errors);
    process.exit(1);
  }
  console.log(`Validated ${res.normalized.length} search performance rows.`);
}
