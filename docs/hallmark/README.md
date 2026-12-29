# Coffee & Craft · 浏览器证据

官网开发分支基线 b385d46，候选 f739834。此分支仅用来保留验证证据。未更改正式域名、生产数据库或支付配置。

- before、after 为本地 Next 静态导出，API 用空响应隔离。390 与 1440 对照首屏、豆单、详情及 OS 专题。其余宽度保存首屏。browser.cjs 在本地 Chromium 逐个检查页面滚动宽度、JS 错误、镜头切换、合作折叠入口、配方粉量与批次余量。browser.log 按宽度记录完成项。
- mobile.mp4 录制本地 390 × 844 Chromium 触屏模拟，操作镜头、作品和 OS 演示；hosted- 为独立托管环境抽查，含离线档案状态。两者都没有验证真机、真实库存或线上交易。
- build.log 记录 v2 静态导出与类型检查；ESLint 未安装，未完成 lint。unit.log 记录 v2/tests。verify-os.log 为独立 PR #47 本地 OS 回归，不能代替跨端 Staging 验收。
- edition.log 为本次新增样式的 Hallmark 单项检查；hallmark.log 为包含历史样式的完整扫描。全量检查仍存在未收敛项，详见对应日志。
