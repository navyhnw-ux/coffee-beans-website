# 微信云开发：前后端部署指南（配合本仓库 Taro 小程序）

本文说明如何用**微信小程序云开发**（腾讯云开发 / CloudBase）承载「豆单」类只读接口，替代当前 `http(s) + Next /api/mp` 的方式。  
**前提**：已注册微信小程序，并在公众平台完成基础信息配置。

---

## 〇、本仓库已接好的「云数据」开关

1. **云函数**（在 `miniapp/cloudfunctions/`）  
   - **`mp`**：前台只读（分类、列表、详情），读集合 `categories` / `products`。  
   - **`admin`**：店员登录 + 分类/商品 CRUD，读写字段与 Next 版一致；登录签发 **JWT**，需在云函数环境变量中配置 **`SESSION_SECRET`**（可与 Next `.env` 相同，便于迁移；纯云部署也可单独设一串随机密钥）。

2. **小程序端切换**  
   - 在 `miniapp/.env.development` / `.env.production` 填写 **`TARO_APP_CLOUD_ENV=你的云环境ID`** 后重新 `npm run build` / `npm run dev`。  
   - `src/app.tsx` 会 **`Taro.cloud.init`**；`getJSON` 与 `admin-api` 自动改走 **`callFunction`**，**不再请求** `TARO_APP_API_BASE` 上的 Next API。  
   - 不配 `TARO_APP_CLOUD_ENV` 时行为与从前一致（仍连 Next）。

3. **从本机数据库导出种子**  
   - 仓库根目录：`npm run export:cloud-seed`  
   - 生成 **`miniapp/cloud-seed/categories.json`、`products.json`、`admins.json`**（目录已在 `miniapp/.gitignore` 忽略 json，含密码哈希勿提交）。  
   - 在云开发控制台 → 数据库新建集合 **`categories`、`products`、`admins`**，再分别 **导入** 对应 JSON（数组格式）。

4. **部署顺序建议**  
   导入数据 → 上传并部署 **`mp`**、**`admin`**（**admin** 勾选「云端安装依赖」）→ 配置 **admin** 的 **`SESSION_SECRET`** → 小程序 `.env` 写入 **`TARO_APP_CLOUD_ENV`** → 重新编译小程序。

5. **不想本机跑 Next（`npm run dev`）**  
   只要按上文完成云数据库 + 云函数 + 小程序里 **`TARO_APP_CLOUD_ENV`**，前台与店员后台都走 **`callFunction`**，**不需要**在电脑上常驻 Next。  
   `npm run export:cloud-seed` 仅在「从本机 Prisma 库迁一份初始数据」时跑一次即可；若没有旧库，可在控制台手工建集合与文档。  
   发版构建 `npm run build:release`：若 `.env.production` 里已填 **`TARO_APP_CLOUD_ENV`**，脚本**不再强制**校验 **`TARO_APP_API_BASE`** 为 https。  
   **图片**：纯云时商品 `image` 请用 **完整 https** 或云存储 **`cloud://`**；相对路径 `/uploads/...` 在未配站点根 URL 时无法在真机正确解析。

---

## 一、架构说明（部署前心里要有数）

| 部分 | 云开发里放什么 | 你现在的仓库里是什么 |
|------|----------------|----------------------|
| **小程序前端** | 仍是 Taro 编译出的 `dist/`，上传到微信 | `miniapp/` |
| **接口** | **云函数**（Node），内联访问云数据库 | 目前是 Next `app/api/mp/*` |
| **数据** | **云数据库**（文档型，集合 ≈ 表） | Prisma + SQLite（本地） |
| **图片** | 建议 **云存储** + `fileID` 或 **https 外链**（你现有 `image` 字段已是 URL 也可继续用外链） | `public/uploads` 或外链 |
| **管理后台（小程序内）** | 云函数 **`admin`** + 同上云数据库 | 已写在 `miniapp/src/pages/admin/*` |
| **管理后台（网页）** | 仍可用 Next **`/admin`**（与云库并存时需自行同步数据） | 同仓库 Next |

云开发模式下，**用户手机不访问你的 Next 域名**，因此不必在小程序后台配置「request 合法域名」来访问自建 API（但若商品图仍是第三方 http 图床，仍要满足小程序域名与 https 规则）。

---

## 二、在微信侧开通云开发

1. 打开 **微信开发者工具**，导入项目目录选 **`miniapp/`**（不是只选 `dist/`，见下文「目录约定」）。
2. 点击工具栏 **云开发** → 按提示开通（同意协议、选择套餐，个人/企业按实际填写）。
3. 创建一个环境，例如：
   - `dev`：日常调试  
   - `prod`：正式上线（可后续再建，先一个也可）
4. 记录 **环境 ID**（形如 `xxx-xxx`），后面云函数与小程序初始化都要用。

---

## 三、目录约定（避免云函数找不到）

推荐以 **`miniapp/` 作为微信开发者工具打开的根目录**：

- `project.config.json` 里已配置 `miniprogramRoot: "dist/"`，表示小程序页面代码在 `dist/`。
- 云函数放在 **`miniapp/cloudfunctions/`**（与 `dist` 同级，**不要**放进 `dist`）。
- `project.config.json` 增加云函数根目录（见下一节示例）。

这样：**Taro 负责编译 `src` → `dist`**；**云函数独立在 `cloudfunctions/`，在开发者工具里右键上传部署**。

---

## 四、配置 `project.config.json`（云函数根目录）

在 `miniapp/project.config.json` 中增加（注意 JSON 里逗号）：

```json
{
  "miniprogramRoot": "dist/",
  "cloudfunctionRoot": "cloudfunctions/",
  ...
}
```

保存后，在开发者工具中应能看到 `cloudfunctions` 目录；若没有，可手动新建文件夹。

---

## 五、云数据库设计（对齐当前 Prisma 模型）

在云开发控制台 → **数据库**，新建集合（Collection）：

### 5.1 集合 `categories`

| 字段 | 类型 | 说明 |
|------|------|------|
| `_id` | 自动生成 | 可与业务 `id` 相同或另存 |
| `id` | string | 与现有一致，如 `light` / `medium` / `dark` |
| `name` | string | 中文名 |
| `nameEn` | string | 英文名 |
| `sortOrder` | number | 排序，越小越靠前 |

**索引**：`id` 唯一（可选，便于按 id 查）。

### 5.2 集合 `products`

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | string | 与 Prisma `id` 一致（cuid） |
| `slug` | string | 唯一 |
| `name` | string | |
| `intro` | string | 可空 |
| `price` | number | |
| `spec` | string | |
| `origin` | string | |
| `flavor` | array | 字符串数组，如 `["柑橘","焦糖"]` |
| `categoryId` | string | 关联 `categories.id` |
| `image` | string | **完整 https** 或云存储 `cloud://` |
| `sortOrder` | number | |
| `published` | bool | 建议显式填写；未填写的记录在云函数里**视同上架**（与 Next 默认一致）。仅当 **`published` 为 `false`** 时前台隐藏。 |

**索引建议**：

- `slug`：**唯一**
- `categoryId` + `published`：列表筛选

### 5.3 权限（安全）

- **不要**把 `products` / `categories` 设为「所有用户可读、可写」。
- 推荐：**仅创建者可读写** 或 **自定义规则**，前台只通过 **云函数** 读数据；云函数使用服务端 SDK，权限更高。

控制台 → 集合 → **权限设置** 按上述原则收紧。

---

## 六、云函数实现（后端）

### 6.1 创建云函数 `mp`

路径：`miniapp/cloudfunctions/mp/`

在开发者工具：右键 `cloudfunctions` → **新建 Node.js 云函数**，命名为 `mp`。

### 6.2 依赖

在云函数目录执行（或用开发者工具「在终端中打开」）：

```bash
cd cloudfunctions/mp
npm install wx-server-sdk
```

### 6.3 示例 `index.js`（与现有小程序 `code/data/message` 对齐）

```javascript
const cloud = require("wx-server-sdk");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

function ok(data, message = "ok") {
  return { code: 0, data, message };
}
function fail(code, message) {
  return { code, data: null, message };
}

exports.main = async (event) => {
  const { action, category, limit, slug } = event || {};

  try {
    if (action === "categories") {
      const { data } = await db
        .collection("categories")
        .orderBy("sortOrder", "asc")
        .get();
      const list = data.map((doc) => ({
        id: doc.id,
        name: doc.name,
        nameEn: doc.nameEn,
        sortOrder: doc.sortOrder ?? 0,
      }));
      return ok(list);
    }

    if (action === "products") {
      let query = { published: true };
      if (category) {
        query.categoryId = category;
      }
      let q = db.collection("products").where(query).orderBy("sortOrder", "asc");
      const { data } = await q.get();
      let list = data.map(serializeListItem);
      if (limit != null && limit !== "") {
        const n = Math.min(Math.max(parseInt(limit, 10) || 0, 0), 50);
        if (n > 0) list = list.slice(0, n);
      }
      return ok(list);
    }

    if (action === "product") {
      if (!slug) return fail(40001, "缺少 slug");
      const { data } = await db
        .collection("products")
        .where({ slug, published: true })
        .limit(1)
        .get();
      if (!data.length) return fail(40401, "商品不存在或已下架");
      const p = data[0];
      let cat = null;
      if (p.categoryId) {
        const c = await db
          .collection("categories")
          .where({ id: p.categoryId })
          .limit(1)
          .get();
        if (c.data.length) {
          const d = c.data[0];
          cat = { id: d.id, name: d.name, nameEn: d.nameEn };
        }
      }
      return ok({ ...serializeDetail(p), category: cat });
    }

    return fail(40001, "未知 action");
  } catch (e) {
    console.error(e);
    return fail(50001, "服务暂时不可用");
  }
};

function serializeListItem(doc) {
  return {
    id: doc.id,
    slug: doc.slug,
    name: doc.name,
    intro: doc.intro ?? null,
    price: doc.price,
    flavor: Array.isArray(doc.flavor) ? doc.flavor : [],
    categoryId: doc.categoryId,
    image: doc.image,
  };
}

function serializeDetail(doc) {
  return {
    ...serializeListItem(doc),
    spec: doc.spec,
    origin: doc.origin,
  };
}
```

### 6.4 上传与部署

1. 右键云函数 `mp` → **上传并部署：云端安装依赖**（首次必选，会装 `wx-server-sdk`）。
2. 在云开发控制台 → **云函数** 中确认 `mp` 状态为正常。

---

## 七、小程序前端（Taro）改造要点

### 7.1 开启云能力

在 **`miniapp/src/app.tsx`** 的 `useLaunch`（或 `App` 入口最早时机）中初始化：

```tsx
import Taro from "@tarojs/taro";

// useLaunch 内：
if (process.env.TARO_APP_CLOUD_ENV) {
  Taro.cloud.init({
    env: process.env.TARO_APP_CLOUD_ENV,
    traceUser: true,
  });
}
```

在 **`miniapp/.env.development`** / **`.env.production`** 增加（**换成你的环境 ID**）：

```bash
TARO_APP_CLOUD_ENV=你的云环境ID
```

Taro 会把 `TARO_APP_*` 编译进包，**发版前务必核对 prod 环境 ID**。

### 7.2 `app.config.ts`（按需）

部分模板需在小程序配置里声明云能力；若工具提示缺少字段，可在 `defineAppConfig` 中查阅 Taro / 微信文档补充（以当前基础库要求为准）。

### 7.3 将 `request` 改为 `callFunction`

把 `getJSON('/api/mp/categories')` 改为：

```ts
const res = await Taro.cloud.callFunction({
  name: "mp",
  data: { action: "categories" },
});
const body = res.result as { code: number; data: T; message: string };
if (body.code !== 0) throw new Error(body.message || "请求失败");
return body.data;
```

列表、详情同理：`action: 'products'`，`data: { category, limit }`；`action: 'product'`，`data: { slug }`。

**注意**：云函数返回在 `result` 里，没有 HTTP 状态码，需统一用 `code` 判断。

### 7.4 双模式（可选）

若希望本地仍连 Next、线上连云，可用环境变量切换：

- `TARO_APP_API_MODE=cloud | http`
- `cloud` 走 `callFunction`，`http` 走现有 `Taro.request` + `TARO_APP_API_BASE`。

（需你在 `src/utils/request.ts` 自行分支，此处不强制改仓库代码。）

---

## 八、数据从本机迁到云数据库

1. **导出**：在本机跑通 `npm run db:seed` 后，用脚本从 SQLite 读出 categories/products，或从 `data/products.json` 整理成 JSON 行。
2. **导入**：在云开发控制台 → 数据库 → 集合 → **导入**（JSON/CSV 按控制台要求）。
3. 校验：`slug` 唯一、`categoryId` 都能在 `categories` 里找到、`image` 为 **https** 或可访问的存储地址。

若图片仍在 `localhost` 或内网，**真机无法访问**，需上传到 **云存储** 或公网图床并改字段。

---

## 九、部署检查清单（上线前）

- [ ] 云环境 ID：开发 / 生产分离，小程序包内与控制台一致  
- [ ] 云函数 `mp` 已部署且监控无报错；**超时时间**建议 ≥20s（冷启动 + 数据库查询），避免小程序端报 `timeout`、列表空白从而无法进入详情  
- [ ] 集合权限：禁止客户端任意写  
- [ ] 索引：`slug` 唯一、`categoryId` 等  
- [ ] 商品图 URL 真机可访问  
- [ ] 在真机预览中跑通：首页分类、豆单筛选、详情  
- [ ] （若仍用 Next 管理后台）明确**数据同步策略**（见下）

---

## 十、与 Next 管理后台的关系

云数据库与 Prisma/SQLite **不是同一份数据**。可选方案：

1. **短期**：后台仍用本地/自建库；改商品后在云控制台 **手工导入/更新**（适合量小）。  
2. **中期**：写一个仅管理员可用的 **云函数**（校验 token）做批量写入；或 Next 服务端用 **HTTP API 调云开发 HTTP 触发器** 同步（需腾讯云侧配置）。  
3. **长期**：后台也迁到云端（云开发 CMS / 自建管理端直连云库）。

---

## 十一、常见问题

**Q：还要不要部署 Next？**  
- 仅小程序展示：**不必**为小程序单独部署 Next API；**若仍要 `/admin` 网页管理**，Next 仍要部署在你自己的服务器或 Vercel 等，并与云库同步策略结合。

**Q：云开发费用？**  
- 按读写次数、存储、流量计费；控制台有免费额度说明，上线前看一眼用量。

**Q：`npm run build:release` 还要吗？**  
- 若 `.env.production` 已配置 `TARO_APP_CLOUD_ENV`，发版脚本会跳过对 `TARO_APP_API_BASE` 的 https 校验；纯云可只配云环境 ID。

**Q：首页/豆单一直是空的或「暂无豆子」？**  
- 云控制台 → 数据库：确认集合名 **`categories`**、**`products`**（小写）里确有数据，且商品的 **`categoryId`** 与分类的 **`id`** 一致。  
- 云函数 **`mp`** 是否已上传部署；修改过 `cloudfunctions/mp` 后需**重新上传并部署**。  
- 开发者工具 → 云开发 → 云函数 → **`mp`** → 日志：是否有报错（如 `flavor` 非法 JSON 等）。  
- 若走 HTTP 连 Next：确认本机 **`npm run dev`** 或已填公网 **`TARO_APP_API_BASE`**，并勾选不校验合法域名（本地调试用）。

---

更具体的 **Taro 双模式封装代码** 若需要，可在仓库里单独提需求再改 `miniapp/src/utils/request.ts` 与 `app.tsx` 一键切换。
