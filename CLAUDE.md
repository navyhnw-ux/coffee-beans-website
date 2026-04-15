# Three Brothers Coffee - Claude Code 项目指南

## 项目概述

精品咖啡豆展示网站，包含前台展示、管理后台和微信小程序。

**技术栈**: Next.js 14 (App Router) + TypeScript + Tailwind CSS + Prisma + SQLite

## 快速开始

```bash
npm install           # 安装依赖
npm run db:push       # 初始化数据库
npm run db:seed       # 填充示例数据
npm run dev           # 启动开发服务器 → http://localhost:3000
```

## 项目结构

```
app/
├── page.tsx              # 首页
├── layout.tsx            # 根布局（字体、Header、Footer）
├── products/             # 产品页面
├── api/                  # API 路由
└── admin/                # 管理后台（需登录）
components/              # React 组件
lib/                     # 工具库
├── data.ts              # 数据访问层
├── auth.ts              # JWT 认证
├── cart.ts              # 购物车逻辑
├── reviews.ts           # 评论逻辑
├── rate-limit.ts        # 速率限制
├── validations.ts       # Zod 验证 schemas
└── prisma.ts            # Prisma 客户端
prisma/
├── schema.prisma        # 数据库模型
└── seed.ts              # 种子数据
miniapp/                 # Taro 微信小程序
```

## 数据模型

| 模型 | 说明 |
|------|------|
| Category | 产品分类（id, name, nameEn, sortOrder） |
| Product | 产品（slug, name, price, origin, flavor[], image） |
| Admin | 管理员（email, passwordHash） |
| Cart/CartItem | 购物车 |
| Review | 产品评论（rating 1-5, approved） |
| Subscription | 订阅留资 |

## 开发约定

### API 路由
- 位置: `app/api/`
- 返回格式: `{ success: boolean, data?: T, error?: string }`
- 错误处理: 使用 `NextResponse.json({ error: "message" }, { status: 400 })`

### 组件
- 位置: `components/`
- 命名: PascalCase（如 `ProductCard.tsx`）
- 样式: Tailwind CSS，使用项目配色变量

### 数据访问
- 所有数据库操作通过 `lib/data.ts` 函数
- 不要直接在组件中调用 `prisma.*`
- 使用 `toProduct()` 转换 flavor JSON

### 认证
- 管理后台使用 JWT (jose)
- Token 存储在 `admin_session` cookie
- 中间件保护 `/admin/*` 路由

### 安全
- 登录有速率限制（`lib/rate-limit.ts`）
- 文件上传验证 MIME + 魔数（`lib/file-validation.ts`）
- 输入验证使用 Zod（`lib/validations.ts`）

## 设计规范

**字体**: Fraunces（标题）+ DM Sans（正文）

**配色**:
- 背景: `#F9F6F0` (sand/奶油色)
- 主色: 烘焙度递进棕（light → espresso）
- 边框: `border-sand/80`

**Logo**: `/images/logo.png`，用于 Header 和 Footer

## 常用命令

```bash
npm run build            # 生产构建
npm run lint             # ESLint 检查
npm run db:push          # 同步数据库 schema
npx prisma studio        # 打开数据库 GUI
```

## 部署

推荐 Vercel 部署，配置环境变量：
- `DATABASE_URL` - 数据库连接
- `SESSION_SECRET` - JWT 密钥（≥32字符）
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` - 管理员账号

## 小程序

位于 `miniapp/`，使用 Taro 框架开发微信小程序。

```bash
cd miniapp
npm install
npm run dev:weapp        # 开发模式
npm run build:weapp      # 生产构建
```

## 注意事项

<important if="修改产品相关代码">
Product 的 `flavor` 字段在数据库中是 JSON 字符串，需要通过 `toProduct()` 转换为数组。
</important>

<important if="添加新的管理后台页面">
所有 `/admin/*` 页面都会被 middleware 拦截验证 JWT，新增页面无需额外处理认证。
</important>

<important if="修改数据库 schema">
修改 `prisma/schema.prisma` 后必须运行 `npm run db:push` 同步数据库。
</important>
