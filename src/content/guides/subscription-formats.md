---
title: "Clash YAML、sing-box JSON 与节点 URI 订阅格式工程手册｜机场代理"
h1: "常见订阅与配置格式工程手册：Clash YAML、sing-box JSON、节点 URI 与专有协议边界"
description: "深度剖析 Mihomo Clash YAML、sing-box 1.10/1.11+ JSON、Base64 节点 URI、Surge/Quantumult X Conf 与品牌闭源登录的底层结构差异、字段迁移与本地校验回滚流程。"
answerFirst: "机场下发的配置载体主要分为五类：自带策略组与分流树的 Clash YAML（面向 Mihomo 内核生态）、强 Schema 校验的 sing-box JSON（需区分 1.10 与 1.11+ 字段变更）、仅含节点参数的 Base64 节点 URI（面向 Xray-core 与 Shadowrocket）、苹果生态分段式 Surge/Quantumult X Conf，以及不暴露通用订阅链接的品牌专属闭源登录。底层支持某种传输协议（如 VLESS）绝不等于订阅可直接导入客户端，必须同时满足「协议内核支持 × 订阅格式解析 × 字段版本对齐」三轴条件。"
category: "接入指南"
updatedAt: "2026-12-22"
evidenceStatus: "user_supplied"
sourceLabel: "机场代理客户端知识库 V2.0 与协议规范"
faqs:
  - question: "机场标注支持 VLESS 协议，为什么导入部分支持 VLESS 的客户端仍报错或显示零节点？"
    answer: "因为「传输协议支持」与「订阅格式解析」属于不同层级。即使内核支持 VLESS，如果机场下发的是 Mihomo 扩展语法的 Clash YAML，而用户将其直接粘贴进仅解析 Base64 节点 URI 或严格 sing-box JSON 的客户端，解析器无法识别结构树就会报错或返回空列表；此外，Reality、XTLS-Vision 或旧内核不支持的字段也会触发静默丢弃。"
  - question: "原版 Clash 已停止维护，机场提供的 Clash YAML 订阅现在还能正常使用吗？"
    answer: "可以，但必须使用仍在维护的 Mihomo（原 Clash.Meta）生态客户端，例如 Clash Verge Rev、FlClash、Clash Nyanpasu、Clash Party、Clash Mi、Clash Meta for Android、Stash、OpenClash 或 Nikki。原版 Clash 内核早已不再支持 VLESS、Hysteria 2 与 Reality，而 Mihomo 向下兼容基础 YAML 骨架并扩展了新协议字段。"
  - question: "为什么同一份 sing-box JSON 模板在 sing-box 1.10 可正常启动，升级到 1.11 或更高版本却直接退出？"
    answer: "sing-box 在 1.11+ 对配置 Schema 实施了破坏性清理，例如废弃旧版出站分流写法、收紧 route.rule_set 与规则动作（action: sniff / hijack-dns / route）表达，并调整 dns.servers 与地址解析相关字段。遇到版本不兼容时，必须核对客户端内置内核版本号并使用对应版本的配置模板，而不是硬改局部字段。"
  - question: "Base64 节点 URI 订阅导入后为什么所有网站都走代理或完全不分流？"
    answer: "vless://、trojan://、ss://、hysteria2:// 等 URI 仅编码单条节点的服务器地址、端口、认证凭证与传输层参数，本身不包含分流规则（rules）与策略组（proxy-groups）。导入 v2rayN、v2rayNG 或 Shadowrocket 后，流量走向完全由客户端本地的路由规则集（geosite/geoip 或本地 conf 规则）决定。"
  - question: "如何快速辨别机场后台给的订阅链接返回的是 Clash YAML、sing-box JSON 还是 Base64 URI？"
    answer: "不要直接把完整订阅 URL 粘贴到不明在线解码网站。更安全的做法是先核对机场控制台按钮标签（如 Clash 订阅、sing-box 订阅、通用/Shadowrocket 订阅），或在本地终端使用带伪装 User-Agent 的脱敏只读探测命令仅查看响应体前 20 行结构特征：出现 proxies: 与 proxy-groups: 为 Clash YAML；以花括号开头含 outbounds 为 sing-box JSON；整段无换行字母数字与等号结尾通常是 Base64 URI。"
  - question: "能否把 Surge Conf 或 Quantumult X Conf 直接改后缀名为 .yaml 导入 Clash Verge Rev？"
    answer: "不能。Surge 与 Quantumult X 使用类 INI 的分段语法（如 [Proxy]、[Proxy Group]、[Rule]），键名语义、策略组参数与规则动作均不同于 YAML 缩进对象树。强行改扩展名只会导致解析器直接抛出语法错误，必须改用机场提供的 Clash 订阅入口或由可信客户端/本地合规转换配置处理。"
  - question: "品牌提供专属客户端时，一定能导出通用第三方订阅链接吗？"
    answer: "不一定。本站 34 个品牌档案中存在不同策略：部分品牌同时提供自研端与 Clash/Shadowrocket 订阅，但也有品牌（如档案中记录存在第三方订阅限制的快狸，或仅提及专属定制客户端且未核验第三方订阅格式的 Firefly 等）对第三方导入设限。计划在路由器 OpenWrt 或开源客户端使用时，下单前务必核实对应套餐是否开放标准订阅接口。"
  - question: "手动修改 Clash YAML 或 sing-box JSON 后配置无法启动，如何安全复原？"
    answer: "任何手工编辑前必须先导出或复制一份带日期后缀的本地备份。若修改后客户端报错或网络异常，切勿连续叠加修改缩进：应直接切换回备份配置或删除受损配置文件并重新拉取订阅；如需局部覆盖分流规则，优先使用客户端内置的覆写（Merge/Script）机制而非直接改写远程拉取的源文件。"
  - question: "在线订阅转换网站（Subconverter）存在哪些安全风险，什么场景应避免使用？"
    answer: "将含真实账号 Token 的机场订阅地址提交给未知第三方在线转换服务，相当于把节点清单与个人订阅密钥完整明文暴露给该站点服务器，可能导致流量盗刷、订阅被封或规则被篡改注入恶意分流。若确实需要转换，应优先选用机场官方原生下发的对应格式，或仅在个人可控的本地/私有环境运行转换工具。"
  - question: "如何在导入前验证 Mihomo YAML 或 sing-box JSON 语法合法，且不泄露真实订阅凭证？"
    answer: "可在离线或受控终端使用内核自带的校验参数执行静态测试：Mihomo 使用 mihomo -t -f config.yaml，sing-box 使用 sing-box check -c config.json。校验仅在本地解析语法树与字段约束，不会向外部上报节点密码或 Token；若需向他人求助排错，务必先将所有服务器域名、端口、UUID、密码与订阅 Token 替换为 example.invalid 与 REDACTED。"
relatedLinks:
  - label: "代理接入与兼容性检查器"
    href: "/tools/access-check/"
    desc: "按操作系统、客户端与订阅格式核验三轴匹配关系"
  - label: "客户端官方档案总览"
    href: "/clients/"
    desc: "查阅 28 款覆盖六大平台的官方客户端内核与支持格式"
  - label: "订阅失败排查清单"
    href: "/diagnosis/subscription-failed/"
    desc: "定位拉取超时、格式解析失败与节点列表为空"
  - label: "系统代理、TUN 与 DNS 架构手册"
    href: "/guides/system-proxy/"
    desc: "理解配置生效后的流量接管与解析链路"
---

## 一、三轴兼容模型：为什么「支持 VLESS」不等于「订阅可直接导入」

在 [机场代理客户端知识库](/clients/) 收录的 28 款六大平台客户端与 34 个品牌档案中，新手与进阶用户最常踩的误区，就是把「底层协议名称」与「订阅配置格式」混为一谈。很多用户在机场页面看到支持 VLESS、Trojan 或 Hysteria 2，就以为任何标注支持 VLESS 的软件都能直接复制订阅链接导入并正常工作。

从工程实现看，一条订阅链接能否在目标客户端中成功拉取、解析并建立连接，受制于相互独立的三条坐标轴：

1. 协议与传输能力轴（Kernel Protocol Axis）：客户端底层内核（Mihomo、Xray-core、sing-box 或商业闭源引擎）是否实现了目标协议及其子特性（例如 VLESS 的 `xtls-rprx-vision` 流控、Reality 公钥与 `short-id`、Hysteria 2 的 `obfs` 混淆、Shadowsocks 2022 的 AEAD 密钥长度）。
2. 配置载体与 Schema 轴（Format Schema Axis）：机场订阅接口响应体采用的序列化语言与对象树结构，即 Clash YAML、sing-box JSON、Base64 节点 URI、Surge Conf 或 Quantumult X Conf。客户端是否内置对应解析器，以及是否通过 `User-Agent` 与机场后端协商出了正确格式。
3. 内核与语法版本轴（Version Alignment Axis）：同属一个格式家族内部，不同代际内核对字段名、必填项和废弃项的容忍度截然不同。例如原版 Clash 无法解析 Mihomo 扩展的 `type: vless`；sing-box 1.11+ 对 1.10 旧配置中的 `dns` 与 `route` 废弃写法会直接拒绝启动。

### 三轴兼容性速查矩阵

| 订阅载体格式 | 主导序列化结构 | 是否内含分流与策略组 | 本站档案典型对应客户端 | 核心版本敏感点与失效诱因 |
|---|---|---|---|---|
| Clash YAML | 缩进式 YAML 对象树 | 是（含 proxies、proxy-groups、rules、dns） | [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/)、[Clash Nyanpasu](/clients/clash-nyanpasu/)、[Clash Party](/clients/clash-party/)、[Clash Mi](/clients/clash-mi/)、[Clash Meta for Android](/clients/clash-meta-for-android/)、[Stash](/clients/stash/)、[OpenClash](/clients/openclash/)、[Nikki](/clients/nikki/) | 旧版原版 Clash 内核不支持 VLESS/Hysteria 2；YAML 缩进混用 Tab 或字段拼写错误会整份加载失败 |
| sing-box JSON | 严格 JSON Schema | 是（含 inbounds、outbounds、route、dns） | [sing-box for Desktop](/clients/sing-box-desktop/)、[sing-box for macOS](/clients/sing-box-macos/)、[sing-box for Android](/clients/sing-box-android/)、[sing-box for iOS](/clients/sing-box-ios/)、[Hiddify](/clients/hiddify/)、[Karing](/clients/karing/)、[NekoBox for Android](/clients/nekobox-android/)、[HomeProxy](/clients/homeproxy/) | 1.10 与 1.11+ 存在破坏性字段变更；不支持注释与尾随逗号；SRS 规则集格式版本不匹配会报错 |
| 节点 URI / Base64 | 逐行 URI 拼接后 Base64 编码 | 否（仅传递单节点连接参数） | [v2rayN](/clients/v2rayn/)、[v2rayNG](/clients/v2rayng/)、[Shadowrocket](/clients/shadowrocket/)、[Streisand](/clients/streisand/)、[v2rayA](/clients/v2raya/)、[PassWall2](/clients/passwall2/)、[Potatso](/clients/potatso/)、[OneClick](/clients/oneclick/) | 缺少路由树，需客户端本地维护 geosite/geoip；不同客户端对 URI Query 参数别名解析存在细微差异 |
| Surge Conf | 类 INI 分段配置 | 是（含 Proxy、Proxy Group、Rule、MITM） | [Surge 5](/clients/surge-ios/)、[Surge Mac](/clients/surge-mac/) | 商业授权门槛高；部分新协议支持节奏与开源 Mihomo/Xray 存在差异；不可直接导入 Clash 系 |
| Quantumult X Conf | 类 INI 分段配置与远程分流引用 | 是（含 server_remote、filter_remote、rewrite） | [Quantumult X](/clients/quantumult-x/) | 强依赖远程分流与资源解析器脚本；协议支持集合与 Surge、Mihomo 均不完全一致 |
| 品牌专属闭源登录 | 私有 HTTPS API 与账号鉴权 | 由自研端内置托管 | 机场官方自研 App（非通用开源客户端） | 无法直接用于 OpenWrt 软路由或第三方桌面端；部分套餐不开放标准订阅 URL |

### 格式选型与排错决策树

当拿到一条机场订阅或准备选购支持第三方客户端的套餐时，可按以下决策路径逐层判定：

```text
[开始] 检查机场后台是否提供标准第三方订阅链接
  ├── 否（仅账号密码登录自研客户端，如快狸档案提示第三方订阅受限）
  │     └── 无法直接导入通用开源端或 OpenWrt，需先向商家确认目标套餐是否开放订阅接口
  └── 是（提供订阅 URL）
        ├── 目标设备是 Windows/macOS/Linux/Android/OpenWrt 且需要开箱统一分流？
        │     ├── 客户端为 Mihomo 生态（Clash Verge Rev / FlClash / OpenClash / Nikki）
        │     │     └── 选用「Clash YAML」订阅，核对内核为 Mihomo 而非停更原版 Clash
        │     └── 客户端为 sing-box 生态（sing-box 官方端 / HomeProxy / Hiddify / Karing）
        │           └── 选用「sing-box JSON」订阅，核对内核主版本（1.10 vs 1.11+）
        ├── 目标设备是 iOS 且偏好轻量节点管理？
        │     ├── 使用 Shadowrocket / Streisand -> 选用「Shadowrocket / 通用 Base64 URI」
        │     ├── 使用 Stash / Clash Mi -> 选用「Clash YAML」
        │     └── 使用 Surge 5 / Quantumult X -> 选用对应原生「Surge Conf / QX Conf」
        └── 仅使用 v2rayN / v2rayNG / v2rayA / PassWall2？
              └── 选用「通用 Base64 节点 URI」，并在客户端内单独配置本地路由规则集
```

---

## 二、Clash YAML（Mihomo）配置解剖与代际差异

原版 Clash 已于 2023 年底归档停更，当前桌面、移动端与软路由生态广泛使用的是社区延续的 Mihomo（原 Clash.Meta）内核规范。一份生产可用的 Mihomo YAML 并非简单的节点列表，而是一个包含入口监听、域名嗅探、分流 DNS、节点池、策略组、外部规则集与匹配树的完整网络策略声明文件。

### 原版 Clash 与 Mihomo Schema 关键差异

| 配置维度 | 原版 Clash（已停更） | Mihomo（Clash.Meta）现行规范 | 迁移与兼容影响 |
|---|---|---|---|
| 传输协议支持 | 仅限 SS、VMess、Trojan、Socks5、HTTP | 新增 VLESS（含 Reality / Vision）、Hysteria 2、TUIC v5、WireGuard、AnyTLS 等 | 将含 VLESS/Hy2 的机场 YAML 导入旧原版内核会直接报未知 `type` 错误 |
| 地理数据库 | 仅传统 MMDB（Country.mmdb） | 支持 `geodata-mode: true`、`geosite.dat` 与高性能二进制 `.mrs` 规则集 | 启用 `.mrs` 可大幅降低软路由与移动端的内存占用和规则加载耗时 |
| 域名嗅探（sniffer） | 无原生完整嗅探能力 | 支持 TLS SNI、HTTP Host 与 QUIC 嗅探并覆写目标地址 | 解决 Fake-IP 或透明代理下部分应用直连 IP 导致域名规则失效的问题 |
| 路由动作与子规则 | 基础静态规则匹配 | 支持 `rule-providers` 热更新、`sub-rules`、进程名与入站端口联动 | 机场常通过 `rule-providers` 动态下发分流列表，拉取失败会回退至 `MATCH` |
| TLS 指纹模拟 | 无 `client-fingerprint` | 支持 `client-fingerprint: chrome / firefox / safari / randomized` | 配合 Reality 或 TLS 节点模拟常见浏览器握手特征，旧内核不识别该字段 |

### 完整脱敏 Mihomo Clash YAML 工程模板

以下模板已完整脱敏，所有域名使用 `example.invalid`，凭证全部替换为 `REDACTED`，可直接作为对照各段语义或编写本地覆写（Merge）的参考骨架：

```yaml
# 脱敏 Mihomo (Clash.Meta) 配置骨架示例
# 注意：YAML 严格依赖两空格缩进，禁止混用 Tab 制表符
mixed-port: 7897
allow-lan: false
bind-address: "127.0.0.1"
mode: rule
log-level: warning
ipv6: false
unified-delay: true
tcp-concurrent: true
find-process-mode: strict
global-client-fingerprint: chrome

# 域名嗅探：从 TLS/HTTP/QUIC 握手中提取真实域名，减少 IP 直连误判
sniffer:
  enable: true
  parse-pure-ip: true
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]
  skip-domain:
    - "+.example.invalid"

# DNS 分流模块：默认解析与境外防污染解析分离
dns:
  enable: true
  listen: 127.0.0.1:1053
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "time.*.com"
    - "ntp.*.com"
    - "corp.example.invalid"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  proxy-server-nameserver:
    - https://doh.pub/dns-query

# 节点清单：示例涵盖 VLESS Reality、Trojan 与 Hysteria 2
proxies:
  - name: "HK-VLESS-01"
    type: vless
    server: hk01.example.invalid
    port: 443
    uuid: "00000000-0000-4000-8000-000000000000"
    network: tcp
    tls: true
    udp: true
    flow: xtls-rprx-vision
    servername: www.example.invalid
    reality-opts:
      public-key: "REDACTED_REALITY_PUBLIC_KEY"
      short-id: "REDACTED"
    client-fingerprint: chrome

  - name: "JP-Trojan-01"
    type: trojan
    server: jp01.example.invalid
    port: 443
    password: "REDACTED_TROJAN_PASSWORD"
    sni: jp01.example.invalid
    udp: true
    skip-cert-verify: false

  - name: "SG-Hy2-01"
    type: hysteria2
    server: sg01.example.invalid
    port: 8443
    password: "REDACTED_HY2_PASSWORD"
    sni: sg01.example.invalid
    up: "50 Mbps"
    down: "200 Mbps"
    skip-cert-verify: false

# 策略组：将节点抽象为手动选择、自动测速与兜底故障转移
proxy-groups:
  - name: "PROXY"
    type: select
    proxies:
      - "AUTO"
      - "HK-VLESS-01"
      - "JP-Trojan-01"
      - "SG-Hy2-01"
      - "DIRECT"

  - name: "AUTO"
    type: url-test
    proxies:
      - "HK-VLESS-01"
      - "JP-Trojan-01"
      - "SG-Hy2-01"
    url: "https://www.gstatic.com/generate_204"
    interval: 300
    tolerance: 80

# 外部规则集提供者：支持定期拉取并在本地缓存
rule-providers:
  private-lan:
    type: http
    behavior: domain
    format: yaml
    url: "https://rules.example.invalid/private.yaml"
    path: "./ruleset/private-lan.yaml"
    interval: 86400

# 分流规则树：自上而下顺序匹配，命中即停止
rules:
  - RULE-SET,private-lan,DIRECT
  - DOMAIN-SUFFIX,local,DIRECT
  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - DOMAIN-SUFFIX,cn,DIRECT
  - GEOIP,CN,DIRECT
  - MATCH,PROXY
```

阅读机场下发的 Clash YAML 时，应重点核查三处高危字段：第一，节点中是否滥用 `skip-cert-verify: true`（跳过 TLS 证书校验会削弱防中间人攻击能力）；第二，`allow-lan: true` 在公共 Wi-Fi 下会向局域网暴露本机代理端口，非局域网共享场景必须保持 `false`；第三，`rules` 末尾的 `MATCH` 决定了所有未命中规则的兜底流向，白名单模式指向 `PROXY`，黑名单模式指向 `DIRECT`。

### 进阶解耦模式：用 `proxy-providers` 挂载机场节点池与正则过滤

对于同时订阅多家机场、或需要长期保留自有分流规则树的进阶用户，直接覆盖机场下发的完整 YAML 往往伴随两个痛点：一是每次拉取更新都会冲掉自己精心调校的策略组和 `fake-ip-filter`；二是部分机场会在节点列表中混入「剩余流量」「到期时间」「官网新域名」等说明性伪节点，若未过滤便进入 `url-test` 自动测速组，会产生无意义的超时探测日志。

Mihomo 提供的 `proxy-providers`（代理集合提供者）允许将「节点数据」与「本地分流骨架」彻底解耦。你可以维护一份完全属于自己的本地主配置文件，仅把机场订阅作为远程节点池挂载进来，再结合 `filter`（白名单正则）与 `exclude-filter`（黑名单正则）自动清洗伪节点、按地区拆分策略组：

```yaml
# 脱敏 Mihomo proxy-providers 挂载与自动节点清洗模板
proxy-providers:
  airport-main:
    type: http
    url: "https://sub.example.invalid/api/v1/clash?token=REDACTED"
    path: "./providers/airport-main.yaml"
    interval: 86400
    health-check:
      enable: true
      url: "https://www.gstatic.com/generate_204"
      interval: 600
    # 排除常见信息提示伪节点，避免干扰自动测速与故障转移
    exclude-filter: "(?i)(剩余流量|套餐到期|官网|失联|重置|过期|说明)"

proxy-groups:
  - name: "HK-AUTO"
    type: url-test
    use:
      - airport-main
    filter: "(?i)(香港|HK|Hong Kong)"
    url: "https://www.gstatic.com/generate_204"
    interval: 300
    tolerance: 60

  - name: "JP-AUTO"
    type: url-test
    use:
      - airport-main
    filter: "(?i)(日本|JP|Japan|Tokyo|Osaka)"
    url: "https://www.gstatic.com/generate_204"
    interval: 300
    tolerance: 60
```

若仍希望直接使用机场原始完整订阅，又想追加企业内网直连或调整 DNS 策略，切勿直接手工编辑已下载的远端 YAML，而应使用 [Clash Verge Rev](/clients/clash-verge-rev/)、[Clash Nyanpasu](/clients/clash-nyanpasu/) 或 [FlClash](/clients/flclash/) 内置的「全局扩展覆写（Merge）」功能，利用 `prepend-rules` 在机场原始规则树顶端安全插入高优先级规则：

```yaml
# 脱敏客户端 Merge 覆写片段（每次订阅更新后自动叠加，不会被冲掉）
prepend-rules:
  - "DOMAIN-SUFFIX,corp.example.invalid,DIRECT"
  - "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve"
  - "DOMAIN-SUFFIX,ai-api.example.invalid,JP-AUTO"
```

### 规则集存储格式演进：明文规则 vs `.mrs` 与 `.srs` 二进制编译

在早期代理配置中，数万条域名与 IP 分流规则以纯文本行写入主配置文件或远程 `.yaml` / `.list` 文件中。这种方式在高性能桌面电脑上不易察觉开销，但在内存仅 128MB–256MB 的 OpenWrt 路由器以及受系统强制限制内存配额（常见 15MB–50MB 上限）的 iOS Network Extension 中，明文规则解析瞬间就会触发内存峰值飙升甚至进程被操作系统强杀（OOM Kill）。

为此，新一代内核均引入了预编译二进制规则集：

| 规则集形态 | 适用内核生态 | 解析与内存特性 | 典型工程适用场景 |
|---|---|---|---|
| 内联明文 `rules` / `.yaml` / `.list` | 原版 Clash、Mihomo、Surge、Quantumult X | 人类可直接阅读和逐行审查，但上万条规则冷启动解析耗时且内存膨胀显著 | 个人几十条到几百条的定制补充规则、企业内网私有后缀 |
| `.mrs`（Meta Rule-Set） | Mihomo（Clash.Meta） | 二进制前缀树与紧凑 IP 区间结构，加载速度极快且内存占用缩减数倍 | OpenWrt 软路由（[OpenClash](/clients/openclash/)、[Nikki](/clients/nikki/)）、移动端与大规模分流库 |
| `.srs`（Sing-box Rule-Set） | sing-box 1.8+ / 1.11+ | 强版本约束的紧凑二进制规则格式，直接替代已废弃的旧版大型 `geosite.db` / `geoip.db` | [sing-box for iOS](/clients/sing-box-ios/)、[HomeProxy](/clients/homeproxy/)、[Hiddify](/clients/hiddify/) 等全端部署 |

工程实践建议：将「大规模公共地理规则（如大陆域名、大陆 IP、常见媒体库）」交由 `.mrs` 或 `.srs` 二进制规则集承载，仅将个人维护的几十条业务例外保留为明文覆写规则，即可在可读性与内存安全之间取得最佳平衡。

---

## 三、HTTP 订阅拉取协商机制与元数据响应头解析

许多用户曾遇到一种颇为反直觉的现象：把机场后台复制出来的「同一条订阅 URL」粘贴进浏览器地址栏，页面显示的是乱码 Base64 或一段网页提示；放进 Clash Verge Rev 却自动变成了完整的 YAML；放进 sing-box 甚至可能直接拿到 JSON。这并非魔法，而是机场后端面板普遍实现的 HTTP `User-Agent` 内容协商与订阅响应头规范。

### 1. `User-Agent` 协商分流逻辑

当你点击客户端里的「更新订阅」时，客户端会向订阅链接发起一次标准的 HTTPS `GET` 请求，并在 HTTP 请求头中附带自身的 `User-Agent` 标识。主流机场面板（如基于 V2Board、Xboard、SSPanel 等演进的后端网关）会检查该字符串中的关键字，并据此决定返回哪种配置模板：

- 当检测到 `clash`、`ClashMeta`、`Mihomo`、`ClashVerge`、`FlClash`、`Stash` 等标识时，后端通常渲染并返回 Clash YAML。
- 当检测到 `sing-box`、`SFA`、`SFI`、`SFM`、`Hiddify`、`Karing` 等标识时，部分已升级的后端会返回 sing-box JSON；若后端尚未适配对应标识，则可能回退为 Base64 URI 甚至错误返回 Clash YAML。
- 当检测到 `Shadowrocket`、`Quantumult`、`Surge` 等标识时，后端尝试匹配对应的苹果生态配置格式或通用节点 URI。
- 当检测到常规浏览器标识（如 `Mozilla/5.0`）时，部分面板出于防爬虫或引导考量，会直接返回 Base64 文本、空白页或拦截提示页。

排障启发：如果某款冷门或较新的客户端直接导入订阅提示格式错误，可以优先检查客户端设置中是否支持「自定义订阅 `User-Agent`」，将其明确设置为目标格式对应的常见标识（例如请求 Clash YAML 时模拟 `clash.meta`），即可快速验证是否为后端内容协商失配。

### 2. 订阅元数据响应头（Subscription Metadata Headers）

除了响应体里的节点配置外，客户端界面上显示的「已用流量 / 总流量进度条」「套餐到期倒计时」「默认配置名称」与「自动更新推荐周期」，并非凭空猜出，而是来自机场服务器随 HTTP 响应一并返回的自定义响应头：

| HTTP 响应头字段 | 脱敏示例值 | 客户端解析用途与边界 |
|---|---|---|
| `subscription-userinfo` | `upload=1073741824; download=5368709120; total=107374182400; expire=1798761600` | 单位均为字节（Byte）与 Unix 秒级时间戳；客户端据此计算已用流量与到期日。若 `expire` 缺失或为 `0`，通常表示不限时或一次性流量包 |
| `profile-update-interval` | `24` | 服务端建议的自动更新间隔（单位：小时）；多数客户端会将其作为初始默认值，用户可手动调长以防限流 |
| `content-disposition` | `attachment; filename*=UTF-8''Airport-Demo` | 决定导入后客户端列表里自动生成的配置显示名称；含非 ASCII 中文名时遵循 RFC 5987 百分号编码 |
| `profile-web-page-url` | `https://portal.example.invalid` | 供客户端在配置右键菜单中提供「打开官网面板」快捷入口，不参与任何代理流量转发 |

注意：部分客户端若在导入后看不到流量条与到期时间，往往并不是订阅损坏，而是该机场后端未在响应头中输出 `subscription-userinfo`，或用户经过了会剥离原始响应头的第三方中转链接。只要节点能正常连通，流量统计请以机场官网用户面板为准。

---

## 四、sing-box JSON 配置解剖与 1.10 vs 1.11+ 破坏性变更

sing-box 是近年跨平台统一架构的代表内核，覆盖 [sing-box for Desktop](/clients/sing-box-desktop/)、[sing-box for macOS](/clients/sing-box-macos/)、[sing-box for Android](/clients/sing-box-android/)、[sing-box for iOS](/clients/sing-box-ios/)、[Hiddify](/clients/hiddify/)、[Karing](/clients/karing/)、[NekoBox for Android](/clients/nekobox-android/) 以及 OpenWrt 端的 [HomeProxy](/clients/homeproxy/)。与 YAML 的宽松语法不同，sing-box 采用强类型 JSON Schema，不允许注释与多余逗号，且版本演进极其果断。

### sing-box 1.10 与 1.11+ 核心 Schema 变更对照

| 模块位置 | sing-box 1.10 常见写法 | sing-box 1.11+ 现行规范 | 升级或混用时的典型报错特征 |
|---|---|---|---|
| 特殊出站（block / dns） | 在 `outbounds` 声明 `type: block` 或 `type: dns` 并在 `route.rules` 指向该 `outbound` | 废弃特殊出站，改为在 `route.rules` 中直接使用规则动作 `action: reject`、`action: hijack-dns`、`action: sniff` | 启动日志提示 outbound type deprecated 或 fatal decode error |
| 入站嗅探参数 | 在每个 `inbounds` 内写 `sniff: true` 与 `sniff_override_destination: true` | 迁移至 `route.rules` 中统一由 `action: sniff` 与 `action: resolve` 接管 | 旧配置在 1.11+ 触发警告并在后续小版本被移除 |
| 地理分流规则 | 依赖旧式 `geosite` / `geoip` 数据库路径 | 全面转向 `route.rule_set` 引用本地或远程 `.srs` 二进制规则集 | 提示 legacy geoip/geosite removed，导致配置校验失败 |
| DNS 服务器声明 | `dns.servers` 采用传统 `address` 字符串（如 `https://...`）并配 `detour` | 1.11+ 过渡兼容，1.12 起进一步推行结构化 `type` 与显式 `server` 字段，同时废弃 `inbound` 隐式解析依赖 | 不同发行版打包版本差异大，导入旧机场订阅极易报 DNS decode 错误 |
| 默认出站与兜底 | `route.final` 指定兜底出站标签 | 保留 `route.final`，但要求与 `route.default_domain_resolver` 协同避免引导解析环路 | 节点域名解析死循环，表现为代理已开启但所有请求超时 |

### 完整脱敏 sing-box 1.11+ JSON 工程模板

以下模板严格遵循 sing-box 1.11+ 规则动作（Route Actions）与 `rule_set` 规范，使用脱敏占位符，可直接用于本地 `sing-box check` 演练与机场配置比对：

```json
{
  "log": {
    "level": "warn",
    "timestamp": true
  },
  "dns": {
    "servers": [
      {
        "tag": "dns-remote",
        "address": "https://dns.example.invalid/dns-query",
        "address_resolver": "dns-direct",
        "detour": "proxy-select"
      },
      {
        "tag": "dns-direct",
        "address": "223.5.5.5",
        "detour": "direct"
      }
    ],
    "rules": [
      {
        "outbound": "any",
        "server": "dns-direct"
      },
      {
        "rule_set": "ruleset-cn-domain",
        "server": "dns-direct"
      }
    ],
    "final": "dns-remote",
    "strategy": "prefer_ipv4"
  },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 7897
    }
  ],
  "outbounds": [
    {
      "type": "selector",
      "tag": "proxy-select",
      "outbounds": [
        "auto-urltest",
        "hk-vless-01",
        "sg-hy2-01",
        "direct"
      ],
      "default": "auto-urltest"
    },
    {
      "type": "urltest",
      "tag": "auto-urltest",
      "outbounds": [
        "hk-vless-01",
        "sg-hy2-01"
      ],
      "url": "https://www.gstatic.com/generate_204",
      "interval": "5m",
      "tolerance": 80
    },
    {
      "type": "vless",
      "tag": "hk-vless-01",
      "server": "hk01.example.invalid",
      "server_port": 443,
      "uuid": "00000000-0000-4000-8000-000000000000",
      "flow": "xtls-rprx-vision",
      "tls": {
        "enabled": true,
        "server_name": "www.example.invalid",
        "utls": {
          "enabled": true,
          "fingerprint": "chrome"
        },
        "reality": {
          "enabled": true,
          "public_key": "REDACTED_REALITY_PUBLIC_KEY",
          "short_id": "REDACTED"
        }
      }
    },
    {
      "type": "hysteria2",
      "tag": "sg-hy2-01",
      "server": "sg01.example.invalid",
      "server_port": 8443,
      "up_mbps": 50,
      "down_mbps": 200,
      "password": "REDACTED_HY2_PASSWORD",
      "tls": {
        "enabled": true,
        "server_name": "sg01.example.invalid"
      }
    },
    {
      "type": "direct",
      "tag": "direct"
    }
  ],
  "route": {
    "auto_detect_interface": true,
    "final": "proxy-select",
    "rule_set": [
      {
        "tag": "ruleset-cn-domain",
        "type": "remote",
        "format": "binary",
        "url": "https://rules.example.invalid/geosite-cn.srs",
        "download_detour": "proxy-select",
        "update_interval": "24h"
      },
      {
        "tag": "ruleset-cn-ip",
        "type": "remote",
        "format": "binary",
        "url": "https://rules.example.invalid/geoip-cn.srs",
        "download_detour": "proxy-select",
        "update_interval": "24h"
      }
    ],
    "rules": [
      {
        "action": "sniff"
      },
      {
        "protocol": "dns",
        "action": "hijack-dns"
      },
      {
        "ip_is_private": true,
        "outbound": "direct"
      },
      {
        "rule_set": [
          "ruleset-cn-domain",
          "ruleset-cn-ip"
        ],
        "outbound": "direct"
      }
    ]
  }
}
```

工程落地中如果发现 Hiddify 或 Karing 能导入某机场的 Clash YAML 却在官方 sing-box 客户端导入 JSON 失败，原因通常是 Hiddify/Karing 内置了转换中间层，将 Clash YAML 动态编译为适配自身内置 sing-box 版本的 JSON，而机场直接提供的静态 sing-box 模板尚未跟进 1.11+ 规则动作语法。

---

## 五、节点 URI / Base64 编码解剖与分流缺失原理

当你在 [v2rayN](/clients/v2rayn/)、[v2rayNG](/clients/v2rayng/)、[Shadowrocket](/clients/shadowrocket/) 或 [Streisand](/clients/streisand/) 中导入一条「通用订阅」时，机场服务器实际返回的是一大段经过 Base64 编码的纯文本；解码后，每一行都是一条独立的分享链接（Share URI）。

### 四大主流节点 URI 参数解析对照表

| 协议前缀 | 脱敏语法骨架 | 关键认证与安全字段 | 传输层与伪装参数 | 常见解析陷阱 |
|---|---|---|---|---|
| `vless://` | `vless://REDACTED_UUID@hk01.example.invalid:443?encryption=none&flow=xtls-rprx-vision&security=reality&sni=www.example.invalid&fp=chrome&pbk=REDACTED&sid=REDACTED&type=tcp#HK-01` | `uuid`（用户信息段）、`encryption=none`、`flow` | `security`（tls/reality）、`sni`、`fp`、`pbk`、`sid`、`type`（tcp/ws/grpc） | `pbk` 或 `sid` 缺失时 Reality 握手必败；部分旧端不识别 `flow` 或 `xhttp` 传输类型 |
| `trojan://` | `trojan://REDACTED_PASS@jp01.example.invalid:443?security=tls&sni=jp01.example.invalid&type=tcp&allowInsecure=0#JP-01` | 密码位于 `@` 前且特殊字符须 URL 百分号编码 | `sni`、`alpn`、`fp`、`type`、`path`（WS 时） | 密码含 `@`、`#`、`?` 未转义会导致主机名截断；`allowInsecure=1` 存在证书降级风险 |
| `ss://` | `ss://BASE64(method:REDACTED_PASS)@sg01.example.invalid:8388#SG-01` | SIP002 将 `method:password` 整体 Base64URL 编码；SS2022 需固定字节长度密钥 | 可选 `plugin=obfs-local;...` 或 `v2ray-plugin` 参数 | 传统整体 Base64 与 SIP002 混合编码导致部分极简解析器乱码；SS2022 加密方法不被老旧内核支持 |
| `hysteria2://` | `hysteria2://REDACTED_PASS@us01.example.invalid:8443?sni=us01.example.invalid&obfs=salamander&obfs-password=REDACTED&mport=20000-30000#US-01` | 认证密码置于 `@` 前，别名支持 `hy2://` | `sni`、`obfs`、`obfs-password`、端口跳跃 `mport` | `hy2://` 与 `hysteria2://` 前缀在不同客户端支持不一；UDP 端口跳跃需内核与服务端同步支持 |

### 为什么节点 URI 本身无法携带分流规则

URI 规范（RFC 3986）设计的初衷是定位单个网络资源端点，因此 `vless://` 等单行字符串只能承载「如何连上这台代理服务器」的元数据，以及 `#` 后面的节点备注名称（Fragment）。它完全没有语法槽位去描述「国内域名直连」「企业内网不走代理」「流媒体指定日本节点」等路由策略。

由此带来的实际操作后果是：

- 在 [v2rayN](/clients/v2rayn/) 与 [v2rayNG](/clients/v2rayng/) 中导入通用订阅后，必须进入客户端的「路由设置」，确认已启用预置分流规则（如绕过局域网与大陆地址），否则默认全局直连或全局代理都会偏离预期。
- 在 [Shadowrocket](/clients/shadowrocket/) 中，除了导入节点订阅，还需要单独维护「配置（`.conf`）」标签页下的分流规则文件；节点订阅与配置规则在 Shadowrocket 中是彼此解耦的两条轨道。
- 若多台设备都只使用 Base64 URI，不同设备的分流体验很难自动保持一致，需要手动同步路由规则集；如果追求多端统一策略，通常优先考虑 Clash YAML 或 sing-box JSON 架构。

---

## 六、Surge Conf、Quantumult X Conf 与品牌闭源登录边界

除开源内核体系外，苹果生态商业软件与机场自研客户端代表了另外两种截然不同的配置形态。

### Surge Conf 与 Quantumult X Conf 的分段机制

[Surge 5](/clients/surge-ios/)、[Surge Mac](/clients/surge-mac/) 与 [Quantumult X](/clients/quantumult-x/) 均采用类 INI 的段落结构，但两者的段名与语法并不互通：

```ini
; 脱敏 Surge Conf 结构示意（不可直接导入 Clash 或 QX）
[General]
loglevel = notify
dns-server = 223.5.5.5, 119.29.29.29
skip-proxy = 127.0.0.1, 192.168.0.0/16, 10.0.0.0/8, *.local

[Proxy]
HK-01 = trojan, hk01.example.invalid, 443, password=REDACTED_PASS, sni=hk01.example.invalid

[Proxy Group]
Proxy = select, HK-01, DIRECT

[Rule]
DOMAIN-SUFFIX,local,DIRECT
GEOIP,CN,DIRECT
FINAL,Proxy
```

```ini
; 脱敏 Quantumult X Conf 结构示意（依赖远程分流与策略引用）
[general]
geo_location_checker=https://ipcheck.example.invalid/json

[server_remote]
https://sub.example.invalid/qx?token=REDACTED, tag=Airport-Nodes, update-interval=86400

[policy]
static=Proxy, proxy, direct

[filter_remote]
https://rules.example.invalid/qx-direct.list, tag=Direct-Rules, force-policy=direct, enabled=true

[filter_local]
final, Proxy
```

两者的显著特征在于强绑定苹果生态网络扩展（Network Extension）并附带脚本、重写（Rewrite）与 MITM 调试能力，适合重度 iOS/macOS 用户；但如果你同时拥有 Windows、Linux 或 OpenWrt 设备，维持一份 Surge/QX 配置与另一份桌面配置会产生双倍规则维护成本。

### 品牌专属闭源客户端的兼容边界（基于本站 34 品牌档案）

根据本站 34 个品牌档案的兼容性核验记录，机场品牌在客户端开放策略上可分为三类：

1. 双轨开放型：同时提供自研客户端与标准第三方订阅接口，例如档案中记载支持自研客户端并列明 Clash YAML / Shadowrocket 订阅兼容的 [光速云](/brands/guangsuyun/)，以及提供专属客户端与第三方订阅双轨记录的 [飞猫云](/brands/flycat/)（实际仍须以对应套餐页实时说明为准）。
2. 纯第三方订阅型：不主推闭源客户端，以 Clash YAML 或通用节点 URI 订阅为主，例如档案标注第三方订阅为主的 [微风网络](/brands/breezenet/) 或标注 VLESS/Shadowsocks/Hysteria 2 协议的 [一翻云](/brands/yifanyun/)。
3. 闭源受限或待核验型：例如档案明确记录存在第三方订阅限制、须先核实所选套餐是否开放 Clash/Shadowrocket 订阅的 [快狸](/brands/kuaili/)，以及资料仅提及专属/定制客户端、具体支持系统与第三方订阅格式尚未核验的 [Firefly](/brands/firefly/) 等品牌。

工程选型铁律：只要你的使用清单中出现 Linux 终端、OpenWrt 软路由、iOS 端现有付费工具（如 Shadowrocket/Stash），或需要自定义企业内网分流，就绝不能在未核实开放标准订阅前盲目购买仅含闭源登录的套餐。

### 规则树匹配顺序、`no-resolve` 参数与转换层安全边界

无论你最终选用 Clash YAML、sing-box JSON 还是 Surge/Quantumult X Conf，所有声明式配置在运行期都严格遵循「自上而下顺序求值、首次命中即短路终止」的执行语义。生产排错中最隐蔽的配置缺陷通常出现在以下三个细节：

1. 域名规则必须位于 IP/GEOIP 规则之前：如果在规则表顶部错误放置了宽泛的 `GEOIP,CN,DIRECT` 或 `IP-CIDR` 规则，内核在尚未匹配后续域名规则前就可能被迫提前发起一次本地 DNS 解析以获取目标 IP，这不仅会拖慢首包响应速度，还会让本该走远端节点解析的敏感境外域名在本地触发 DNS 查询甚至命中污染 IP。
2. 私有与局域网 IP 规则必须附加 `no-resolve` 修饰符：例如 `IP-CIDR,192.168.0.0/16,DIRECT,no-resolve` 与 `IP-CIDR,10.0.0.0/8,DIRECT,no-resolve`。附加 `no-resolve` 的含义是「仅当请求目标本身已经是纯 IP 地址时才进行网段比对，如果请求目标是域名则直接跳过该条 IP 规则，不要为了判断它是否属于局域网而强行做一次 DNS 解析」。漏写 `no-resolve` 是造成分流卡顿与本地解析泄漏的高频诱因。
3. 慎用未知第三方在线订阅转换（Subconverter）：当机场仅提供 Base64 URI 或旧版 Clash 模板，而你需要 sing-box JSON 或 Surge Conf 时，网上大量免费在线转换站点要求把包含真实鉴权 Token 的订阅地址作为查询参数直接提交给对方后端。从安全工程视角看，该站点运营商及其服务器访问日志会完整记录你的订阅明文，不仅存在流量被盗用、并发 IP 超限遭封号的风险，恶意转换节点还可能暗中向规则树注入劫持条目。安全替代顺序应当是：第一优先直接使用机场官方原生下发的对应格式链接；第二优先使用客户端本地内置的兼容解析器（例如 Hiddify、Karing 内置的本地格式编译层）；第三仅在确有必要时，于个人完全可控的本机回环或私有容器内运行开源转换服务并关闭外部暴露。

---

## 七、安全本地校验、格式识别与回滚操作 SOP

在正式将新订阅导入主力设备或修改本地规则前，应执行标准化的只读探测、本地校验与可撤销回滚流程，避免因语法损坏或凭证泄露引发断网与账号风险。

### 前置准备（Prerequisites）

1. 准备一台非生产主力终端，或先为现有客户端导出当前可用配置备份（命名为 `profile-backup-YYYY-MM-DD.yaml` 或 `.json`）。
2. 确认客户端版本已更新至官方仓库近期的稳定发行版，并记录当前内核版本号（Mihomo 版本或 sing-box 版本）。
3. 切勿将包含真实 Token 的订阅链接粘贴至陌生网页工具进行在线解码或转换。

### 步骤一：本地安全识别订阅响应格式（不外泄凭证）

在 macOS 或 Linux 终端中，可使用 `curl` 仅抓取响应头与前 15 行预览（并将真实地址置于临时变量且立即清除，切勿写入 shell 历史或提交至代码仓库）：

```bash
# 示例模板：将示例 URL 替换为个人临时变量，只检查响应前 15 行特征
# 1) 探测 Clash YAML（模拟 Mihomo User-Agent）
curl -fsSL -A "clash-verge/v2.0.0" "https://sub.example.invalid/api/v1/subscribe?token=REDACTED" | head -n 15

# 2) 探测通用 Base64 URI（检查解码后前 5 行协议前缀，不打印密码全文）
curl -fsSL "https://sub.example.invalid/api/v1/subscribe?token=REDACTED" | base64 --decode 2>/dev/null | cut -d'@' -f1 | cut -c1-12 | head -n 5

# 3) 探测 sing-box JSON（检查顶层 JSON 键名）
curl -fsSL -A "sing-box/1.11.0" "https://sub.example.invalid/api/v1/subscribe?token=REDACTED" | head -n 20
```

判定结果对照：
- 输出包含 `proxies:`、`proxy-groups:` 或 `mixed-port:` -> 确认为 Clash YAML。
- 解码前 12 字符出现 `vless://`、`trojan://`、`ss://`、`vmess://` 或 `hy2://` -> 确认为 Base64 节点 URI。
- 输出以 `{` 开头并包含 `"inbounds"`、`"outbounds"`、`"route"` -> 确认为 sing-box JSON。
- 返回 HTML 页面（如 `<html>` 或 Cloud 挑战页）或 HTTP 403/404 -> 说明订阅链接失效、被防火墙拦截或需要修正 `User-Agent`，请转入 [订阅失败排查清单](/diagnosis/subscription-failed/)。

### 步骤二：离线静态 Schema 校验（Verification）

将脱敏或本地拉取的配置文件保存为临时文件后，调用客户端内置内核二进制执行静态验证，不启动代理端口也不修改系统网络设置：

```bash
# 校验 Mihomo Clash YAML 语法与字段合法性
mihomo -t -f ./test-profile.yaml

# 校验 sing-box JSON 语法与版本 Schema 兼容性
sing-box check -c ./test-config.json

# 检查 JSON 基础语法错误（如多余逗号、引号未闭合）
python3 -m json.tool ./test-config.json > /dev/null && echo "JSON syntax OK"
```

校验通过标准：命令返回退出码 `0` 且无 `fatal`、`deprecated error` 或 `yaml: line` 报错。若报错提示具体行号与未知字段，对照本文第二、三节核查是否为内核版本滞后或 1.10/1.11+ 字段冲突。

### 步骤三：失败撤销与回滚流程（Undo / Rollback）

1. 客户端界面回滚：立即在客户端配置列表中切换回先前标记正常的 `profile-backup-YYYY-MM-DD` 配置，删除异常的新配置，重启内核并验证常用直连与境外站点恢复。
2. 覆写规则回滚：若异常是由自定义覆写（Global Override / Merge）引发，关闭对应覆写开关并清空本地覆写脚本，重新拉取机场原始订阅即可还原。
3. 凭证泄露止损：如果此前不慎将真实订阅 URL 粘贴进第三方在线转换网站或公开贴吧/工单截图，应立刻登录机场后台点击「重置订阅链接（Reset Token）」，使旧 Token 作废后再于各设备更新新链接。

### 常见订阅与格式解析报错速查词典

遇到导入失败或启动异常时，对照日志中的核心关键词可直接定位责任层，避免盲目重装软件：

| 日志或弹窗典型报错特征 | 所属故障层级 | 根因诊断 | 精确修复动作 |
|---|---|---|---|
| `yaml: line XX: found character that cannot start any token` 或缩进报错 | YAML 语法层 | 手工编辑时混入了 Tab 制表符、冒号后缺少空格，或中文引号替代了英文双引号 | 停止继续手工微调，切换回备份文件或删除受损配置重新拉取原始订阅 |
| `unsupported proxy type: vless` 或 `unknown type: hysteria2` | 内核版本层 | 使用了已停止维护的原版 Clash 内核或数年前的旧客户端版本 | 卸载旧版停更客户端，迁移至官方渠道的 Mihomo 生态新版客户端并升级内置内核 |
| `invalid reality public key` / `short-id length` 报错 | 协议字段层 | 节点 Reality 参数缺失、公钥长度不合法或订阅转换工具截断了 `pbk`/`sid` 参数 | 核对机场原生订阅而非经老旧转换工具二次转义的链接，必要时联系商家核查节点下发模板 |
| `decode config: ... unknown field` 或 `legacy outbound is deprecated` | sing-box Schema 版本层 | 将 sing-box 1.10 及更早版本的旧配置导入了 1.11+ / 1.12+ 内核 | 在客户端查看确切内核主版本号，切换对应版本的机场 sing-box 订阅模板，或改用支持动态转译的同生态客户端 |
| 响应体返回 `<!DOCTYPE html>`、HTTP `403`、`429` 或节点列表为空 | 订阅拉取传输层 | 订阅域名被本地网络阻断、触发了安全防护挑战页、更新过频遭限流，或 `User-Agent` 不被面板识别 | 检查当前网络是否需要备用订阅域名、拉长自动更新周期、调整客户端 `User-Agent`，详查 [订阅失败排查清单](/diagnosis/subscription-failed/) |
| Base64 解码乱码或仅导入出部分节点 | URI 编码层 | 订阅响应未补齐 Base64 等号填充、节点密码含未转义特殊符号（`@`、`#`）或客户端不支持部分新协议 URI 前缀 | 核查客户端是否支持对应协议（如 `hy2://` 与 `hysteria2://` 别名差异），并更新客户端至近期发行版 |

---

## 八、分角色格式核查清单

### 角色 A：普通多端用户（以开箱稳定为首要目标）

- 核实机场后台是否明确提供 Clash 订阅按钮，优先在桌面与安卓端统一使用 Mihomo 生态（如 [Clash Verge Rev](/clients/clash-verge-rev/) + [FlClash](/clients/flclash/)）。
- iOS 端若已购买 [Stash](/clients/stash/) 可直接复用 Clash YAML；若使用 [Shadowrocket](/clients/shadowrocket/)，确认已单独配置可靠的本地分流规则而不仅导入裸节点。
- 每次升级客户端或更换机场套餐后，先保留旧配置备份再导入新订阅，避免覆盖后无法回退。
- 绝不向来历不明的在线订阅转换站点粘贴个人订阅链接。

### 角色 B：开发者与进阶自定义规则用户

- 需要自定义企业内网域名、Git 私有仓或 API 端口分流时，优先使用客户端覆写脚本（Merge/JavaScript）叠加规则，禁止直接手工修改机场远程拉取的原始 YAML（下次自动更新会被覆盖）。
- 使用 sing-box 生态（[sing-box for Desktop](/clients/sing-box-desktop/)、[Hiddify](/clients/hiddify/)、[HomeProxy](/clients/homeproxy/)）前，先锁定主版本号（1.10 或 1.11+），并在每次版本升级前阅读发行说明中的废弃字段清单。
- 在向开源社区提交 Issue 或求助排错时，严格执行日志与配置脱敏，将真实域名、UUID、密码、Reality 公钥与 Token 替换为 `example.invalid` 与 `REDACTED`。

### 角色 C：OpenWrt 软路由与家庭网关维护者

- 选型机场前第一步即核验是否开放无验证障碍的 Clash YAML 或 sing-box JSON 订阅接口，排除仅限闭源 App 登录的套餐。
- 路由器端 [OpenClash](/clients/openclash/) 与 [Nikki](/clients/nikki/) 优先搭配 `.mrs` 规则集或精简规则列表，避免将数十万行明文文本规则一次性灌入低内存路由器导致 OOM 重启。
- 在软路由上更新订阅前，先备份当前 `/etc/openclash/` 或 `/etc/homeproxy/` 有效配置快照，并确保保留物理网口直连后台管理页的回退通道。
