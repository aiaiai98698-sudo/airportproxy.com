import type { APIRoute } from 'astro';
import brands from '../data/brands.json';
import clients from '../data/clients.json';
import study from '../data/study-region.json';

export const GET: APIRoute = () => {
  const sg = study.regionStats.find((s) => s.region === '新加坡');
  const jp = study.regionStats.find((s) => s.region === '日本');
  const tw = study.regionStats.find((s) => s.region === '台湾');
  const us = study.regionStats.find((s) => s.region === '美国');

  const lines = [
    '# 机场代理 (AirportProxy) — https://airportproxy.com/',
    '',
    '> 品牌主张：先弄清接入条件，再选择适合的机场。',
    '> 站点定位：中文代理接入知识、客户端兼容性、34 家机场品牌档案、231 档套餐首付对照、同品牌五地区历史性能研究与消费决策门户。',
    '> 数据原则：严格区分 user_supplied / vendor_reported / historical / conflict / unverified / measured，未知值保留 null，不虚构实时速度或综合评分。',
    '',
    '## 核心支柱与工具入口',
    '- [首页](https://airportproxy.com/): 代理接入条件检查、六大设备平台入口、光速云三档展示与地区研究图表',
    '- [代理接入与兼容性检查器](https://airportproxy.com/tools/access-check/): 6 层逐条件核查（不索取真实订阅链接/凭据，独立于商业推广）',
    '- [地区性能比较工具](https://airportproxy.com/tools/region-compare/): 自由切换基准地区与双地区下载门槛复算',
    '- [品牌横向比较工具](https://airportproxy.com/tools/compare/): 2–4 家品牌客观并排对照',
    '- [套餐与预算匹配工具](https://airportproxy.com/tools/plan-match/): 严格按首次实际现金支付过滤，拒绝折算月价误导',
    '- [流量与倍率计算器](https://airportproxy.com/tools/traffic/): 区分实际传输量与已计费倍率用量',
    '',
    '## 专属原创可复算研究',
    `- [同一机场，不同地区的下载性能差多少？](https://airportproxy.com/research/region-comparison/): 基于 ${study.brandCount} 家品牌 × 5 地区共 ${study.recordCount} 条 ${study.observedAt} ${study.timeWindow}历史文字记录，相对香港(100%)下载比例中位数：新加坡 ${sg?.medianRatioVsHkPct}%、日本 ${jp?.medianRatioVsHkPct}%、台湾 ${tw?.medianRatioVsHkPct}%、美国 ${us?.medianRatioVsHkPct}%；双地区 300Mbps 同时达标：香港+新加坡 15/16、香港+日/台/美 0/16。`,
    '- [研究方法论与局限](https://airportproxy.com/research/methodology/): 样本纳入规则、复算公式与历史文字记录证据边界',
    '- [80 条历史样本总表](https://airportproxy.com/research/historical-samples/): 16 家品牌五地区原始底表',
    '',
    '## 接入指南与故障排查集群',
    '- [接入指南总览](https://airportproxy.com/guides/)',
    '- [机场代理与 VPN 区别](https://airportproxy.com/guides/proxy-vpn/)',
    '- [机场订阅与导入原理](https://airportproxy.com/guides/subscription/)',
    '- [Clash YAML、sing-box JSON 与节点 URI 格式对照](https://airportproxy.com/guides/subscription-formats/)',
    '- [系统代理、TUN 模式与 DNS 机制](https://airportproxy.com/guides/system-proxy/)',
    '- [六大平台多设备接入兼容性](https://airportproxy.com/guides/device-compatibility/)',
    '- [月付、年付与一次性流量包真实成本](https://airportproxy.com/guides/payment-cycle/)',
    '- [故障排查中心](https://airportproxy.com/diagnosis/)（[订阅失败](https://airportproxy.com/diagnosis/subscription-failed/) · [客户端无法启动](https://airportproxy.com/diagnosis/client-startup/) · [连接超时](https://airportproxy.com/diagnosis/connection-timeout/)）',
    '- [协议与线路技术百科](https://airportproxy.com/network/)（[主流协议](https://airportproxy.com/network/protocols/) · [IEPL/IPLC/BGP 线路](https://airportproxy.com/network/routes/)）',
    '- [机场风险与消费避坑](https://airportproxy.com/risk/)',
    '',
    `## 客户端与六大操作系统平台（共 ${clients.length} 款官方档案）`,
    '- [客户端大全](https://airportproxy.com/clients/): [Windows](https://airportproxy.com/clients/windows/) · [macOS](https://airportproxy.com/clients/macos/) · [Android](https://airportproxy.com/clients/android/) · [iOS](https://airportproxy.com/clients/ios/) · [Linux](https://airportproxy.com/clients/linux/) · [OpenWrt](https://airportproxy.com/clients/openwrt/)',
    ...clients.slice(0, 12).map((c) => `- [${c.name}](https://airportproxy.com${c.canonicalUrl}): ${c.platformRaw}｜${c.researchFocus}`),
    '',
    `## 品牌评测与套餐价格数据库（共 ${brands.length} 家品牌 / 231 条原始价目）`,
    '- [光速云旗舰深度评测](https://airportproxy.com/brands/guangsuyun/): 七档套餐、自研/第三方订阅兼容、五地区历史记录与购前核查',
    '- [34 家品牌档案目录](https://airportproxy.com/brands/) · [套餐价格数据库](https://airportproxy.com/plans/) · [性价比同口径分析](https://airportproxy.com/plans/value/) · [机场推荐与选型](https://airportproxy.com/recommend/)',
    ...brands.slice(1, 15).map((b) => `- [${b.name}](https://airportproxy.com${b.canonicalUrl}): ${b.researchFocus}`),
    '',
    '## 四类可交互扩展知识库',
    '- [AI 工具大全（45 项）](https://airportproxy.com/ai/)',
    '- [AI 短剧与漫剧制作专题（40 项 + 九步工作流 + 成本估算器）](https://airportproxy.com/ai/short-drama/)',
    '- [免费资源库（48 项，九类免费口径）](https://airportproxy.com/resources/)',
    '- [软件工具与实用教程（50 任务 / 48 主关联 ID）](https://airportproxy.com/software/)',
    '',
    '## 站点治理与联系',
    '- [编辑方法与证据分级](https://airportproxy.com/about/editorial/) · [商业披露](https://airportproxy.com/about/disclosure/) · [隐私声明](https://airportproxy.com/about/privacy/)',
    '- 站长纠错（仅限本站沟通，非任何机场服务商客服）：https://t.me/XXFF555333 (@XXFF555333)',
  ];

  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
