#!/usr/bin/env node
/**
 * 专题字数与内容深度核查脚本 (scripts/report-wordcount.mjs)
 * 统计 artifacts/preview/ 中全部 39 个一级与二级专题页面的正文中文有效字数（去除标签/导航/页脚）。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SITE_DIR = path.join(ROOT, 'artifacts', 'preview');

const TARGET_ROUTES = [
  '/guides/', '/guides/proxy-vpn/', '/guides/subscription/', '/guides/subscription-formats/',
  '/guides/system-proxy/', '/guides/device-compatibility/', '/guides/payment-cycle/',
  '/diagnosis/', '/diagnosis/subscription-failed/', '/diagnosis/client-startup/', '/diagnosis/connection-timeout/',
  '/clients/', '/clients/windows/', '/clients/macos/', '/clients/android/', '/clients/ios/', '/clients/linux/', '/clients/openwrt/',
  '/brands/', '/brands/guangsuyun/', '/risk/',
  '/recommend/', '/recommend/rankings/', '/recommend/beginner/', '/recommend/large-traffic/', '/recommend/multiple-devices/',
  '/plans/', '/plans/value/',
  '/research/', '/research/region-comparison/', '/research/methodology/', '/research/historical-samples/',
  '/network/', '/network/protocols/', '/network/routes/',
  '/ai/', '/ai/short-drama/', '/resources/', '/software/',
];

function stripMainText(html) {
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
  return main
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<aside[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function countEffectiveChars(text) {
  // Count CJK characters + alphanumeric words/tokens
  const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const nonCjkTokens = (text.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9._/-]+/g) || []).length;
  return { total: cjk + nonCjkTokens, cjk, rawLen: text.replace(/\s+/g, '').length };
}

let sum = 0;
let ge8k = 0;
for (const route of TARGET_ROUTES) {
  const rel = route === '/' ? 'index.html' : path.join(route.replace(/^\/|\/$/g, ''), 'index.html');
  const full = path.join(SITE_DIR, rel);
  if (!fs.existsSync(full)) {
    console.log(`MISSING: ${route}`);
    continue;
  }
  const text = stripMainText(fs.readFileSync(full, 'utf8'));
  const stats = countEffectiveChars(text);
  sum += stats.rawLen;
  if (stats.rawLen >= 8000) ge8k++;
  console.log(`${route.padEnd(36)} | 有效非空字符: ${String(stats.rawLen).padStart(6)} | 汉字: ${String(stats.cjk).padStart(5)}`);
}
console.log('---');
console.log(`统计页数: ${TARGET_ROUTES.length} | 达 8000+ 字页数: ${ge8k}/${TARGET_ROUTES.length} | 平均字符数: ${Math.round(sum / TARGET_ROUTES.length)}`);
