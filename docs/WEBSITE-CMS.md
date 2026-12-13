# 官网 V3 内容后台

在官网审查实例访问 `/cms`。已有商店后台 `/admin` 和平台运营后台各自使用原有权限体系。官网编辑员可保存草稿并预览。发布人员还可以发布当前草稿和回滚至以前发布的版本。

## 隔离实例首次配置

1. 创建本地或专用审查 PostgreSQL，使用项目环境变量配置 `CMS_DATABASE_URL`。此变量独立于商店使用的 `DATABASE_URL`。未配置 CMS 数据库时，V3 继续显示随版本交付的默认内容。
2. 对专用 CMS 数据库执行 `prisma/cms/001-initial.sql`。该文件只创建 CMS 表，需在空 CMS 数据库执行一次。部署运行账号需能读取并更新 CMS 应用表。
3. 运行 `npm ci` 生成 Prisma Client。用安全交互输入创建首个发布账号。示例邮箱需替换为真实邮箱。

   ```bash
   read -rs -p 'CMS password: ' cms_bootstrap_password
   printf '%s\n' "$cms_bootstrap_password" | npm run cms:create-editor -- publisher@example.invalid publisher
   unset cms_bootstrap_password
   ```

   密码至少 14 字符且不超过 72 个 UTF-8 字节。命令仅持久化 bcrypt 密码哈希。同一命令的最后参数改为 `editor` 可创建编辑账号。通过安全渠道交付初始密码。设置 `CmsEditor.disabledAt` 可立即停用会话。
4. `npm run dev` 或 `npm run build` 会将 V3 构建到 `/v3/`。独立静态图集也可继续由 `brand-preview/build-preview.mjs` 生成。旧版仍可访问 `/gallery/index.html`。只有 Next.js 审查实例提供 CMS 登录和编辑接口。正式部署应通过 HTTPS 提供服务。

## 编辑与发布

- 首页可编辑主标题、简介和首图。OS 页可编辑标题、简介及三端演示说明。
- CMS 沿用豆单的 16 个稳定豆款 ID。可以更新每个豆款的名称、历史风味和包装、熟豆、杯测的图片地址。图片接受已有的 `assets/` 相对路径或 HTTPS 地址。
- 导航可改显示名称。联系邮箱、微信或小红书的地址为空时隐藏链接。
- 保存后可在实际 V3 页面预览。未登录的访问者只会看到发布内容。发布和回滚均原子更新同一内容指针，并记录执行者、版本和操作时间。
- 编辑和发布操作使用版本号检查并发冲突。若同版本已有更新，重新读取后再提交。回滚仅移动发布指针，保留当前草稿。
- 发布前使用预览检查外部图片、链接及文案。

## 验收

使用空的专用验收数据库运行迁移，按上述步骤创建 `editor@example.invalid` 和 `publisher@example.invalid`。让开发实例连接该数据库，然后运行以下脚本。密码文件应位于工作树外并限制访问权限。

```bash
node scripts/check-cms.mjs http://127.0.0.1:3000 /path/to/editor-password /path/to/publisher-password
```

验收包括独立登录、草稿访问控制、编辑人员发布和回滚越权验证、无效图片 URL、并发保存、发布可见性和审计。脚本仅接受回环地址，会提交合成内容，最终回滚到 V3 默认内容。

Coffee OS 入驻申请入口默认走咨询。核验目标 Auth V3 已获准上线后，可通过 CMS 草稿开启“显示 Coffee OS 入驻申请入口”，在软件会员页预览后发布。已发布的配置使用官方固定地址进入注册与个人中心，仍须经过邮件验证和平台审核。撤回可恢复关闭该选项的发布版本。

### V1.0 入驻入口验收（隔离环境）

- 实际隔离 PostgreSQL 与 CMS HTTP 验收通过 27 项，覆盖角色、编辑冲突、草稿与发布隔离、发布、回滚、退出及会话撤销。
- Chromium 确认默认咨询入口、登录后的草稿预览及发布后的注册链接。回滚后恢复默认咨询。浏览器验证的是链接和 CMS 状态，正式域名的申请流程另见 Coffee OS RC 验收。
- ESLint、TypeScript 检查通过，Jest 通过 5 套件共 44 项。
- 使用独立商品库、CMS 测试数据库和临时会话密钥运行正式构建，24 个静态页面全部生成。启动正式构建后，软件会员、三端演示及 CMS 的隔离预览均返回 HTTP 200。
