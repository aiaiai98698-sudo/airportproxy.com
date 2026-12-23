---
slugKey: "network-protocols"
sectionTitle: "七大主流代理协议底层架构、硬件加解密开销、弱网适应性与 28 款客户端内核支持全手册"
sectionSubtitle: "面向技术选型者与代理配置工程师：全面剖析 VLESS、Trojan、Shadowsocks AEAD-2022、Hysteria 2、TUIC v5、VMess 与 AnyTLS 的封装机理、ARM/MIPS 软路由加密性能差异、弱网拥塞控制权衡，以及映射至本站 28 款客户端档案的精确内核支持矩阵。"
updatedAt: "2026-12-22"
faqs:
  - question: "VLESS 搭配 Vision 与 Reality 相比传统 Trojan 或 VMess 究竟改进了什么？"
    answer: "第一，VLESS 本身不做冗余的协议层二次加密，直接把机密性与完整性交给外层 TLS 或 Reality，消除了 VMess 套 TLS 时的双重加解密 CPU 浪费；第二，Reality 借助 X25519 密钥交换与借用目标真实站点 TLS 指纹，免去了自购域名与维护证书链的暴露面；第三，XTLS-Vision 流控针对内层 TLS 握手报文实施长度填充，并在内层进入加密应用数据阶段后消除多余外层包裹特征，有效缓解 TLS-in-TLS 流量长度特征。"
  - question: "Shadowsocks AEAD-2022（如 2022-blake3-aes-128-gcm）与传统 Shadowsocks AEAD 有何本质区别？"
    answer: "传统 Shadowsocks AEAD（如 aes-128-gcm）缺乏强制时间戳校验与完善的重放防护机制，且早期规范在 UDP 会话头设计上较简陋。AEAD-2022 改用 BLAKE3 执行子密钥派生，强制校验 30 秒级 UTC 时间窗以抵御重放探测，规范化固定长度头部与原生 UDP 会话结构，并支持多用户 PSK 密钥派生。不过它同样要求客户端与服务端时钟同步，且老旧客户端无法解析 2022 前缀算法名。"
  - question: "Hysteria 2 为什么在高丢包弱网下跑得快，又为什么在某些校园网或运营商网络会突然失效？"
    answer: "Hysteria 2 基于 QUIC（UDP）并引入了 Brutal 速率型拥塞控制算法：传统 TCP 遇到丢包会立刻将发送窗口折半，而 Brutal 按用户声明的带宽目标和实时丢包率动态提高发包冗余，从而在 5% 至 15% 丢包下仍能维持吞吐。但正因为它底层全部走 UDP，当遇到校园网、企业防火墙直接封禁非 DNS 的 UDP 端口，或部分运营商对大流量 UDP 实施激进 QoS 限速时，Hysteria 2 会直接断流或掉速，因此必须搭配 TCP 系备用节点。"
  - question: "TUIC v5 与 Hysteria 2 同样基于 QUIC，两者在设计取舍上有什么区别？"
    answer: "两者都运行在 QUIC/UDP 之上，但拥塞控制哲学和协议定位不同。Hysteria 2 主打 Brutal 强侵略性发包、Salamander UDP 混淆与端口跳跃，专为极端高丢包弱网榨取吞吐；TUIC v5 更轻量克制，默认使用标准 BBR 或 Cubic 拥塞控制，强调 0-RTT 快速建连以及原生 QUIC Datagram（native）与可靠流（quic）双模式 UDP 中继，在轻度丢包或对延迟抖动敏感的交互与游戏场景下对网络更友好。"
  - question: "AnyTLS 是什么协议，目前哪些主流代理内核和客户端支持它？"
    answer: "AnyTLS 是针对 TLS-in-TLS 流量长度与时序指纹问题提出的新一代 TLS 隧道代理协议，通过可编程的动态填充方案（padding_scheme）抹平握手与早期数据包的长度特征，并内置空闲连接池复用机制降低频繁重建 TLS 握手的延迟开销。它目前需要较新版本的 Mihomo 或 sing-box 内核才能支持，传统仅兼容旧版 Clash 或旧版 Xray 的客户端无法直接导入 AnyTLS 节点。"
  - question: "老旧 MIPS 或低端 ARM 架构的 OpenWrt 路由器，应该优先选择哪种加密套件与协议？"
    answer: "不含硬件 AES 加速指令的旧款路由器（如 MT7621 MIPS 或无 Crypto 扩展的低端 ARMv7 芯片），运行 AES-GCM 会导致纯软件查表开销飙升；应优先选择基于 ChaCha20-Poly1305 的轻量协议（如 Shadowsocks 2022-blake3-chacha20-poly1305 或传统 chacha20-ietf-poly1305），并尽量避免在低算力路由器上跑高并发 Hysteria 2/TUIC，因为用户态 QUIC 的高频 UDP 封包处理极易打满单核软中断。"
  - question: "什么是 TCP-in-TCP 熔断现象，日常配置中怎样尽量避免？"
    answer: "TCP-in-TCP 熔断是指把一条内层 TCP 连接封装在同样基于 TCP 的外层隧道中传输。当公网链路出现丢包时，外层 TCP 会暂停交付等待重传，内层 TCP 因迟迟收不到确认而同时触发超时重传，内外两层重传定时器叠加共振导致吞吐断崖式归零。缓解手段包括：在丢包率低的专线中转环境下优先启用外层 BBR 并控制并发；在丢包较高的公网直连环境下改用无内层重传叠加的 UDP/QUIC 协议（Hysteria 2 或 TUIC）。"
  - question: "为什么把 VLESS 节点从 Mihomo 配置迁移到 sing-box 后报错或无法连通？"
    answer: "两大内核对同一协议的字段命名、类型与默认值定义完全不同。例如 Mihomo 使用扁平化的 `reality-opts` 与字符串单位 `up: 100 Mbps`，而 sing-box 要求嵌套在 `tls.reality` 对象内且 Hysteria 2 带宽必须写成纯整数 `up_mbps: 100`；此外 Mihomo 中写 `flow: xtls-rprx-vision` 若在 sing-box 中未搭配原生 TCP 传输（如错配了 ws）会直接拒绝启动。迁移时必须按内核官方文档逐字段转换。"
  - question: "本站收录的 28 款客户端中，iOS 商业软件 Surge、Quantumult X、Stash 和 Shadowrocket 的协议支持差异大吗？"
    answer: "差异非常明显，切勿把它们当成完全等价的替代品。依据本站客户端档案记录：Stash 与 Shadowrocket 覆盖了 Shadowsocks、VMess、VLESS、Trojan 与 Hysteria 2（Stash 另含 TUIC）；Surge 5 与 Surge Mac 支持 Shadowsocks、VMess、Trojan、Hysteria 2 与 TUIC，但不主打 VLESS；Quantumult X 对 VLESS 及新型 QUIC 协议的支持高度依赖具体商店版本条款，购买或导入机场订阅前必须逐项核对。"
  - question: "为什么配置了 VMess 或 Shadowsocks AEAD-2022 节点后，电脑换个时区或主板电池没电就彻底连不上了？"
    answer: "因为 VMess 与 Shadowsocks AEAD-2022 都把精确的 UTC 时间戳嵌入了握手认证机制中，以防范重放攻击：VMess 通常允许约正负 90 秒偏差，AEAD-2022 的时间窗口更严格（典型约 30 秒）。一旦本机系统时钟漂移超出阈值，服务端会直接静默丢弃所有连接请求。排查此类故障的第一步就是核对并重新同步操作系统 NTP 网络时间。"
---

如果说跨境线路（IEPL、IPLC、BGP 中转、公网直连）决定了数据包的「高速公路路况」，那么代理协议（VLESS、Trojan、Shadowsocks、Hysteria 2、TUIC、VMess、AnyTLS）就决定了在这条公路上行驶的「车辆底盘、加密装甲与防抱死刹车系统」。现实中绝大多数用户遇到的「明明同款订阅别人都很快我却打不开」「换了台软路由速度只剩三分之一」「手机在 5G 蜂窝下频繁断流」，根因往往并不在机场线路，而在协议机制、本地硬件加解密能力与客户端内核版本的三方错配。

本手册基于公开协议规范与本站 `clients.json` 收录的 28 款跨平台客户端档案，彻底拆解七大主流代理协议的底层封装结构、硬件加密性能账本、弱网拥塞控制决策模型、28 款客户端精确内核映射矩阵、Mihomo 与 sing-box 脱敏字段对照模板，以及存量配置平滑迁移 SOP。文中所有示例均已脱敏，仅使用保留占位域名 `example.invalid` 与 `REDACTED` 占位凭据。

---

## 一、七大主流代理协议架构全景深度对比

从 2012 年早期的流加密代理演进至今，主流代理协议已经形成了三条清晰的技术路线：其一是以 VLESS、Trojan、AnyTLS 为代表的「原生 TLS 伪装与轻量无冗余加密路线」；其二是以 Shadowsocks AEAD-2022 为代表的「极简无状态高性能对称加密路线」；其三是以 Hysteria 2 与 TUIC v5 为代表的「基于 QUIC/UDP 的弱网抗丢包与多路复用路线」；而早期承担过渡使命的 VMess 则正逐步退居存量兼容角色。

下表从传输层载体、安全加密机制、防探测思路、时钟敏感度与核心适用边界五个工程维度，对七大主流协议进行横向结构化对照：

| 协议名称 | 底层传输与主流变体 | 加密与认证机制 | 抗指纹与特征治理手段 | 系统时钟同步要求 | 核心工程定位与局限 |
| --- | --- | --- | --- | --- | --- |
| VLESS | TCP（Vision / Reality）、WebSocket、gRPC、xhttp（SplitHTTP） | 协议自身零重复加密，完全依赖外层 TLS 1.3 或 REALITY（X25519） | REALITY 借用真实外部站点 TLS 指纹；XTLS-Vision 填充内层 TLS 握手缓解 TLS-in-TLS；xhttp 支持上下行分离与 CDN 兼容 | 低（Reality 仅依赖常规 TLS 握手，无强时间戳窗口） | 当前综合生态最活跃的现代主力协议；要求客户端使用较新 Xray、Mihomo 或 sing-box 内核 |
| Trojan | 原生 TLS 1.2/1.3 over TCP（亦衍生 WebSocket/gRPC 变体） | 外层标准 TLS + 内层载荷前附带 SHA-224 密码摘要 | 非授权探测流量直接回落（Fallback）到真实后端 Web 服务，呈现标准 HTTPS 行为 | 常规证书有效期校验 | 结构简洁、跨端兼容性极广（含 Surge、Stash、Quantumult X 等苹果商业引擎）；标准模式存在 TLS-in-TLS 特征且需要合法域名与证书 |
| Shadowsocks（传统 AEAD 与 AEAD-2022） | TCP + UDP（直接裸跑或叠加插件） | 传统：`aes-128-gcm` / `chacha20-ietf-poly1305`；新版 AEAD-2022：`2022-blake3-aes-128-gcm` / `2022-blake3-aes-256-gcm` / `2022-blake3-chacha20-poly1305` | AEAD-2022 引入 BLAKE3 密钥派生、重放过滤器、规范化包头与原生 UDP 会话头 | 传统 AEAD 无强要求；AEAD-2022 强制校验严格 UTC 时间窗（典型约 30 秒） | 专线中转场景下延迟开销最低、吞吐效率极高；无外层 TLS 伪装，在公网直连环境易受特征干扰，通常搭配国内中转入口或专线使用 |
| Hysteria 2 | 基于 QUIC（UDP），支持 HTTP/3 伪装与多端口跳跃（mport） | QUIC 内置 TLS 1.3 + 认证头 + 可选 Salamander（BLAKE2b）UDP 载荷混淆 | Brutal 速率型拥塞控制对抗高丢包；非法访问回落标准 HTTP/3 响应 | 常规证书有效期校验 | 高丢包公网直连与跨洋弱网吞吐王者；依赖 UDP 通道，易受局部运营商 UDP QoS 限速或校园网防火墙阻断，需诚实填写本地上下行带宽 |
| TUIC v5 | 基于 QUIC（UDP），原生支持 0-RTT 与双模式 UDP 中继 | QUIC 内置 TLS 1.3 + UUID/密码认证 | 协议帧极简，支持 `native`（QUIC Datagram 无队头阻塞）与 `quic`（可靠流）两种 UDP 转发模式 | 常规证书有效期校验 | 兼顾 QUIC 低延迟、多路复用与标准 BBR/Cubic 温和拥塞控制，比 Hysteria 2 更不易触发运营商异常 UDP 流量告警，但极端高丢包下吞吐上限低于 Brutal |
| VMess | TCP、WebSocket、gRPC、HTTPUpgrade | AEAD 加密头（已淘汰早期 `alterId` 明文头）+ 可选对称加密（`auto` / `aes-128-gcm` / `chacha20-poly1305` / `none`） | 历史生态多搭配 WebSocket + TLS 走 CDN 隐藏源站 | 强要求（典型允许约正负 90 秒 UTC 偏差，超差即拒连） | 早期 V2Ray 时代主力，存量机场仍大量保留用于兼容旧设备；协议设计冗余度高于 VLESS，新部署已普遍向 VLESS 或 SS-2022 迁移 |
| AnyTLS | TLS 1.3 over TCP（内置多路复用与空闲会话池） | 标准外层 TLS 1.3 + 协议认证帧 | 可编程动态长度填充方案（`padding_scheme`）针对性打散 TLS-in-TLS 长度与时序包特征，连接池复用降低首包握手延迟 | 常规证书有效期校验 | 针对 TLS-in-TLS 弱点而生的新一代轻量协议；生态处于快速普及期，要求客户端升级至支持 AnyTLS 的新版 Mihomo 或 sing-box 内核 |

### 逐项深挖四个最易被混淆的协议技术细节

第一，**VLESS 的三层能力解耦**。很多初学者把 VLESS、Vision 和 Reality 混为一谈，实际上它们分属三个不同层级：VLESS 是应用代理协议本身（负责极简认证与目标地址封装）；Reality 是替代传统自签或域名 TLS 的传输安全层（让服务端在握手阶段借用公网真实高信誉站点的证书与 TLS 指纹，免除自持域名）；Vision（`xtls-rprx-vision`）则是运行在原生 TCP 传输上的流控算法。因此，Vision 只能配合原生 TCP（含 TLS 或 Reality）使用，不能强行套在 WebSocket 或 gRPC 传输上；而当环境要求流量必须穿越 CDN 时，则应改用 VLESS + WebSocket、gRPC 或新一代 xhttp（SplitHTTP）。

第二，**Shadowsocks AEAD-2022 为什么在中转专线机场中依然长盛不衰**。当服务商使用「国内多线 BGP 入口 + 跨境以太网专线 + 海外落地」架构时，用户到本地入口之间走的是国内低丢包高速网，跨境段走的是独立二层隧道。此时协议的首要目标不再是复杂的公网伪装，而是「尽可能低的加解密 CPU 耗时、尽可能小的包头开销与尽可能高的多端兼容率」。`2022-blake3-aes-128-gcm` 既修复了传统 Shadowsocks 的重放漏洞与安全隐患，又保留了极低的单包开销，在现代硬件上可以轻松跑出数百 Mbps 至千兆级吞吐。

第三，**Hysteria 2 的 Brutal 拥塞控制与「诚实带宽参数」约束**。许多用户误以为把 Hysteria 2 客户端里的 `up` 和 `down` 参数填成 `1000 Mbps` 就能强行提速，这恰恰是最典型的误用。Brutal 算法依赖用户告知真实物理接入带宽上限来计算发包步调；如果本地宽带只有 100 Mbps 下行、30 Mbps 上行，却把参数虚标成 1000 Mbps，发包速率会瞬间超出宽带入口承载上限，触发运营商网关大规模队列丢包，反而引发 Brutal 误判链路高丢包而进一步加倍发包，陷入恶性自激拥塞风暴。正确做法是按本地实际测得物理带宽的 80% 至 90% 诚实填写。

第四，**TUIC v5 的 `native` 与 `quic` 两种 UDP 中继模式**。在运行在线语音、实时游戏或 QUIC 网页浏览时，内层 UDP 报文需要经代理隧道封装转发。TUIC v5 的 `native` 模式直接利用 QUIC Datagram 扩展发送不可靠数据报，丢了就交由内层应用自己决定是否重传，彻底避免 UDP-over-TCP 式的队头阻塞，延迟抖动最低；而 `quic` 模式则把每个 UDP 包放进独立 QUIC 流中确保可靠送达，适合对丢包极其敏感、自身不带重传机制的特定 UDP 业务。

### VLESS 五种主流传输承载方式深度对比

同样标注为「VLESS 节点」，底层搭配不同的传输层（Transport），其穿透能力、延迟开销、CDN 兼容性与客户端支持差异极大。下表拆解生产环境中最常见的五种 VLESS 承载组合：

| VLESS 承载组合 | 典型应用场景 | 是否可穿越常规 CDN | 首包建连与协议开销 | 客户端内核支持边界 |
| --- | --- | --- | --- | --- |
| TCP + XTLS-Vision + REALITY | 现代直连与中转主力首选，无需自持域名与证书 | 不可直接穿越常规 HTTP CDN | 极低（免二次加密，借用外部 TLS 指纹，无额外帧封装冗余） | 需新版 Xray-core、Mihomo 或 sing-box；旧版 Clash 与老旧苹果客户端不支持 |
| TCP + XTLS-Vision + 标准 TLS | 拥有自有域名与合法证书的常规高性能部署 | 不可穿越常规 HTTP CDN（需直连或四层转发） | 极低（1-RTT TLS 1.3，Vision 缓解 TLS-in-TLS 长度特征） | 主流现代内核均已稳定支持 |
| WebSocket（WS）+ TLS | 穿越 CDN 隐藏真实落地 IP，或在严格企业代理后穿透 | 原生满分支持各类主流 CDN | 中等（需完成 HTTP Upgrade 握手，单连接存在一定帧头开销，搭配 Early Data 可减 1-RTT） | 跨端兼容性最广，绝大多数支持 VLESS 的客户端均兼容 |
| gRPC + TLS（基于 HTTP/2） | 需穿透支持 HTTP/2 的 CDN 并借助单连接多路复用减少建连次数 | 支持兼容 HTTP/2 gRPC 的主流 CDN | 中等（空闲时连接复用快，但弱网下受单条底层 TCP 队头阻塞制约） | Xray、Mihomo、sing-box 及主流现代图形端普遍支持 |
| xhttp（SplitHTTP）+ TLS / REALITY | 新一代抗特征与灵活路由承载，支持上下行分离（Packet-Up / Stream-Up）并兼容 HTTP/2 与 HTTP/3 | 支持（上下行可分别走不同路径或穿透 CDN） | 灵活可调（支持上下行分流与填充扰动，配置复杂度高于传统 WS） | Xray-core 原生引领演进，Mihomo 与 sing-box 需严格核对具体发行版适配进度 |

---

## 二、密码学开销与硬件加速：低功耗 ARM/MIPS 软路由与 x86_64/ARMv8 设备性能维度

选协议不能只看协议规范纸面参数，必须结合运行代理内核的物理处理器架构算一笔「算力账」。在现代 M 系列 Apple Silicon 笔记本或 Intel/AMD 桌面处理器上，单核跑 500 Mbps 加密流量可能只占不到 5% 的 CPU；但在一台百元级 OpenWrt 家庭路由器上，选错一个加密算法就可能让整屋网速被 CPU 锁死在 40 Mbps 甚至拖垮路由器管理界面。

决定代理加解密吞吐上限的硬件分水岭只有两个：**是否具备硬件 AES 指令集（x86_64 的 AES-NI 或 ARMv8-A 的 Cryptography Extensions）**，以及 **协议是否运行在用户态 QUIC/UDP 协议栈上**。

下表系统对比四类典型终端硬件在面对 AES-GCM、ChaCha20-Poly1305、双重加密与用户态 QUIC 时的性能表现与选型建议：

| 终端硬件类型与代表芯片 | 硬件 AES 加速支持 | AES-128/256-GCM 表现 | ChaCha20-Poly1305 表现 | QUIC 协议（Hysteria 2 / TUIC）CPU 负担 | 工程选型建议 |
| --- | --- | --- | --- | --- | --- |
| 桌面与笔记本 x86_64（Intel Core / AMD Ryzen / N100 软路由） | 原生支持 AES-NI + PCLMULQDQ | 极快（单核轻松突破千兆至数 Gbps） | 极快（SIMD/AVX2 加速） | 中等偏低（高带宽下仍有一定 UDP 系统调用开销） | 协议几乎无性能短板，优先按线路与弱网特性选 VLESS Reality、SS-2022 AES-128-GCM、AnyTLS 或 Hysteria 2 |
| 现代 ARM64 设备（Apple Silicon、旗舰手机、RK3588、联发科 Filogic 830 / MT7986） | 原生支持 ARMv8 Crypto Ext | 极快（硬件指令吞吐高、发热低） | 很快（NEON SIMD 加速） | 中等（移动端持续高速跑 QUIC 耗电略高于 TCP） | 移动与中高端 ARM64 软路由首选 AES-128-GCM 系协议；高通/联发科高端路由跑百兆至千兆均游刃有余 |
| 入门级 ARMv7 / 无 AES 扩展 ARMv8（部分旧款树莓派 3/4、低端 ARM 路由） | 缺失硬件 AES 指令 | 明显偏慢（纯软件查表易成瓶颈，且存在缓存时序开销） | 显著快于 AES-GCM（ARX 纯算术指令天然适配无 AES 处理器，常可达 AES 的 2 至 3 倍吞吐） | 偏高（内核态与用户态频繁拷贝 UDP 报文易打满单核 `sirq`） | 务必优先选择 `chacha20-ietf-poly1305` 或 `2022-blake3-chacha20-poly1305`；避免 VMess+TLS 双重加密 |
| 老旧 MIPS 嵌入式路由（如经典 MT7621 双核四线程路由器） | 无硬件 AES 指令 | 很慢（百兆宽带下即可拉满 CPU，拖慢全网响应） | 相对可用（轻量 SS ChaCha20 通常可维持较高可用吞吐） | 极重（高并发下极易因内存与 CPU 软中断耗尽导致断网重启） | 仅建议跑单层轻量 Shadowsocks（ChaCha20）或把代理内核卸载至局域网旁路由（如 N100 或 ARM64 小主机） |

### 为什么「双重加密」和「用户态 QUIC」在嵌入式设备上如此昂贵？

第一，**消除双重加密是低功耗设备提速最立竿见影的手段**。当你通过浏览器访问 HTTPS 网站时，内层载荷本身已经过 TLS 1.3 加密。如果你再选择 `VMess（开启 aes-128-gcm） + 外层 TLS`，数据在代理客户端就被完整加解密了两次（内层 HTTPS 一次不算，代理自身就叠了两层），CPU 消耗近乎翻倍。改用 `VLESS（加密为 none） + TLS/Reality` 或在专线入口下直接用单层 `Shadowsocks AEAD-2022`，能直接砍掉多余的对称加密循环。

第二，**内核态 TCP 分段卸载与用户态 QUIC 的系统调用鸿沟**。Linux 内核经过几十年打磨，网卡硬件原生支持 TSO/GSO（TCP 分段卸载）与 GRO（通用接收卸载），一次系统调用可以吞吐几十 KB 的连续字节流；而 Go 语言编写的 Mihomo、sing-box 或 Xray 运行 Hysteria 2 与 TUIC 时，QUIC 协议栈完全位于用户态，每个 1200 字节左右的 UDP 数据报都要在网卡驱动、内核协议栈与用户态协程之间穿梭（即便新版 Linux 内核与 `quic-go` 已逐步引入 UDP GSO/GRO 优化，对老旧 OpenWrt 4.x/5.4 内核路由器仍难完全生效）。因此，在老旧路由器上盲目启用 Hysteria 2 跑满速下载，极易观察到 CPU 软中断飙升至 90% 以上、延迟反而恶化。

第三，**验证本地硬件是否支持 AES 硬件加速的脱敏自查命令**（在 Linux / OpenWrt 终端执行）：

```bash
# x86_64 架构检查是否包含 aes 指令标志
grep -m1 -o 'aes' /proc/cpuinfo && echo "支持 AES-NI 硬件加速" || echo "无 AES-NI，建议优先 ChaCha20"

# ARM64 / ARM 架构检查是否包含 aes 或 pmull 标志
grep -m1 -E 'aes|pmull' /proc/cpuinfo && echo "支持 ARMv8 Crypto 硬件加速" || echo "无硬件 AES，建议优先 ChaCha20"
```

### 嵌入式路由器内存预算：规则集、GeoIP 与核心进程的 RAM 红线

除了处理器加解密算力，**物理运行内存（RAM）** 是嵌入式路由器选型时最常踩爆的另一道红线。许多入门级路由器虽然标称双核处理器，但板载内存只有 128 MB 甚至 64 MB。在现代代理内核中，仅加载完整的 `GeoSite.dat`、`GeoIP.dat`、大体积远程规则集（Rule-Set）以及 Go 语言运行时垃圾回收堆内存，就可能瞬间吃掉 60 至 120 MB 内存，一旦进入晚高峰并发连接数飙升，立刻触发 Linux OOM Killer 强杀代理进程导致全家断网。

工程内存规划参考如下：
- **128 MB 及以下内存老旧路由**：严禁直接加载全量 `GeoSite` 与多份大型规则提供者；如确需运行，应切换至轻量化编译的规则集（如精简 `.srs` 二进制规则集）并将环境变量 `GOGC` 适当调低以换取更紧的内存占用，或者干脆把代理转发卸载到独立旁路由设备。
- **256 MB 内存主流家用路由**：可稳定运行 Mihomo（OpenClash / Nikki）或 sing-box（HomeProxy / PassWall2），建议开启规则集二进制格式（`mrs` / `srs`）替代纯文本超大规则列表，并将连接缓存上限控制在合理区间。
- **512 MB 及以上内存现代 ARM64 或 x86 软路由**：可从容承载多订阅聚合、完整 Fake-IP 缓存、高并发 QUIC 缓冲以及本地加密 DNS 缓存，无需为省几兆内存牺牲规则精度。

在 TLS 密码套件细节上，现代 TLS 1.3 协议已将密钥交换收敛至高效椭圆曲线（以 `X25519` 为主力，并逐步引入混合抗量子密钥协商 `X25519MLKEM768`），对称加密则主要在 `TLS_AES_128_GCM_SHA256` 与 `TLS_CHACHA20_POLY1305_SHA256` 之间按硬件能力自动优选。对于没有 AES 硬件加速的低端终端，使用现代 Go 标准库或 OpenSSL 客户端时，内核通常会根据本地 CPU 能力在 ClientHello 中自动把 ChaCha20 套件排在优先位，从而在 TLS 层同样避开纯软件 AES 瓶颈。

---

## 三、弱网传输与拥塞控制决策矩阵：TCP-in-TCP 熔断、UDP QoS 与 TLS-in-TLS 特征缓解

许多用户只关注「哪种协议绝对最快」，但真实网络环境千差万别：家庭千兆光纤、晚高峰跨洋公网、大学校园网、企业严格防火墙、高铁 5G 切换漫游，对协议的要求完全相反。只有吃透三大核心传输层陷阱，才能针对自己的网络环境做出正确组合。

### 陷阱一：TCP-in-TCP 熔断（Meltdown）机制

当内层业务（如 HTTPS 网页、Git 克隆、SSH 会话）使用 TCP，外层代理隧道（如 Trojan、VMess/TCP、VLESS/WS）也使用 TCP 时，如果中间公网链路出现 2% 以上持续丢包，就会触发著名的 TCP-in-TCP 熔断：
1. 物理链路丢失一个外层 TCP 分段，外层接收端为保证按序交付，将后续已到达的包全部扣押在缓冲区等待重传。
2. 扣押时间一旦超过内层 TCP 的重传超时（RTO），内层发送端误以为整批数据都丢了，开始把相同数据再次塞进外层隧道。
3. 此时外层隧道的拥塞窗口已经被丢包打折，却同时涌入大批内层重复报文，造成队列彻底溢出、丢包率雪球式飙升，最终连接进入停滞假死状态。

工程对策：在低丢包跨境专线（丢包率低于 0.3%）中，外层几乎不触发重传停顿，TCP-in-TCP 负面影响可忽略，此时 VLESS/Trojan/SS-2022/AnyTLS 极其稳健；但在晚高峰丢包严重的普通公网直连链路上，应优先切换至基于 UDP 的 Hysteria 2 或 TUIC v5（避免外层 TCP 队头阻塞与双重超时共振）。

### 陷阱二：蜂窝网络与校园/企业网的 UDP QoS 限速与封锁

QUIC 协议虽然完美绕开了 TCP-in-TCP 熔断，但它高度依赖运营商与防火墙对 UDP 端口的放行态度。在实际排查中，三类环境最常导致 Hysteria 2 与 TUIC 表现反常：
- **校园网与企业内网防火墙**：许多网关默认只放行 TCP 80/443 与 UDP 53（DNS），其余所有出站 UDP 流量一律静默丢弃，导致 QUIC 类协议 100% 超时。
- **部分省级宽带或蜂窝运营商的 UDP QoS 限速**：针对持续大流量的非标准 UDP 流，部分接入网会在维持数分钟高速后突然实施限速至 1 至 5 Mbps 甚至直接断流。
- **移动 4G/5G 漫游与 NAT 表超时**：蜂窝基站切换时外网 IP 变化，部分未完善启用 QUIC 连接迁移（Connection Migration）的服务端配置会出现短暂僵死。

工程对策：永远不要把全套订阅孤注一掷地压在纯 UDP 协议上。最稳健的策略组设计是「主用现代 TCP/TLS 协议（VLESS Reality / Trojan / SS-2022 / AnyTLS）+ 弱网增强 UDP 协议（Hysteria 2 / TUIC v5）」双轨并行，并在客户端配置健康检查（`url-test` 或 `fallback`），一旦校园网封禁 UDP，可在数秒内自动回退至 TCP 443 通道。

### 陷阱三：TLS-in-TLS 指纹特征与 VLESS Vision / AnyTLS 的缓解原理

当浏览器访问 HTTPS 网站（内层 TLS）并经过 Trojan 或普通 VLESS+TLS（外层 TLS）转发时，外层隧道虽然加密了内容，但并没有抹除数据包的长度分布和时序节奏：
- 建立连接伊始，先出现外层 TLS 握手的固定来回报文；
- 紧接着立刻出现内层浏览器 TLS `ClientHello`（典型 517 字节左右）、服务器 `ServerHello` 与大型证书链（数千字节连续突增）的长度脉冲。

这类「两次连续 TLS 握手长度波形」即被称为 TLS-in-TLS 特征。**VLESS XTLS-Vision** 解决这一问题的核心思路非常精巧：它在连接建立初期识别内层 TLS 握手报文，通过随机长度填充（Padding）把特征鲜明的握手包打散为平滑分布；一旦检测到内层 TLS 握手结束、进入高熵随机加密的应用数据阶段，便停止外层多余帧封装，直接透传高熵密文，既隐匿了长度指纹，又消除了二次加密开销。而 **AnyTLS** 则进一步将这种防长度分析思想泛化到了更通用的 TLS 隧道场景，利用可配置的 `padding_scheme` 规则在连接早期动态注入填充块，并复用活跃 TLS 连接池减少新握手频次。

### 场景化弱网协议决策矩阵

| 使用环境与网络特征 | 首选协议组合 | 次选备用组合 | 明确避坑项 |
| --- | --- | --- | --- |
| 家庭千兆光纤 + 国内入口跨境专线（低丢包） | Shadowsocks AEAD-2022（AES-128-GCM）或 VLESS（Reality/Vision） | Trojan、AnyTLS | 无需强行启用高侵略性 Hysteria 2 Brutal 徒增 CPU 与 UDP 限速风险 |
| 晚高峰普通公网直连（丢包 2% 至 10%，无 UDP 封锁） | Hysteria 2（诚实配置 up/down + Salamander） | TUIC v5（native UDP 模式） | 避免裸跑传统 VMess/TCP 或无 BBR 的 TCP 隧道引发 TCP-in-TCP 熔断 |
| 严格校园网 / 企业办公网（封禁非 53 端口 UDP） | VLESS（Reality / Vision）或 VLESS（xhttp / WebSocket + TLS 443） | Trojan（TLS 443）、AnyTLS | 切勿只保留 Hysteria 2 或 TUIC 节点，否则直接全线超时 |
| 手机 5G 通勤与高铁弱网漫游 | TUIC v5 / Hysteria 2 搭配 VLESS Reality 自动 Fallback | Trojan + 较短心跳保活 | 避免单一无回退策略组，防止基站切网或 UDP QoS 触发长时断流 |
| 低功耗老旧 MIPS / 无 AES 硬件加速 OpenWrt 路由 | Shadowsocks（`2022-blake3-chacha20-poly1305` 或 `chacha20-ietf-poly1305`） | VLESS（无二次加密 + ChaCha20 套件） | 避免在低端路由器上跑高并发 Hysteria 2 或 VMess+TLS 双重加密 |

### 进阶安全与调优红线：uTLS 浏览器指纹、证书校验与 Mux 多路复用误区

在协议参数调优阶段，有三项看似不起眼的开关经常被错误配置，轻则拖垮吞吐，重则彻底破坏加密通道的安全边界：

1. **为什么严禁在日常生产配置中长期开启 `skip-cert-verify: true`（或 sing-box `insecure: true`）**：TLS 协议保障传输安全的核心支柱有两条——加密防窃听与证书链校验防中间人劫持。如果为了图省事跳过证书校验，客户端就会盲目接受任意伪造证书，外层 Trojan、VLESS+TLS、Hysteria 2 或 AnyTLS 隧道将对主动中间人攻击完全失去抵抗力。正确的做法是只连接拥有合法可信证书或正规 Reality 公钥体系的节点，遇到证书报错时优先核查本机系统时间与根证书库，而不是粗暴关闭校验。
2. **uTLS 浏览器指纹与 Reality 目标站点的匹配原则**：Go 语言原生标准库发出的 TLS ClientHello 指纹与主流桌面浏览器存在明显差异，因此现代客户端普遍借助 uTLS 库模拟 `chrome`、`firefox` 或 `safari` 的扩展顺序与椭圆曲线列表。使用 VLESS Reality 时，`client-fingerprint`（或 `tls.utls.fingerprint`）是强制项；同时服务端所借用的目标站点必须支持 TLS 1.3 与 HTTP/2（`h2`）、具备高可用性且尽量位于与代理服务器相近的网络区域，避免客户端与服务端因借用跨洲目标而引发额外握手超时。
3. **何时必须关闭协议层 Mux 多路复用（`smux` / `sing-mux`）**：多路复用本意是把多条细碎短连接合并到一条长连接中，减少频繁建连的 RTT 消耗。但在以下两类协议上**严禁叠加协议层 Mux**：第一是 **VLESS XTLS-Vision**，Vision 的底层流控与拆包逻辑要求一对一透传内层 TLS 流，叠加 Mux 会破坏 Vision 工作条件甚至直接触发内核校验报错；第二是 **Hysteria 2 与 TUIC v5**，因为 QUIC 协议自身已经原生实现了无队头阻塞的独立多流复用，再套一层软件 Mux 纯属画蛇添足，反而会引入额外的缓冲延迟与 CPU 开销。只有在纯 TCP 传统 Shadowsocks 或高延迟短连接密集的传统 Trojan 场景下，才值得按需审慎评估轻量多路复用。

---

## 四、本站 28 款代理客户端档案的内核与协议精确映射矩阵

协议能否真正跑起来，最终取决于用户设备上安装的客户端底层内核版本。本站 `clients.json` 共收录了 28 款覆盖 Windows、macOS、Android、iOS/iPadOS、Linux 与 OpenWrt 六大平台的代理客户端。为避免把「界面外壳」和「协议能力」混为一谈，下表将全部 28 款客户端按底层内核家族归类，逐一列出其平台范围、配置格式及本站档案记录的协议支持边界（注：具体新增协议如 AnyTLS、xhttp 须以对应客户端内置内核的实际发行版本号为准）：

| 编号与客户端名称 | 覆盖平台 | 底层核心（Core） | 主要配置格式 | 档案记录协议支持与关键边界提醒 |
| --- | --- | --- | --- | --- |
| 1. Clash Verge Rev | Windows、macOS、Linux | Mihomo (Clash.Meta) | Clash YAML | SS、VMess、VLESS、Trojan、Hysteria 2、TUIC；新版 Mihomo 内核可按发行版核对 AnyTLS |
| 2. v2rayN | Windows、macOS、Linux | Xray-core、sing-box、Mihomo | Xray JSON、sing-box JSON、节点 URI | VLESS、VMess、Trojan、SS、Hysteria 2；支持按需切换多核心，VLESS xhttp/Reality 随 Xray 同步最快 |
| 3. FlClash | Windows、macOS、Android、Linux | Mihomo (Clash.Meta) | Clash YAML | SS、VMess、VLESS、Trojan、Hysteria 2、TUIC；跨四端统一 Clash YAML 生态 |
| 4. Clash Nyanpasu | Windows、macOS、Linux | Mihomo (Clash.Meta)、Clash-rs | Clash YAML | SS、VMess、VLESS、Trojan、Hysteria 2；切换 Clash-rs 时须单独核对其最新协议覆盖度 |
| 5. Hiddify | Windows、macOS、Android、iOS、Linux | sing-box | sing-box JSON、Clash YAML、节点 URI | VLESS、VMess、Trojan、SS、Hysteria 2、TUIC、WireGuard；五端通吃，支持新版 sing-box 协议矩阵 |
| 6. Karing | Windows、macOS、Android、iOS、Linux | sing-box | sing-box JSON、Clash YAML、节点 URI | VLESS、VMess、Trojan、SS、Hysteria 2、TUIC；兼顾多订阅合并与 Clash/sing-box 规则 |
| 7. Clash Mi | Windows、macOS、Android、iOS、Linux | Mihomo (Clash.Meta) | Clash YAML | SS、VMess、VLESS、Trojan、Hysteria 2；五端原生 Mihomo 生态 |
| 8. Clash Party | Windows、macOS、Linux | Mihomo (Clash.Meta) | Clash YAML | SS、VMess、VLESS、Trojan、Hysteria 2；原名 Mihomo Party，现已更名为 Clash Party |
| 9. v2rayNG | Android | Xray-core | Xray JSON、节点 URI | VLESS、VMess、Trojan、SS、Hysteria 2；安卓端 Xray 系主力，切勿与桌面端 v2rayN 混淆 |
| 10. Clash Meta for Android | Android | Mihomo (Clash.Meta) | Clash YAML | SS、VMess、VLESS、Trojan、Hysteria 2；安卓原生 Clash YAML 规则管理 |
| 11. NekoBox for Android | Android | sing-box | sing-box JSON、节点 URI | VLESS、VMess、Trojan、SS、Hysteria 2、TUIC；注意原仓库已于 `2026-11-21` 归档，建议迁移至 v2rayNG、FlClash、Hiddify 或官方 sing-box for Android |
| 12. sing-box for Android | Android | sing-box | sing-box JSON | VLESS、VMess、Trojan、SS、Hysteria 2、TUIC、WireGuard；官方参考实现，协议更新最及时 |
| 13. Shadowrocket | iOS/iPadOS | Shadowrocket 内置引擎 | Shadowrocket Conf、节点 URI | SS、VMess、VLESS、Trojan、Hysteria 2；苹果端老牌商业工具，以 App Store 商店最新版为准 |
| 14. Stash | iOS/iPadOS | Stash 内置引擎（兼容 Clash 规则） | Clash YAML | SS、VMess、VLESS、Trojan、Hysteria 2、TUIC；高度兼容 Clash YAML 订阅与规则覆写 |
| 15. Quantumult X | iOS/iPadOS | Quantumult X 内置引擎 | Quantumult X Conf | SS、VMess、Trojan、VLESS（版本条件待核）；以脚本重写与分流调试著称，新型 QUIC 协议需核对官方最新说明 |
| 16. Surge 5 | iOS/iPadOS | Surge 内置引擎 | Surge Conf | SS、VMess、Trojan、Hysteria 2、TUIC；专业级网络调试套件，不以 VLESS 为主打路线 |
| 17. sing-box for iOS | iOS/iPadOS | sing-box | sing-box JSON | VLESS、VMess、Trojan、SS、Hysteria 2、TUIC；开源官方 iOS 客户端，JSON 语法校验严格 |
| 18. Streisand | iOS/iPadOS | Xray-core / sing-box（以商店版本为准） | 节点 URI、Xray JSON | VLESS、VMess、Trojan、SS；侧重 VLESS 与节点 URI 生态 |
| 19. Potatso | iOS/iPadOS | Potatso 内置引擎 | 节点 URI | SS、VMess（以版本为准）；偏传统基础协议，不适合现代 VLESS Reality 或 Hysteria 2 订阅 |
| 20. OneClick | iOS/iPadOS | OneClick 内置引擎 | 节点 URI | SS、VMess、Trojan（待核）；仅作基础入门参考，导入现代新协议前须核对支持性 |
| 21. Surge Mac | macOS | Surge Mac 内置引擎 | Surge Conf | SS、VMess、Trojan、Hysteria 2、TUIC；macOS 增强网关与深度抓包工具，与 Surge 5 共享配置体系 |
| 22. sing-box for macOS | macOS | sing-box | sing-box JSON | VLESS、VMess、Trojan、SS、Hysteria 2、TUIC；开源官方桌面版，同步上游 sing-box 新特性 |
| 23. v2rayA | Windows、macOS、Linux、OpenWrt | V2Ray / Xray-core | 节点 URI、Xray JSON | VLESS、VMess、Trojan、SS；主打 Web UI 管理与 Linux/OpenWrt 透明代理 |
| 24. sing-box for Desktop | Windows、Linux | sing-box | sing-box JSON | VLESS、VMess、Trojan、SS、Hysteria 2、TUIC；跨 Windows/Linux 官方桌面图形实现 |
| 25. OpenClash | OpenWrt | Mihomo (Clash.Meta) | Clash YAML | SS、VMess、VLESS、Trojan、Hysteria 2；OpenWrt 社区最普及的 Clash YAML 透明代理插件 |
| 26. PassWall2 | OpenWrt | Xray-core、sing-box | 节点 URI、Xray JSON、sing-box JSON | VLESS、VMess、Trojan、SS、Hysteria 2；双核路由插件，适合细粒度分流与多协议混用 |
| 27. Nikki | OpenWrt | Mihomo (Clash.Meta) | Clash YAML | SS、VMess、VLESS、Trojan、Hysteria 2；现代 OpenWrt 24.10+ 与 firewall4 透明代理插件 |
| 28. HomeProxy | OpenWrt（ImmortalWrt） | sing-box | sing-box JSON | VLESS、VMess、Trojan、SS、Hysteria 2、TUIC；限定 ImmortalWrt 与 ARM64/AMD64 架构 |

从这份 28 款客户端全景表可以提炼出一条极具实战价值的「跨生态最小公倍数法则」：
- 如果你的设备全部使用 **Mihomo + sing-box 开源矩阵**（如 Clash Verge Rev、FlClash、Hiddify、Karing、OpenClash、Nikki、HomeProxy），那么七大主流协议（含 VLESS Reality/Vision、SS-2022、Hysteria 2、TUIC v5 以及升级内核后的 AnyTLS）均可实现高度统一的覆盖。
- 如果你的苹果生态核心工具是 **Surge 5 / Surge Mac** 或 **Quantumult X**，那么机场套餐是否提供原生 **Trojan**、**Shadowsocks AEAD/2022** 或 **Hysteria 2** 就成了硬性前提——只提供纯 VLESS Reality 节点的订阅将无法直接喂给 Surge 原生解析。

---

## 五、Mihomo（Clash YAML）与 sing-box（JSON）主流协议字段脱敏对照模板

无论是手动自建校验模板、编写配置覆写（Override），还是把机场下发的 Clash YAML 转换为 sing-box JSON，绝大多数报错都源自字段命名风格差异。以下按三大现代主力协议（VLESS Vision Reality、Hysteria 2 Salamander、Shadowsocks AEAD-2022 与 AnyTLS）给出严格脱敏的并排配置片段（全部使用 `example.invalid` 占位域名与 `REDACTED` 占位凭据），并在末尾附上高频迁移避坑字典。

### 1. VLESS + XTLS-Vision + Reality 字段对照

Mihomo（Clash YAML）写法：

```yaml
proxies:
  - name: "vless-reality-example"
    type: vless
    server: node.example.invalid
    port: 443
    uuid: "00000000-0000-4000-8000-REDACTED0001"
    network: tcp
    tls: true
    udp: true
    flow: xtls-rprx-vision
    servername: target.example.invalid
    client-fingerprint: chrome
    reality-opts:
      public-key: "REDACTED_X25519_PUBLIC_KEY"
      short-id: "0123456789abcdef"
```

sing-box（JSON）写法：

```json
{
  "type": "vless",
  "tag": "vless-reality-example",
  "server": "node.example.invalid",
  "server_port": 443,
  "uuid": "00000000-0000-4000-8000-REDACTED0001",
  "flow": "xtls-rprx-vision",
  "tls": {
    "enabled": true,
    "server_name": "target.example.invalid",
    "utls": {
      "enabled": true,
      "fingerprint": "chrome"
    },
    "reality": {
      "enabled": true,
      "public_key": "REDACTED_X25519_PUBLIC_KEY",
      "short_id": "0123456789abcdef"
    }
  }
}
```

### 2. Hysteria 2 + Salamander 混淆字段对照

Mihomo（Clash YAML）写法：

```yaml
proxies:
  - name: "hy2-example"
    type: hysteria2
    server: hy2.example.invalid
    port: 443
    ports: "20000-20099"
    password: "REDACTED_HY2_PASSWORD"
    up: "30 Mbps"
    down: "200 Mbps"
    obfs: salamander
    obfs-password: "REDACTED_SALAMANDER_SECRET"
    sni: hy2.example.invalid
    skip-cert-verify: false
```

sing-box（JSON）写法：

```json
{
  "type": "hysteria2",
  "tag": "hy2-example",
  "server": "hy2.example.invalid",
  "server_port": 443,
  "up_mbps": 30,
  "down_mbps": 200,
  "password": "REDACTED_HY2_PASSWORD",
  "obfs": {
    "type": "salamander",
    "password": "REDACTED_SALAMANDER_SECRET"
  },
  "tls": {
    "enabled": true,
    "server_name": "hy2.example.invalid",
    "insecure": false
  }
}
```

### 3. Shadowsocks AEAD-2022 与 AnyTLS 字段对照

Mihomo（Clash YAML）写法：

```yaml
proxies:
  - name: "ss2022-example"
    type: ss
    server: ss.example.invalid
    port: 8443
    cipher: 2022-blake3-aes-128-gcm
    password: "REDACTED_BASE64_16BYTE_PSK"
    udp: true

  - name: "anytls-example"
    type: anytls
    server: anytls.example.invalid
    port: 443
    password: "REDACTED_ANYTLS_PASSWORD"
    client-fingerprint: chrome
    udp: true
    sni: anytls.example.invalid
    idle-session-check-interval: 30
    idle-session-timeout: 30
    min-idle-session: 0
```

sing-box（JSON）写法：

```json
[
  {
    "type": "shadowsocks",
    "tag": "ss2022-example",
    "server": "ss.example.invalid",
    "server_port": 8443,
    "method": "2022-blake3-aes-128-gcm",
    "password": "REDACTED_BASE64_16BYTE_PSK"
  },
  {
    "type": "anytls",
    "tag": "anytls-example",
    "server": "anytls.example.invalid",
    "server_port": 443,
    "password": "REDACTED_ANYTLS_PASSWORD",
    "idle_session_check_interval": "30s",
    "idle_session_timeout": "30s",
    "min_idle_session": 0,
    "tls": {
      "enabled": true,
      "server_name": "anytls.example.invalid",
      "utls": {
        "enabled": true,
        "fingerprint": "chrome"
      }
    }
  }
]
```

### 4. Trojan 与 TUIC v5 脱敏字段对照与离线语法校验命令

为了覆盖苹果生态高频使用的 Trojan 与弱网轻量化 QUIC 协议 TUIC v5，下面补充两组同样严格脱敏的并排模板：

Mihomo（Clash YAML）写法：

```yaml
proxies:
  - name: "trojan-example"
    type: trojan
    server: trojan.example.invalid
    port: 443
    password: "REDACTED_TROJAN_PASSWORD"
    sni: trojan.example.invalid
    alpn:
      - h2
      - http/1.1
    udp: true
    skip-cert-verify: false

  - name: "tuic-v5-example"
    type: tuic
    server: tuic.example.invalid
    port: 443
    uuid: "00000000-0000-4000-8000-REDACTED0002"
    password: "REDACTED_TUIC_PASSWORD"
    sni: tuic.example.invalid
    alpn:
      - h3
    congestion-controller: bbr
    udp-relay-mode: native
    reduce-rtt: true
```

sing-box（JSON）写法：

```json
[
  {
    "type": "trojan",
    "tag": "trojan-example",
    "server": "trojan.example.invalid",
    "server_port": 443,
    "password": "REDACTED_TROJAN_PASSWORD",
    "tls": {
      "enabled": true,
      "server_name": "trojan.example.invalid",
      "alpn": ["h2", "http/1.1"]
    }
  },
  {
    "type": "tuic",
    "tag": "tuic-v5-example",
    "server": "tuic.example.invalid",
    "server_port": 443,
    "uuid": "00000000-0000-4000-8000-REDACTED0002",
    "password": "REDACTED_TUIC_PASSWORD",
    "congestion_control": "bbr",
    "udp_relay_mode": "native",
    "zero_rtt_handshake": true,
    "tls": {
      "enabled": true,
      "server_name": "tuic.example.invalid",
      "alpn": ["h3"]
    }
  }
]
```

任何手工修改或脚本转换后的配置文件，在导入正式运行的客户端或软路由之前，强烈建议先在本地终端执行内核自带的离线语法 dry-run 校验，避免把拼写错误的 YAML/JSON 直接推上线导致断网：

```bash
# 校验 Mihomo (Clash YAML) 配置文件语法与字段兼容性（不启动真实代理流量）
mihomo -t -f ./config.example.yaml

# 校验 sing-box (JSON) 配置文件严格模式语法与弃用字段告警
sing-box check -c ./config.example.json
```

### 跨内核字段翻译避坑速查表

| 语义项 | Mihomo（Clash YAML）字段 | sing-box（JSON）字段 | 高频迁移报错原因 |
| --- | --- | --- | --- |
| 协议类型标识（Shadowsocks） | `type: ss` | `"type": "shadowsocks"` | 直接把 `ss` 拷进 sing-box 会报未知出站类型 |
| 加密算法键名（Shadowsocks） | `cipher` | `"method"` | 错写为 `cipher` 会导致 sing-box 严格校验直接退出 |
| Hysteria 2 带宽参数 | `up: "30 Mbps"`、`down: "200 Mbps"` | `"up_mbps": 30`、`"down_mbps": 200` | sing-box 必须传纯整数，带单位字符串会直接解析失败 |
| TLS 服务器名称（SNI） | VLESS 用 `servername`，Hy2/AnyTLS 用 `sni` | 统一收拢在 `tls.server_name` | 字段位置不统一是手写配置文件时最常见的握手失败根源 |
| uTLS 浏览器指纹 | `client-fingerprint: chrome` | `tls.utls.enabled: true` + `fingerprint` | Reality 必须启用 uTLS 指纹，漏配 `utls` 块会直接拒绝启动 |
| AnyTLS 会话定时参数 | 整数秒（如 `30`） | 时长字符串（如 `"30s"`） | 漏写单位后缀 `s` 会在 sing-box 解析阶段触发格式错误 |

---

## 六、协议故障排查与存量配置平滑迁移 SOP

在实际运维中，协议层故障往往具有极强的「特征指纹」——只要核对客户端内核日志里的那一行报错，就能在 1 分钟内精准定位，而不需要盲目卸载重装。

### 1. 七类高频协议报错根因与修复对照表

| 报错现象或内核日志特征 | 常见涉及协议 | 精确技术根因 | 标准修复步骤 |
| --- | --- | --- | --- |
| 节点 TCP 端口可通，但连接立即被服务端静默关闭或报 `EOF` | VMess、Shadowsocks AEAD-2022 | 本机系统 UTC 时间偏差超出允许窗口（VMess 约 90s，SS-2022 约 30s） | 检查并开启系统 NTP 自动同步，在 Linux/OpenWrt 核对 `date -u` 输出 |
| 报错 `invalid user` 或 `invalid shortId` 或 TLS 握手超时 | VLESS Reality | `public-key` 与服务端私钥不匹配、`short-id` 漏填或大小写/长度错位、或 `servername` 未在服务端白名单内 | 逐字符核对 `public-key`、`short-id`、`servername`，确保 `utls` 指纹已启用 |
| 配置校验直接失败，提示 `flow` 不兼容当前传输层 | VLESS Vision | 在 WebSocket、gRPC 或 xhttp 传输上错误保留了 `flow: xtls-rprx-vision` | 仅在原生 TCP + TLS/Reality 时保留 `xtls-rprx-vision`，其他传输层必须清空 `flow` |
| Hysteria 2 在 Wi-Fi 正常、进公司/校园网秒断，或下载数十秒后骤降为 0 | Hysteria 2、TUIC v5 | 局域网防火墙拦截出站 UDP，或运营商对大流量 UDP 触发 QoS 限速，或 `up/down` 虚标引发自激拥塞 | 诚实下调 `up/down` 至实测物理带宽的 85%；在策略组中添加 TCP 443 协议作为自动 Fallback |
| 浏览器提示部分站点能开、但游戏语音或网页 HTTP/3 全部失败 | Shadowsocks、Trojan、VLESS | 客户端节点项漏开 `udp: true` 或服务端未开放 UDP Relay | 核对配置中 `udp: true` 开关；若仅网页受影响，可在规则中拒绝 UDP 443 强制回退 HTTP/2 |
| 导入新订阅后客户端提示 `unsupported proxy type: anytls` 或 `unknown cipher 2022-blake3...` | AnyTLS、Shadowsocks AEAD-2022 | 客户端内置内核版本过旧（例如停更的原版 Clash 或旧版发行包） | 升级至官方最新发行版 Mihomo、sing-box 或 Xray 客户端，切勿继续使用已归档软件 |
| 节点能正常连通，但软路由满速下载时延迟暴涨至 300 ms 以上且管理后台卡死 | 全协议（尤以 Hysteria 2 与 VMess+TLS 常见） | 无 AES 硬件加速的低端 CPU 在加解密或用户态 QUIC 软中断上饱和 | 切换为 ChaCha20-Poly1305 算法或无双重加密协议，或在软路由 `top` 中确认负载并升级硬件 |

### 2. 从旧协议平滑迁移至现代协议的五步零中断 SOP

当您计划将存量设备从老旧的传统 Shadowsocks AEAD 或 VMess，迁移至 VLESS Reality、Shadowsocks AEAD-2022、AnyTLS 或 Hysteria 2 时，请严格按照以下五步执行，避免一次性全改导致跨设备失联：

1. **全端内核盘点（清点最低木桶）**：先列出日常使用的所有终端（电脑、手机、平板、软路由），对照第四章 28 款客户端映射表，查明哪一台设备的内核版本最低或受限最严（例如旧款 iOS 软件或老旧 OpenWrt 固件）。
2. **先升级内核、再换订阅配置**：在变更任何协议前，先通过官方 GitHub Releases 或正规应用商店把各端客户端更新至受支持的新版内核，并做好旧配置文件的只读备份。
3. **建立双协议过渡策略组**：不要直接删除旧协议节点，而是将新协议（如 VLESS Reality 或 Hysteria 2）与高兼容旧协议（如 Trojan 或 Shadowsocks）并排放入独立分组，先行验证单节点连通性、DNS 解析与 UDP 转发。
4. **分场景压测验证边界**：分别在家庭 Wi-Fi、手机 5G 蜂窝和办公/校园网环境下测试新协议，重点核查晚高峰丢包稳定性、UDP 是否遭拦截以及软路由 CPU 占用率。
5. **收敛与清理冗余规则**：确认全端稳定运行 72 小时以上且无异常日志后，再将新协议设为默认主力策略组，同时保留至少一条 TCP 443 线路作为应急回退通道。

---

## 七、分角色协议选型与运维核验清单

### 角色一：追求省心稳定的跨平台单人用户
- 核验目标：电脑、手机同时可用，尽量减少手工改字段与格式转换。
- 实操建议：优先选用提供标准 **Clash YAML**（配合 Mihomo 系客户端）或 **sing-box JSON** 订阅的服务；日常主力选 VLESS（Reality/Vision）、Trojan 或 Shadowsocks AEAD-2022，同时保留 1 至 2 个 Hysteria 2 节点用于出差酒店或弱网应急。

### 角色二：高校校园网、企业受限内网与高频通勤用户
- 核验目标：穿透严格出口防火墙，避免 UDP 封禁或基站切换导致频繁断流。
- 实操建议：把基于 TCP 443 端口的 VLESS（Reality/Vision 或 xhttp/WS+TLS）、Trojan 或 AnyTLS 放在首位，避免把 Hysteria 2/TUIC 当唯一节点；在客户端配置中打开健康检查与自动故障转移（`fallback`），确保切网时无缝接管。

### 角色三：OpenWrt 嵌入式路由器与全屋旁路由玩家
- 核验目标：匹配硬件加解密能力，避免跑满速拖垮局域网内所有设备。
- 实操建议：先运行 `/proc/cpuinfo` 检查是否具备 `aes` 指令；x86_64/N100 与 ARMv8 Crypto 路由优先用 `2022-blake3-aes-128-gcm` 或 VLESS Reality；无硬件 AES 的老旧 MIPS/ARMv7 路由优先用 ChaCha20-Poly1305，切忌强跑高并发 Hysteria 2。同时注意 HomeProxy 仅限 ImmortalWrt ARM64/AMD64，Nikki 需 OpenWrt 24.10+ 与 firewall4。

### 角色四：多客户端跨生态（含 Apple 商业引擎）维护工程师
- 核验目标：一份规则体系服务 Windows、Linux、Android、macOS 与 iOS，不因协议差异造成单端掉队。
- 实操建议：若 iOS/macOS 主力绑定 Surge 5 / Surge Mac，协议清单必须覆盖 Trojan、Shadowsocks 或 Hysteria 2/TUIC，避免单押 VLESS；若全员转向开源跨平台栈（Hiddify / Karing / sing-box 官方矩阵 / FlClash / Clash Verge Rev），则在跨内核迁移配置时严格对照第五章字段映射表，并用核心自带的 `check` 命令做离线语法校验后再上线生效。
