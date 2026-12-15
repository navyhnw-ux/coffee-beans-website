# ATELIER 上线记录 · 2026-12-15

[正式官网](https://tbcoffeeos.com/) · [独立候选](https://tbcoffee-v2-atelier-review.vercel.app/) · [V1 内容后台](https://tbcoffee-website-v1-rc.vercel.app/cms) · [交接](https://github.com/navyhnw-ux/coffee-beans-website/pull/4#issuecomment-7717982600)

| 项目 | 核验结果 |
|---|---|
| 代码 | feat/website-v2，eb4ff65fd4de22ceb91d7c3a8e50b12fb31d7178，未合并 main |
| CI | [Gallery V2](https://github.com/navyhnw-ux/coffee-beans-website/actions/runs/49425210465) 和 [Website candidate](https://github.com/navyhnw-ux/coffee-beans-website/actions/runs/49425221916) 均通过 |
| V2 部署 | tbcoffee-v2-atelier-review，dpl_6hCBHJzNZNMZcFBg6RJL3WiCFryv，生产目标 READY，主域名实际流量已切换 |
| V1 后台与回滚 | tbcoffee-website-v1-rc，a8ddd38，dpl_4grtbyHFFfpFC6ijttqTmfjJrqKJ，保留 |
| app.tbcoffeeos.com | 切换前后均为 dpl_2913SDqEz4MXtyAwbvEnvt3ynM7R，匿名访问跳转登录并返回 200 |

## 部署与功能

修复 095d913 在 Vercel 出现的 NEXT_NO_ROUTES_MANIFEST。静态导出项目显式关闭服务端框架识别并指定 out，保留独立公开函数。复用了交接前本机未提交的首图预加载和响应式衍生图优化。未改 V1、数据库或收费服务。构建内置 lint 缺少本地依赖，独立执行 ESLint 为 0 错误、12 个警告。9 个 Node 合约测试通过。

独立候选与正式主域名分别通过下列在线测试。

- 首页、豆单、对比、实验室、模拟溯源、OS、合作、日志和 16 款详情共 24/24，状态码、标题、V2 标识和静态链接目标检查通过。48/48 WebP 与本地导出逐文件 SHA-256 一致。
- /cms 跳至 V1 独立 HTTPS 登录页，登录表单与脚本来源正常。两个公开数据入口返回 200 且禁止缓存，旧接口与 V1 发布内容一致。未知页面、未知豆款、V2 私有预览接口均为 404。www 对带参数子路径返回 308 到主域名，路径和查询参数保留。
- Chrome 390px 触控模拟通过首图滚动缩放、打开菜单、筛选 6 款拼配、商品三图、对比、OS 自动演示。模拟批次 TB-01 → TB-01-P01 → ORD-001，发货 1 袋后在库 2、预留 0、可售 2。演示不访问经营系统。
- 本地导出 320、390、768、1440px 交互回归通过。覆盖换豆重新放行、异常克重、包装、取消恢复库存、暂停重置、溯源、时间轴首尾、弹窗及方向键。模拟 400ms 延迟复测，首次选择拼配生效。5 张首页全页截图来自最终本地导出，开启减少动态效果，未见横向溢出。三段录屏来自同轮修复首次筛选时序前的本地构建，展示已加载后的操作。未用 iPhone 真机。

[320](320full.jpg) · [390](390full.jpg) · [430](430full.jpg) · [1440](1440full.jpg) · [1920](1920full.jpg) · [滚动](scroll.mp4) · [商品](beans.mp4) · [三端](os.mp4) · [素材需求](../round3/PHOTOGRAPHY.md)

## CMS 与边界

V1 后台原有已登录发布人员页面可见 12 月 14 日的发布、回滚审计。V1 匿名私有接口与预览均 401，缺少同源标记的空请求 403。切换后 /cms 跳到 V1 项目独立域名，旧主域名的登录 Cookie 不跨域复制。固定上游，仅请求公开发布数据，不将用户 Cookie 传给上游。V2 读取公开标题、描述、联系方式、豆名与风味，图片保留原映射。当前公开接口没有覆盖字段。浏览器模拟公开内容更新和清空后恢复默认值通过。

使用 V1 a8ddd38、全新本机 PostgreSQL 17 临时容器完成 27 项 CMS HTTP 验收，含编辑和发布登录、角色限制、冲突、草稿隔离、发布、回滚及审计。已移除临时容器。生产环境禁止写库，未执行会写入会话表的新登录、发布或回滚。未验证独立域名下新登录的会话 Cookie。无真实 HB P1 记录与同尺度杯测评分，沿用模拟标注及缺失说明。

## 域名与回退

主域名先通过 Vercel alias 切换。API 直接添加返回 409，随后通过 Vercel 控制台 Move Domain 完成持久迁移。V2 Production 已登记 tbcoffeeos.com，www.tbcoffeeos.com 保持 308 指向根域，两项均为 Valid Configuration。V1 仅保留独立域名与 cms。再次复测正式 24 页、48 图和 6 项接口与边界均通过，app 部署未变。参见 [Vercel 项目间迁移说明](https://vercel.com/docs/domains/working-with-domains/transfer-your-domain)。

cms.tbcoffeeos.com 的 Vercel 绑定在 V1，公共 DNS 返回 NXDOMAIN。需由 Spaceship 增加 cms CNAME 至 62cb64dd95e9b75d.vercel-dns-017.com. 后复测 TLS 与后台会话。当前使用独立项目域名维持后台访问。

重大故障时将 tbcoffeeos.com 的 alias 重新指向 dpl_4grtbyHFFfpFC6ijttqTmfjJrqKJ。再用 Move Domain 将主域与 www 登记移回 V1。保留 www 跳转和独立后台，复测首页、豆单、CMS 及公开数据，核对 app ID 不变。不得用数据库恢复替代应用回滚。恢复 V2 时重新核验 24 页、48 图及公开接口。

## 性能复测

同一 Mac Chrome，线上 HTTPS，分别新建无缓存上下文，每种视口交替测 4 次，load 后观察 2.6 秒，P75 取排序第 3 项。手机为 390×844 触控模拟，桌面 1440×900。对照使用第二轮独立域名，正式站使用主域名，不同时间与 CDN 首字节延迟会影响结果，改善不能全部归因于代码。[对照明细](prior.json) · [上线明细](live.json)

| 指标 | 第二轮 | 正式 V2 |
|---|---:|---:|
| 手机 LCP P75 | 2372 ms | 1396 ms |
| 桌面 LCP P75 | 2416 ms | 1196 ms |
| 手机 TTFB P75 | 1557 ms | 899 ms |
| 桌面 TTFB P75 | 1536 ms | 671 ms |
| 两视口 CLS | 0 | 0 |
| Lighthouse 12.8.2 手机模拟限速 LCP | 2215 ms | 3079 ms |
| Lighthouse TBT | 116 ms | 58 ms |
| Lighthouse 总传输 | 840032 B | 503172 B |

Lighthouse 同版本默认移动模拟各一次，独立候选另测 3060 ms。限速 LCP 有回退，未达 2500 ms，继续检查图片请求排队与首屏关键路径。实际用户 INP、跨地区网络与真机 Safari 尚无统计，TBT 不替代 INP。以上仅为实验室记录。
