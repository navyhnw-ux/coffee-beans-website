# THREE BROTHERS — COFFEE & CRAFT

[草稿 PR #8](https://github.com/navyhnw-ux/coffee-beans-website/pull/8) · [候选源码 92ec8f4](https://github.com/navyhnw-ux/coffee-beans-website/tree/92ec8f4650899de7e379a00915baaeefb2c81ed0) · [Vercel 团队预览](https://tbcoffee-v2-atelier-review-b9vgvvox0-navyhnw-2080s-projects.vercel.app/)

官网生产仍保留 eb4ff65，回退点 backup/coffee-craft-live-eb4ff65。Vercel 预览部署 dpl_v75TT9WUch7s6LmUym4SAw6uERnu。未将受保护的临时访问链接写入公开仓库。

## 浏览器实拍

[桌面首屏](1440-hero.jpg) · [完整首页](1440-full.jpg) · [作品集](1440-collection.jpg) · [详情](1440-detail.jpg) · [Coffee OS](1440-system.jpg) · [手机首屏](390-hero.jpg) · [手机完整页](390-full.jpg) · [录屏](interactions.mp4)

桌面与移动端截图取自相同 UI 的 bdce6bf 静态导出。最后一个提交只改公开 CMS 服务端重试和测试。1440、1280、1024、768、390、320 像素各有首屏与长图。长图经原生滚动加载图片，静态长图只能展示滚动换景中的一帧。录屏为 Chromium 1280×800 的实际 CDP 画面，约 25 秒，由 FFmpeg 封装，内容为摄影切换、作品、工艺、风味、OS 演示。交互录屏不是烘焙机实拍视频。

## 功能验收

|类别|范围|结果|
|---|---|---|
|单元与合约|Jest、v2 供应数据白名单、双端 SKU 对应、库存守恒、模拟取消、媒体完整性、CMS 重试|45 项与 14 项通过|
|真实隔离数据库|PostgreSQL 19.0、Prisma、Next CMS、独立编辑与发布账号。含并发写冲突、草稿隔离、下架、发布和回滚|45 项 HTTP 检查通过|
|真实 CMS 浏览器|390px 登录、季节豆单、历史 16 与草稿新增、发布、动态详情、下架、回滚|通过，见 atelier.log|
|六档 Chromium|导航、静态降级、筛选、对比首行定位、OS 预留与取消及发货、粉水比、规格、购物袋增减与刷新、盲盒、无写请求|通过，见 browser-tests.txt|
|合成边界条件|处理法补录、单品下架、减少动态不加载视频、库存售罄|通过。前一轮曾在 CMS 就绪前读取 7 项，已等待明确就绪信号，保留六项断言|
|未测|iOS Safari 原生、真实视频、42 图、真实人群现场性能、正式可售批次、真实订单与支付|不得以演示或空数据代替业务验收|

## 性能

本地独立 Node HTTP 静态导出、Chromium 新上下文、未模拟网速、未开启生产 CDN。数值单位 ms，取初始可见内容的 PerformanceObserver 记录。资源传输量不含 HTML，不能与真实用户第 75 百分位混用。

|宽度|独立采样 LCP|LCP 中位数|CLS|
|---|---|---|---|
|1440|1436、720、1004|1004|0|
|1280|1052|单次|0|
|1024|724|单次|0|
|768|780|单次|0|
|390|1300、732、724|732|0|
|320|508|单次|0|

[独立采样](isolated-timings.json) · [并行回归采样](timings.json)。并行截图时六档 LCP 1144–2464 ms。上轮 3b87938 并发采样 1280 与 1440 为 4000、3888 ms，已保留为性能风险。缩小 Logo 派生图后 1440 的独立加载资源传输量从约 951490 降至 780796 字节。仅有少量实验室样本，不保证实际网络耗时。

## 设计与数据边界

[评审与回退说明](DESIGN-REVIEW.md) · [素材清单](ASSET-MANIFEST.md) · [动效](MOTION.md) · [设计系统](DESIGN.md)。独立复核 89/100，未达到 90 分目标，未收到四张设计稿原件。构图与包装细节需在高清原片下再次比对。实际陈列七款和 19 个 SKU 的静态价格来自 OS 官方菜单，实时响应需与 SKU、单位、克数及价格匹配。历史档案中的六款有杯测词，处理法待 CMS 补录，不生成强度评分。OS 生产公开目录实测 503 CLOUD_STORAGE_REQUIRED，媒体接口 404。手动选购清单不扣库存、不创建订单、不收款。现有工作室图为概念设计。未切换线上域名，未写入正式 CMS、OS 或业务数据库。

## 托管预览实测

Chromium 通过临时授权链接打开 92ec8f4 部署，首页 200，作品七项，盲盒详情显示 18g×4 包，购物袋显示 19.90 元。[托管首屏](hosted-hero.jpg) · [访问与 API 检查](hosted.txt)。上一版公共 CMS 短暂报 503，复测恢复。本次对 GET 的网络错误及 502、503、504 增加一次有时间限制的重试，授权失败不重试。重试失败保留明确的 503，已覆盖合约测试。该改动不解决 OS 商品目录尚未开通的问题。

Vercel 查询确认 tbcoffeeos.com 仍是 dpl_6hCBHJzNZNMZcFBg6RJL3WiCFryv，app.tbcoffeeos.com 仍是 dpl_2fmCXNGC4Gmc4yN3LPaaetU3KXAe。上线需要素材与数据签收、管理站联调及用户最终确认。

候选提交两条 CI 均成功，[官网静态导出与合约](https://github.com/navyhnw-ux/coffee-beans-website/actions/runs/50829050161) · [管理站 lint、测试与构建](https://github.com/navyhnw-ux/coffee-beans-website/actions/runs/50829060864)。CHECKSUMS.sha256 可用于校验压缩包内文件。
