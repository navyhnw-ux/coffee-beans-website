# 官网商品接入复核 · DESIGN REVIEW 02

正式 OS 仍是 ba65771。只读 GET /api/mp/v1/catalog/products 返回 503 CLOUD_STORAGE_REQUIRED，/api/mp/v1/catalog/media 返回 404。官网 /api/retail 返回选品辅助信息，其 HTTP 200 不代表上游可售。若服务不可用，catalogStatus 为 unavailable，前端明确提示待确认。价格仅采用已审菜单的静态零售价，不代替实际库存或交易。

## 定位

- 按该版本 src/services/mp/consumer-backend.ts 和 src/domain/mp/hosted-gateway.ts，未解析到精确匹配的云端网关时即拒绝消费端请求。Vercel 项目可见的 MP_CLOUD_GATEWAY_URL 仅配置在 Preview，正式目标缺失。NEXT_PUBLIC_SUPABASE_URL 键存在。只检查配置元数据，未提取密钥。
- 正式 Supabase 无已部署的 mp-gateway。Staging 有 mp-gateway 和 mp-gateway-v12。生产仅允许对应生产项目 HTTPS 源及 /functions/v1/mp-gateway 路径，不能复用测试网关或设置 MP_QA_* 测试凭据。
- scripts/check-os-catalog.sql 只查数量和权限。授权可见的正式库中，营业店铺、启用映射、菜单 SKU、菜单商品、可见 SKU 分别为 0、0、0、0、0。Staging 分别为 0、0、1、1、0。两库相关三表均开启 RLS。目录 RPC 仅 service_role 有执行权限，anon 及 authenticated 均无。官网不持有服务角色密钥。

## 修复及回退顺序

1. OS 管理方确认正式工作室、店铺及货品归属，核对七款十九规格的单价、单位、重量及绑定。先在隔离环境验证批准版本的网关、店铺及映射。逐条确认工作室、Owner 和 SKU 关联。无已放行且扣除预留后仍有余量的批次时，不得显示可售。
2. 授权变更窗口内，备份并预演后才可在生产部署正式网关、审核正式菜单和启用映射。网关凭据仅留服务端，Vercel OS 正式环境精确绑定该网关。官网环境不接收生产数据库连接。验证公共目录、详情、媒体、错误价格、未知 SKU、售罄与跨工作室拒绝。运营方签收价格库存之前不开放官网下单。
3. 任一失败先停止开放商品，回退应用和上次已审配置。保留记录和预留，禁止重放订单、清空业务数据或切换到本地模拟库存。此轮未执行任何正式环境变更。
