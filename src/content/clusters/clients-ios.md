---
slugKey: "clients-ios"
sectionTitle: "iOS / iPadOS 代理客户端合规获取、50MB 内存红线与按需连接工程手册"
sectionSubtitle: "覆盖 App Store 合规分发与共享 Apple ID 锁机安全红线、11 款收录客户端授权与格式矩阵、NEPacketTunnelProvider 50MB 内存上限（OOM 断连）瘦身工程、On-Demand 按需连接、Apple Pay 与 APNs 直连旁路、脱敏 iCloud 同步规范及无损回滚 SOP。"
updatedAt: "2026-12-22"
faqs:
  - question: "可以用网传或机场客服提供的「共享 Apple ID」去下载 Shadowrocket、Stash 等付费 iOS 客户端吗？"
    answer: "绝对禁止，风险极高。尤其绝不能在 iPhone「设置」顶部的 iCloud 账户中登录任何他人共享的 Apple ID——只要账号控制者远程开启「丢失模式」或激活锁（Activation Lock），整台设备会立刻锁死变砖并面临勒索风险。即便仅在 App Store 登录不明共享账号，也存在应用随时无法更新与账号连坐封禁隐患。合规且安全的做法是使用本人完全掌控且开启双重认证的自有 Apple 账户按商店规定获取。"
  - question: "为什么购买了机场订阅套餐，打开 App Store 下载 Shadowrocket 或 Surge 5 依然提示需要付费？"
    answer: "客户端软件与机场订阅服务属于完全独立的两个主体。机场套餐仅提供远端线路与订阅配置，不包含任何 App Store 第三方商业软件的授权费用；同样，在 App Store 购买 Shadowrocket、Stash、Quantumult X 或 Surge 5 后，应用本身只是空的网络配置工具，不会附送任何可用节点或流量。"
  - question: "为什么不建议通过第三方网站安装「企业签名版」客户端或导入未知 `.mobileconfig` 描述文件？"
    answer: "未通过官方 App Store 审核的企业签名分发随时可能掉签闪退，更严重的是，安装来路不明的描述文件或 MDM（移动设备管理）配置可能向设备植入不受信任的根证书、篡改系统网络策略甚至获取远端设备管理权限。所有 iOS 代理客户端均应严格通过官方 App Store（或项目官方明确指引的正规渠道）获取。"
  - question: "为什么 iPhone 连上代理后经常只撑 10 秒到 2 分钟就自动断开，状态栏 VPN 图标无预警消失？"
    answer: "这是 iOS 平台最经典的「50MB 内存红线 OOM 查杀」现象。iOS 为第三方 VPN 使用的独立扩展进程（NEPacketTunnelProvider）设定了约 50MB 的严格物理内存上限；一旦配置文件加载了庞大的明文 GeoSite/GeoIP 规则库、数十万条文本规则、过多重型重写脚本或海量节点测速，内存瞬间超限就会被系统 Jetsam 静默强杀。改用精简规则集或二进制规则库（.mrs/.srs）即可根治。"
  - question: "为什么在 iPhone 设置或客户端里关闭了 VPN 开关，过了 1 秒它又自己自动弹回「已连接」？"
    answer: "这是因为您开启了系统级的「按需连接（Connect On Demand）」。只要按需连接规则仍处于激活状态，操作系统一旦检测到设备有新的网络请求就会自动重新拉起 VPN 隧道。正确关闭顺序是：先在客户端内（或系统「设置 -> 通用 -> VPN 与设备管理 -> VPN -> 对应条目右侧感叹号」）关闭「按需连接」，再关闭主连接开关。"
  - question: "开启代理后，为什么 iPhone 的 Apple Pay 刷卡变慢、锁屏收不到微信或邮件推送、或隔空投送找不到设备？"
    answer: "iOS 系统的推送服务（APNs，*.push.apple.com）、Apple Pay 鉴权、公共 Wi-Fi 认证门户（captive.apple.com）以及隔空投送依赖的局域网发现（.local）均对低延迟与直连路径极为敏感。若误开了全局代理或规则集把这些苹果原生基础设施送进了远端节点，就会引发推送延迟或失灵。切回规则分流并放行苹果原生直连域名即可解决。"
  - question: "iOS 上有不需要花钱购买的开源免费客户端吗？和付费客户端有什么核心差异？"
    answer: "有的。本站收录的 sing-box for iOS（SFI）、Hiddify、Karing、Clash Mi 等均为开源或免费分发客户端（具体地区商店可用性与条款以 App Store 实时页面为准），能够满足标准节点导入与规则分流需求。Shadowrocket、Stash、Quantumult X、Surge 5 等商业软件则多侧重于成熟图形交互、特色规则重写、脚本生态或高级网络抓包诊断能力，选型应结合自身订阅格式与实际功能需求，而非盲目追高。"
  - question: "家里已经部署了 OpenWrt 软路由全局分流，手机回到家连 Wi-Fi 时如何避免和手机端代理形成双重代理？"
    answer: "可以利用 iOS 原生及主流客户端支持的「按需连接（On-Demand）SSID 白名单」机制，将家中已部署软路由的 Wi-Fi 名称（SSID）配置为「断开/不连接」，而将蜂窝数据和其他外部 Wi-Fi 配置为「自动连接」。这样回到家连上家庭 Wi-Fi 手机端会自动让位给路由器，出门切 5G 时又会自动接管。"
  - question: "用 iCloud 同步 Stash、Surge 或 Quantumult X 的配置文件时，怎样避免机场订阅 Token 泄露？"
    answer: "第一，绝不将含明文订阅链接或节点密钥的配置文件放进公开共享的 iCloud 文件夹或第三方未加密笔记；第二，确保本人 Apple 账户已启用双重认证并关闭陌生设备登录；第三，建议采取「规则模板云端同步 + 敏感订阅地址按设备独立管理」的分离策略，导出分享规则前彻底脱敏替换 Token 与节点地址。"
  - question: "iPhone 出现断网或代理异常时，应该直接点系统里的「还原网络设置」吗？"
    answer: "不建议第一时间点击「还原网络设置」，因为该操作会一次性抹掉手机里保存的所有家庭、公司和酒店 Wi-Fi 密码以及蓝牙配对记录。更安全高效的无损回滚路径是：先关闭按需连接并断开 VPN -> 检查当前 Wi-Fi 详情页未残留手动代理与异常静态 DNS -> 必要时在 VPN 列表删除该客户端的系统 VPN 描述条目 -> 开关飞行模式 5 秒刷新网络栈即可恢复纯净直连。"
---

## 一、iOS / iPadOS App Store 合规分发边界与共享 Apple ID 锁机安全红线

相比 macOS 与 Android 的开放安装包形态，iOS 与 iPadOS 拥有全球最封闭的应用沙盒与签名审查机制。绝大多数新手在 iOS 平台踩到的最大灾难，甚至不是配置写错，而是在寻找软件安装包阶段踏入了**账号锁机、企业签投毒与商业认知混淆**三大高危陷阱。在安装任何一款 iOS 代理客户端前，务必牢记以下四条不可逾越的安全与合规红线：

### 1.1 严禁登录来路不明的「共享 Apple ID」（防范 iCloud 激活锁变砖）

互联网搜索、部分社交群组乃至不良卖家常以「免费赠送小火箭下载账号」为诱饵分发共享 Apple ID。这在安全工程上属于**极高危操作**：

- **iCloud 激活锁（Activation Lock）勒索风险**：一旦用户不慎在 iPhone「设置」顶部的系统账户（即 iCloud / 查找我的 iPhone）处登录了他人控制的共享 ID，对方即可在远程立刻开启「丢失模式」将整台设备永久锁死，并弹窗索要高额解锁赎金；由于您无法提供该 Apple ID 的原始购机与账号所有权凭证，恢复过程将极其艰难。
- **App Store 侧登录的隐性隐患**：即便仅在 App Store 局部切换登录来源不明的共享账号，该账号也随时可能因异地高频登录风控被苹果封停，导致已安装的客户端彻底无法接收后续协议更新与安全补丁，甚至面临账号连带安全审计。
- **唯一合规且安全的获取原则**：始终使用**本人独立持有且已开启双重认证**（2FA）的自有 Apple 账户，依据对应地区 App Store 的公开上架政策合规获取或购买软件。

### 1.2 坚决拒绝第三方「企业签名版」与未知描述文件 / MDM

为了绕过正规商店获取付费应用，网络上流传着各类所谓「免 ID 安装小火箭」「企业证书免费版」网页链接，引导用户点击安装 `.mobileconfig` 描述文件或信任陌生企业级开发者证书。这种做法存在三重致命风险：

1. **随时掉签闪退**：企业分发证书仅限机构内部员工使用，一旦被苹果吊销，应用会瞬间全部闪退打不开，连带您保存在沙盒内的自定义规则与记录一同丢失。
2. **中间人劫持与隐私暴露**：某些恶意描述文件会在安装过程中诱导用户安装不受信任的根证书（Root CA）或绑定远程 MDM（移动设备管理）策略，使外部控制者能够解密您的加密网页流量、篡改系统 DNS 或读取设备敏感信息。
3. **二次打包投毒**：脱离 App Store 审核的 IPA 包无法核验代码是否被篡改，极易被植入窃取剪贴板订阅链接的恶意模块。

### 1.3 彻底厘清「软件授权」与「机场订阅服务」的商业边界

大量首次接触 iOS 代理生态的用户容易产生双向误解，导致不必要的经济损失或无效投诉：

- **误解一**：以为买了机场的年度套餐就会自动免费获得 App Store 上的付费客户端。**事实**：机场服务商只提供节点线路与订阅接口，与 Shadowrocket、Stash、Quantumult X、Surge 5 等独立软件开发商毫无商业捆绑关系。
- **误解二**：以为在 App Store 花钱买了 Shadowrocket 或 Stash 就能立刻上网。**事实**：这些软件本质上是纯粹的网络配置与规则调试工具，App Store 审核严格禁止其内置任何代理节点；安装后仍需配合您合法持有的自有节点或已核验的机场订阅配置才能建立连接。

### 1.4 识别 App Store 高仿山寨软件的官方 ID 核验法

由于部分知名客户端在全球范围内搜索热度极高，App Store 中常出现名称仅相差一个字母、图标高度相似的高价订阅制山寨应用。下载或付费前，务必在商店页面滑动到底部核对**开发者名称**与官方商品页面 URL 中的数字 **App ID**（以下均来自本站客户端知识库已核对档案，实时上架状态与价格以 App Store 商店页为准）：

- **Shadowrocket**：核对商店 ID `id932747118`（一次性付费工具，勿误点按周扣费的仿冒 VPN）。
- **Stash**：核对商店 ID `id1596063349`（兼容 Clash 规则体系）。
- **Quantumult X**：核对商店 ID `id1443988620`（独立开发，注意辨别同名高仿）。
- **Surge 5**：核对商店 ID `id1442620678`（应用内商业授权体系，与 Surge Mac 授权分开核对）。
- **Streisand**：核对商店 ID `id6450534064`；**Potatso**：核对商店 ID `id1239860606`；**OneClick**：核对商店 ID `id1545555197`。
- **sing-box for iOS（SFI）**、**Hiddify**、**Karing**、**Clash Mi**：优先从其官方文档或官方 GitHub 仓库主页提供的直达商店链接进入，切勿仅靠模糊关键词在商店内盲搜点击广告位。

---

## 二、iOS / iPadOS 11 款收录客户端付费模式、格式兼容与多设备矩阵

根据本站客户端知识库档案，目前明确收录的 iOS / iPadOS 平台客户端共有 **11 款**，覆盖「商业一次性付费」「商业高级授权/内购」与「开源免费」三大形态。下表从技术内核、原生订阅格式、费用模式与苹果多终端适配四个维度进行客观对照（不构成任何主观打分或性能排名）：

| 客户端档案 | 底层核心引擎 | 原生配置/订阅格式 | 授权与付费形态（以商店实时为准） | 多终端与生态覆盖特点 | 适用场景与关键核对要点 |
|---|---|---|---|---|---|
| [Shadowrocket](/clients/shadowrocket/) | Shadowrocket 内置引擎 | Shadowrocket Conf、节点 URI（SS/VMess/VLESS/Trojan/Hysteria 2 等） | 闭源商业，App Store 一次性付费 | iOS / iPadOS（其他 Apple 设备以商店页标注为准） | 苹果端最普及的轻量规则与节点客户端；协议跟进快、生态教程广，适合绝大多数以 URI 订阅为主的个人用户 |
| [Stash](/clients/stash/) | Stash 内置引擎（兼容 Clash 规则） | Clash YAML | 闭源商业，App Store 付费 | iOS / iPadOS（Apple TV 等支持情况以商店页为准） | 深度贴合 Mihomo / Clash YAML 策略组与覆写语法，适合桌面端使用 Clash Verge Rev / FlClash 并希望手机端直接复用同一套订阅的用户 |
| [Quantumult X](/clients/quantumult-x/) | Quantumult X 内置引擎 | Quantumult X Conf、节点 URI | 闭源商业，App Store 付费 | iOS / iPadOS（其他设备以商店页为准） | 强于精细规则分流、HTTP 请求重写、脚本与自定义 DNS；注意部分新协议（如 VLESS）需核对当前版本支持条件 |
| [Surge 5](/clients/surge-ios/) | Surge 内置引擎 | Surge Conf | 闭源商业，App Store 下载 + 商业授权/应用内购买 | iOS / iPadOS（可与桌面端 Surge Mac 形成配置生态） | 专业级移动端网络诊断与规则引擎，提供请求抓包、策略组与精细网络控制；授权体系需按官方条款核对 |
| [sing-box for iOS](/clients/sing-box-ios/) | sing-box | sing-box JSON | 开源免费（GPL-3.0），通过官方 Apple 文档入口核对 App Store 分发 | iOS / iPadOS（官方文档明确 SFI/SFM/SFT 跨苹果体系） | 官方原生图形客户端，原生支持二进制 `.srs` 规则集与轻量内存控制，但要求配置为规范 sing-box JSON |
| [Hiddify](/clients/hiddify/) | sing-box | sing-box JSON、Clash YAML、节点 URI | 开源免费（GPL-3.0），官方仓库与商店分发 | 覆盖 Windows/macOS/Android/iOS/Linux 五端 | 免费跨平台全能型选择，兼容多种常见订阅格式，适合不希望单独购买商业 App 的多设备用户 |
| [Karing](/clients/karing/) | sing-box | sing-box JSON、Clash YAML、节点 URI | 免费/商店条款以官方实时为准 | 覆盖五大平台，注重多订阅聚合 | 适合同时维护多个机场订阅、偏好统一路由规则且希望跨端体验一致的 sing-box 生态用户 |
| [Clash Mi](/clients/clash-mi/) | Mihomo（Clash.Meta） | Clash YAML | 开源免费，官方仓库与商店分发 | 覆盖五大平台，统一 Mihomo 内核逻辑 | 适合希望免费在 iPhone/iPad 上直接导入标准 Clash YAML 订阅并保持 Mihomo 行为一致的用户 |
| [Streisand](/clients/streisand/) | Xray-core / sing-box（以商店版本为准） | 节点 URI、Xray JSON | 闭源，App Store 免费/内购以商店为准 | iOS / iPadOS | 轻量多协议节点客户端，适合使用通用 V2Ray / Xray URI 且希望免费快速接入的常规用户 |
| [Potatso](/clients/potatso/) | Potatso 内置引擎（商店资料称兼容 Mihomo/Clash） | 节点 URI 等（按新版商店说明核对） | 闭源，免费/内购（含月订阅、年订阅或一次性购买选项） | iOS / iPadOS | 老牌历史产品形态经历过多次演进，下载前务必核对新版商店页面关于协议兼容与订阅计费周期的说明，防止误开自动续费 |
| [OneClick](/clients/oneclick/) | OneClick 内置引擎 | 节点 URI | 闭源，免费（以商店为准） | iOS / iPadOS | 极简轻量定位，主要面向 Shadowsocks / VMess / Trojan 等常规协议，复杂分流与新协议能力需按实时版本复核 |

### 2.1 iOS 客户端选型四条黄金路径

1. **希望「花一次小钱长期省心、什么机场链接几乎都能导」**：优先核对 [Shadowrocket](/clients/shadowrocket/)（擅长 URI 节点与常规规则）或 [Stash](/clients/stash/)（擅长原生 Clash YAML 订阅，无缝衔接桌面 Clash 系）。
2. **预算为零、坚持开源免费且跨多台不同系统设备**：根据机场提供的格式，在 [sing-box for iOS](/clients/sing-box-ios/)（sing-box JSON）、[Clash Mi](/clients/clash-mi/)（Clash YAML）以及 [Hiddify](/clients/hiddify/) / [Karing](/clients/karing/)（多格式通用）中择一。
3. **重度网络调试、开发者或需要高级重写与精细抓包**：在 [Quantumult X](/clients/quantumult-x/) 与 [Surge 5](/clients/surge-ios/) 之间对照自身配置格式与预算评估。
4. **始终记住「先查格式，再下软件」**：在做出购买决定前，务必先前往机场后台确认对方原生输出哪些订阅格式，或通过 [订阅格式对照指南](/guides/subscription-formats/) 与 [接入兼容检查器](/tools/access-check/?os=ios) 完成交叉核对。

---

## 三、iOS NEPacketTunnelProvider 50MB 内存红线与 OOM 静默断连防治工程

这是整个 iOS / iPadOS 代理工程领域**含金量最高、也是 90% 教程避而不谈的核心底层机制**。理解了它，您就能一眼看穿「为什么我的 iPhone 刚连上几十秒就自己断开」「为什么一刷新网页 VPN 图标就没了」「为什么同一份订阅在 Mac 和 Android 上稳如磐石，一导进 iPhone 就频繁闪退」。

### 3.1 为什么 iOS 存在 50MB 物理内存天花板？

在 iOS 与 iPadOS 沙盒架构中，代理客户端由两个完全隔离的进程协同工作：

```text
[主界面 App 进程（UI Process）]
   ├── 负责显示节点列表、编辑配置、拉取远程订阅（内存限制宽松，可达数百 MB）
   └── 用户点击「连接」后，向系统 NetworkExtension 框架发送启动信号
            |
            v
[网络扩展进程（NEPacketTunnelProvider Extension）]  <--- 硬性物理内存上限约 50MB！
   ├── 常驻后台接管整机虚拟网卡数据包、DNS 解析、规则树匹配与加密出站
   ├── 一旦常驻内存峰值（RSS / Physical Footprint）突破系统约 50MB 阈值
   └── iOS 内核 Jetsam 守护进程将【不弹窗、不报错】直接静默强杀该扩展进程（OOM Kill）
            |
            v
结果：状态栏 VPN 图标瞬间消失、网页加载中断；若开启了按需连接则陷入「重启->超50MB->被杀->再重启」死循环！
```

桌面端（macOS/Windows）和多数大内存 Android 手机给代理内核分配 150MB–300MB 内存毫无压力，所以服务商下发一份包含几百个节点、附带数十万条明文域名规则、再叠加全量 `GeoSite.dat` + `GeoIP.dat` 的巨型配置文件时，电脑端照样跑得飞快；但同一份巨型配置一旦原封不动塞进 iPhone 的 `NEPacketTunnelProvider` 扩展进程，加载解析规则树的瞬间内存就会冲破 50MB 红线，导致扩展立刻被 iOS Jetsam 击毙。

### 3.2 四大内存杀手与 50MB 安全瘦身对照矩阵

| 内存超标诱因 | 扩展进程典型内存开销特征 | 工程级根治瘦身策略 | 预期瘦身收益 |
|---|---|---|---|
| **巨型明文文本规则集（10 万+ 条 `DOMAIN` / `IP-CIDR`）与完整 `GeoSite.dat`** | 加载解析阶段触发 Go/引擎堆内存暴涨 25–60MB，直接瞬间触发 OOM | 优先切换为编译后的**二进制规则集**（Mihomo/Stash 使用 `.mrs`，sing-box 使用 `.srs`），或选用面向移动端的精简规则模板（仅保留核心直连/代理高频规则，由兜底策略承接剩余流量） | 扩展内存可直降 50%–70%，消除启动秒断 |
| **单份订阅塞入 300+ 节点且叠加多层并发 `url-test` 策略组** | 每个节点对象、TLS 会话缓存与并发健康探测协程都在扩展进程内持续消耗堆内存 | 在机场后台（若支持节点筛选参数）或客户端配置中精简无用冷门节点；减少不必要的自动测速组数量，将探测间隔放宽至 300–600 秒并开启惰性探测（`lazy: true`） | 显著降低峰值并发内存抖动与后台耗电 |
| **常年开启 MITM 证书解密、全量 HTTP 抓包与几十条重型 JS 重写脚本** | 缓存每个 HTTP 请求/响应体与运行 JavaScript 运行时会快速吞噬 15–30MB 内存 | 日常通勤时**关闭**全量抓包日志与非必要的 MITM 主机名，只保留极少数确有需要的轻量重写，调试完毕立刻关闭抓包 | 避免刷短视频/大图流媒体时扩展突发 OOM |
| **日志级别设为 `debug` 或 `info` 并长期记录全量连接明细** | 高频流媒体与社交信息流每秒产生上百条短连接，日志缓冲区迅速膨胀 | 将内核日志级别下调至 `warning` 或 `error`，并关闭非必要的连接历史无限留存 | 保持长时间待机与高负载下载下的内存平稳 |

### 3.3 50MB 内存红线工程分级标准与分步自检 SOP

在日常排查 iOS 闪断故障时，许多客户端（如 Stash、Surge 5、Shadowrocket、sing-box for iOS 等）会在「关于」「诊断」或「状态栏/仪表盘」中展示当前扩展进程的实时内存占用。建议参照以下三级工程水位线进行日常自检：

| 扩展内存水位区间 | 运行健康度分级 | 典型特征与触发风险 | 建议工程动作 |
|---|---|---|---|
| **15MB – 30MB** | **安全绿区** | 规则树精简、采用 `.mrs`/`.srs` 二进制规则集，刷流媒体或高并发网页加载均有充足缓冲余量 | 保持当前配置结构，作为长期稳定基线归档 |
| **31MB – 42MB** | **预警黄区** | 平时静态待机勉强在线，但一旦同时打开多标签页、切入高清流媒体或触发后台自动更新规则，峰值极易撞线 | 立即精简冗余规则源、关闭调试级日志与非必要 MITM 重写，释放至少 10MB 缓冲空间 |
| **43MB – 50MB+** | **高危红区（随时 OOM）** | 几乎必然在连接后数十秒至数分钟内被 iOS Jetsam 静默查杀，表现为无报错突然断网或状态栏图标反复闪灭 | 停用当前巨型配置文件，按下方脱敏范例切换为精简移动端配置与二进制规则集 |

**三步内存瘦身验证 SOP**：第一步，先备份原配置文件后，将规则集切换为精简二进制版本并重启 VPN 扩展观察空载内存是否回落至 25MB 以下；第二步，打开浏览器连续访问 5 个以上含大量图片与子域名的网页并切换一次 5G/Wi-Fi，观察内存峰值是否稳定不突破 35MB；第三步，锁屏静置 10 分钟后解锁复核状态栏 `VPN` 标识依然常亮且首屏无卡顿，即视为彻底摆脱 OOM 隐患。

### 3.4 面向 iOS 50MB 红线的脱敏轻量配置范例

#### 范例 A：sing-box（SFI / Hiddify / Karing）二进制 `.srs` 规则集轻量结构（脱敏）

```json
{
  "log": {
    "level": "warn",
    "timestamp": true
  },
  "route": {
    "rule_set": [
      {
        "tag": "cn-domain-slim",
        "type": "remote",
        "format": "binary",
        "url": "https://rules.example.invalid/sing-box/cn-domain-slim.srs",
        "download_detour": "direct",
        "update_interval": "7d"
      },
      {
        "tag": "cn-ip-slim",
        "type": "remote",
        "format": "binary",
        "url": "https://rules.example.invalid/sing-box/cn-ip-slim.srs",
        "download_detour": "direct",
        "update_interval": "7d"
      }
    ],
    "rules": [
      { "ip_is_private": true, "action": "route", "outbound": "direct" },
      { "rule_set": ["cn-domain-slim", "cn-ip-slim"], "action": "route", "outbound": "direct" }
    ],
    "final": "proxy"
  }
}
```

#### 范例 B：Stash / Clash Mi 移动端 Mihomo 轻量覆写思路（脱敏）

```yaml
# 脱敏示例：严格控制 iOS Network Extension 内存峰值
log-level: warning
ipv6: false
geodata-mode: false
unified-delay: true

# 优先选用 binary（.mrs）规则行为而非超大纯文本 yaml 规则列表
rule-providers:
  direct-slim:
    type: http
    behavior: domain
    format: mrs
    url: "https://rules.example.invalid/mihomo/direct-slim.mrs"
    path: ./ruleset/direct-slim.mrs
    interval: 604800

rules:
  - DOMAIN-SUFFIX,local,DIRECT
  - DOMAIN-SUFFIX,push.apple.com,DIRECT
  - DOMAIN,captive.apple.com,DIRECT
  - DOMAIN,time.apple.com,DIRECT
  - RULE-SET,direct-slim,DIRECT
  - GEOIP,PRIVATE,DIRECT,no-resolve
  - GEOIP,CN,DIRECT,no-resolve
  - MATCH,PROXY
```

**工程要点提示**：在 `GEOIP,CN,DIRECT,no-resolve` 末尾保留 `no-resolve` 参数极其关键——它表示对于按域名发起的连接不再为匹配 IP 规则而额外强行做一次无谓的本地 DNS 查表，既避免了本地 DNS 泄露，也大幅减少了扩展进程的内存与延迟开销。

---

## 四、iOS 按需连接（On-Demand Rules）、蜂窝/Wi-Fi 自动切换与标准部署 SOP

iOS 的「按需连接（Connect On Demand）」是苹果在系统网络框架层面提供的自动化触发器。合理配置它，可以让 iPhone/iPad 实现「出门自动护航、回家无缝退场」；反之，若盲目勾选全场景按需连接却不知其机制，往往会在需要临时关闭代理或连接公共认证 Wi-Fi 时手足无措。

### 4.1 按需连接（On-Demand）核心场景策略矩阵

| 使用场景 | 推荐 On-Demand 策略动作 | 工程理由与效果 |
|---|---|---|
| **家中已部署 OpenWrt / 软路由透明代理的固定 Wi-Fi（指定 SSID）** | 动作设为 **断开连接（Disconnect）** | 手机连上家庭 Wi-Fi 时自动关闭自身 VPN，彻底消除「手机代理 + 路由器代理」双重封装带来的延迟叠加与规则冲突 |
| **公司办公内网 Wi-Fi（有严格内网域名或需直连企业门户）** | 动作设为 **断开连接（Disconnect）** 或 **忽略** | 避免干扰公司内网认证、考勤打卡与办公系统，必要时手动按需启用 |
| **5G / 4G 蜂窝移动网络（Cellular）** | 动作设为 **自动连接（Connect）** | 离开家庭或公司 Wi-Fi 切入蜂窝流量时自动拉起代理扩展，锁屏唤醒也能稳定保持状态 |
| **酒店、高铁、机场等需要 Captive Portal 弹窗登录的公共 Wi-Fi** | 临时关闭按需连接，完成网页认证后再恢复 | 公共 Wi-Fi 认证页依靠劫持未登录 HTTP 探测跳转到本地登录网关，强开按需连接会阻断认证弹窗弹出 |

### 4.2 iOS / iPadOS 标准化 4 步部署与验收 SOP

1. **步骤一：核对系统时钟与清理冗余 VPN 描述文件**
   - 前往「设置 -> 通用 -> 日期与时间」，确认「自动设置」已开启。
   - 前往「设置 -> 通用 -> VPN 与设备管理 -> VPN」，确认当前没有其他正在运行的第三方 VPN 或已卸载软件残留的旧配置条目；同时前往「设置 -> Apple 账户 -> iCloud -> 专用代理」，确认已暂时关闭 iCloud 专用代理以防冲突。
2. **步骤二：官方商店安装并导入轻量化订阅**
   - 经由核验后的官方 App Store 条目完成安装，切勿使用共享 ID 或企业签。
   - 打开客户端，按照 [订阅格式对照指南](/guides/subscription-formats/) 核对格式后导入订阅链接，**先在规则设置中确认未叠加臃肿的数十万条第三方大规则**，将代理模式设为「配置/规则分流（Rule / Config）」而非「全局（Proxy/Global）」。
3. **步骤三：完成 iOS VPN 权限授予与首次连通验收**
   - 点击连接开关，在系统弹出的「“某客户端”想要添加 VPN 配置」提示中点击「允许」，并通过 Face ID / Touch ID 或锁屏密码确认。
   - 观察状态栏（或控制中心下拉）出现 `VPN` 标识后，依次验证：① 打开本地常用国内 App（微信/地图/支付）确认流畅直连；② 用 Safari 访问目标国际站点确认规则命中；③ 保持前台浏览 3 分钟并锁屏 2 分钟后再次点亮屏幕，确认 `VPN` 标识未因 50MB 内存超限而意外消失。
4. **步骤四：按需配置 On-Demand 规则并记录关闭路径**
   - 仅在确认基础连接连续 24 小时无 OOM 闪断后，再按上表需要配置「按需连接」及家庭 Wi-Fi 排除列表，并牢记「先关按需连接、再关主开关」的操作顺序。

### 4.3 iPadOS 外接网卡与 Apple TV（tvOS）多终端部署边界

苹果移动生态除了 iPhone，还大量涵盖用于轻办公的 iPadOS 与客厅影音场景的 Apple TV（tvOS）。这两类设备虽然同属苹果系统体系，但在实际部署代理客户端时存在若干极易忽略的工程差异：

1. **iPadOS 的内存误区与外接拓展坞切换**：许多搭载 M 系列芯片的 iPad Pro / iPad Air 拥有 8GB 甚至 16GB 整机内存，导致不少用户误以为「iPad 可以随便塞进桌面级几十万行大规则」。事实上，iPadOS 上的 `NEPacketTunnelProvider` 网络扩展依然受限于系统级扩展沙盒配额，不可直接照搬电脑端未精简的巨型规则库。此外，若您通过 USB-C 拓展坞为 iPad 接入有线以太网，在插拔拓展坞切换物理网口时，若出现短时无法加载，先关闭再重开一次客户端连接即可重新绑定底层出口。
2. **Apple TV（tvOS）的原生 VPN 生态与合规获取**：自 tvOS 17 开放原生 Network Extension 支持后，部分客户端（例如官方 Apple 文档记录的 sing-box SFT 体系、以及以商店页实时标注为准的 Stash 或其他支持 tvOS 的客户端）已陆续提供电视端入口。在 Apple TV 上部署时需遵循三条守则：① 同样严禁在 Apple TV 上登录他人共享 Apple ID，防止电视盒子被激活锁绑定或污染家庭共享媒体库；② 电视遥控器不便手动输入长订阅 URL，优先通过同局域网内 iPhone/iPad 扫码、配对码或局域网临时配置下发完成导入，切勿把含 Token 的订阅链接上传到公网短链服务中转；③ 若家庭主路由已稳定部署 [OpenWrt 透明代理](/clients/openwrt/)，则无需在 Apple TV 上重复开启本机代理，避免双重封装影响 4K 影音缓冲。

---

## 五、Apple Pay、iCloud、APNs 推送、银行与局域网发现直连旁路模板

iOS 的系统体验高度依赖苹果后台微服务的无缝衔接。如果代理规则写得过于粗暴，哪怕网页能秒开，日常使用体验也会处处别扭。下表梳理了 iOS / iPadOS 上最需要保持**直连旁路**（DIRECT）的 6 类系统与本地基础设施：

| 服务类别 | 典型代表域名 / 网段 | 误走代理的典型后果 | 推荐分流动作 |
|---|---|---|---|
| **苹果推送服务（APNs）** | `*.push.apple.com`、`courier.push.apple.com` | 微信、邮件、外卖与银行验证码在锁屏时收不到推送，必须亮屏打开 App 才集中弹出 | **强制 DIRECT（直连）** |
| **Apple Pay / 钱包 / 银行鉴权** | 苹果支付基础设施域名及国内各银行官方域 | 线下 NFC 刷卡或线上 Apple Pay 验证转圈超时、银行 App 触发异地风控拦截 | **强制 DIRECT（直连）** |
| **公共 Wi-Fi 认证门户与时间同步** | `captive.apple.com`、`time.apple.com`、`time-ios.apple.com` | 连入高铁/咖啡厅 Wi-Fi 无法弹出认证页；时钟校验受阻影响证书验证 | **强制 DIRECT（直连）** |
| **iCloud 基础同步与软件更新** | `mesu.apple.com`、`swcdn.apple.com`、`updates.cdn-apple.com` | 系统 OTA 更新包（数 GB）与 iCloud 大体积照片备份误消耗机场套餐流量 | **优先 DIRECT（直连）** |
| **隔空投送 / AirPlay / HomeKit 局域网发现** | `*.local`、`*.lan`、`192.168.0.0/16`、`10.0.0.0/8`、`172.16.0.0/12`、`224.0.0.0/4` | 隔空投送找不到旁边 Mac、投屏找不到客厅电视、智能家居局域网控制失灵 | **强制 DIRECT + 排除 Fake-IP** |
| **国内音视频、网盘与本地生活服务** | 常规国内域名集与 `GEOIP,CN`（带 `no-resolve`） | 高清视频与大文件下载绕路海外节点，速度下降且快速耗尽套餐流量 | **规则分流 DIRECT** |

### 可直接参考的 Shadowrocket / Surge / Quantumult X 通用苹果保护规则片段（脱敏）

```ini
# 脱敏示例：适用于 Shadowrocket / Surge Conf 格式的核心苹果与局域网直连规则段
[Rule]
# 1. 局域网与苹果 mDNS 发现直连（保障 AirDrop / AirPlay / HomeKit）
DOMAIN-SUFFIX,local,DIRECT
DOMAIN-SUFFIX,lan,DIRECT
DOMAIN-SUFFIX,home.arpa,DIRECT
IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
IP-CIDR,192.168.0.0/16,DIRECT,no-resolve

# 2. 苹果推送（APNs）、Wi-Fi 认证门户与时间同步直连
DOMAIN-SUFFIX,push.apple.com,DIRECT
DOMAIN,captive.apple.com,DIRECT
DOMAIN,time.apple.com,DIRECT
DOMAIN,time-ios.apple.com,DIRECT
DOMAIN,mesu.apple.com,DIRECT

# 3. 占位测试内网直连示例（按需替换为自身内网后缀）
DOMAIN-SUFFIX,internal.example.invalid,DIRECT

# 4. 常规国内 IP 兜底直连（务必带 no-resolve 节省内存与避免 DNS 泄露）
GEOIP,CN,DIRECT,no-resolve
FINAL,PROXY
```

---

## 六、iCloud Drive 配置文件安全同步边界（防订阅 Token 泄露守则）

对于同时使用 iPhone、iPad 乃至 Mac 的多设备苹果生态用户，通过 iCloud 同步规则与配置非常便利，但如果不加区分地把一切文件都丢进云端，极易引发**订阅 Token 泄露**与**多端配置相互覆盖损坏**两大运维事故。请严格执行以下四条脱敏同步守则：

1. **「规则模板」与「敏感订阅凭据」物理分离**：您精心整理的自定义分流规则、直连白名单和轻量覆写片段，完全不含任何账号密码或订阅 Token，可以放心通过 iCloud Drive 私有目录在 iPhone、iPad 与 Mac 之间同步共享；而包含真实 Token 的远程订阅 URL，建议仅在每台设备的客户端本地凭据库中单独填入，不要以明文 `.txt` 或公开分享链接形式留在共享云盘或群聊记录中。
2. **严禁开启配置文件夹的「与他人协作共享」**：在「文件（Files）」App 中核查相关客户端的 iCloud Drive 专属目录，确保该目录严格属于个人私有容器，切勿误点「共享文件夹」发给他人。
3. **建立「单主端编辑 + 变更前带日期快照」防冲突机制**：iCloud Drive 并非 Git 版本控制系统。如果您同时在 iPhone 和 iPad 上修改同一个配置文件，极易触发云端覆盖丢失改动。稳妥习惯是约定仅在主力设备（如 iPad 或 Mac）上编辑自定义规则模板，并在每次重大调整前顺手复制一份带 `YYYY-MM-DD` 日期后缀的脱敏备份副本（如 `rules-slim-2026-12-22.yaml`）。
4. **开启 Apple 账户双重认证并定期检查受信任设备清单**：前往「设置 -> Apple 账户」底部检查已登录设备列表，及时移除已出售、闲置或不再使用的旧设备，从源头收口云端配置访问边界。

---

## 七、iOS / iPadOS 专属故障速诊矩阵与无损安全回滚 SOP

### 7.1 六类高频 iOS 专属故障速诊表

| 序号 | iOS / iPadOS 专属故障现象 | 核心技术根因 | 精准处置动作与核验路径 |
|---:|---|---|---|
| 1 | 点击断开 VPN 后，1 秒内状态栏 VPN 图标又自动弹回开启 | 系统级「按需连接（Connect On Demand）」仍处于开启状态，检测到任意后台网络活动立即自动拉起 | 先进入「设置 -> 通用 -> VPN 与设备管理 -> VPN -> 对应客户端右侧感叹号」，关闭「按需连接」，再关闭 VPN 总开关 |
| 2 | 连上代理后几秒到两分钟无征兆自动断开，无任何报错弹窗 | `NEPacketTunnelProvider` 网络扩展内存突破 iOS 约 50MB 红线，触发系统 Jetsam 静默 OOM 查杀 | 立即按本文第三章卸载臃肿大规则，改用 `.mrs`/`.srs` 二进制规则集或精简规则模板，关闭全量抓包与 debug 日志 |
| 3 | 连入高铁、酒店、医院或机场 Wi-Fi 时，始终弹不出登录认证网页 | VPN 或按需连接拦截了系统向 `captive.apple.com` 发出的明文门户探测包 | 暂时关闭按需连接与 VPN 开关，在纯净直连状态下弹出门户完成认证，确认能正常直连后再重新打开客户端 |
| 4 | 开启代理后 Safari 反复提示连接超时或地区识别严重错乱 | 系统同时启用了「iCloud 专用代理（Private Relay）」或 Wi-Fi 详情页开启了「限制 IP 地址跟踪」 | 前往 iCloud 选项关闭专用代理，并在对应 Wi-Fi 右侧感叹号详情页关闭「限制 IP 地址跟踪」后重测 |
| 5 | 更换新 iPhone 并通过「快速开始 / iCloud 恢复」迁移后，代理开关按不动或连上无流量 | 操作系统安全策略不会自动把旧机的 VPN 授权凭证与部分密钥链扩展权限完整迁移至新机 | 在系统 VPN 列表中删除迁移残留的旧 VPN 描述条目，回到客户端重新触发一次「添加 VPN 配置」并完成 Face ID / 密码授权 |
| 6 | 远程订阅链接在电脑能拉取，在 iPhone 客户端里却反复提示导入失败或空白 | 订阅链接被微信/备忘录自动追加了不可见空格或中文字符、机场针对 iOS 客户端 User-Agent 返回了不兼容格式，或旧代理死循环挡住了拉取 | 先彻底关闭当前 VPN，在纯净网络下核对链接首尾字符与格式，必要时查阅 [订阅导入失败排查](/diagnosis/subscription-failed/) |

### 7.2 四步无损纯净直连安全回滚 SOP（绝不轻易抹除 Wi-Fi 密码）

当 iPhone 或 iPad 出现整机无法上网、系统代理异常卡死或怀疑 VPN 配置损坏时，请严格按以下 **四步无损回滚 SOP** 操作——全程**不会**丢失您的 Wi-Fi 密码与蓝牙配对：

1. **步骤一：彻底关闭按需连接与主 VPN 开关**：打开「设置 -> 通用 -> VPN 与设备管理 -> VPN」，依次点开列表中对应代理客户端右侧的蓝色感叹号图标，先关闭 **「按需连接」**，返回上一页将主 VPN 状态切换为 **「未连接」**。
2. **步骤二：必要时删除损坏的系统 VPN 描述条目**：若某款客户端的 VPN 开关卡死在「正在连接…」无法停止，直接在其右侧感叹号详情页底部点击 **「删除 VPN」**。注意：此操作仅清理系统层的虚拟网卡配置壳子，**不会**删除 App 本体或您保存在 App 内的订阅列表；下次重新开启时客户端会自动重新申请添加。
3. **步骤三：核查当前 Wi-Fi 的手动代理与自定义 DNS 残留**：打开「设置 -> 无线局域网」，点击当前已连接 Wi-Fi 右侧的蓝色感叹号，向下滑动确认 **「配置 DNS」为「自动」** 且 **「配置代理」为「关闭」**（防止此前配合电脑抓包或局域网共享留下的静态 IP 造成断网）。
4. **步骤四：开关飞行模式 5 秒刷新基带与 DNS 缓存并验收**：下拉控制中心打开「飞行模式」静候 5 秒后关闭，等待 Wi-Fi 或 5G 图标重新亮起，用 Safari 直连访问常规国内网站验证基础网络恢复纯净畅通。如基础网络通畅但节点仍超时，请转至 [连接超时与握手异常排查](/diagnosis/connection-timeout/) 深入定位。

---

## 八、iOS / iPadOS 四类角色上线与长期维护检查清单

### 角色 A：追求省心稳定、通勤为主的 iPhone 日常用户

- [ ] 始终使用个人独立且开启双重认证的自有 Apple 账户，通过核验后的官方 App Store ID 下载客户端，坚决远离共享 ID 与企业签名。
- [ ] 已确认所选客户端原生兼容机场订阅格式（如 Clash YAML 配 Stash/Clash Mi，通用 URI 配 Shadowrocket/Hiddify），并完成 [接入兼容检查器](/tools/access-check/?os=ios) 预检。
- [ ] 规则集严格遵循移动端瘦身原则，确保 `NEPacketTunnelProvider` 扩展内存远离 50MB OOM 红线，连续亮屏与锁屏测试无静默闪断。
- [ ] 已关闭 iCloud 专用代理，且 Apple Pay、APNs 锁屏推送、微信与银行 App 均保持流畅直连。
- [ ] 牢记「先关按需连接、再关 VPN」以及「切勿动辄点击还原网络设置」的无损排障守则。

### 角色 B：iPhone + iPad + Mac + 家庭软路由全家桶协同用户

- [ ] 已在 On-Demand 按需连接中将家中已部署 [OpenWrt 代理插件](/clients/openwrt/) 的固定 Wi-Fi SSID 设为「断开」，出门切入 5G 蜂窝时自动接管，杜绝双重代理。
- [ ] 跨设备规则同步严格执行「脱敏规则模板上 iCloud + 敏感订阅 Token 本地独立维护」的隔离策略。
- [ ] 局域网段与 `*.local` 已纳入直连与 Fake-IP 排除，隔空投送（AirDrop）、通用剪贴板与随航（Sidecar）无干扰。
- [ ] 规划跨端软件组合时已兼顾 [macOS 客户端专题](/clients/macos/)，避免桌面与移动端使用完全割裂的配置语法体系。

### 角色 C：偏好精细规则、请求重写与抓包诊断的进阶用户

- [ ] 在 Quantumult X / Surge 5 / Stash 中仅启用确有必要的轻量重写规则与脚本，拒绝无节制叠加来路不明的第三方远程脚本。
- [ ] MITM 解密主机名保持最小化，且调试抓包完成后第一时间关闭全量日志与抓包开关，避免扩展内存突破 50MB 或触发电池异常发热。
- [ ] 每次修改核心配置文件前均保留带 `YYYY-MM-DD` 命名的脱敏回滚快照，改错可在 10 秒内还原。

### 角色 D：预算敏感、偏好免费开源客户端的理智选型用户

- [ ] 已优先在官方开源生态（[sing-box for iOS](/clients/sing-box-ios/)、[Hiddify](/clients/hiddify/)、[Karing](/clients/karing/)、[Clash Mi](/clients/clash-mi/)）中按机场实际格式选型，不花冤枉钱也不冒险使用盗版或共享账号。
- [ ] 下载前通过项目官方仓库或官方文档跳转至 App Store 确认应用真伪，核对商店页标注的免费与内购条款（特别留意部分商业应用的自动续费提示，避免误订）。
- [ ] 优先采用官方推荐的二进制规则集（`.srs` / `.mrs`）并调低日志级别，以极低资源开销获得持久稳定的连接体验。
