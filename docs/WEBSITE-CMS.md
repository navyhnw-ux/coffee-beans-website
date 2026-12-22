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

## 第二轮发布闸门与恢复

1. 核对官网管理站的项目、分支、数据库名、TLS 和角色。正式与 Preview 隔离。只在空库由独立迁移角色按校验清单执行 prisma/cms/001-initial.sql。已存在六表的库先比对结构，部分安装或结构漂移立即停止。此轮不增加表。禁止将管理员、表所有者或迁移连接作为应用连接。
2. 运维方单独创建不继承其他权限的专用登录。在独立 CMS 数据库用所有者执行 `psql -X -v cms_role=目标登录名 -f prisma/cms/runtime-grants.psql`。模板只增授需要的权限，不能清理历史授权。核实无多余角色成员资格、SET ROLE 路径、跨业务表或函数权限。通过受控引导工具创建 publisher 和 editor。切换为应用连接，执行 `psql -X -v ON_ERROR_STOP=1 -f scripts/check-cms-release.sql`，检查表权限、发布指针、审计和有效发布者。失败不切换。发布和回滚由服务端检查 publisher，编辑仅可保存，浏览器不持数据库凭证。
3. 暂停 CMS 写入，记录版本号、发布指针、部署 ID 和时间。使用受限直连备份账号、受保护的 PGSERVICE 配置和 0600 的 PGPASSFILE。PG 客户端版本不得低于服务端。下列命令以独立 CMS 库为前提，在私有工作目录执行。按组织密钥管理要求预先核验收件人指纹，私钥分开托管，保留至少一个已验证回退点。另存角色定义、授权清单和引用的媒体版本，凭证单独保管。会话和登录限流数据不恢复。

```bash
set -euo pipefail
umask 077
PGSERVICE=cms_backup pg_dump -Fc --no-acl --no-owner \
  --table='public."Cms"*' --exclude-table-data='public."CmsSession"' \
  --exclude-table-data='public."CmsLoginWindow"' |
  gpg --encrypt --recipient "$CMS_RECOVERY_FINGERPRINT" -o cms.dump.gpg
sha256sum cms.dump.gpg > cms.sha256
sha256sum -c cms.sha256
# 核对 cms_restore 仅指向新建的、隔离的空数据库
gpg --decrypt cms.dump.gpg | pg_restore --dbname='service=cms_restore' \
  --no-owner --no-acl --single-transaction --exit-on-error
```

4. 在恢复库重新授权，使用运行身份执行只读检查。对账号、版本、状态、审计四表分别按主键排序 COPY 到受保护管道，比较行数和 SHA-256，确认会话及登录窗口为空。使用独立测试账号检查匿名拒绝、编辑无权发布、并发版本冲突、发布与回滚，不将正式内容或哈希写入仓库。验收未通过前不得升级。
5. 内容异常由 publisher 回退至已发布版本并验证匿名读取；应用异常先切回旧部署。权限异常先禁用受影响登录及撤销会话。确需数据库恢复时先保全新写入，在隔离库恢复并核对差异，批准后切换应用连接，保留旧库只读。禁止向运行库直接覆盖恢复。检查 5、15、60 分钟的 401/403、5xx、版本一致性和素材可用性。

本轮仅在本地 PostgreSQL 19 空库演练。受限账号通过 45 项 HTTP 测试，所有者连接被预检拒绝。使用一次性 AES256 对称密钥演练加密归档与独立空库恢复，四表一致，恢复版本 12、5 条修订、12 条审计、2 个合成账号。未验证正式 Neon 备份权限、生产收件人密钥或生产恢复能力。
