# 素材登记

## 2026-12-22 本季预览

本节替代下方旧版的商品图和工作室缺件记录。原有素材未删除。

- v2/media/atelier 下使用 OS productId 分目录保存 7 张包装图和 42 张详情图。pack.webp 为 1080 × 1440，01 至 06 为 1440 × 1920。每组依次展示包装、风味或盒内组合、烘焙或四款风味、饮用建议、冲煮参数和工作室。图中 227 g 为袋装示例，盲盒为 18 g × 4。
- 构建时生成包装小图、缩略图及风味和豆粒局部。保留无裁切大图。版面变化时需复核 prepare.mjs 中的取景区域。工作室使用 studio-concept.webp 空间概念图，保留概念说明，首屏继续使用旧站烘焙机和可选视频。
- 风味词按本季 02 图记录于 v2/app/atelier.json。耶加雪菲本季为茉莉花、柠檬、莓果。旧档案保留。盲盒没有预设风味。CMS 可覆盖本季包装、风味词和上架状态。OS 的完整六张图优先，缺图时回到本地整组，再回到历史档案。
- 本次授权范围为 PR #8 和独立预览。图片权属、实际包装版本及实拍替换仍需在生产发布前确认。未改动商品价格、库存和支付。

## RC1 历史登记

|用途|来源及使用边界|
|---|---|
|原标|brand-preview/assets/logo.png 原始图，prepare 输出 336px 等比例无损 WebP，保留原色及字样|
|首屏|story.webp 工作室档案烘焙机，hero.webp 杯测与 v4/craft/beans-macro.webp。来源为旧站，实拍权属待签收。缺真实出豆短片，需 16:9 与 4:5 无字静音 H.264，锁定出豆口、冷却盘和自然光，提供首帧|
|商品|bean-image-map.json 包含 16×3，岩石 1/2、星火、西达摩、耶加使用对应旧版包装、豆粒、杯测示意图。Northfield 不能认作已核实的北野，盲盒无包装，使用豆粒及杯测场景，明确区分。请补七款正反包装与高清原片|
|42 张|未交付已审核文件。按 OS productId/01.webp 至 06.webp 排序，每款完整六张，核对无价格、配方和个人信息后由 OS 发布媒体接口|
|工艺|v4/story/green-beans.webp、extraction.webp、v4/craft/cupping.webp 为旧站示意，前两张分辨率低，需补 1600px 以上生豆微距、萃取水柱与四杯同批杯测原片|
|工作室|v4/concept/roastery.webp 概念设计。非到店凭证，需补全景与设备工位实拍并确认开放状态|
|软件|Coffee OS 374a679 仓库 docs/release/v1.2/evidence 的 web-curve、ipad-counter 与本站 assets/os-v1 的 web-inventory、wechat-trace。均为测试界面记录，演示状态独立，无真实支付或生产数据写入|
|参考图|当前工作区未见图 1–4 原件，依照文字构图，需补原图复核|

## DESIGN REVIEW 02 素材复核

原始 public/images/logo.png、main 分支原标与 brand-preview/assets/logo.png 的 SHA-256 都是 `7451eacfeea8dc22c268a3a24a7ec8ca4acf8a8fae822133be988344fa2cd335`。导航保留全部标识和字样。准备脚本仅生成等比例派生图，未重绘。

|OS productId|网站映射|现有画面|
|---|---|---|
|rock_blend_1|rock-blend-1|岩石拼配 1 档案|
|rock_blend_2|rock-blend-2|岩石拼配 2 档案|
|spark_blend|spark-blend|星火拼配档案|
|kitano_blend|kitano|豆粒示意，缺北野新版标签|
|ethiopia_sidama|sidamo|埃塞西达摩档案|
|ethiopia_yirgacheffe|yirgacheffe|埃塞耶加雪菲档案|
|blind_box|blind-box|杯测示意，18g × 4 包|

在两仓库可见历史与工作区未找到可签收的 42 张正式详情图、新标签和出豆视频。现有 48 张档案图与该批交付分开管理。每款六图同源同目录、HTTPS、位置连续、资源键和 productId 一致才接受，混用版本和重复商品均拒绝。主体居中，不调色、不拉伸，目录和详情优先完整保留标签，作品集允许变幅，感官区用横幅局部。品牌方确认包装版本、图片权属及无配方价格后方可替换。首屏保留 home.heroVideo 及封面回退。

风味图来自 v4/flavor 六张已有分类示意，仅帮助选词。OS 增用 os-v1/ipad-quality.png 测试记录，手机溯源局部只作裁切，可点开完整原图。未引入其他网络图片。
