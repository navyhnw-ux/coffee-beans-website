# 三兄弟咖啡 · 2026-12-18 集成验收

四个候选独立审查。尚未合并、上线或开通收费。此前正式站、数据库、账号和 V1 回滚入口均保留。生产数据库恢复演练见 OS 仓库 docs/release/v1/evidence/production-archive-rehearsal-2026-12-14.md，日期早于本轮新增迁移。

| 模块 | 基线与候选 | 自动检查 | 部署及验收边界 |
|---|---|---|---|
| OS、iPad、微信 | [#33](https://github.com/navyhnw-ux/sanxiongdi-coffee/pull/33) 20b44c4。#28 701c867 → #30 ad31d5e → #31 d8eb38e → #32 cb09be0，再合入 f3d6093 | [集成 CI](https://github.com/navyhnw-ux/sanxiongdi-coffee/actions/runs/50254684402) 通过；[上版通过](https://github.com/navyhnw-ux/sanxiongdi-coffee/actions/runs/50253470091) | [分支预览](https://sanxiongdi-coffee-beta-git-codex-8f4d62-navyhnw-2080s-projects.vercel.app)，[Vercel 构建通过](https://vercel.com/navyhnw-2080s-projects/sanxiongdi-coffee-beta/4NSBqqAgdHeEPKdRXw3j3qYj3MWN)，可能要求登录。未发布网关和数据库 |
| Atelier 与 CMS | [#7](https://github.com/navyhnw-ux/coffee-beans-website/pull/7) f0732fd，基于 #4 bd72791 | [站点](https://github.com/navyhnw-ux/coffee-beans-website/actions/runs/50253745727)、[静态构建](https://github.com/navyhnw-ux/coffee-beans-website/actions/runs/50253720225) 通过 | 本地联调，正式站 https://tbcoffeeos.com 未变。cms.tbcoffeeos.com 本机解析失败，待核 DNS 和 TLS |
| 小红书工具箱 | [#6](https://github.com/navyhnw-ux/coffee-beans-website/pull/6) ad0c363，基于 #5 9da93de | [工具及微信构建](https://github.com/navyhnw-ux/coffee-beans-website/actions/runs/50253544969) 通过 | 离线候选，未提交平台审核 |
| 咖啡物语 | [#3](https://github.com/navyhnw-ux/three-brothers-coffee-story/pull/3) f5321ce，包含 V11 177f347 | [游戏 CI](https://github.com/navyhnw-ux/three-brothers-coffee-story/actions/runs/50254463198) 通过 | 本地 Web 和小红书包，未上架 |

## 通过范围

- OS 在 Node 22 下通过 110 文件 529 测试、类型检查、ESLint 零错误三警告。迁移清单 29 文件，执行了漂移与发布校验和检查。PGlite 验证同余额并发扣减、幂等、混合零价订单整单回滚和历史记录保留。新增用例使用隔离表，未在远端 RPC 执行。会员页 390 和 1440 像素 Chromium 拦截 API 验证跨工作室切换后仅向已确认目标提交。
- iPad 恢复锁定服务端订单号，阻止过期请求覆盖结算态。小程序 27 测试、H5 和微信构建通过，构建使用不可路由的占位 API。结算核对 SKU、数量、单价、行小计、运费、合计及可售库存。不能将此构建作为体验版上传。
- CMS 用临时 PostgreSQL 完成 44 项 HTTP 检查。390px Chromium 验证发布者登录、草稿 17 与公开 16 隔离、发布、动态详情、图库、日志、首页、下架、回滚。新增商品仅在测试库。验证脚本 scripts/check-cms.mjs 和 scripts/check-atelier.mjs。未核实正式域名缓存、真实价格与全部跨端链接。
- 工具箱 24 测试及 Chromium、WebKit 各 320、390、430、1440 模拟宽度。取消相册确认时宿主写入调用为零。ZIP 根目录仅 index.html、app.js、style.css、icon.svg，校验内容与 CRC。烘焙曲线、冲煮和风味算法沿用既有实现，专业校准未完成。
- 游戏 27 测试。390px 真实浏览器触控脚本运行称重、离开续玩、分拣、调出烘焙曲线、注水闷蒸、杯测选择和结算。杯测是基于游戏成绩的判断题。另验证六个视口、九张地图、猫咪、剧情、音效及模拟宿主存档恢复。游戏包仅四个运行文件，无嵌套压缩包。执行 npm ci、npm test、npm run build、npm run build -- --xhs、python3 scripts/release.py，按 .github/workflows/v12-qa.yml 回放。

## 下一步与现场清单

1. 运维先在新建隔离副本核对历史与备份恢复，审查 20261218081000_mp_order_positive_price.sql。先应用到隔离库再部署匹配网关和应用，验证历史零价订单可查询、混合订单失败且不扣库存。失败时停止推广并退回前一应用与网关，保留价格保护及新订单，禁止旧备份覆盖现库。
2. 用两家隔离工作室验证注册策略、邀请、登录、邮件、切换、越权拒绝、试用到期及管理员权限。记录同批采购、烘焙损耗、杯测放行、包装、销售出库和成本对账；两端争最后一袋，只允许一个订单扣库。断网重试和取消后核对流水。当前缺匹配此版本的隔离 Auth、PostgREST、网关及三端会话。
3. iPad 横屏验证手动称重、蓝牙秤归零、断连恢复、打印标签与扫码、关页重开、结算幂等和 PWA。微信开发者工具配置已授权 AppID 和测试 HTTPS 域名；核对 16 款 48 图、库存、扫码、配送、退款与售后，仅沙箱付款。记录设备型号、系统、批次、脱敏订单与前后余额。
4. 确认 CMS 独立域名解析和证书，预览验证编辑、发布、缓存刷新、旧版本回退、入口和移动端性能。回滚保留 V1 后台和原部署，内容走历史版本。未批准前不改域名。
5. 小红书真机测试拒绝授权、确认保存、分享取消、离线与存档升级，再提交审核。新包异常时恢复前一审核包并保留存档。不得用模拟 SDK 代替平台验收。
