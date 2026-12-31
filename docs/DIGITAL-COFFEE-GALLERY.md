# Digital Coffee Gallery

The preview home page is served from `public/gallery/index.html`. The Next.js rewrite serves it at `/`; product and administration routes keep their existing handlers. The gallery is also suitable for a static preview that serves this directory under `/gallery/` and rewrites the root to its index. It does not require database access.

## Editorial sources

- Exhibit definitions and photographs come from the website's versioned product catalog. Contact uses the existing studio WeChat code. Stock, current price, and current-season availability are not asserted in the gallery.
- The studio photograph is from the legacy website. the hero, journal photograph and six roasting frames are generated editorial illustrations. They do not depict a specific batch.
- The Ethiopia photograph is [Coffee berry sorting process, near Hawassa](https://commons.wikimedia.org/wiki/File:Coffee_berry_sorting_process,_near_Hawassa.jpg), Niels Van Iperen, CC BY-SA 4.0. The Colombia photograph is [Cafe Quimbaya](https://commons.wikimedia.org/wiki/File:Cafe_Quimbaya_2005-08-27.jpg), Shaun McRae, CC BY 2.5. Both were resized, encoded as WebP and may display cropped. Neither identifies the farm of the displayed lot.
- The OS lab explicitly uses demonstration data. The origin chapter uses instructions for authentic package QR codes. No approved public batches were supplied for this preview.

## Preview checks

- Verify the desktop and mobile routes, section links, exhibit rail, keyboard dialog open/close, flavor recommendations, map selection, six roast frames, three OS demos, four journal entries and collaboration/contact.
- Verify keyboard focus, reduced motion, narrow screens, and WebGL failure fallback. All assets and fonts used by the gallery are same-origin or system fonts. Real mainland network testing is a separate check.
- Preview indexing is disabled in the gallery HTML. Before any approved production promotion, confirm the current inventory/seasonal copy, public trace records, and preview-only indexing setting. Revert the root rewrite to restore the original homepage. The production baseline is commit `65e42717e92a909387e6ed3a73f00575c47d5816`.

## 季节豆单与批次故事

- 基线为 `ed9f15f5ea7c9bb488278c6a1368427a9d2abe52`（2026-12-06 16:41 预览，Vercel 部署 `dpl_CEEVybaypPoVdm5WpLzVLdofafDw`）。
- `public/gallery/catalog-data.js` 是展馆、完整豆单和详情共用数据。保留采购指定的 6 款公开豆单，历史规格与报价来自 Coffee OS 的零售价目。10 款新增候选没有采购或杯测结论。盲盒在目录外单独显示。未经核实的可售状态、产地细节、杯测或萃取参数不填。
- 西达摩的公开批次号、选豆和成品实拍、样烘曲线、与尝试调整对应的杯测笔记、工作室实测冲煮参数以及出豆视频待品牌确认。首页目前使用既有示意影像和流程文字。已获准发布的批次短片放入 media 后可以通过同一豆款记录的 film 字段启用，支持行内静音、手动播放及减少动态设置。
- `/gallery/catalog.html`、`/gallery/bean.html?bean=...`、`/gallery/cooperation.html` 为独立预览的新入口。旧商品处理路径、后台和正式站点未改变。
