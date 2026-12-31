# Coffee & Craft

- 在 v2 开发官网，根目录管理站复用既有 Neon、登录、发布与回滚。不要向 OS 或线上 CMS 写入演示资料。
- 按 DESIGN.md、DESIGN-TOKENS.md、MOTION.md 和 ASSET-MANIFEST.md 检查视觉和数据。保留原标、旧产品深链接及原始摄影。严禁公开配方、伪造评分或库存。
- 用 npx skills add oil-oil/oil-ui -a codex 安装锁文件指定来源。先检查首屏，再逐章验收。每次改版应留真实浏览器截图并安排独立视觉评审，结果记入 DESIGN-REVIEW.md。
- 在 v2 运行 npm ci --ignore-scripts、node --experimental-strip-types --test tests/*.mjs 和 npm run build。CMS 修改另跑根目录授权与发布回归。
- 只发独立 Preview。未经最终确认禁止切换官网、合并生产分支或改变 OS 部署。
