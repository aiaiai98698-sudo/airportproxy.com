# Apache 静态站部署准备说明（airportproxy.com）

> 当前状态：**正式发布未授权，公开索引关闭**。本目录仅作工程交付准备，不执行远程上线。

## 依赖 Apache 模块
- `mod_rewrite`（HTTPS 规范路径、尾斜杠、301 规则）
- `mod_headers`（安全响应头与静态资源缓存策略）
- `mod_mime`（SVG、WASM 与 Pagefind `.pf_fragment` / `.pf_index` / `.pf_meta` MIME 声明）
- `mod_deflate`（HTML/CSS/JS/JSON/SVG/WASM 压缩）
- `mod_expires`（可选补充过期策略）

## 关键静态路由与 Pagefind 检查点
1. **DirectoryIndex**：`DirectoryIndex index.html`，确保 `/brands/guangsuyun/` 等深层目录刷新直接命中 `index.html`。
2. **真实 404**：`ErrorDocument 404 /404.html`，严禁把未知路由统一回退到 `/index.html` 造成软 404。
3. **WASM & Pagefind**：已配置 `AddType application/wasm .wasm` 及 `.pf_fragment/.pf_index/.pf_meta`，确保离线中文全文搜索在 Apache 下正常加载。
4. **未来正式开放索引（须用户显式授权）**：
   - 仅在 `CONTENT-STATUS.csv` 完成人工审核批准且获得上线授权后，移除 `.htaccess` 中的 `X-Robots-Tag "noindex, nofollow"`；
   - 使用 `BUILD_TARGET=release INDEXABLE=true` 生成隔离正式包，并部署允许抓取的 `robots.txt` 与正式 `sitemap.xml`。
