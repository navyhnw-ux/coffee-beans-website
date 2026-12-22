# THREE BROTHERS · DESIGN REVIEW 02

[草稿 PR #8](https://github.com/navyhnw-ux/coffee-beans-website/pull/8) · [候选源码 96a3cbc](https://github.com/navyhnw-ux/coffee-beans-website/tree/96a3cbca19855e2a05a251ea221cf2e817dd1044) · [Vercel 团队 Preview](https://tbcoffee-v2-atelier-review-1c64br6x4-navyhnw-2080s-projects.vercel.app/)

独立预览 dpl_6kFVdeqtaAvTRMm6i7mFEu3naLEq 已 READY。该地址受 Vercel 访问控制，临时分享链接不公开归档。两次提交分别为 42108c0 和 96a3cbc，比较基线为 92ec8f4。官网及 OS 生产部署仍为 eb4ff65 和 ba65771。未发布正式版本。

## 六档 Chromium 实拍

|视口|首屏|完整首页|独立产品页首屏|
|---|---|---|---|
|1440 × 900|[首屏](1440-hero.jpg)|[长图](1440-full.jpg)|[Coffee OS](1440-os.jpg)|
|1280 × 832|[首屏](1280-hero.jpg)|[长图](1280-full.jpg)|[Coffee OS](1280-os.jpg)|
|1024 × 768|[首屏](1024-hero.jpg)|[长图](1024-full.jpg)|[Coffee OS](1024-os.jpg)|
|768 × 1024|[首屏](768-hero.jpg)|[长图](768-full.jpg)|[Coffee OS](768-os.jpg)|
|390 × 844|[首屏](390-hero.jpg)|[长图](390-full.jpg)|[Coffee OS](390-os.jpg)|
|320 × 740|[首屏](320-hero.jpg)|[长图](320-full.jpg)|[Coffee OS](320-os.jpg)|

[浏览器交互录屏，1280 × 800，31.83 秒](interactions.mp4) · [Vercel 线上预览首屏](hosted-hero.jpg)。除托管首屏外，截图和录屏来自本地生产构建，隔离的公开配置与零售接口使用空数据，库存保持待确认。未借用真实客户数据。

|页面|桌面|手机|
|---|---|---|
|作品集|[桌面](1440-collection.jpg)|[手机](390-collection.jpg)|
|商品详情|[桌面](1440-detail.jpg)|[手机](390-detail.jpg)|
|感官选豆|[桌面](1440-flavour.jpg)|[手机](390-flavour.jpg)|
|专业筛选|[桌面](1440-filters.jpg)|[手机](390-filters.jpg)|
|两款对比|[桌面](1440-compare.jpg)|[手机](390-compare.jpg)|
|首页系统演示|[桌面](1440-system.jpg)|[手机](390-system.jpg)|
|OS 独立产品全页|[桌面](1440-product-page.jpg)|[手机](390-product-page.jpg)|
|微信溯源|[桌面](1440-trace.jpg)|[手机](390-trace-mobile.jpg)|

## 改版对照

每张左侧为旧候选，右侧为本次交付。[桌面首屏](compare-1440-hero.jpg) · [手机首屏](compare-390-hero.jpg) · [作品集](compare-1440-collection.jpg) · [感官探索](compare-1440-flavour.jpg) · [手机风味](compare-390-flavour.jpg) · [独立 OS](compare-1440-os.jpg)。

## 验收

- [官网 CI](https://github.com/navyhnw-ux/coffee-beans-website/actions/runs/50934665965) 及 [管理站 CI](https://github.com/navyhnw-ux/coffee-beans-website/actions/runs/50934673209) 均通过。[构建](build.log) · [16 项合约](unit.log) · [六档 Chromium 操作与合成异常](tests-final.log) · [Oil 页面检查](oil.log) · [录屏](film-final.log)。
- [托管预览实测](hosted.log) 通过。首次在 DOM 就绪时立即切换 OS，未观测到预期状态。改为等待页面网络空闲和读取选中状态后验证，手机溯源、感官筛选、七款陈列、盲盒规格和选购清单通过。未证明慢网加载完成前的抢先点击可用。零售接口如实返回 unavailable，库存及媒体均零条。未完成真实交易。
- [最终独立加载样本](rc-timings.json) 采用本机 Chromium 新上下文。1440 和 390 各三次 LCP 中位数分别 1296 和 680 ms，十次 CLS 均为 0。其他视口各一次。[同期截图采集](timings.json) 在并发测试下桌面有一次 2588 ms。另存[上次微调前的隔离样本](isolated-timings.json)。不能用本地机的结果推断公网 P95 或 Safari 性能。
- [运行角色检查](privileges.log) · [最小权限账号的 45 项真实 HTTP 回归](restricted.log) · [本地 PostgreSQL 19 恢复结果](drill.log)。仅使用合成资料，不包含凭证、数据库归档或口令。未测试正式库恢复。
- [独立评审 95/100](DESIGN-REVIEW.md) · [摄影与签收缺口](ASSET-MANIFEST.md) · [OS 目录 503 排查](OS-CATALOG-PREFLIGHT.md) · [CMS 授权、备份、升级与回滚](WEBSITE-CMS.md)。原片、正式授权和用户验收仍为公开发布前提。
