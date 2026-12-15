# Three Brothers Coffee Toolbox / 小红书候选
独立静态网页工具，不连接生产数据库。旧版小红书工具源码尚未找到，不能直接覆盖旧工具。
## 使用
在本目录运行 python3 -m http.server 8000，浏览器打开 localhost:8000。ES modules 需要 HTTP，不能保证直接双击 HTML 可用。
## 计算
- 注水量 = 粉量 × 水粉比；萃取率 = 实测饮品重量 × 实测 TDS% / 粉量。
- 失重率 = (生豆−熟豆)/生豆；DTR = (结束−一爆)/结束（时间从投豆起算）。
- CSV 仅支持 time_s,bt 或 time_s,bt,et；秒、摄氏度，时间严格递增。无数据不自动补全。固定时间窗 RoR 使用线性插值，采样间隔过长时谨慎解释。
- 两锅对比按首个采样点对齐，结束温度指末采样 BT，不一定是下豆温度。非机器控制建议。
- 示例明确标记；所有曲线计算在本地。风味笔记最多50条，本机存储；分享图在本机生成。无账号、联网数据上传或付费服务。
## 验收
node --test core.test.mjs；node --check app.mjs。
CI 生成纯网页 ZIP，**不是**已认证的小红书平台包。真实 Chrome / Safari、小红书宿主文件选择、localStorage、下载和分享适配仍待验证。不可声称已经正式上线。待恢复原工具后再决定迁移方式。

## V05 发布说明（2026-12-15）
- 网页候选基线 b08ffe53：18项核心测试、Chromium / WebKit 四种宽度通过；支持生成 PNG、长按保存、手动下载及兼容环境系统分享。系统分享真机尚未验收。
- icon.svg 为工具专属图标草案（非原品牌 logo），cover.svg 为1080×1440矢量封面。平台要求 PNG 时须按实际规格导出并检查中文字体。
- 固定入口 https://tbcoffee-toolbox-review-navyhnw-2080s-projects.vercel.app （可能需 Vercel 登录，未验证大陆网络）。
- 发布包由 CI 生成；独立网页包不等同小红书原生包。先确认原工具平台的项目类型、入口、SDK版本、宿主存储及分享 API、发布审核规则；不要将未经验证的浏览器包上传覆盖原工具。
- 验收：真机文件导入、计算、20锅档案持久化与备份、风味笔记、图片保存/分享、宿主返回/恢复、无横向溢出、无私有数据上传。原工具恢复与迁移需另行确认。

## V06 离线宿主适配候选（2026-12-15）
- 按官方公开文档（https://miniapp-sandbox.xiaohongshu.com/minitool/guide）建立独立目标，保持 V05 网页源码与正式官网不变。
- 构建：安装 Playwright 1.59.1 与 esbuild 0.25.12（见 CI），运行 `node build-release.mjs`。产出 release-web/coffee-tool-standalone.html 和 release-xhs/（根目录 index.html、app.js、style.css、icon.svg）。后者才是离线宿主候选，普通单 HTML 不可当作上传包。
- 宿主版本使用已确认的原生存储和相册/笔记能力；不回退浏览器存储；CSV 和备份 JSON 走文本输入（不支持下载普通文件）。读取失败或写入未确认时停止该类档案写入，保留用户当前输入。宿主笔记发布接口返回不代表审核通过。
- CI：`node --test *.test.mjs`、原网页 Chromium / WebKit、独立 HTML Chromium、模拟宿主 Chromium / WebKit；每个浏览器测试覆盖320、390、430、1440宽度。模拟接口不是实际小红书运行环境。最终以同一 ZIP 的创服模拟器、Android / iOS 真机与官方校验结果为准。
- 发布阻塞：尚未取得创服上传页当前版本的改写口令及对应 Skill，未完成官方校验、真实 SDK 调用或旧版数据调查和迁移。请不要覆盖已发布的旧工具；先获取口令或通过创服授权 Agent 管理，再继续官方验收和提交审核。
