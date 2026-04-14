# Three Brothers Coffee 精品咖啡豆网站

一个 Next.js 14 全栈咖啡豆展示网站，包含管理后台和微信小程序。

## 技术栈

- **框架**: Next.js 14 (App Router)
- **前端**: React 18, TypeScript, Tailwind CSS
- **数据库**: SQLite (Prisma ORM)
- **认证**: JWT (jose)
- **验证**: Zod

## 功能特性

### 前台功能
- 产品展示与分类浏览
- 产品搜索与筛选
- 购物车系统
- 产品评价系统
- 响应式设计

### 管理后台
- 安全登录（速率限制）
- 产品管理
- 分类管理
- 订阅管理
- 评论审核

### 安全特性
- 登录速率限制（防暴力破解）
- 文件上传验证（MIME类型 + 魔数检测）
- Zod 输入验证
- 安全响应头

## 本地开发

```bash
# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 设置 SESSION_SECRET

# 初始化数据库
npm run db:push
npm run db:seed

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000

## Vercel 部署

### 方法一：一键部署

1. Fork 此仓库到你的 GitHub

2. 在 Vercel 创建新项目：
   - 导入你的 GitHub 仓库
   - Framework Preset: Next.js

3. 配置环境变量：
   ```
   DATABASE_URL=file:./prisma/dev.db
   SESSION_SECRET=你的随机密钥至少32字符
   ADMIN_EMAIL=你的管理员邮箱
   ADMIN_PASSWORD=你的管理员密码
   ```

4. 点击部署！

### 方法二：使用 Vercel CLI

```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录
vercel login

# 部署
vercel
```

### 重要提示：数据库配置

Vercel 免费版使用 SQLite 的限制：
- 文件系统是只读的，除了 `/tmp` 目录
- 每次部署会重置数据

**推荐方案**：
1. **Vercel Postgres**（免费额度，推荐）
2. **Supabase**（免费 500MB）
3. **PlanetScale**（免费 5GB）
4. **Neon**（免费 512MB Postgres）

如需切换到 Postgres，修改 `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

## 项目结构

```
├── app/                 # Next.js App Router
│   ├── api/            # API 路由
│   ├── admin/          # 管理后台页面
│   └── products/       # 产品页面
├── components/         # React 组件
├── lib/               # 工具库
│   ├── auth.ts        # 认证
│   ├── data.ts        # 数据访问
│   ├── cart.ts        # 购物车
│   ├── reviews.ts     # 评论
│   ├── rate-limit.ts  # 速率限制
│   └── validations.ts # Zod schemas
├── prisma/            # 数据库
└── public/            # 静态资源
```

## 微信小程序

项目包含 Taro 开发的微信小程序，位于 `miniapp/` 目录。

## 设计说明

- 字体：**Fraunces**（标题）+ **DM Sans**（正文）
- 配色：奶油底 `#F9F6F0`，烘焙度递进棕，品牌 Logo 贯穿首屏与页脚

## License

MIT
