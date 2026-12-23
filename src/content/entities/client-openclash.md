---
slugKey: "client-openclash"
sectionTitle: "OpenClash A 级工程实战指南：OpenWrt 固件依赖、主旁路由拓扑与安全回滚"
sectionSubtitle: "面向软路由与家庭全屋网关的硬件门槛评估、fw4 nftables 兼容、DNS 链路排查与防变砖备份 SOP。"
updatedAt: "2026-12-22"
faqs: []
---

## 工程实战一：部署 OpenClash 前的硬门槛核查（避免刷完变卡或爆闪存）

OpenClash（官方仓库 `vernesong/OpenClash`）是 OpenWrt 生态中最成熟的 LuCI 图形化插件，底层调用 **Mihomo（Clash.Meta）** 内核。部署失败的头号原因不是配置写错，而是**低配路由器硬件资源不足或防火墙依赖不匹配**：

| 硬件 / 固件项 | 最低实用门槛 | 推荐配置 | 不满足时的典型症状 |
|---|---|---|---|
| **可用内存（RAM）** | 256MB（精简规则） | ≥ 512MB（x86_64 N100/J4125 或 ARM64 MT7986/RK3568） | 启动 Mihomo 加载 GeoSite 后瞬间 OOM 重启、Wi-Fi 断流 |
| **可用闪存（Overlay）** | ≥ 40MB 剩余空间 | ≥ 128MB | 下载内核与规则集后磁盘满导致配置无法保存（只读文件系统） |
| **防火墙架构** | OpenWrt 22.03/23.05/24.10 为 `fw4` (`nftables`) | 优先使用官方 OpenWrt 或 ImmortalWrt `fw4` | 混装旧版 `iptables` 依赖导致透明代理转发彻底失效 |
| **机场订阅前提** | **必须开放第三方 Clash YAML 订阅** | 原生 Mihomo 订阅 | 仅提供闭源专属客户端的机场无法在 OpenWrt 上运行 |

> 严禁刷入来历不明的“一键预装闭源魔改固件”，所有插件与内核均应从官方固件源或 `vernesong/OpenClash` 官方仓库安装。

## 工程实战二：只读 SSH 预检与部署前必做备份命令

在动手安装或升级 OpenClash 前，先通过 SSH 运行以下只读命令核查设备余量并导出完整原厂配置备份（出问题 1 分钟恢复全屋上网）：

```sh
# 1. 核对芯片架构、OpenWrt 版本与内核版本
ubus call system board

# 2. 核对剩余内存与 Overlay 闪存空间（确保非 100% 占满）
free -m && df -h /overlay

# 3. 检查防火墙后端（fw4 应能正常列出 nftables 表）
which nft && nft list tables | head -n 10

# 4. 导出当前可正常上网的配置快照（务必下载保存到电脑本地！）
sysupgrade -b /tmp/openwrt-pre-openclash-backup.tar.gz
```

## 工程实战三：主路由 vs 旁路由（单臂网关）架构选择与关键避坑

- **架构 A：性能足够的主路由直接部署（最稳健）**
  - 光猫桥接 → OpenWrt 主路由拨号并运行 OpenClash → 局域网所有设备零配置即享透明分流。
  - **必关项**：进入「网络 → 防火墙」，**关闭「软件/硬件流量分载（Flow Offloading / HWNAT）」**，否则转发数据包绕过 Netfilter/nftables 规则导致代理完全不生效。
- **架构 B：低风险旁路由（单臂网关）**
  - 原有稳定主路由负责拨号与 Wi-Fi，将一台高性能 OpenWrt 软路由接入 LAN 口并关闭其 DHCP，仅对需要代理的设备（如开发机、Apple TV）手动将网关与 DNS 指向旁路由 IP。
  - **核心优点**：哪怕旁路由配置异常或重启，家中其他成员手机与宽带上网完全不受影响。

## 工程实战四：DNS 链路（Fake-IP vs Redir-Host）与断网安全回滚 SOP

1. **优先 Fake-IP（增强模式）还是 Redir-Host？**
   - 日常追求最快解析选 **Fake-IP（TUN / 混合模式）**，但需在「覆写设置 → DNS 设置」中放行内网、NTP、STUN、游戏主机与公司内网域名；
   - 若局域网存在复杂 NAS 内网穿透、PT 挂机或企业 IPsec VPN，建议改用 **Redir-Host** 模式减少假 IP 副作用。
2. **全屋断网 60 秒安全回滚**：
   - 登录 LuCI →「服务 → OpenClash」点击「**停止 OpenClash**」，并取消勾选「启用」；
   - 若 LuCI 异常，SSH 执行 `/etc/init.d/openclash stop && /etc/init.d/openclash disable && /etc/init.d/firewall restart` 即可立即恢复原厂直连转发；
   - 极端情况直接上传部署前导出的 `openwrt-pre-openclash-backup.tar.gz` 即可无损复原。
- **同类 OpenWrt 插件对照**：若路由器内存偏紧或偏好原生 sing-box 架构，可对照 [Nikki](/clients/nikki/)、[PassWall2](/clients/passwall2/)、[HomeProxy](/clients/homeproxy/) 与 [OpenWrt 平台专题](/clients/openwrt/)。
