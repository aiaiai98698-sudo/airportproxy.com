export type CheckStepStatus =
  | 'documented'
  | 'incompatible'
  | 'needs_verification'
  | 'no_data'
  | 'historical'
  | 'verified';

export interface AccessCheckInput {
  os: string;
  osVersion?: string;
  architecture?: string;
  clientId: string;
  clientVersion?: string;
  kernel?: string;
  subscriptionFormat: string;
  protocol?: string;
  brandId: string;
  planId?: string;
  deviceCount?: number;
  concurrencyNeed?: string;
}

export interface AccessCheckStep {
  layer: number;
  name: string;
  status: CheckStepStatus;
  statusLabel: string;
  summary: string;
  evidenceSource: string;
  missingChecks: string[];
}

export interface AccessCheckResult {
  valid: boolean;
  errorMessage: string | null;
  overallStatus: CheckStepStatus | 'invalid_input';
  overallLabel: string;
  overallSummary: string;
  input: AccessCheckInput;
  steps: AccessCheckStep[];
  missingConfirmations: string[];
  nextActions: string[];
  relatedClient: { clientId: string; name: string; canonicalUrl: string } | null;
  relatedBrand: { brandId: string; name: string; canonicalUrl: string } | null;
  relatedPlan: { planId: string; planName: string; firstPayment: number | null; rawPrice: string | null } | null;
}

export interface ClientLite {
  clientId: string;
  name: string;
  canonicalUrl: string;
  platforms: string[];
  platformRaw: string;
  architecture: string[];
  core: string[];
  protocols: string[];
  configFormats: string[];
  subscriptionFormats: string[];
  maintenanceStatus: string;
  evidenceStatus: string;
  sourceUrl: string | null;
  checkedAt: string;
}

export interface BrandLite {
  brandId: string;
  name: string;
  canonicalUrl: string;
  isHistoricalArchive: boolean;
  evidenceStatus: string;
  protocols: string[];
  compatibility: {
    proprietaryClient: boolean;
    proprietaryNote: string;
    thirdPartyClients: string[];
    subscriptionFormats: string[];
    protocols: string[];
    routes: string[];
    evidenceStatus: string;
  };
  conflictNotes: string[];
}

export interface PlanLite {
  planId: string;
  brandId: string;
  planName: string;
  firstPayment: number | null;
  rawPrice: string | null;
  billingCycle: string;
  trafficGb: number | null;
  trafficScope: string;
  deviceLimit: string | null;
  sourceStatus: string;
  availabilityStatus: string;
}

const VALID_OS = new Set(['windows', 'macos', 'android', 'ios', 'linux', 'openwrt']);
const VALID_FORMATS = new Set([
  'unknown',
  'clash_yaml',
  'singbox_json',
  'v2ray_uri',
  'shadowrocket_uri',
  'surge_conf',
  'qx_conf',
  'proprietary',
]);

const STATUS_LABELS: Record<CheckStepStatus, string> = {
  documented: '有资料支持',
  incompatible: '明确不兼容',
  needs_verification: '待核实',
  no_data: '无资料',
  historical: '历史记录',
  verified: '实际已验证',
};

const FORMAT_LABELS: Record<string, string> = {
  unknown: '尚未确认',
  clash_yaml: 'Clash YAML 订阅',
  singbox_json: 'sing-box JSON 配置',
  v2ray_uri: '通用节点 URI / Base64',
  shadowrocket_uri: 'Shadowrocket 订阅',
  surge_conf: 'Surge Conf 配置',
  qx_conf: 'Quantumult X 配置',
  proprietary: '品牌专属客户端登录',
};

const OS_LABELS: Record<string, string> = {
  windows: 'Windows',
  macos: 'macOS',
  android: 'Android',
  ios: 'iOS / iPadOS',
  linux: 'Linux',
  openwrt: 'OpenWrt / 软路由',
};

/**
 * 6层代理接入与兼容性检查引擎（严格独立于任何商业推广开关）
 */
export function runAccessCheck(
  input: AccessCheckInput,
  clients: ClientLite[],
  brands: BrandLite[],
  plans: PlanLite[]
): AccessCheckResult {
  // Input validation (reject illegal OS, unknown entity IDs if explicitly non-empty & non-none, conflicting fields)
  if (!input.os || !VALID_OS.has(input.os)) {
    return invalidResult(input, `非法操作系统值「${input.os || '空'}」，请从 Windows / macOS / Android / iOS / Linux / OpenWrt 中选择。`);
  }
  if (!input.subscriptionFormat || !VALID_FORMATS.has(input.subscriptionFormat)) {
    return invalidResult(input, `无效订阅格式「${input.subscriptionFormat || '空'}」，请选择合法订阅格式或“尚未确认”。`);
  }
  if (typeof input.deviceCount === 'number' && (Number.isNaN(input.deviceCount) || input.deviceCount < 1 || input.deviceCount > 100)) {
    return invalidResult(input, '设备数量须为 1–100 之间的正整数。');
  }

  const client = input.clientId && input.clientId !== 'none'
    ? clients.find((c) => c.clientId === input.clientId) || null
    : null;
  if (input.clientId && input.clientId !== 'none' && !client) {
    return invalidResult(input, `无效客户端实体 ID「${input.clientId}」，资料库中不存在该客户端档案。`);
  }

  const brand = input.brandId && input.brandId !== 'none'
    ? brands.find((b) => b.brandId === input.brandId) || null
    : null;
  if (input.brandId && input.brandId !== 'none' && !brand) {
    return invalidResult(input, `无效品牌实体 ID「${input.brandId}」，资料库中不存在该品牌档案。`);
  }

  const plan = input.planId && input.planId !== 'none'
    ? plans.find((p) => p.planId === input.planId) || null
    : null;
  if (input.planId && input.planId !== 'none') {
    if (!plan) {
      return invalidResult(input, `无效套餐 ID「${input.planId}」。`);
    }
    if (brand && plan.brandId !== brand.brandId) {
      return invalidResult(input, `字段冲突：所选套餐「${plan.planName}」不属于品牌「${brand.name}」。`);
    }
  }

  const steps: AccessCheckStep[] = [];
  const missingConfirmations: string[] = [];

  // Layer 1: OS & Architecture
  const archUnknown = !input.architecture || /未知/.test(input.architecture);
  const osVerUnknown = !input.osVersion || /旧版|未知/.test(input.osVersion);
  const layer1Status: CheckStepStatus = archUnknown || osVerUnknown ? 'needs_verification' : 'documented';
  const layer1Missing: string[] = [];
  if (osVerUnknown) layer1Missing.push(`确认 ${OS_LABELS[input.os]} 具体系统版本是否满足软件最低要求`);
  if (archUnknown) layer1Missing.push(`确认设备 CPU 架构（如 x64 / arm64 / Apple Silicon / 路由器芯片架构）`);
  steps.push({
    layer: 1,
    name: '第一层：操作系统与设备架构',
    status: layer1Status,
    statusLabel: STATUS_LABELS[layer1Status],
    summary:
      layer1Status === 'documented'
        ? `已指定 ${OS_LABELS[input.os]}（${input.osVersion} / ${input.architecture}），可进入客户端平台核对。`
        : `已选择 ${OS_LABELS[input.os]}，但系统版本或设备架构为旧版/未知，安装前需核对对应安装包。`,
    evidenceSource: '用户输入条件（不涉及真实订阅凭据）',
    missingChecks: layer1Missing,
  });

  // Layer 2: Client platform, version & maintenance
  if (!client) {
    steps.push({
      layer: 2,
      name: '第二层：客户端平台与版本维护状态',
      status: 'no_data',
      statusLabel: STATUS_LABELS.no_data,
      summary: '尚未选择具体客户端；请先根据操作系统从 28 份客户端档案中选定目标客户端。',
      evidenceSource: '客户端知识库 V2.0',
      missingChecks: ['选择与当前操作系统匹配的官方客户端'],
    });
  } else {
    const platformMatched = client.platforms.includes(input.os);
    if (!platformMatched) {
      steps.push({
        layer: 2,
        name: '第二层：客户端平台与版本维护状态',
        status: 'incompatible',
        statusLabel: STATUS_LABELS.incompatible,
        summary: `平台暂无支持依据：原始客户端档案记载 ${client.name} 适用平台为「${client.platformRaw}」，不包含 ${OS_LABELS[input.os]}。不得推断其在 ${OS_LABELS[input.os]} 兼容。`,
        evidenceSource: `客户端知识库 V2.0（核查日期 ${client.checkedAt}）`,
        missingChecks: [`更换支持 ${OS_LABELS[input.os]} 的官方客户端，或核验该软件是否有最新官方版本说明`],
      });
    } else {
      const verMissing = !input.clientVersion || /未知|未填/.test(input.clientVersion);
      const l2Status: CheckStepStatus = verMissing ? 'needs_verification' : 'documented';
      const l2Missing = verMissing
        ? [`核对 ${client.name} 最新官方版本号与安装校验（资料库未替代实时版本检测）`]
        : [`确认所安装 ${client.name} ${input.clientVersion} 来自官方项目或正规应用商店`];
      steps.push({
        layer: 2,
        name: '第二层：客户端平台与版本维护状态',
        status: l2Status,
        statusLabel: STATUS_LABELS[l2Status],
        summary: `客户端档案列有 ${OS_LABELS[input.os]}（原始平台范围：${client.platformRaw}；内核：${client.core.join(' / ') || '见官方说明'}）。注意：客户端支持该系统不等于某品牌订阅自动可用。`,
        evidenceSource: `客户端知识库 V2.0（${client.sourceUrl || '官方入口待核'}）`,
        missingChecks: l2Missing,
      });
    }
  }

  // Layer 3: Client config & subscription format
  if (!client) {
    steps.push({
      layer: 3,
      name: '第三层：客户端配置与订阅格式支持',
      status: 'no_data',
      statusLabel: STATUS_LABELS.no_data,
      summary: '未选定客户端，无法核对配置与订阅格式对应关系。',
      evidenceSource: '客户端知识库 V2.0',
      missingChecks: ['选定客户端并确认其支持的配置文件格式'],
    });
  } else if (input.subscriptionFormat === 'unknown') {
    steps.push({
      layer: 3,
      name: '第三层：客户端配置与订阅格式支持',
      status: 'needs_verification',
      statusLabel: STATUS_LABELS.needs_verification,
      summary: `订阅格式尚未确认。资料记载 ${client.name} 常见格式为：${client.configFormats.join('、') || '见官方文档'}；需确认服务商实际提供的订阅格式是否在此范围。`,
      evidenceSource: '客户端知识库 V2.0',
      missingChecks: ['确认具体套餐下发的订阅格式（如 Clash YAML / sing-box JSON / 节点 URI / 专属客户端）'],
    });
  } else if (input.subscriptionFormat === 'proprietary') {
    steps.push({
      layer: 3,
      name: '第三层：客户端配置与订阅格式支持',
      status: 'incompatible',
      statusLabel: STATUS_LABELS.incompatible,
      summary: `所选为“品牌专属客户端登录”，而 ${client.name} 属于第三方通用客户端；二者属于不同实体，不能直接以第三方客户端承接封闭专属登录。`,
      evidenceSource: '客户端知识库 V2.0 实体分离规范',
      missingChecks: ['确认该品牌是否额外开放第三方订阅链接，或改用品牌官方客户端'],
    });
  } else if (client.subscriptionFormats.includes(input.subscriptionFormat)) {
    steps.push({
      layer: 3,
      name: '第三层：客户端配置与订阅格式支持',
      status: 'documented',
      statusLabel: STATUS_LABELS.documented,
      summary: `${client.name} 资料支持 ${FORMAT_LABELS[input.subscriptionFormat]}（内核：${client.core.join(' / ')}）。若使用较新协议（如 VLESS/Hysteria 2），仍需确认客户端与内核为近期版本。`,
      evidenceSource: '客户端知识库 V2.0',
      missingChecks: input.protocol && input.protocol !== 'unknown'
        ? [`核对 ${client.name} 当前版本对 ${input.protocol} 协议字段及加密参数的支持细节`]
        : [],
    });
  } else {
    steps.push({
      layer: 3,
      name: '第三层：客户端配置与订阅格式支持',
      status: 'incompatible',
      statusLabel: STATUS_LABELS.incompatible,
      summary: `格式不匹配：${client.name} 资料主要支持 ${client.configFormats.join(' / ')}，与所选 ${FORMAT_LABELS[input.subscriptionFormat]} 无直接匹配依据。`,
      evidenceSource: '客户端知识库 V2.0',
      missingChecks: [`选择支持 ${FORMAT_LABELS[input.subscriptionFormat]} 的客户端，或在服务商面板确认是否提供 ${client.configFormats.join(' / ')} 转换入口`],
    });
  }

  // Layer 4: Brand subscription method
  if (!brand) {
    steps.push({
      layer: 4,
      name: '第四层：品牌订阅方式与第三方限制',
      status: 'no_data',
      statusLabel: STATUS_LABELS.no_data,
      summary: '未指定机场品牌；仅完成了设备与客户端侧的基础核查。',
      evidenceSource: '品牌资料库 V2.2',
      missingChecks: ['选定目标品牌以核查是否开放第三方订阅及协议说明'],
    });
  } else if (brand.isHistoricalArchive) {
    steps.push({
      layer: 4,
      name: '第四层：品牌订阅方式与第三方限制',
      status: 'historical',
      statusLabel: STATUS_LABELS.historical,
      summary: `${brand.name} 为历史归档品牌，当前在售状态与订阅方式未经独立核验，不得直接按历史记录判定现行兼容。`,
      evidenceSource: '品牌资料库 V2.2（历史归档）',
      missingChecks: [`独立核验 ${brand.name} 当前是否正常运营及现行订阅方式`],
    });
  } else if (brand.brandId === 'kuaili' && input.subscriptionFormat !== 'proprietary') {
    steps.push({
      layer: 4,
      name: '第四层：品牌订阅方式与第三方限制',
      status: 'needs_verification',
      statusLabel: STATUS_LABELS.needs_verification,
      summary: `${brand.name} 资料提示第三方订阅存在限制（${brand.compatibility.proprietaryNote}），需购买前明确确认是否支持第三方客户端导入。`,
      evidenceSource: '品牌资料库 V2.2',
      missingChecks: [`核实 ${brand.name} 目标套餐是否开放第三方订阅及正确官网入口`],
    });
  } else if (input.subscriptionFormat === 'unknown') {
    steps.push({
      layer: 4,
      name: '第四层：品牌订阅方式与第三方限制',
      status: 'needs_verification',
      statusLabel: STATUS_LABELS.needs_verification,
      summary: `${brand.name} 资料记载：${brand.compatibility.proprietaryNote}；已记录协议 ${brand.protocols.join(' / ') || '未明示'}。由于尚未确认具体套餐订阅格式，不能默认判定兼容成功。`,
      evidenceSource: '品牌资料库 V2.2（用户提供资料）',
      missingChecks: [`确认 ${brand.name} 具体套餐下发的订阅格式及第三方客户端权限`],
    });
  } else {
    const brandSupportsFormat = brand.compatibility.subscriptionFormats.includes(input.subscriptionFormat);
    const l4Status: CheckStepStatus = brandSupportsFormat ? 'needs_verification' : 'needs_verification';
    steps.push({
      layer: 4,
      name: '第四层：品牌订阅方式与第三方限制',
      status: l4Status,
      statusLabel: STATUS_LABELS[l4Status],
      summary: brandSupportsFormat
        ? `${brand.name} 资料提及支持 ${FORMAT_LABELS[input.subscriptionFormat]} 相关方式（${brand.compatibility.proprietaryNote}），但具体套餐权限与现行下发规则仍须购买前核验；协议一致（如 VLESS）不自动等同订阅开箱兼容。`
        : `${brand.name} 现有资料未明确记载原生提供 ${FORMAT_LABELS[input.subscriptionFormat]}，需在购买前核实是否支持该格式或专属客户端替代。`,
      evidenceSource: '品牌资料库 V2.2（用户提供资料，未独立实测）',
      missingChecks: [`在 ${brand.name} 实际购买前核验对应套餐是否支持 ${FORMAT_LABELS[input.subscriptionFormat]} 与当前客户端版本`],
    });
  }

  // Layer 5: Plan tier, device count & concurrency
  if (!brand) {
    steps.push({
      layer: 5,
      name: '第五层：套餐权限、设备数与并发条件',
      status: 'no_data',
      statusLabel: STATUS_LABELS.no_data,
      summary: '未选定品牌与套餐，暂不评估设备上限、流量重置周期与并发限制。',
      evidenceSource: '套餐数据库',
      missingChecks: ['选定具体套餐并核对设备数限制与首次实付周期'],
    });
  } else if (!plan) {
    steps.push({
      layer: 5,
      name: '第五层：套餐权限、设备数与并发条件',
      status: 'needs_verification',
      statusLabel: STATUS_LABELS.needs_verification,
      summary: `已选定品牌 ${brand.name}，但未指定具体套餐档位（需求设备数：${input.deviceCount || 1} 台）。不同档位的设备并发、流量重置周期与订阅权限可能不同。`,
      evidenceSource: '套餐数据库',
      missingChecks: [`选定 ${brand.name} 具体套餐档位，核实 ${input.deviceCount || 1} 台设备并发是否受限`],
    });
  } else {
    const planStatus: CheckStepStatus = plan.sourceStatus === 'historical' ? 'historical' : 'needs_verification';
    steps.push({
      layer: 5,
      name: '第五层：套餐权限、设备数与并发条件',
      status: planStatus,
      statusLabel: STATUS_LABELS[planStatus],
      summary: `所选套餐「${plan.planName}」（资料记录 ${plan.rawPrice || '待核'}，设备说明：${plan.deviceLimit || '资料未明示，需购买前核对'}）。当前在售与实际并发限制均未独立核验。`,
      evidenceSource: `套餐数据库（${plan.sourceStatus} / ${plan.availabilityStatus}）`,
      missingChecks: [
        `核实「${plan.planName}」当前在售价格、流量周期及 ${input.deviceCount || 1} 台设备并发规则`,
      ],
    });
  }

  // Layer 6: Evidence & unknowns
  const allMissing = steps.flatMap((s) => s.missingChecks);
  missingConfirmations.push(...allMissing);
  if (brand && brand.conflictNotes.length > 0) {
    missingConfirmations.push(...brand.conflictNotes.map((n) => `资料差异提醒：${n}`));
  }

  const hasIncompatible = steps.some((s) => s.status === 'incompatible');
  const hasHistorical = steps.some((s) => s.status === 'historical');
  const hasNoData = steps.some((s) => s.status === 'no_data');
  const hasNeedsVerif = steps.some((s) => s.status === 'needs_verification');

  steps.push({
    layer: 6,
    name: '第六层：证据来源、版本与待核查汇总',
    status: hasIncompatible ? 'incompatible' : hasHistorical ? 'historical' : 'needs_verification',
    statusLabel: hasIncompatible ? STATUS_LABELS.incompatible : hasHistorical ? STATUS_LABELS.historical : STATUS_LABELS.needs_verification,
    summary: `全站原始资料均属用户提供或历史记录，无本站实时订阅实测。共汇总 ${missingConfirmations.length} 项待核查条件；严禁在网页输入真实订阅链接、账号或密钥。`,
    evidenceSource: 'DATA-AUDIT.md & 统一事实底座',
    missingChecks: [],
  });

  // Determine overall status (strict: never claim verified unless all 6 layers verified)
  let overallStatus: CheckStepStatus = 'needs_verification';
  let overallSummary = '基础资料已匹配部分条件，但存在具体套餐订阅格式、软件版本或当前在售状态待核实项目，请按下方清单逐项确认。';
  if (hasIncompatible) {
    overallStatus = 'incompatible';
    overallSummary = '存在明确不兼容或平台暂无支持依据的条件，请先更换匹配的客户端或订阅格式后再核查。';
  } else if (hasHistorical) {
    overallStatus = 'historical';
    overallSummary = '所选品牌或套餐属于历史归档记录，当前运营与订阅兼容性须人工独立核验。';
  } else if (hasNoData && !hasNeedsVerif) {
    overallStatus = 'no_data';
    overallSummary = '缺少客户端或品牌等必要条件，暂无法生成完整接入核查结论。';
  }

  const nextActions = [
    ...(hasIncompatible ? ['先调整不兼容的客户端或订阅格式组合（可查看对应系统平台客户端专题）'] : []),
    ...(client ? [`阅读 ${client.name} 客户端档案并从官方渠道核对当前系统版本与架构安装包`] : ['先按操作系统前往 /clients/ 选定合法官方客户端']),
    ...(brand ? [`查看 ${brand.name} 品牌档案中的套餐首付、流量周期与资料冲突说明`] : ['在 /brands/ 或 /plans/ 选定候选品牌与真实预算档位']),
    '购买前仅通过服务商官方渠道确认订阅格式、设备数限制与退款规则，切勿将真实订阅链接粘贴到未知第三方网站',
  ];

  return {
    valid: true,
    errorMessage: null,
    overallStatus,
    overallLabel: STATUS_LABELS[overallStatus],
    overallSummary,
    input,
    steps,
    missingConfirmations,
    nextActions,
    relatedClient: client ? { clientId: client.clientId, name: client.name, canonicalUrl: client.canonicalUrl } : null,
    relatedBrand: brand ? { brandId: brand.brandId, name: brand.name, canonicalUrl: brand.canonicalUrl } : null,
    relatedPlan: plan ? { planId: plan.planId, planName: plan.planName, firstPayment: plan.firstPayment, rawPrice: plan.rawPrice } : null,
  };
}

function invalidResult(input: AccessCheckInput, message: string): AccessCheckResult {
  return {
    valid: false,
    errorMessage: message,
    overallStatus: 'invalid_input',
    overallLabel: '输入错误',
    overallSummary: message,
    input,
    steps: [],
    missingConfirmations: [],
    nextActions: ['请修正错误或冲突字段后重新生成检查清单。'],
    relatedClient: null,
    relatedBrand: null,
    relatedPlan: null,
  };
}
