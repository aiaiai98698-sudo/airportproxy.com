# HANDOFF.md｜断点续建与后续发布交接说明

## 当前工程停止位置
- 已完整执行 Phase 00—07，本地预览静态站（`artifacts/preview/`，115 页）、Pagefind 中文索引（18,959 词）、全部自动化单测与真实 Chrome 浏览器验收（42/42 PASS）及私有交付 ZIP 均已落地。
- 按授权边界，本轮工程止于**本地交付**：未执行 Git 提交/推送、未部署远程 Apache、未修改 DNS、未开启公开索引、未启用任何推广外链。

## 续建或本地复现下一条命令
```bash
# 查看本地 127.0.0.1 预览站（noindex）
npm run preview

# 完整复现数据导入、校验、构建、索引与浏览器验收
npm run data:import && npm run research:recompute && npm run data:validate && npm run check && npm test && npm run build:preview && npm run search:preview && npm run audit:seo && npm run test:e2e
```

## 正式上线前必须由人工完成的步骤
1. 审阅 `CONTENT-STATUS.csv` 中待审核的 115 个页面，确认事实、价格、冲突与研究口径后填入真实 `reviewer`、`reviewedAt` 并更新 `reviewStatus=approved`、`publicAllowed=true`。
2. 逐条独立核验 `src/data/affiliates.json` 中拟启用的品牌注册入口（含光速云 `https://sahude.gsyvipaff.com/#/?code=keqgvT5Y` 与优惠码 `AMM`），核验通过后再于 `src/data/site-config.json` 与对应条目启用推广开关。
3. 获正式发布与公开索引授权后，更新 `site-config.json` 中 `productionPublishAuthorized` 与 `publicIndexingAuthorized`，执行 `BUILD_TARGET=release INDEXABLE=true` 构建隔离正式包，并按 `deploy/apache/DEPLOY-APACHE.md` 部署至 Apache 服务器。

## 已知限制
- 原始价格与 2026-10-19 性能样本均为用户提供或历史文字资料，尚未开展授权实机测速。
- 跨站全文查重（无其他站点正文）与 GSC/Bing 数据导入（尚未上线）均保持 `NOT_RUN` / `NOT_CONNECTED`。
