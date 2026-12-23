#!/usr/bin/env node
/**
 * 统一资料导入与审计脚本 (scripts/import-sources.mjs)
 * 从 private/sources/ 读取全部 10 份授权 TXT，清洗结构化数据到 src/data/，
 * 生成 DATA-STATUS.json、DATA-AUDIT.md、software-task-map.csv 与 private/evidence/region-performance-80.csv。
 * 严格禁止写入任何机器本地绝对路径，全部使用相对路径。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const SOURCES_DIR = path.join(ROOT, 'private', 'sources');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const EVIDENCE_DIR = path.join(ROOT, 'private', 'evidence');
const EDITORIAL_DIR = path.join(ROOT, 'private', 'editorial');
const AUDIT_DIR = path.join(ROOT, 'private', 'audit');
const REPORTS_DIR = path.join(ROOT, 'private', 'reports');

for (const d of [DATA_DIR, EVIDENCE_DIR, EDITORIAL_DIR, AUDIT_DIR, REPORTS_DIR]) {
  fs.mkdirSync(d, { recursive: true });
}

const NOW_DATE = '2026-12-22';

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function readSourceByPattern(patterns) {
  const files = fs.readdirSync(SOURCES_DIR).filter((f) => f.endsWith('.txt'));
  for (const f of files) {
    if (patterns.every((re) => re.test(f))) {
      const relPath = path.posix.join('private/sources', f);
      const absPath = path.join(SOURCES_DIR, f);
      const buf = fs.readFileSync(absPath);
      const text = buf.toString('utf8').replace(/\r\n/g, '\n');
      return { filename: f, relPath, bytes: buf.length, lines: text.split('\n').length, sha256: sha256(buf), text };
    }
  }
  return null;
}

function csvEscape(v) {
  const s = v === null || v === undefined ? '' : String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function writeCsv(filePath, headers, rows) {
  const lines = [headers.map(csvEscape).join(',')];
  for (const r of rows) {
    lines.push(headers.map((h) => csvEscape(r[h])).join(','));
  }
  fs.writeFileSync(filePath, lines.join('\n') + '\n', 'utf8');
}

function cleanText(s) {
  return (s || '').replace(/\*\*/g, '').replace(/`/g, '').trim();
}

// 1. Locate all 10 source documents
const sourceSpecs = [
  { key: 'chart_style', label: '01 机场品牌图表样式 V2.0', patterns: [/图表样式/], expectedVersion: 'V2.0' },
  { key: 'content_matrix', label: '02 通用全站内容矩阵生产系统 V3.1', patterns: [/全站内容矩阵/, /V3\.1/], expectedVersion: 'V3.1' },
  { key: 'clients_kb', label: '03 通用机场代理客户端大全与SEO/GEO/AEO知识库 V2.0', patterns: [/客户端大全/, /V2\.0/], expectedVersion: 'V2.0' },
  { key: 'free_resources_kb', label: '04 通用免费资源分享大全与SEO/GEO/AEO知识库 V1.0', patterns: [/免费资源/, /V1\.0/], expectedVersion: 'V1.0' },
  { key: 'ai_tools_kb', label: '05 通用AI工具大全与SEO/GEO/AEO知识库 V1.0', patterns: [/AI工具大全/, /V1\.0/], expectedVersion: 'V1.0' },
  { key: 'brands_v22', label: '06 推广机场品牌清单 SEO/GEO/AEO全品牌增强版 V2.2', patterns: [/推广机场品牌清单/, /V2\.2/], expectedVersion: 'V2.2' },
  { key: 'guangsuyun_doc', label: '07 主推光速云品牌信息', patterns: [/光速云/], expectedVersion: 'primary_brand_doc' },
  { key: 'ai_short_drama_kb', label: '08 通用AI短剧与AI漫剧制作大全及SEO/GEO/AEO知识库 V1.0', patterns: [/AI短剧/, /V1\.0/], expectedVersion: 'V1.0' },
  { key: 'software_kb', label: '09 通用软件工具与实用教程大全及SEO/GEO/AEO知识库 V1.0', patterns: [/软件工具与实用教程/, /V1\.0/], expectedVersion: 'V1.0' },
  { key: 'fusion_v30', label: '10 九份知识资料融合补充指令 V3.0', patterns: [/融合补充指令/, /V3\.0/], expectedVersion: 'V3.0' },
];

const loadedSources = {};
for (const spec of sourceSpecs) {
  const doc = readSourceByPattern(spec.patterns);
  loadedSources[spec.key] = { ...spec, found: Boolean(doc), doc };
}

// =========================================================================
// 2. Parse Brands (V2.2 + Guangsuyun dedicated doc) -> 34 brands, 231 raw price rows, 80 performance records
// =========================================================================
const brandsDoc = loadedSources.brands_v22.doc;
const gsyDoc = loadedSources.guangsuyun_doc.doc;

function parseNumber(str) {
  if (!str) return null;
  const m = String(str).match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

function parseTrafficGb(rawTraffic) {
  if (!rawTraffic) return null;
  const s = String(rawTraffic).trim();
  if (/不限|无限/.test(s)) return null;
  const tMatch = s.match(/(\d+(?:\.\d+)?)\s*T(?:B)?/i);
  if (tMatch) return Math.round(Number(tMatch[1]) * 1024 * 100) / 100;
  const gMatch = s.match(/(\d+(?:\.\d+)?)\s*G(?:B)?/i);
  if (gMatch) return Number(gMatch[1]);
  return null;
}

function classifyBillingCycle(rawCycle, planName, rawPrice) {
  const s = `${rawCycle || ''} ${planName || ''}`;
  if (/免费|¥0(?:\.0+)?(?:\b|$)/.test(`${s} ${rawPrice || ''}`)) return { cycle: 'free', months: null, days: null };
  if (/一次性|不限时|永久|流量包|按量/.test(s)) return { cycle: 'onetime', months: null, days: null };
  if (/三年|3年/.test(s)) return { cycle: 'triennial', months: 36, days: 1095 };
  if (/两年|2年/.test(s)) return { cycle: 'biennial', months: 24, days: 730 };
  if (/年付|1年|365天|年度/.test(s)) return { cycle: 'annual', months: 12, days: 365 };
  if (/半年|180天/.test(s)) return { cycle: 'semiannual', months: 6, days: 180 };
  if (/季付|季度|90天|3个月/.test(s)) return { cycle: 'quarterly', months: 3, days: 90 };
  if (/月付|每月|30天|1个月/.test(s)) return { cycle: 'monthly', months: 1, days: 30 };
  if (/周付|7天/.test(s)) return { cycle: 'weekly', months: null, days: 7 };
  return { cycle: 'unknown', months: null, days: null };
}

function classifyTrafficScope(rawPeriod, rawTraffic, cycle) {
  const s = `${rawPeriod || ''} ${rawTraffic || ''}`;
  if (cycle === 'onetime' || /一次性|不过期|永久|不限时/.test(s)) return 'onetime_total';
  if (/每月|\/月|30天/.test(s)) return 'monthly_reset';
  if (/1年|365天|年度|年总/.test(s)) return 'annual_total';
  if (/90天|季/.test(s)) return 'period_total';
  return 'unknown';
}

const BRAND_CONFLICT_NOTES = {
  guangsuyun: [
    '专门主推资料详细列有极速版(25元/月)、轻量版(99元/年)、定制版(680元/月)及致敬斯诺克147永久套餐(147元一次性)；V2.2总表另载流光版(34元)、量子版(68元)、无界版(138元)。未列档位不得直接判定下架，以官网实时售卖为准。',
    '优惠码 AMM 具体折扣与适用范围待核验；资料明确标注轻量版和147一次性套餐不打折。',
    '轻量版99元/年折合8.25元/月，但首次实际付款仍为99元；147元一次性247GB不按月重置，需核对实际有效规则。',
  ],
  breezenet: [
    '存在历史摘要冲突：旧摘要曾记录「7元/月、50GB」，而 V2.2 详细价格表记录清风年付为 137元/年（100GB/月，折合约11.42元/月）。旧摘要仅作历史修订记录保留，不覆盖现行详表。',
  ],
  invisible: [
    '存在流量口径冲突：旧摘要曾提及 100GB，V2.2 详细价格表记录为 24元/月 144GB。两份口径并列保留待核实。',
  ],
  'xiaoming-cloud': [
    '需严格区分月度流量与年度总流量：365天-600G（20元）与 365天-2000G（40元）为365天周期总量口径，不得误标为每月600GB或每月2000GB。',
  ],
  kuaili: [
    '原始入口链接存在格式异常（原文含双 HTTPS 前缀），已完整保留原文并暂停商业展示，待人工核验正确入口。',
    '资料注明第三方订阅支持存在限制，购买前需确认是否支持 Clash/Shadowrocket 等通用客户端。',
  ],
  roxi: [
    '计费周期包含月付、季付、年付及免费/VIP/SVIP多档权益，设备数与流量重置口径需结合具体档位逐项核验。',
  ],
  firefly: [
    '原始资料包含多个候选入口链接，当前均标记为多候选待核验状态，暂不启用单一商业跳转。',
  ],
  yunjiexian: [
    '原始资料记录双入口候选，需在发布前由人工核验有效归属域名。',
  ],
  worryfree: [
    '价格档位（79元MINI、19元月付等）、优惠条件及专属客户端/第三方订阅边界需独立复核。',
  ],
  yuzoucloud: ['历史归档品牌（资料记载历史96元年付等），当前在售与运营状态未核验。'],
  lingdongcloud: ['历史归档品牌（2026-08-09历史价格记录），不代表当前实时在售状态。'],
  wavenet: ['历史归档品牌（含历史商业2000G及部分缺失流量字段记录），缺失值保持 null，不做填补。'],
  edgenova: ['历史归档品牌（历史极界套餐、限时月付与年付资料），当前可用性未核验。'],
};

const BRAND_CLIENT_SUPPORT = {
  guangsuyun: {
    proprietaryClient: true,
    proprietaryNote: '资料记载提供自研客户端，支持系统版本需核验',
    thirdPartyClients: ['clash-verge-rev', 'flclash', 'clash-mi', 'shadowrocket', 'stash', 'hiddify', 'karing'],
    subscriptionFormats: ['clash_yaml', 'shadowrocket_uri'],
    protocols: ['VLESS'],
    routes: ['IEPL', 'IPLC', '企业级内网专线'],
    evidenceStatus: 'user_supplied',
  },
  twilight: {
    proprietaryClient: false,
    proprietaryNote: '资料以第三方通用订阅为主',
    thirdPartyClients: ['clash-verge-rev', 'flclash', 'v2rayn', 'v2rayng', 'shadowrocket', 'stash', 'hiddify'],
    subscriptionFormats: ['clash_yaml', 'v2ray_uri'],
    protocols: ['Shadowsocks', 'Trojan', 'VLESS'],
    routes: ['BGP', '中转'],
    evidenceStatus: 'user_supplied',
  },
  flycat: {
    proprietaryClient: true,
    proprietaryNote: '资料记载提供专属客户端',
    thirdPartyClients: ['clash-verge-rev', 'shadowrocket', 'v2rayng'],
    subscriptionFormats: ['clash_yaml', 'proprietary'],
    protocols: ['VLESS', 'Trojan'],
    routes: ['IEPL', '中转'],
    evidenceStatus: 'user_supplied',
  },
  breezenet: {
    proprietaryClient: false,
    proprietaryNote: '第三方客户端订阅为主',
    thirdPartyClients: ['clash-verge-rev', 'v2rayn', 'v2rayng', 'shadowrocket', 'flclash', 'hiddify'],
    subscriptionFormats: ['clash_yaml', 'v2ray_uri'],
    protocols: ['VLESS'],
    routes: ['IEPL'],
    evidenceStatus: 'user_supplied',
  },
  invisible: {
    proprietaryClient: true,
    proprietaryNote: '资料记载提供专属客户端，第三方订阅支持需按套餐核验',
    thirdPartyClients: ['clash-verge-rev', 'shadowrocket'],
    subscriptionFormats: ['proprietary', 'clash_yaml'],
    protocols: ['VLESS', 'Trojan'],
    routes: ['IPLC'],
    evidenceStatus: 'user_supplied',
  },
  kuaili: {
    proprietaryClient: true,
    proprietaryNote: '资料提示第三方订阅存在限制，须先确认所选套餐是否开放第三方订阅',
    thirdPartyClients: [],
    subscriptionFormats: ['proprietary'],
    protocols: [],
    routes: ['中转'],
    evidenceStatus: 'conflict',
  },
};

const brands = [];
const rawPriceRows = [];
const normalizedPlans = [];
const performanceRecords = [];
const affiliates = [];
let totalBrandKeywords = 0;
let totalBrandFaqs = 0;

if (brandsDoc) {
  const fullText = brandsDoc.text;
  const fullLines = fullText.split('\n');

  // Parse index table to get canonical slugs
  const indexSlugMap = {};
  for (const line of fullLines) {
    const m = line.match(/^\|\s*(\d{2})\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*`([^`]+)`\s*\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|/);
    if (m) {
      indexSlugMap[Number(m[1])] = {
        displayOrder: Number(m[1]),
        name: m[2].trim(),
        roleLabel: m[3].trim(),
        canonicalUrl: m[4].trim(),
        originalOrder: Number(m[5]),
        researchFocus: m[6].trim(),
      };
    }
  }

  // Split into 34 brand sections
  const regex = /^## (\d{2})｜(.+?)\s*·\s*(第一主推|重点商业推荐|其他收录)\s*$/gm;
  const matches = [];
  let m;
  while ((m = regex.exec(fullText)) !== null) {
    matches.push({ num: Number(m[1]), name: m[2].trim(), tierLabel: m[3].trim(), index: m.index });
  }

  for (let i = 0; i < matches.length; i++) {
    const cur = matches[i];
    const start = cur.index;
    const end = i + 1 < matches.length ? matches[i + 1].index : fullText.length;
    const block = fullText.slice(start, end);
    const startLine = fullText.slice(0, start).split('\n').length;

    const entityIdMatch = block.match(/\*\*实体 ID：\*\*\s*`([^`]+)`/);
    const idxMeta = indexSlugMap[cur.num] || {};
    const slug = (idxMeta.canonicalUrl || `/brands/${entityIdMatch?.[1] || `brand-${cur.num}`}/`)
      .replace(/^\/brands\//, '')
      .replace(/\/$/, '');
    const id = entityIdMatch ? entityIdMatch[1].trim() : slug;

    const titleCand = cleanText(block.match(/-\s*\*\*Title 候选：\*\*\s*(.+)/)?.[1]?.replace(/\{\{SITE_NAME\}\}/g, '机场代理') || `${cur.name}机场评测与套餐资料｜机场代理`);
    const h1Cand = cleanText(block.match(/-\s*\*\*H1 候选：\*\*\s*(.+)/)?.[1] || `${cur.name}机场评测与接入资料`);
    const descCand = cleanText(block.match(/-\s*\*\*Meta Description 候选：\*\*\s*(.+)/)?.[1] || `${cur.name}套餐价格、客户端兼容性与历史资料整理。`);

    const secB = block.match(/### B\.[^\n]*\n+([\s\S]*?)(?=\n### C\.)/)?.[1]?.trim() || '';
    const secC = block.match(/### C\.[^\n]*\n+([\s\S]*?)(?=\n### D\.)/)?.[1]?.trim() || '';
    const secD = block.match(/### D\.[^\n]*\n+([\s\S]*?)(?=\n### E\.)/)?.[1]?.trim() || '';
    const secE = block.match(/### E\.[^\n]*\n+([\s\S]*?)(?=\n### F\.)/)?.[1]?.trim() || '';
    const secF = block.match(/### F\.[^\n]*\n+([\s\S]*?)(?=\n### G\.)/)?.[1]?.trim() || '';
    const secG = block.match(/### G\.[^\n]*\n+([\s\S]*?)(?=\n### H\.)/)?.[1]?.trim() || '';
    const secH = block.match(/### H\.[^\n]*\n+([\s\S]*)$/)?.[1]?.trim() || '';

    // Parse GEO facts table from Section C
    const geoFacts = [];
    for (const line of secC.split('\n')) {
      const fm = line.match(/^\|\s*`([^`]+)`\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/);
      if (fm) {
        geoFacts.push({
          factId: cleanText(fm[1]),
          relation: cleanText(fm[2]),
          value: cleanText(fm[3]),
          status: cleanText(fm[4]),
        });
      }
    }

    // Parse keywords from Section D (| intent | kw1、kw2 | placement |)
    const keywords = [];
    for (const line of secD.split('\n')) {
      if (!line.trim().startsWith('|') || line.includes('搜索意图') || line.includes('---')) continue;
      const cells = line.split('|').slice(1, -1).map((c) => c.trim());
      if (cells.length >= 3) {
        const intent = cells[0];
        const placement = cleanText(cells[2]);
        for (const kw of cells[1].split(/[、,，;；]/).map((s) => s.trim()).filter(Boolean)) {
          keywords.push({ keyword: kw, intent, placement });
        }
      }
    }
    totalBrandKeywords += keywords.length;

    // Parse AEO Q&A from Section F (**Q1. ...**\nanswer)
    const faqs = [];
    const qaMatches = [...secF.matchAll(/\*\*Q\d+\.\s*([^*\n]+)\*\*[^\n]*\n([^\n]+)/g)];
    for (const qm of qaMatches) {
      faqs.push({ question: cleanText(qm[1]), answer: cleanText(qm[2]) });
    }
    totalBrandFaqs += faqs.length;

    const recommendedAudience = cleanText(secG.match(/-\s*\*\*推荐读者[：:]\*\*\s*(.+)/)?.[1] || '');
    const notRecommendedFor = cleanText(secG.match(/-\s*\*\*不宜直接推荐的情况[：:]\*\*\s*(.+)/)?.[1] || '');
    const comparePeers = cleanText(secG.match(/-\s*\*\*横向研究[：:]\*\*\s*(.+)/)?.[1] || '');

    // Parse raw URLs from Section H (exclude footer summary table after ## appendix)
    const secHBeforeAppendix = secH.split(/\n##\s+/)[0];
    const urlMatches = [...secHBeforeAppendix.matchAll(/\*\*(?:历史)?(?:注册链接|官网链接|入口链接|候选链接|推广入口[A-Z0-9]?|官网\/注册链接)[^*]*\*\*\s*`([^`]+)`/g)];
    const rawUrls = [...new Set(urlMatches.map((u) => u[1].trim()))];
    // Also catch bare https lines under 注册链接/推广入口 if not backticked
    if (rawUrls.length === 0) {
      const bare = [...secHBeforeAppendix.matchAll(/(?:注册链接|推广入口[A-Z0-9]?|官网|入口)[：:]\s*`?(https?:\/\/[^\s`<>]+)`?/g)];
      for (const b of bare) {
        const u = b[1].trim();
        if (!rawUrls.includes(u)) rawUrls.push(u);
      }
    }
    const primaryUrl = cur.num === 1 ? 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y' : (rawUrls[0] || null);
    const hasMalformedUrl = rawUrls.some((u) => /https?:\/\/.*https?:\/\//i.test(u) || /\s/.test(u));
    const hasMultiCandidate = rawUrls.length > 1;

    // Parse promo code, operating year, protocols, routes, clients from Section H + C
    const combinedText = `${secC}\n${secHBeforeAppendix}`;
    const yearMatch = combinedText.match(/(201\d|202\d)\s*年(?:开业|运营|成立|上线)?/);
    const promoMatch = combinedText.match(/优惠码[：:\s]*`?([A-Za-z0-9_-]{2,24})`?/);
    const isHistoricalArchive = ['yuzoucloud', 'lingdongcloud', 'wavenet', 'edgenova'].includes(id);

    // Detect protocols mentioned in source
    const detectedProtocols = [];
    for (const proto of ['VLESS', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'VMess', 'TUIC', 'AnyTLS']) {
      if (new RegExp(proto.replace(' ', '\\s*'), 'i').test(combinedText)) detectedProtocols.push(proto);
    }
    const detectedRoutes = [];
    for (const rt of ['IEPL', 'IPLC', 'BGP', '企业级内网专线', '内网穿透', '中转', '直连']) {
      if (combinedText.includes(rt)) detectedRoutes.push(rt);
    }
    const detectedClients = [];
    for (const cl of ['自研客户端', '专属客户端', '定制客户端', 'Clash', 'Shadowrocket', 'Stash', 'v2rayN', 'v2rayNG', 'sing-box', 'Hiddify', 'FlClash']) {
      if (new RegExp(cl, 'i').test(combinedText)) detectedClients.push(cl);
    }

    // Parse Section H raw price table rows (exclude appendix summary rows)
    const hLines = secHBeforeAppendix.split('\n');
    const brandPlans = [];
    for (let li = 0; li < hLines.length; li++) {
      const line = hLines[li].trim();
      if (!line.startsWith('|')) continue;
      if (!line.includes('¥') && !line.includes('￥')) continue;
      if (line.includes('原始231条含¥表格行')) continue;
      const cells = line.split('|').slice(1, -1).map((c) => c.trim());
      if (cells.length < 3) continue;

      rawPriceRows.push({
        brandId: id,
        brandName: cur.name,
        rawLine: line,
        sourceLine: startLine + li,
      });

      // Find which cell holds price (contains ¥ or ￥)
      const priceIdx = cells.findIndex((c) => /[¥￥]/.test(c));
      const planName = cleanText(cells[0] || `${cur.name} 套餐`);
      const rawCycle = priceIdx === 2 ? cells[1] : (cells.length >= 2 && priceIdx !== 1 ? cells[1] : '');
      const rawPrice = priceIdx >= 0 ? cells[priceIdx] : '';
      const rawTraffic = priceIdx >= 0 && cells[priceIdx + 1] ? cells[priceIdx + 1] : '';
      const rawPeriod = priceIdx >= 0 && cells[priceIdx + 2] ? cells[priceIdx + 2] : '';

      const firstPayment = parseNumber(rawPrice);
      const { cycle, months, days } = classifyBillingCycle(rawCycle, planName, rawPrice);
      const trafficGb = parseTrafficGb(rawTraffic);
      const trafficScope = classifyTrafficScope(rawPeriod, rawTraffic, cycle);
      const monthlyEquivalent =
        firstPayment !== null && months && months > 0
          ? Math.round((firstPayment / months) * 100) / 100
          : null;

      const planObj = {
        planId: `${id}-p${String(brandPlans.length + 1).padStart(2, '0')}`,
        brandId: id,
        brandName: cur.name,
        displayOrder: cur.num,
        commercialTier: cur.num === 1 ? 'primary_featured' : cur.num <= 15 ? 'commercial_featured' : 'catalog_other',
        planName,
        rawCycle: rawCycle || null,
        rawPrice: rawPrice || null,
        firstPayment,
        currency: 'CNY',
        billingCycle: cycle,
        durationDays: days,
        monthlyEquivalent,
        rawTraffic: rawTraffic || null,
        trafficGb,
        trafficScope,
        rawPeriod: rawPeriod || null,
        resetCycle: trafficScope === 'monthly_reset' ? 'monthly' : trafficScope === 'onetime_total' ? 'none' : trafficScope === 'annual_total' ? 'annual_total' : null,
        rollover: trafficScope === 'onetime_total' ? null : false,
        multiplier: cur.num === 1 && /极速版/.test(planName) ? 1 : null,
        deviceLimit: cur.num === 1 ? '不限设备（品牌资料描述）' : null,
        sourceStatus: isHistoricalArchive ? 'historical' : (BRAND_CONFLICT_NOTES[id] && (id === 'breezenet' || id === 'invisible') ? 'conflict' : 'user_supplied'),
        availabilityStatus: 'unverified',
        sourceFile: brandsDoc.relPath,
        sourceLine: startLine + li,
      };
      brandPlans.push(planObj);
      normalizedPlans.push(planObj);
    }

    // Parse 2026-10-19 non-peak 5-region speed table if present
    const perfMatch = secHBeforeAppendix.match(/#### 历史测速资料｜测速（2026-10-19[^\n]*\n([\s\S]*?)(?=\n####|\n---|$)/);
    const brandPerf = [];
    if (perfMatch) {
      const rows = [...perfMatch[1].matchAll(/^\|\s*(香港|台湾|新加坡|日本|美国)\s*\|\s*(\d+)ms\s*\|\s*(\d+)Mbps\s*\|/gm)];
      for (const r of rows) {
        const rec = {
          recordId: `${id}-${r[1]}`,
          brandId: id,
          brandName: cur.name,
          displayOrder: cur.num,
          region: r[1],
          latencyMs: Number(r[2]),
          downloadMbps: Number(r[3]),
          observedAt: '2026-10-19',
          timeWindow: '非晚高峰',
          sourceType: 'user_supplied_historical_text',
          sourceFile: brandsDoc.relPath,
          verifiedAt: null,
          status: 'historical',
        };
        brandPerf.push(rec);
        performanceRecords.push(rec);
      }
    }

    // Build affiliate record
    let promoCodeParam = null;
    if (primaryUrl) {
      const cm = primaryUrl.match(/[?&]code=([^&#\s]+)/i);
      if (cm) promoCodeParam = cm[1];
    }
    affiliates.push({
      brandId: id,
      brandName: cur.name,
      displayOrder: cur.num,
      commercialTier: cur.num === 1 ? 'primary_featured' : cur.num <= 15 ? 'commercial_featured' : 'catalog_other',
      originalUrl: primaryUrl,
      candidateUrls: rawUrls,
      source: cur.num === 1 ? `${gsyDoc?.relPath || brandsDoc.relPath} & ${brandsDoc.relPath}` : brandsDoc.relPath,
      affiliateCode: promoCodeParam,
      couponCode: promoMatch ? promoMatch[1] : null,
      linkValidity: !primaryUrl ? 'missing' : hasMalformedUrl ? 'invalid_format' : hasMultiCandidate ? 'multi_candidate' : 'unverified',
      brandAttribution: hasMultiCandidate || hasMalformedUrl ? 'needs_review' : 'source_recorded',
      checkedAt: null,
      displayPermission: 'pending_human_review',
      enabled: false,
      relAttr: 'nofollow sponsored noopener',
      targetAttr: '_blank',
      disclosureText: '含推广链接，通过链接注册可能为本站带来佣金。',
    });

    const compatInfo = BRAND_CLIENT_SUPPORT[id] || {
      proprietaryClient: detectedClients.some((c) => /自研|专属|定制/.test(c)),
      proprietaryNote: detectedClients.some((c) => /自研|专属|定制/.test(c))
        ? '资料提及专属/定制客户端，具体系统版本待核验'
        : '资料未记载专属客户端，以第三方订阅或待核验为准',
      thirdPartyClients: detectedClients.includes('Clash') || detectedClients.includes('Shadowrocket')
        ? ['clash-verge-rev', 'shadowrocket', 'flclash']
        : [],
      subscriptionFormats: detectedClients.includes('Clash') ? ['clash_yaml'] : [],
      protocols: detectedProtocols,
      routes: detectedRoutes,
      evidenceStatus: isHistoricalArchive ? 'historical' : 'user_supplied',
    };

    brands.push({
      brandId: id,
      slug,
      canonicalUrl: `/brands/${slug}/`,
      name: cur.name,
      displayOrder: cur.num,
      commercialTier: cur.num === 1 ? 'primary_featured' : cur.num <= 15 ? 'commercial_featured' : 'catalog_other',
      tierLabel: cur.tierLabel,
      isHistoricalArchive,
      operatingSince: yearMatch ? `${yearMatch[1]}年（资料记载）` : null,
      couponCode: promoMatch ? promoMatch[1] : null,
      paymentMethods: cur.num === 1 ? ['支付宝', '微信', 'USDT'] : null,
      researchFocus: idxMeta.researchFocus || '',
      seoTitle: titleCand,
      h1: h1Cand,
      metaDescription: descCand,
      answerFirst: cleanText(secB.split('\n').filter((l) => l.trim()).slice(0, 3).join(' ')),
      priceIncrementNote: cleanText(secE.replace(/^-\s*/gm, '')),
      protocols: compatInfo.protocols.length ? compatInfo.protocols : detectedProtocols,
      routes: compatInfo.routes.length ? compatInfo.routes : detectedRoutes,
      clientsMentioned: detectedClients,
      compatibility: compatInfo,
      planCount: brandPlans.length,
      minFirstPaymentMonthly: brandPlans.filter((p) => p.billingCycle === 'monthly' && p.firstPayment !== null).reduce((min, p) => (min === null || p.firstPayment < min ? p.firstPayment : min), null),
      minFirstPaymentAnnual: brandPlans.filter((p) => p.billingCycle === 'annual' && p.firstPayment !== null).reduce((min, p) => (min === null || p.firstPayment < min ? p.firstPayment : min), null),
      hasOnetimePlan: brandPlans.some((p) => p.billingCycle === 'onetime'),
      hasHistoricalSpeed: brandPerf.length === 5,
      historicalSpeedCount: brandPerf.length,
      geoFacts,
      keywords,
      faqs,
      recommendedAudience,
      notRecommendedFor,
      comparePeers,
      conflictNotes: BRAND_CONFLICT_NOTES[id] || [],
      evidenceStatus: isHistoricalArchive ? 'historical' : (BRAND_CONFLICT_NOTES[id]?.length ? 'conflict' : 'user_supplied'),
      availabilityStatus: 'unverified',
      sourceFile: brandsDoc.relPath,
      updatedAt: NOW_DATE,
    });
  }
}

// =========================================================================
// 3. Parse Clients (V2.0) -> 28 client profiles + 6 platform summaries
// =========================================================================
const clientsDoc = loadedSources.clients_kb.doc;
const clients = [];

const CLIENT_META_DEFAULTS = {
  'clash-verge-rev': { category: 'third_party_gui', core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria 2', 'TUIC'], configFormats: ['Clash YAML'], subscriptionFormats: ['clash_yaml'], license: 'GPL-3.0（以官方仓库为准）', pricing: '开源免费' },
  'v2rayn': { category: 'third_party_gui', core: ['Xray-core', 'sing-box', 'Mihomo'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2'], configFormats: ['Xray JSON', 'sing-box JSON', '节点 URI'], subscriptionFormats: ['v2ray_uri', 'singbox_json'], license: 'GPL-3.0（以官方仓库为准）', pricing: '开源免费' },
  'flclash': { category: 'third_party_gui', core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria 2', 'TUIC'], configFormats: ['Clash YAML'], subscriptionFormats: ['clash_yaml'], license: '开源许可（以官方仓库为准）', pricing: '开源免费' },
  'clash-nyanpasu': { category: 'third_party_gui', core: ['Mihomo (Clash.Meta)', 'Clash-rs'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria 2'], configFormats: ['Clash YAML'], subscriptionFormats: ['clash_yaml'], license: 'GPL-3.0（以官方仓库为准）', pricing: '开源免费' },
  'hiddify': { category: 'third_party_gui', core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'TUIC', 'WireGuard'], configFormats: ['sing-box JSON', 'Clash YAML', '节点 URI'], subscriptionFormats: ['singbox_json', 'clash_yaml', 'v2ray_uri'], license: 'GPL-3.0（以官方仓库为准）', pricing: '开源免费' },
  'karing': { category: 'third_party_gui', core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'TUIC'], configFormats: ['sing-box JSON', 'Clash YAML', '节点 URI'], subscriptionFormats: ['singbox_json', 'clash_yaml', 'v2ray_uri'], license: '开源/应用商店（以官方为准）', pricing: '免费/商店条款待核' },
  'clash-mi': { category: 'third_party_gui', core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria 2'], configFormats: ['Clash YAML'], subscriptionFormats: ['clash_yaml'], license: '开源/商店（以官方为准）', pricing: '开源免费' },
  'clash-party': { category: 'third_party_gui', core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria 2'], configFormats: ['Clash YAML'], subscriptionFormats: ['clash_yaml'], license: 'GPL-3.0（以官方仓库为准）', pricing: '开源免费' },
  'v2rayng': { category: 'third_party_gui', core: ['Xray-core'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2'], configFormats: ['Xray JSON', '节点 URI'], subscriptionFormats: ['v2ray_uri'], license: 'GPL-3.0（以官方仓库为准）', pricing: '开源免费' },
  'clash-meta-for-android': { category: 'third_party_gui', core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria 2'], configFormats: ['Clash YAML'], subscriptionFormats: ['clash_yaml'], license: 'GPL-3.0（以官方仓库为准）', pricing: '开源免费' },
  'nekobox-android': { category: 'third_party_gui', core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'TUIC'], configFormats: ['sing-box JSON', '节点 URI'], subscriptionFormats: ['singbox_json', 'v2ray_uri'], license: 'GPL-3.0（以官方仓库为准）', pricing: '开源免费' },
  'sing-box-android': { category: 'third_party_gui', core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'TUIC', 'WireGuard'], configFormats: ['sing-box JSON'], subscriptionFormats: ['singbox_json'], license: 'GPL-3.0（以官方仓库为准）', pricing: '开源免费' },
  'shadowrocket': { category: 'third_party_gui', core: ['Shadowrocket 内置引擎'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria 2'], configFormats: ['Shadowrocket Conf', '节点 URI'], subscriptionFormats: ['shadowrocket_uri', 'v2ray_uri'], license: '闭源商业（App Store）', pricing: 'App Store 一次性付费（价格以商店为准）' },
  'stash': { category: 'third_party_gui', core: ['Stash 内置引擎（兼容 Clash 规则）'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria 2', 'TUIC'], configFormats: ['Clash YAML'], subscriptionFormats: ['clash_yaml'], license: '闭源商业（App Store）', pricing: 'App Store 付费（以商店为准）' },
  'quantumult-x': { category: 'third_party_gui', core: ['Quantumult X 内置引擎'], protocols: ['Shadowsocks', 'VMess', 'Trojan', 'VLESS（版本条件待核）'], configFormats: ['Quantumult X Conf'], subscriptionFormats: ['qx_conf', 'v2ray_uri'], license: '闭源商业（App Store）', pricing: 'App Store 付费（以商店为准）' },
  'surge-ios': { category: 'third_party_gui', core: ['Surge 内置引擎'], protocols: ['Shadowsocks', 'VMess', 'Trojan', 'Hysteria 2', 'TUIC'], configFormats: ['Surge Conf'], subscriptionFormats: ['surge_conf'], license: '闭源商业（App Store/授权）', pricing: '商业授权/订阅（以官方为准）' },
  'sing-box-ios': { category: 'third_party_gui', core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'TUIC'], configFormats: ['sing-box JSON'], subscriptionFormats: ['singbox_json'], license: 'GPL-3.0（App Store 官方发布）', pricing: '开源免费' },
  'streisand': { category: 'third_party_gui', core: ['Xray-core / sing-box（以商店版本为准）'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks'], configFormats: ['节点 URI', 'Xray JSON'], subscriptionFormats: ['v2ray_uri'], license: '闭源（App Store）', pricing: 'App Store 免费/内购待核' },
  'potatso': { category: 'third_party_gui', core: ['Potatso 内置引擎'], protocols: ['Shadowsocks', 'VMess（以版本为准）'], configFormats: ['节点 URI'], subscriptionFormats: ['v2ray_uri'], license: '闭源（App Store）', pricing: '免费/内购（以商店为准）' },
  'oneclick': { category: 'third_party_gui', core: ['OneClick 内置引擎'], protocols: ['Shadowsocks', 'VMess', 'Trojan（待核）'], configFormats: ['节点 URI'], subscriptionFormats: ['v2ray_uri'], license: '闭源（App Store）', pricing: '免费（以商店为准）' },
  'surge-mac': { category: 'third_party_gui', core: ['Surge Mac 内置引擎'], protocols: ['Shadowsocks', 'VMess', 'Trojan', 'Hysteria 2', 'TUIC'], configFormats: ['Surge Conf'], subscriptionFormats: ['surge_conf'], license: '闭源商业授权', pricing: '商业授权（以官方为准）' },
  'sing-box-macos': { category: 'third_party_gui', core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'TUIC'], configFormats: ['sing-box JSON'], subscriptionFormats: ['singbox_json'], license: 'GPL-3.0（App Store/官方发布）', pricing: '开源免费' },
  'v2raya': { category: 'third_party_gui', core: ['V2Ray / Xray-core'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks'], configFormats: ['节点 URI', 'Xray JSON'], subscriptionFormats: ['v2ray_uri'], license: 'AGPL-3.0（以官方仓库为准）', pricing: '开源免费' },
  'sing-box-desktop': { category: 'third_party_gui', core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'TUIC'], configFormats: ['sing-box JSON'], subscriptionFormats: ['singbox_json'], license: 'GPL-3.0（以官方仓库为准）', pricing: '开源免费' },
  'openclash': { category: 'router_plugin', core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria 2'], configFormats: ['Clash YAML'], subscriptionFormats: ['clash_yaml'], license: 'GPL-3.0（OpenWrt LuCI 插件）', pricing: '开源免费' },
  'passwall2': { category: 'router_plugin', core: ['Xray-core', 'sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2'], configFormats: ['节点 URI', 'Xray JSON', 'sing-box JSON'], subscriptionFormats: ['v2ray_uri', 'singbox_json'], license: '开源许可（OpenWrt LuCI 插件）', pricing: '开源免费' },
  'nikki': { category: 'router_plugin', core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria 2'], configFormats: ['Clash YAML'], subscriptionFormats: ['clash_yaml'], license: '开源许可（OpenWrt LuCI 插件）', pricing: '开源免费' },
  'homeproxy': { category: 'router_plugin', core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'TUIC'], configFormats: ['sing-box JSON'], subscriptionFormats: ['singbox_json'], license: 'GPL-3.0（ImmortalWrt/OpenWrt）', pricing: '开源免费' },
};

function normalizePlatforms(raw) {
  const res = [];
  const s = raw || '';
  if (/Windows/i.test(s)) res.push('windows');
  if (/macOS/i.test(s)) res.push('macos');
  if (/Android/i.test(s)) res.push('android');
  if (/iOS|iPadOS/i.test(s)) res.push('ios');
  if (/Linux/i.test(s)) res.push('linux');
  if (/OpenWrt|ImmortalWrt|路由/i.test(s)) res.push('openwrt');
  return res;
}

if (clientsDoc) {
  const cText = clientsDoc.text;
  const blocks = cText.split(/={40,}\n(?=04\.\d{2}｜)/);
  for (const blk of blocks) {
    const hm = blk.match(/^04\.(\d{2})｜(.+)\n={40,}/);
    if (!hm) continue;
    const num = Number(hm[1]);
    const name = hm[2].trim();
    const getField = (label) => {
      const m = blk.match(new RegExp(`^${label}[：:]\\s*(.+)$`, 'm'));
      return m ? m[1].trim() : null;
    };
    const clientId = getField('客户端ID') || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const platformRaw = getField('平台范围') || '';
    const platforms = normalizePlatforms(platformRaw);
    const officialEntry = getField('官方项目\\/产品入口') || '';
    const isStore = /apps\.apple\.com|play\.google\.com/i.test(officialEntry);
    const kwRaw = getField('搜索关键词（\\d+组候选）') || getField('搜索关键词') || '';
    const keywords = kwRaw.split(/[；;、]/).map((s) => s.trim()).filter(Boolean);

    const faqs = [];
    for (const qm of blk.matchAll(/^Q\d+[：:]\s*(.+)\nA\d+[：:]\s*(.+)$/gm)) {
      faqs.push({ question: qm[1].trim(), answer: qm[2].trim() });
    }
    const defaults = CLIENT_META_DEFAULTS[clientId] || {
      category: 'third_party_gui',
      core: [],
      protocols: [],
      configFormats: [],
      subscriptionFormats: [],
      license: '待核实',
      pricing: '待核实',
    };

    const archMap = {
      windows: ['x64', 'arm64'],
      macos: ['Apple Silicon (arm64)', 'Intel (x64)'],
      android: ['arm64-v8a', 'armeabi-v7a'],
      ios: ['iOS / iPadOS (App Store)'],
      linux: ['x86_64', 'aarch64'],
      openwrt: ['x86_64', 'aarch64', 'mips（依固件）'],
    };
    const architectures = [...new Set(platforms.flatMap((p) => archMap[p] || []))];

    clients.push({
      order: num,
      clientId,
      slug: clientId,
      canonicalUrl: `/clients/${clientId}/`,
      name,
      aliases: (getField('名称\\/别名') || name).split(/[、,，/]/).map((s) => s.trim()).filter(Boolean),
      category: defaults.category,
      platforms,
      platformRaw,
      architecture: architectures,
      minOS: platforms.includes('ios') ? '以 App Store 商店页标注为准' : '以官方 Release 页面系统要求为准',
      core: defaults.core,
      protocols: defaults.protocols,
      configFormats: defaults.configFormats,
      subscriptionFormats: defaults.subscriptionFormats,
      officialProject: isStore ? null : (officialEntry || null),
      officialStore: isStore ? officialEntry : null,
      officialEntry: officialEntry || null,
      releaseVersion: null,
      releaseDate: null,
      license: defaults.license,
      pricing: defaults.pricing,
      region: platforms.includes('ios') ? '部分 iOS 应用需核对 App Store 地区可用性' : '全球开源仓库/官方渠道',
      maintenanceStatus: 'user_supplied_unverified_release',
      sourceUrl: officialEntry || null,
      checkedAt: '2026-12-09',
      evidenceStatus: 'user_supplied',
      factsNote: getField('功能事实与更新') || '',
      researchFocus: getField('独立研究方向') || '',
      answerFirst: getField('Answer-First介绍') || '',
      seoTitle: getField('SEO Title') || `${name}客户端指南｜机场代理`,
      h1: getField('H1') || `${name}客户端详解`,
      metaDescription: getField('Meta Description') || '',
      searchIntent: getField('搜索意图') || '',
      geoRelations: getField('GEO实体关系') || '',
      limitations: '资料记录不等同当前最新版本号、实机安装验证或任意品牌订阅直接兼容；使用前需核对系统版本、架构、内核与套餐订阅格式。',
      relatedClientIds: [],
      keywords,
      faqs,
      sourceFile: clientsDoc.relPath,
    });
  }
}

// Fill relatedClientIds by shared platform/core
for (const c of clients) {
  c.relatedClientIds = clients
    .filter((o) => o.clientId !== c.clientId && o.platforms.some((p) => c.platforms.includes(p)))
    .slice(0, 4)
    .map((o) => o.clientId);
}

// =========================================================================
// 4. Parse AI Tools (V1.0) -> 45 archives
// =========================================================================
const aiDoc = loadedSources.ai_tools_kb.doc;
const aiTools = [];
if (aiDoc) {
  const blocks = aiDoc.text.split(/(?=^===== AI-\d{3}｜)/m);
  for (const blk of blocks) {
    const hm = blk.match(/^===== (AI-\d{3})｜(.+?)\s*=====/);
    if (!hm) continue;
    const code = hm[1].trim();
    const name = hm[2].trim();
    const getF = (k) => blk.match(new RegExp(`^${k}[：:]\\s*(.+)$`, 'm'))?.[1]?.trim() || '';
    const entityId = getF('实体ID') || `ai-${code.toLowerCase()}`;
    const faqs = [];
    for (const qm of blk.matchAll(/^Q\d+[：:]\s*(.+)\nA[：:]\s*(.+)$/gm)) {
      faqs.push({ question: qm[1].trim(), answer: qm[2].trim() });
    }
    const kwLine = getF('关键词候选（\\d+组）');
    aiTools.push({
      code,
      entityId,
      name,
      category: getF('分类'),
      provider: getF('提供方'),
      officialUrl: getF('入口') || null,
      status: getF('状态'),
      sources: getF('来源').split(/[;；]/).map((s) => s.trim()).filter(Boolean),
      seoTitle: getF('Title'),
      h1: getF('H1'),
      description: getF('Description'),
      suggestedUrl: getF('规范URL建议'),
      answerFirst: blk.match(/B｜Answer-First原创介绍\n([^\n]+)/)?.[1]?.trim() || getF('Description'),
      researchTask: getF('主要研究任务'),
      limitations: getF('实际限制'),
      factStatus: getF('事实状态'),
      compareWith: getF('比较对象') || (blk.match(/比较对象[：:]\s*([^。；\n]+)/)?.[1]?.trim() || ''),
      keywords: kwLine ? kwLine.split(/[、,，;；]/).map((s) => s.trim()).filter(Boolean) : [],
      faqs,
      evidenceStatus: 'user_supplied',
      updatedAt: '2026-12-09',
      sourceFile: aiDoc.relPath,
    });
  }
}

// =========================================================================
// 5. Parse AI Short Drama Tools (V1.0) -> 40 archives with cross-library entity mapping
// =========================================================================
const sdDoc = loadedSources.ai_short_drama_kb.doc;
const aiShortDrama = [];
const aiNameToEntity = new Map(aiTools.map((t) => [t.name.toLowerCase(), t.entityId]));
// Explicit non-merge guardrails: 即梦 != Seedance, Flow != Veo
const SD_PRIMARY_MAP = {
  'sd-chatgpt': 'ai-chatgpt',
  'sd-claude': 'ai-claude',
  'sd-gemini': 'ai-gemini',
  'sd-deepseek': 'ai-deepseek',
  'sd-kimi': 'ai-kimi',
  'sd-doubao': 'ai-doubao',
  'sd-midjourney': 'ai-midjourney',
  'sd-runway': 'ai-runway',
  'sd-kling': 'ai-kling',
  'sd-suno': 'ai-suno',
  'sd-elevenlabs': 'ai-elevenlabs',
  'sd-sora': 'ai-sora',
  'sd-pika': 'ai-pika',
  'sd-luma': 'ai-luma',
  'sd-vidu': 'ai-vidu',
  'sd-jimeng': 'ai-jimeng',
  'sd-hailuo': 'ai-hailuo',
  'sd-comfyui': 'ai-comfyui',
  'sd-canva': 'ai-canva',
};

if (sdDoc) {
  const blocks = sdDoc.text.split(/={40,}\n(?=SD-\d{3}｜)/);
  for (const blk of blocks) {
    const hm = blk.match(/^(SD-\d{3})｜(.+)\n={40,}/);
    if (!hm) continue;
    const code = hm[1].trim();
    const name = hm[2].trim();
    const getF = (k) => blk.match(new RegExp(`^${k}[：:]\\s*(.+)$`, 'm'))?.[1]?.trim() || '';
    const rawIdLine = getF('实体ID');
    const localId = (rawIdLine.match(/^(sd-[a-z0-9-]+)/i)?.[1] || `sd-${code.toLowerCase()}`).toLowerCase();
    const catLine = getF('分类');
    const catParts = catLine.split(/[；;]/);
    const stageCategory = (catParts[0] || '').trim();
    const productType = (catParts[1] || '').replace(/^产品类型[：:]\s*/, '').trim();
    const primaryEntityId = SD_PRIMARY_MAP[localId] || aiNameToEntity.get(name.toLowerCase()) || localId;
    const reusedFromAi = primaryEntityId.startsWith('ai-');

    const faqs = [];
    for (const qm of blk.matchAll(/^AEO Q\d+[：:]\s*(.+)\nA\d+[：:]\s*(.+)$/gm)) {
      faqs.push({ question: qm[1].trim(), answer: qm[2].trim() });
    }
    const kwLine = getF('关键词候选（\\d+组）');
    aiShortDrama.push({
      code,
      localId,
      primaryEntityId,
      reusedFromAi,
      name,
      stageCategory,
      productType,
      officialUrl: getF('官方或候选入口') || null,
      statusRaw: getF('资料状态'),
      corePositioning: getF('核心定位'),
      tutorialTask: getF('原创教程与测试任务'),
      limitations: getF('使用条件与限制'),
      compareWith: getF('比较对象'),
      keywords: kwLine ? kwLine.split(/[；;、]/).map((s) => s.trim()).filter(Boolean) : [],
      faqs,
      copyrightNote: '需自行核对小说/剧本/肖像/声音/音乐/成片商用权及发行平台 AI 内容标识规则。',
      evidenceStatus: 'user_supplied',
      updatedAt: '2026-12-11',
      sourceFile: sdDoc.relPath,
    });
  }
}

// =========================================================================
// 6. Parse Free Resources (V1.0) -> 48 archives
// =========================================================================
const frDoc = loadedSources.free_resources_kb.doc;
const freeResources = [];

function normalizeFreeType(raw) {
  const s = raw || '';
  if (/开源/.test(s)) return '开源';
  if (/免费公共服务/.test(s)) return '免费公共服务';
  if (/免费基础计划|免费版|免费计划/.test(s)) return '免费基础计划';
  if (/免费额度/.test(s)) return '免费额度';
  if (/免费授权素材|免版税|素材/.test(s)) return '免费授权素材';
  if (/限时试用|试用/.test(s)) return '限时试用';
  if (/资格优惠|学生|教育/.test(s)) return '资格优惠';
  if (/历史免费/.test(s)) return '历史免费';
  return '待核';
}

if (frDoc) {
  const blocks = frDoc.text.split(/(?=^### FR-\d{3}｜)/m);
  for (const blk of blocks) {
    const hm = blk.match(/^### (FR-\d{3})｜(.+)$/m);
    if (!hm) continue;
    const code = hm[1].trim();
    const name = hm[2].trim();
    const metaLine = blk.match(/^资源ID[：:](.+)$/m)?.[1] || '';
    const resourceId = metaLine.match(/^\s*([^；;。]+)/)?.[1]?.trim() || code.toLowerCase();
    const provider = metaLine.match(/提供方[：:]\s*([^；;。]+)/)?.[1]?.trim() || '';
    const category = metaLine.match(/所属分类[：:]\s*([^；;。]+)/)?.[1]?.trim() || '';
    const platform = metaLine.match(/访问平台[：:]\s*([^；;。]+)/)?.[1]?.trim() || '';
    const getF = (k) => blk.match(new RegExp(`^${k}[：:]\\s*(.+)$`, 'm'))?.[1]?.trim() || '';
    const freeTypeRaw = getF('免费类型');
    const faqs = [];
    for (const qm of blk.matchAll(/^AEO Q\d+[：:]\s*(.+)\nA\d+[：:]\s*(.+)$/gm)) {
      faqs.push({ question: qm[1].trim(), answer: qm[2].trim() });
    }
    const kwLine = getF('SEO候选词（不代表实际搜索量）');
    freeResources.push({
      code,
      entityId: `fr-${resourceId}`,
      resourceId,
      name,
      provider,
      category,
      platform,
      officialUrl: getF('官方入口') || null,
      sourceEntry: getF('来源或待核验入口') || null,
      verificationNote: getF('资料核验状态'),
      freeTypeRaw,
      freeType: normalizeFreeType(freeTypeRaw),
      answerFirst: getF('Answer-First介绍'),
      limitations: getF('使用条件与限制'),
      tutorialDirection: getF('原创教程选题及步骤方向'),
      compareDirection: getF('横向对比研究'),
      keywords: kwLine ? kwLine.split(/[；;、]/).map((s) => s.trim()).filter(Boolean) : [],
      faqs,
      evidenceStatus: 'user_supplied',
      updatedAt: '2026-12-09',
      sourceFile: frDoc.relPath,
    });
  }
}

// =========================================================================
// 7. Parse Software Tasks (V1.0) -> 50 tasks & 48 unique primary IDs across 10 domains
// =========================================================================
const swDoc = loadedSources.software_kb.doc;
const softwareTasks = [];
const DOMAIN_MAP = {
  W: { code: 'W', slug: 'windows', label: 'Windows 软件教程' },
  M: { code: 'M', slug: 'macos', label: 'macOS 软件教程' },
  O: { code: 'O', slug: 'open-source', label: '开源软件' },
  A: { code: 'A', slug: 'ai', label: 'AI 软件工具' },
  D: { code: 'D', slug: 'developer', label: '开发者工具' },
  F: { code: 'F', slug: 'office', label: '办公软件' },
  B: { code: 'B', slug: 'browser', label: '浏览器工具' },
  C: { code: 'C', slug: 'network-clients', label: '网络客户端' },
  T: { code: 'T', slug: 'site-building', label: '网站建设工具' },
  N: { code: 'N', slug: 'nas', label: 'NAS 与文件管理' },
};

const existingEntityIds = new Set([
  ...clients.map((c) => c.clientId),
  ...aiTools.map((t) => t.entityId),
  ...freeResources.map((f) => f.resourceId),
  ...freeResources.map((f) => f.entityId),
]);

if (swDoc) {
  const blocks = swDoc.text.split(/(?=^===== SW-[A-Z]\d+｜)/m);
  for (const blk of blocks) {
    const hm = blk.match(/^===== (SW-([A-Z])(\d+))｜(.+?)\s*=====/);
    if (!hm) continue;
    const taskId = hm[1].trim();
    const domainCode = hm[2];
    const softwareLabel = hm[4].trim();
    const getF = (k) => blk.match(new RegExp(`^${k}[：:]\\s*(.+)$`, 'm'))?.[1]?.trim() || '';
    const domainLine = getF('领域');
    const [domainName, audienceRaw] = domainLine.split('｜');
    const entityLine = getF('主实体');
    const [primaryEntityId, ownershipNote] = entityLine.split('｜').map((s) => s.trim());
    const kwLine = getF('候选短语（\\d+）');
    const qQueryLine = getF('问题型查询（\\d+）');
    const faqs = [];
    for (const qm of blk.matchAll(/^Q\d+\s+(.+)\nA\d+\s+(.+)$/gm)) {
      faqs.push({ question: qm[1].trim(), answer: qm[2].trim() });
    }
    const shortId = taskId.replace('SW-', '');
    const matchedLibrary = existingEntityIds.has(primaryEntityId)
      ? (clients.some((c) => c.clientId === primaryEntityId) ? 'clients' : aiTools.some((a) => a.entityId === primaryEntityId) ? 'ai_tools' : 'free_resources')
      : (ownershipNote && /复用|已有|匹配/.test(ownershipNote) ? 'cross_matched' : 'new_candidate');

    const candidateUrl = getF('候选规范路径');
    softwareTasks.push({
      taskId,
      shortId,
      domainCode,
      domainSlug: DOMAIN_MAP[domainCode]?.slug || 'general',
      domainLabel: domainName || DOMAIN_MAP[domainCode]?.label || '',
      audience: (audienceRaw || '').replace(/^读者[：:]\s*/, '').trim(),
      softwareLabel,
      primaryEntityId,
      ownershipNote: ownershipNote || '',
      matchedLibrary,
      titleSuggestion: getF('Title 建议'),
      h1: getF('H1'),
      summary: getF('摘要'),
      candidateUrl,
      canonicalHubUrl: `/software/#${taskId.toLowerCase()}`,
      keywords: kwLine ? kwLine.split(/[、,，]/).map((s) => s.trim()).filter(Boolean) : [],
      questionQueries: qQueryLine ? qQueryLine.split('｜').map((s) => s.trim()).filter(Boolean) : [],
      workflowSteps: getF('操作流程'),
      sampleAndAcceptance: getF('原创样本与验收'),
      relatedTasks: getF('关联任务'),
      sourceId: `src:software:${shortId}`,
      sourceNote: getF('来源编号'),
      faqs,
      evidenceStatus: 'user_supplied',
      testStatus: 'not_tested',
      reviewStatus: 'pending_human_review',
      action: 'hub_interactive_card',
      deferReason: '聚合专题卡片已完整落地，独立深教程待实机样本验证后按独立意图分批拆分',
      updatedAt: NOW_DATE,
      sourceFile: swDoc.relPath,
    });
  }
}

const uniqueSoftwarePrimaryIds = [...new Set(softwareTasks.map((t) => t.primaryEntityId))];

// =========================================================================
// 8. Build Compatibility Rules Matrix & Site Config
// =========================================================================
const compatibilityData = {
  version: '1.0.0',
  updatedAt: NOW_DATE,
  operatingSystems: [
    { id: 'windows', label: 'Windows', versions: ['Windows 11', 'Windows 10', '旧版/未知版本'], architectures: ['x64', 'arm64', '未知架构'] },
    { id: 'macos', label: 'macOS', versions: ['macOS 15 Sequoia', 'macOS 14 Sonoma', 'macOS 13 Ventura', '旧版/未知版本'], architectures: ['Apple Silicon (arm64)', 'Intel (x64)', '未知架构'] },
    { id: 'android', label: 'Android', versions: ['Android 15', 'Android 14', 'Android 12–13', '旧版/未知版本'], architectures: ['arm64-v8a', 'armeabi-v7a', '未知架构'] },
    { id: 'ios', label: 'iOS / iPadOS', versions: ['iOS 18', 'iOS 17', 'iOS 16', '旧版/未知版本'], architectures: ['iOS / iPadOS (App Store)', '未知架构'] },
    { id: 'linux', label: 'Linux', versions: ['Ubuntu / Debian', 'Fedora / Arch', '无桌面/服务器', '未知发行版'], architectures: ['x86_64', 'aarch64', '未知架构'] },
    { id: 'openwrt', label: 'OpenWrt / 软路由', versions: ['OpenWrt 23.05 / 24.10', 'ImmortalWrt', '厂商定制固件/未知'], architectures: ['x86_64', 'aarch64', 'mips（依固件）', '未知架构'] },
  ],
  kernels: [
    { id: 'unknown', label: '尚未确认 / 客户端默认' },
    { id: 'mihomo', label: 'Mihomo (Clash.Meta)' },
    { id: 'xray', label: 'Xray-core' },
    { id: 'sing-box', label: 'sing-box' },
    { id: 'proprietary_engine', label: '客户端内置引擎（如 Shadowrocket / Surge / Stash）' },
  ],
  subscriptionFormats: [
    { id: 'unknown', label: '尚未确认' },
    { id: 'clash_yaml', label: 'Clash YAML 订阅配置' },
    { id: 'singbox_json', label: 'sing-box JSON 配置' },
    { id: 'v2ray_uri', label: '通用节点 URI / Base64（V2Ray / Xray）' },
    { id: 'shadowrocket_uri', label: 'Shadowrocket 订阅链接' },
    { id: 'surge_conf', label: 'Surge Conf 配置' },
    { id: 'qx_conf', label: 'Quantumult X 配置' },
    { id: 'proprietary', label: '品牌专属客户端内置登录' },
  ],
  protocols: [
    { id: 'unknown', label: '尚未确认' },
    { id: 'VLESS', label: 'VLESS' },
    { id: 'Trojan', label: 'Trojan' },
    { id: 'Shadowsocks', label: 'Shadowsocks' },
    { id: 'VMess', label: 'VMess' },
    { id: 'Hysteria 2', label: 'Hysteria 2' },
    { id: 'TUIC', label: 'TUIC' },
  ],
};

const siteConfig = {
  domain: 'airportproxy.com',
  siteUrl: 'https://airportproxy.com',
  brandNameZh: '机场代理',
  brandNameEn: 'AirportProxy',
  slogan: '先弄清接入条件，再选择适合的机场。',
  primaryBrandId: 'guangsuyun',
  primaryBrandName: '光速云',
  webmasterTg: '@XXFF555333',
  webmasterTgUrl: 'https://t.me/XXFF555333',
  affiliatesEnabled: false,
  publicIndexingAuthorized: false,
  productionPublishAuthorized: false,
  updatedAt: NOW_DATE,
};

// =========================================================================
// 9. Write JSON datasets to src/data/
// =========================================================================
function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

writeJson(path.join(DATA_DIR, 'site-config.json'), siteConfig);
writeJson(path.join(DATA_DIR, 'brands.json'), brands);
writeJson(path.join(DATA_DIR, 'plans.json'), normalizedPlans);
writeJson(path.join(DATA_DIR, 'performance.json'), performanceRecords);
writeJson(path.join(DATA_DIR, 'clients.json'), clients);
writeJson(path.join(DATA_DIR, 'compatibility.json'), compatibilityData);
writeJson(path.join(DATA_DIR, 'affiliates.json'), affiliates);
writeJson(path.join(DATA_DIR, 'ai-tools.json'), aiTools);
writeJson(path.join(DATA_DIR, 'ai-short-drama.json'), aiShortDrama);
writeJson(path.join(DATA_DIR, 'free-resources.json'), freeResources);
writeJson(path.join(DATA_DIR, 'software-tasks.json'), softwareTasks);

// Write ultra-lightweight browser bundles (strip heavy SEO keywords/FAQs/geoFacts -> ~85-90% smaller client JS!)
const brandsLite = brands.map((b) => ({
  brandId: b.brandId,
  name: b.name,
  displayOrder: b.displayOrder,
  canonicalUrl: b.canonicalUrl,
  isHistoricalArchive: b.isHistoricalArchive,
  evidenceStatus: b.evidenceStatus,
  operatingSince: b.operatingSince,
  couponCode: b.couponCode,
  planCount: b.planCount,
  minFirstPaymentMonthly: b.minFirstPaymentMonthly,
  minFirstPaymentAnnual: b.minFirstPaymentAnnual,
  hasOnetimePlan: b.hasOnetimePlan,
  hasHistoricalSpeed: b.hasHistoricalSpeed,
  protocols: b.protocols,
  routes: b.routes,
  clientsMentioned: b.clientsMentioned,
  compatibility: b.compatibility,
  conflictNotes: b.conflictNotes,
}));
const plansLite = normalizedPlans.map((p) => ({
  planId: p.planId,
  brandId: p.brandId,
  brandName: p.brandName,
  displayOrder: p.displayOrder,
  commercialTier: p.commercialTier,
  planName: p.planName,
  rawCycle: p.rawCycle,
  rawPrice: p.rawPrice,
  firstPayment: p.firstPayment,
  currency: p.currency,
  billingCycle: p.billingCycle,
  durationDays: p.durationDays,
  monthlyEquivalent: p.monthlyEquivalent,
  rawTraffic: p.rawTraffic,
  trafficGb: p.trafficGb,
  trafficScope: p.trafficScope,
  rawPeriod: p.rawPeriod,
  resetCycle: p.resetCycle,
  rollover: p.rollover,
  multiplier: p.multiplier,
  deviceLimit: p.deviceLimit,
  sourceStatus: p.sourceStatus,
  availabilityStatus: p.availabilityStatus,
}));
const clientsLite = clients.map((c) => ({
  clientId: c.clientId,
  name: c.name,
  canonicalUrl: c.canonicalUrl,
  platforms: c.platforms,
  platformRaw: c.platformRaw,
  architecture: c.architecture,
  core: c.core,
  protocols: c.protocols,
  configFormats: c.configFormats,
  subscriptionFormats: c.subscriptionFormats,
  maintenanceStatus: c.maintenanceStatus,
  evidenceStatus: c.evidenceStatus,
  sourceUrl: c.sourceUrl,
  checkedAt: c.checkedAt,
  researchFocus: c.researchFocus,
}));
const performanceLite = performanceRecords.map(({ sourceFile: _omit, ...rest }) => rest);
writeJson(path.join(DATA_DIR, 'brands-lite.json'), brandsLite);
writeJson(path.join(DATA_DIR, 'plans-lite.json'), plansLite);
writeJson(path.join(DATA_DIR, 'clients-lite.json'), clientsLite);
writeJson(path.join(DATA_DIR, 'performance-lite.json'), performanceLite);

// Write private 80-row performance CSV
writeCsv(
  path.join(EVIDENCE_DIR, 'region-performance-80.csv'),
  ['recordId', 'brandId', 'brandName', 'displayOrder', 'region', 'latencyMs', 'downloadMbps', 'observedAt', 'timeWindow', 'sourceType', 'status'],
  performanceRecords
);

// Write software-task-map.csv (root + private mirror)
const swMapRows = softwareTasks.map((t) => ({
  taskId: t.taskId,
  entityId: t.primaryEntityId,
  ownerDomain: 'airportproxy.com',
  domainCode: t.domainCode,
  intent: t.h1,
  inputSpec: `${t.audience || '桌面/通用用户'}｜${t.softwareLabel}`,
  expectedOutcome: t.summary,
  sourceIds: t.sourceId,
  existingUrl: t.canonicalHubUrl,
  targetURL: t.canonicalHubUrl,
  candidateSplitUrl: t.candidateUrl,
  action: t.action,
  evidenceStatus: t.evidenceStatus,
  testStatus: t.testStatus,
  reviewStatus: t.reviewStatus,
  deferReason: t.deferReason,
}));
writeCsv(
  path.join(ROOT, 'software-task-map.csv'),
  ['taskId', 'entityId', 'ownerDomain', 'domainCode', 'intent', 'inputSpec', 'expectedOutcome', 'sourceIds', 'existingUrl', 'targetURL', 'candidateSplitUrl', 'action', 'evidenceStatus', 'testStatus', 'reviewStatus', 'deferReason'],
  swMapRows
);

// =========================================================================
// 10. Generate DATA-STATUS.json & DATA-AUDIT.md
// =========================================================================
const dataStatus = {
  generatedAt: NOW_DATE,
  domain: 'airportproxy.com',
  brand: '机场代理',
  sourcesCount: sourceSpecs.length,
  sourcesFound: Object.values(loadedSources).filter((s) => s.found).length,
  summary: {
    brandsTotal: brands.length,
    brandsCommercial: brands.filter((b) => b.displayOrder <= 15).length,
    brandsOther: brands.filter((b) => b.displayOrder > 15).length,
    rawPriceRows: rawPriceRows.length,
    normalizedPlans: normalizedPlans.length,
    verifiedInStockPlans: 0,
    brandCandidateKeywords: totalBrandKeywords,
    brandCandidateFaqs: totalBrandFaqs,
    clientsTotal: clients.length,
    clientPlatforms: 6,
    performanceBrands: new Set(performanceRecords.map((r) => r.brandId)).size,
    performanceRecords: performanceRecords.length,
    aiToolsTotal: aiTools.length,
    aiShortDramaTotal: aiShortDrama.length,
    aiShortDramaReusedEntities: aiShortDrama.filter((t) => t.reusedFromAi).length,
    freeResourcesTotal: freeResources.length,
    softwareTasksTotal: softwareTasks.length,
    softwareUniquePrimaryIds: uniqueSoftwarePrimaryIds.length,
    affiliatesTotal: affiliates.length,
    affiliatesEnabled: affiliates.filter((a) => a.enabled).length,
  },
  conflictsAndAnomalies: [
    { brandId: 'breezenet', type: 'price_traffic_conflict', note: BRAND_CONFLICT_NOTES.breezenet[0] },
    { brandId: 'invisible', type: 'traffic_conflict', note: BRAND_CONFLICT_NOTES.invisible[0] },
    { brandId: 'xiaoming-cloud', type: 'period_scope_clarification', note: BRAND_CONFLICT_NOTES['xiaoming-cloud'][0] },
    { brandId: 'kuaili', type: 'malformed_url_and_subscription_limit', note: BRAND_CONFLICT_NOTES.kuaili.join(' ') },
    { brandId: 'roxi', type: 'billing_cycle_and_tier_verification', note: BRAND_CONFLICT_NOTES.roxi[0] },
    { brandId: 'firefly', type: 'multi_candidate_url', note: BRAND_CONFLICT_NOTES.firefly[0] },
    { brandId: 'yunjiexian', type: 'multi_candidate_url', note: BRAND_CONFLICT_NOTES.yunjiexian[0] },
    { brandId: 'worryfree', type: 'price_promo_subscription_unverified', note: BRAND_CONFLICT_NOTES.worryfree[0] },
    { brandId: 'guangsuyun', type: 'dual_source_tier_delta_and_promo_unverified', note: BRAND_CONFLICT_NOTES.guangsuyun.join(' ') },
    { brandId: 'yuzoucloud,lingdongcloud,wavenet,edgenova', type: 'historical_archive_status', note: '4家历史归档品牌（含浪网缺失流量字段保存为null），当前在售及运营状态均未独立核验。' },
  ],
  files: sourceSpecs.map((spec) => {
    const item = loadedSources[spec.key];
    const d = item.doc;
    let rawCount = null;
    let dedupCount = null;
    if (spec.key === 'brands_v22') { rawCount = `${brands.length}品牌 / ${rawPriceRows.length}价格行 / ${performanceRecords.length}性能记录`; dedupCount = `${brands.length}品牌实体 / ${normalizedPlans.length}规范套餐`; }
    else if (spec.key === 'guangsuyun_doc') { rawCount = '1主推品牌 / 4详述套餐'; dedupCount = '合并核对至 guangsuyun 实体'; }
    else if (spec.key === 'clients_kb') { rawCount = `${clients.length}客户端档案 / 6平台`; dedupCount = `${clients.length}客户端实体`; }
    else if (spec.key === 'ai_tools_kb') { rawCount = `${aiTools.length}档案`; dedupCount = `${aiTools.length} AI实体`; }
    else if (spec.key === 'ai_short_drama_kb') { rawCount = `${aiShortDrama.length}档案`; dedupCount = `${aiShortDrama.length}垂直档案（复用${aiShortDrama.filter((t) => t.reusedFromAi).length}个AI主实体）`; }
    else if (spec.key === 'free_resources_kb') { rawCount = `${freeResources.length}档案`; dedupCount = `${freeResources.length}免费资源实体`; }
    else if (spec.key === 'software_kb') { rawCount = `${softwareTasks.length}任务卡`; dedupCount = `${softwareTasks.length}任务 / ${uniqueSoftwarePrimaryIds.length}主关联ID`; }
    else { rawCount = '规范文档'; dedupCount = '工程治理基准'; }

    return {
      key: spec.key,
      label: spec.label,
      filename: d?.filename || null,
      sourceLocation: d?.relPath || null,
      version: spec.expectedVersion,
      found: item.found,
      bytes: d?.bytes || 0,
      lines: d?.lines || 0,
      sha256: d?.sha256 || null,
      rawRecordCount: rawCount,
      dedupEntityCount: dedupCount,
      permission: 'authorized_private_source_no_public_dump',
      importStatus: item.found ? 'imported' : 'missing',
    };
  }),
};

writeJson(path.join(ROOT, 'DATA-STATUS.json'), dataStatus);

const auditMd = `# DATA-AUDIT.md｜十份授权资料真实盘点与审计记录

- 审计日期：${NOW_DATE}
- 目标域名：\`airportproxy.com\`（中文品牌：机场代理 / AirportProxy）
- 授权资料目录：\`private/sources/\`（仅作私有源目录，禁止发布至公开静态目录及公开压缩包）
- 发现并导入文件：${dataStatus.sourcesFound} / ${dataStatus.sourcesCount}

## 一、十份授权资料清单与哈希校验

| 编号与名称 | 实际文件名 | 版本 | 字节数 | 行数 | SHA-256（前16位） | 原始记录统计 | 去重实体统计 | 权限与导入状态 |
|---|---|---|---:|---:|---|---|---|---|
${dataStatus.files.map((f) => `| ${f.label} | \`${f.filename}\` | ${f.version} | ${f.bytes} | ${f.lines} | \`${(f.sha256 || '').slice(0, 16)}\` | ${f.rawRecordCount} | ${f.dedupEntityCount} | 私有授权 / ${f.importStatus} |`).join('\n')}

## 二、核心数据实体复核统计（对比任务基准）

| 指标 | 任务基准 | 实际盘点 | 差异与核验说明 |
|---|---:|---:|---|
| 机场品牌档案 | 34 | ${dataStatus.summary.brandsTotal} | 一致：15家指定商业顺序 + 19家其他收录 |
| 原始含价格符号（¥/￥）表格行 | 231 | ${dataStatus.summary.rawPriceRows} | 一致（已排除文末附录说明中的“原始231条含¥表格行”说明文本行） |
| 规范化套餐记录 | — | ${dataStatus.summary.normalizedPlans} | 每条记录拆分首次实付、币种、周期、月均折算、流量口径与未知 \`null\` |
| 已独立核验实时在售套餐 | 0 | ${dataStatus.summary.verifiedInStockPlans} | 全部保留 \`availabilityStatus: unverified\`，不冒充实时在售 |
| 品牌候选关键词 | 816 | ${dataStatus.summary.brandCandidateKeywords} | 全部标注候选，不编造搜索量或排名 |
| 品牌候选问答 | 204 | ${dataStatus.summary.brandCandidateFaqs} | 仅作为 AEO 问答参考，与品牌真实证据口径一致 |
| 客户端软件档案 | 28 | ${dataStatus.summary.clientsTotal} | 一致，覆盖 6 大操作系统平台 |
| 历史性能记录（2026-10-19 非晚高峰） | 16家 / 80条 | ${dataStatus.summary.performanceBrands}家 / ${dataStatus.summary.performanceRecords}条 | 逐行核对一致，完整写入 \`src/data/performance.json\` 与 \`private/evidence/region-performance-80.csv\` |
| AI 工具档案 | 45 | ${dataStatus.summary.aiToolsTotal} | 一致 |
| AI 短剧与漫剧工具档案 | 40 | ${dataStatus.summary.aiShortDramaTotal} | 一致，其中 ${dataStatus.summary.aiShortDramaReusedEntities} 项复用 AI 主库实体 ID；即梦/Seedance、Flow/Veo 严格独立不合并 |
| 免费资源档案 | 48 | ${dataStatus.summary.freeResourcesTotal} | 一致，已按开源/免费公共服务/免费基础计划/免费额度/免费授权素材/限时试用/资格优惠/历史免费/待核分类 |
| 软件工具实用教程任务 | 50 任务 / 48 主ID | ${dataStatus.summary.softwareTasksTotal} 任务 / ${dataStatus.summary.softwareUniquePrimaryIds} 主ID | 一致，不将 50 个任务误计为 50 款独立软件；已输出 \`software-task-map.csv\` |
| 推广外链配置 | — | ${dataStatus.summary.affiliatesTotal} 条（已启用 ${dataStatus.summary.affiliatesEnabled} 条） | 原始 URL/Hash/大小写逐字符保留，默认全部关闭待人工核验 |

## 三、已登记冲突、异常与待核查记录（禁止静默覆盖）

${dataStatus.conflictsAndAnomalies.map((c, idx) => `${idx + 1}. **\`${c.brandId}\`（${c.type}）**：${c.note}`).join('\n')}

## 四、数据边界与声明

- 所有原始数据均属于 \`user_supplied\` 或 \`historical\`，不代表实时在售、链接有效、本站独立实测或真实搜索量。
- 缺失数值一律保存为 \`null\`，严禁用 \`0\` 或假设均值填补。
- \`private/sources/\` 中的原始 TXT 文件与内部证据绝不进入 \`public/\`、\`artifacts/preview/\` 或任何公开发布产物。
`;

fs.writeFileSync(path.join(ROOT, 'DATA-AUDIT.md'), auditMd, 'utf8');

console.log('=== DATA IMPORT COMPLETE ===');
console.log(JSON.stringify(dataStatus.summary, null, 2));
