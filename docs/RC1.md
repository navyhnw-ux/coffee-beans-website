# Coffee & Craft RC1 · 发布闸门

## 设计档案
PR #8 的 96a3cbc 是源码，证据属于独立提交 132c1536b8339d91bdce7aae585b7f57b13c1406，不能从源码分支的同名路径读取。匿名逐件下载 66 份文件并匹配 SHA256，包含 44 张 JPEG 和录屏。另提供 [离线包](https://raw.githubusercontent.com/navyhnw-ux/coffee-beans-website/evidence/coffee-craft-rc1/docs/rc1/Coffee-Craft-Review02.zip)。

Banana 原稿尚未取得。保留四个原稿登记位，依次为 OS 深绿专题、七款作品集、首页、移动端。收到后在授权范围内核对原件哈希与使用许可，禁止将成品截图充当原稿。

素材版本见 [清单](../ASSET-MANIFEST.md)。v2/app/season.ts 将 OS productId 映射到网站档案，v2/app/menu.json 与 OS MENU_PRODUCTS 七款十九规格逐条相等。未经签收的 42 张图和标签不替换。首页视频留用 heroVideo。CMS 可编辑档案图文及带规格的参考价，正式 SKU 售价由 OS 管理，未打通 CMS 向 OS 的审批调价，不允许静态覆盖库存或实际成交价。

## 技术验收与生产变更顺序
1. 生产 Supabase 返回 33 条历史记录，最后为 20261213012704 atomic_counter_stock。Staging 44 条，最后为 20261221034921 stripe_billing。时间戳存在重命名，不得按数量差执行迁移。正式项目无边缘函数，Staging 有 mp-gateway 和 mp-gateway-v12。生产目录 503。见 [网关配置、鉴权、映射及回退](OS-CATALOG-PREFLIGHT.md)。
2. 当前连接不提供生产备份下载或恢复权限。须取得受控备份入口、最新快照、加密逻辑导出及角色授权记录，独立空环境恢复并比对 Auth 关联、工作室、库存、订单、RLS 与迁移校验值。CMS 已有 [本地隔离恢复演练](WEBSITE-CMS.md)，不能替代 OS 备份。批准前不得执行生产变更。
3. OS 隔离测试 17 个文件 87 项通过，包括 PGlite 预留、最后一袋、取消、发货和会话撤销。未验证托管边缘函数端到端。先在隔离项目确认正式同构网关、授权、真实店铺归属、批次放行及映射。分别核对 Web、微信、iPad 的查询、预留、取消、扣减和账本，再审生产执行单。禁止写入生产测试单。
4. 发布前签收实拍与联系方式，完成手机 Safari 和微信扫码真机、生产 CMS 角色发布回退、支付关闭复核。保留原官网部署 dpl_6hCBHJzNZNMZcFBg6RJL3WiCFryv。批准后用正式环境重新构建，核对域名、证书、分享图和只读健康检查后再切换官网。5、15、60 分钟验证错误率与公开读取。异常恢复旧部署和旧发布指针，不覆盖有新增业务的数据库。OS 域名及支付独立冻结。
