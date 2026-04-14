# 需要补充的图片

将以下图片放入对应路径后，网站即可完整展示。

## 1. 已有（无需补充）

| 路径 | 用途 |
|------|------|
| `public/images/logo.png` | 顶栏与页脚品牌 Logo（圆形展示） |

---

## 2. 关于我们与订购（#about-us）

| 路径 | 用途 | 建议尺寸 |
|------|------|----------|
| `public/images/about-story.png` | Our Story 品牌故事配图（工作室/烘豆场景等） | 已使用 ✓ |
| `public/images/wechat-qr.jpg` | 微信二维码 | 已使用 ✓ |
| `public/images/xiaohongshu-qr.jpg` | 小红书二维码 | 已使用 ✓ |

放入后无需改代码，页面会自动读取并显示。

---

## 3. 首页首屏背景（可选）

当前使用 Unsplash 外链图。若希望改为自有图片：

- 将图片放到 `public/images/hero-bg.jpg`
- 在 `app/page.tsx` 中把 Hero 的 `backgroundImage` 改为：  
  `url(/images/hero-bg.jpg)`

---

## 4. 各款咖啡豆主图

- **当前**：seed 数据里使用的是 placehold.co 占位图，前台会正常显示。
- **替换为真实豆图**：
  - 方式一：后台 **豆单管理** → 编辑对应商品 → 使用「上传」把豆子图上传（会保存到 `public/uploads/`）。
  - 方式二：编辑商品时在「图片」栏填写外链 URL（如自有图床或 CDN 地址）。

每支豆子一张主图即可，建议正方形或接近正方形（如 800×800），用于卡片与详情页。
