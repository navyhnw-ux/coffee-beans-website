# 咖啡豆商品展示网站 — 需求与架构规划

## 一、业务目标

- 展示约 8 款咖啡豆（后续可扩展）
- 支持品类/单品浏览、搜索、详情查看
- 为后续增加商品、甚至购物/订单预留扩展空间

---

## 二、功能模块总览

### 2.1 前端模块

| 模块 | 功能说明 | 优先级 |
|------|----------|--------|
| **首页** | 轮播/精选、品类入口、推荐单品 | P0 |
| **商品列表** | 按品类筛选、排序、分页、搜索 | P0 |
| **商品详情** | 名称、描述、价格、规格、图片、产地/风味等 | P0 |
| **品类/分类** | 树形或扁平分类，支持后续新增品类 | P0 |
| **搜索** | 关键词搜索（名称、描述、标签） | P0 |
| **响应式布局** | 适配手机、平板、桌面 | P0 |
| **后台管理入口** | 仅管理员可访问的登录与入口 | P1 |
| **后台-商品管理** | 增删改查、上下架、排序 | P1 |
| **后台-分类管理** | 新增/编辑/删除分类 | P1 |
| **后台-图片/媒体** | 上传商品图、管理图片 | P1 |
| **购物车（可选）** | 加购、数量、去结算 | P2 |
| **用户中心（可选）** | 收藏、订单记录 | P2 |

### 2.2 后端模块

| 模块 | 功能说明 | 优先级 |
|------|----------|--------|
| **商品 API** | 列表、详情、按分类/关键词查询、分页 | P0 |
| **分类 API** | 分类树/列表、单个分类信息 | P0 |
| **搜索 API** | 关键词搜索、可选筛选条件 | P0 |
| **图片/静态资源** | 图片上传、存储、CDN 或本地访问 | P0 |
| **管理后台 API** | 需登录鉴权 | P1 |
| **认证 API** | 管理员登录、Token/会话 | P1 |
| **商品管理 CRUD** | 创建、更新、删除、上下架 | P1 |
| **分类管理 CRUD** | 分类的增删改 | P1 |
| **订单 API（可选）** | 下单、订单列表、状态变更 | P2 |

### 2.3 数据库模块

| 实体/表 | 用途 | 说明 |
|---------|------|------|
| **商品表 (products)** | 存储每款咖啡豆 | 名称、描述、价格、规格、图片 URL、分类 ID、排序、上下架、创建/更新时间 |
| **分类表 (categories)** | 品类/分类 | 名称、父级 ID（可做多级）、排序、图标/图片 |
| **管理员表 (admins)** | 后台登录 | 账号、密码（加密）、昵称等 |
| **订单表（可选）** | 若做下单功能 | 用户信息、商品快照、金额、状态、时间 |
| **订单明细表（可选）** | 订单与商品多对多 | 商品 ID、数量、单价 |

**扩展预留：**  
- 标签/风味表（如：果香、坚果）  
- 库存表（若需要库存扣减）  
- 用户表（若做注册/登录）

---

## 三、技术框架建议

### 方案 A：全栈一体（推荐，上手快）

- **框架：** Next.js 14+（App Router）
- **前端：** React + TypeScript + Tailwind CSS
- **后端：** Next.js API Routes 或 Server Actions
- **数据库：** SQLite（开发） + Prisma ORM，上线可改为 PostgreSQL/MySQL
- **图片：** 本地 `public` 或云存储（如 Vercel Blob / 阿里云 OSS）
- **部署：** Vercel 一键部署

**优点：** 一个项目搞定前后端，SEO 友好，部署简单，适合 8 款商品及后续扩展。

### 方案 B：前后端分离

- **前端：** React + Vite + TypeScript + Tailwind
- **后端：** Node.js (Express 或 Fastify) 或 Python (FastAPI)
- **数据库：** PostgreSQL + Prisma / TypeORM 或 SQLAlchemy
- **部署：** 前端 Vercel/Netlify，后端 Railway/Render/自建

**优点：** 前后端团队可并行，接口清晰；适合后续做 App 或多端复用。

### 方案 C：极简静态站（仅展示、无后台）

- **框架：** Astro 或 Next.js 静态导出
- **数据：** 本地 JSON/MDX 或 CMS（如 Strapi/Notion）
- **部署：** 静态托管即可

**优点：** 成本低、速度快；改商品需改数据或通过 CMS，无自建后台。

---

## 四、推荐技术栈（按方案 A）

```
前端：Next.js 14 + TypeScript + Tailwind CSS
后端：Next.js API Routes / Server Actions
ORM：Prisma
数据库：开发 SQLite，生产 PostgreSQL
图片：先存 public/upload，后续可接云存储
认证：NextAuth.js 或简单 JWT（仅管理员）
```

---

## 五、数据库表结构草案（Prisma）

```prisma
model Category {
  id        String    @id @default(cuid())
  name      String    // 分类名，如 "单品豆"
  slug      String    @unique  // 用于 URL，如 "single-origin"
  parentId  String?   // 可选：父分类，做多级
  sortOrder Int       @default(0)
  products  Product[]
}

model Product {
  id          String   @id @default(cuid())
  name        String   // 商品名
  slug        String   @unique
  description String?  // 富文本或纯文本
  price       Decimal  // 价格
  unit        String   @default("袋")  // 规格：袋/盒
  imageUrls   String[] // 主图 + 多图
  categoryId  String
  category    Category @relation(fields: [categoryId], references: [id])
  sortOrder   Int      @default(0)
  published   Boolean  @default(true)
  createdAt   DateTime @updatedAt
  updatedAt   DateTime @updatedAt
  // 可扩展：origin, flavor, weight 等
}

model Admin {
  id       String   @id @default(cuid())
  email    String   @unique
  password String   // bcrypt 哈希
  name     String?
}
```

---

## 六、您需要配合的内容

### 6.1 内容与素材

1. **商品信息（每款）**
   - 中文名称、英文名（可选）
   - 一句话简介 / 详细描述
   - 价格、规格（如 200g/袋）
   - 产地、风味、处理法等（若有）
2. **图片**
   - 每款至少 1 张主图（建议统一尺寸，如 800×800）
   - 如需多图，请按「主图 + 细节图」整理好命名
3. **分类**
   - 当前 8 款希望如何归类（如：按产地、按烘焙度、按风味）
   - 分类名称列表（后续新增品类时也可沿用）

### 6.2 需求确认

请确认或补充：

- [ ] 是否必须做 **后台管理**（自己增删改商品/分类）？  
  - 若是，只需一个管理员账号即可，可先不做注册。
- [ ] 是否要 **购物车 + 下单**？  
  - 若需要，要明确：仅留联系方式，还是对接支付（微信/支付宝/对公）。
- [ ] **域名与部署**：是否有已有域名？计划用 Vercel / 国内云 / 自建？
- [ ] **风格参考**：是否有喜欢的咖啡/电商网站或配色（如偏暖色、极简、偏专业）。

### 6.3 协作方式建议

1. **第一阶段（展示站）**  
   - 您提供：8 款商品 Excel/文档 + 图片文件夹 + 分类列表。  
   - 我方可：搭好 Next.js + Prisma + 基础 UI，把 8 款数据导入并展示（列表+详情+分类+搜索）。
2. **第二阶段（可扩展）**  
   - 若需要后台：加管理员登录 + 商品/分类 CRUD + 简单图片上传。  
   - 若需要购物车/订单：再加订单表与下单流程。
3. **迭代**  
   - 新增品类时：在后台加分类、加商品即可；若暂无后台，可暂时用脚本或直接改数据库/JSON 导入。

---

## 七、目录结构建议（Next.js 方案）

```
coffee-beans-website/
├── app/
│   ├── page.tsx              # 首页
│   ├── layout.tsx
│   ├── products/
│   │   ├── page.tsx           # 商品列表
│   │   └── [slug]/page.tsx    # 商品详情
│   ├── categories/
│   │   └── [slug]/page.tsx    # 分类页
│   ├── search/page.tsx
│   ├── api/                   # 后端 API
│   │   ├── products/
│   │   ├── categories/
│   │   └── auth/
│   └── admin/                 # 后台（需登录）
│       ├── layout.tsx
│       ├── products/
│       └── categories/
├── components/
├── lib/
│   ├── prisma.ts
│   └── auth.ts
├── prisma/
│   └── schema.prisma
├── public/
│   └── uploads/               # 商品图片
└── PLAN.md                   # 本文档
```

---

## 八、总结

- **功能：** 前端（首页、列表、详情、分类、搜索、可选后台与购物车）+ 后端（商品/分类/搜索/管理/认证）+ 数据库（商品、分类、管理员，可选订单）。
- **框架：** 推荐 Next.js 全栈方案，数据库用 Prisma + SQLite/PostgreSQL，便于后续加品类和功能。
- **您的配合：** 提供 8 款商品信息与图片、分类方式、是否要后台与是否要下单，以及风格/部署偏好；之后可按阶段实现：先展示站 → 再后台 → 再订单（如需要）。

确认上述需求和方案后，可以从「搭建项目 + 导入 8 款数据」开始落地。
