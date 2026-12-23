import type { APIRoute } from 'astro';

const SITE = 'https://airportproxy.com';
const PUB_DATE = 'Tue, 22 Dec 2026 00:00:00 +0800';

const items = [
  { title: '光速云机场旗舰深度评测：七档套餐、订阅兼容性与五地区历史记录', path: '/brands/guangsuyun/', desc: '围绕客户端接入条件、七档首次实付、五地区历史性能比例与购前 6 步核查清单的 S+ 旗舰评测。' },
  { title: '同一机场，不同地区的下载性能差多少？（16 家品牌 80 条记录研究）', path: '/research/region-comparison/', desc: '基于 2026-10-19 非晚高峰历史记录可复算地区下载比例中位数（新加坡 81.45%、日本 27.09%、台湾 21.80%、美国 3.51%）与 300Mbps 双地区门槛。' },
  { title: '代理接入指南全景手册：从零基础到稳定配置', path: '/guides/', desc: '串联设备架构、官方客户端、订阅格式、系统代理/TUN、付款周期与排障全链路决策手册。' },
  { title: 'Clash YAML、sing-box JSON 与节点 URI 订阅格式对照', path: '/guides/subscription-formats/', desc: '完整脱敏配置骨架、内核版本差异与协议 ≠ 订阅格式兼容矩阵。' },
  { title: '系统代理、TUN 虚拟网卡与 DNS 模式工程手册', path: '/guides/system-proxy/', desc: 'WinINET/networksetup/CLI 环境变量、Fake-IP 规则与 60 秒网络复原命令。' },
  { title: '月付、年付与一次性流量包真实首付成本解析', path: '/guides/payment-cycle/', desc: '拆解月均折算误区、倍率有效单价与风险锁资模型。' },
  { title: '机场客户端大全与六大操作系统平台指南（28 款档案）', path: '/clients/', desc: '覆盖 Windows、macOS、Android、iOS、Linux、OpenWrt 官方合法渠道与 SHA-256 核验。' },
  { title: '机场套餐价格数据库（231 条原始价目分口径对照）', path: '/plans/', desc: '月付、年付、一次性与历史归档严格分栏，杜绝跨周期混排。' },
  { title: '机场风险预警与消费避坑 8 维核查手册', path: '/risk/', desc: '不打无证据安全分，提供运营证据、首付陷阱、入口核验与止损策略。' },
  { title: '主流代理协议对比：VLESS、Trojan、Shadowsocks、Hysteria 2 与 TUIC', path: '/network/protocols/', desc: '加密与路由器 CPU 负载、弱网 UDP 限速与内核支持矩阵。' },
  { title: 'IEPL、IPLC、BGP 中转与直连线路架构解析', path: '/network/routes/', desc: '跨境专线拓扑、海底光缆地理约束与超售经济学剖析。' },
  { title: 'AI 工具大全（45 项）与 AI 短剧制作（40 项）知识库', path: '/ai/', desc: '结构化筛选、订阅与 API 成本核算、九步短剧工作流与版权标识清单。' },
  { title: '免费资源库（48 项）与软件实用教程（50 任务 / 48 主实体）', path: '/resources/', desc: '严格区分九类免费口径与十大领域安全无破坏实操手册。' },
];

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export const GET: APIRoute = () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>机场代理（AirportProxy）｜代理接入知识、品牌评测与性能研究</title>
    <link>${SITE}/</link>
    <description>先弄清接入条件，再选择适合的机场。提供六大平台客户端兼容性、34 家品牌档案、231 档套餐首付与可复算地区性能研究。</description>
    <language>zh-CN</language>
    <lastBuildDate>${PUB_DATE}</lastBuildDate>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
${items
  .map(
    (it) => `    <item>
      <title>${esc(it.title)}</title>
      <link>${SITE}${it.path}</link>
      <guid isPermaLink="true">${SITE}${it.path}</guid>
      <pubDate>${PUB_DATE}</pubDate>
      <description>${esc(it.desc)}</description>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>
`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
