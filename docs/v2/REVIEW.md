# V2 · P0 / P1 视觉验收

[三个入口](https://tbcoffee-v2-review.vercel.app/) · [源码研究](REFERENCE-STUDY.md) · [规格原件](../../SPEC_V2.md) · [构建检查](https://github.com/navyhnw-ux/coffee-beans-website/actions/runs/49304289680)

独立项目 tbcoffee-v2-review 的默认 vercel.app 地址用作评审站，未增加自定义域名。代码 854064926cf88fde4cc8c542d374f17c19316d6b，部署 dpl_FyVCvgdyxLA59qsE5LFLUN2qvt5H。V1 备份分支 backup/website-v1-a8ddd38。正式官网与 www 仍在 dpl_4grtbyHFFfpFC6ijttqTmfjJrqKJ。撤回预览仅需停止分享并移除评审部署，无需数据库恢复。

|入口与节奏|1440 × 900|390 × 844|
|---|---|---|
|[A · THE STUDIO](https://tbcoffee-v2-review.vercel.app/a/) 杯测桌摄影叠排，滚动推近后过渡至空间。先阅读产地和工艺，再按杯测图纵向浏览。|[首屏](evidence/a1440.jpg) [长图](evidence/a1440-full.jpg) [录像](evidence/a1440.mp4)|[首屏](evidence/a390.jpg) [长图](evidence/a390-full.jpg) [录像](evidence/a390.mp4)|
|[B · THE ROAST LAB](https://tbcoffee-v2-review.vercel.app/b/) 深色实验台，滑动烘焙时钟联动温度、曲线与六帧豆色。双栏熟豆索引。|[首屏](evidence/b1440.jpg) [长图](evidence/b1440-full.jpg) [录像](evidence/b1440.mp4)|[首屏](evidence/b390.jpg) [长图](evidence/b390-full.jpg) [录像](evidence/b390.mp4)|
|[C · THE COLLECTION](https://tbcoffee-v2-review.vercel.app/c/) 深绿包装与大字分屏，包装、熟豆和杯测三视图直接切换。先选购对比，再回看工艺。|[首屏](evidence/c1440.jpg) [长图](evidence/c1440-full.jpg) [录像](evidence/c1440.mp4)|[首屏](evidence/c390.jpg) [长图](evidence/c390-full.jpg) [录像](evidence/c390.mp4)|

每套均可从固定导航直达豆单与合作。移动端主导航收为两条业务入口。三端模拟演示共享一个浏览器内的 Zustand 状态，Web 放行 → iPad 包装 → 小程序下单 → 接单 → 发货 → 重置。无支付、无真实库存、无跨设备同步。

## 数据边界与复现

在 v2 运行 npm ci --ignore-scripts 与 npm run build，静态托管 out 目录。Next App Router + TypeScript + Tailwind。GSAP 按动效偏好动态加载，Embla 实现三图轮播，Motion 用于悬停反馈。评审项目未注入数据库变量。构建使用 V1 [豆单](../../brand-preview/coffee.html)、[风味](../../brand-preview/gallery-flavors.json)、[映射](../../brand-preview/bean-image-map.json)、[已有冲煮与烘焙字段](../../brand-preview/preview.js)。校验 10 单品、6 拼配和 48 张不同的 WebP。可选构建变量 WEBSITE_PUBLIC_SNAPSHOT=1 只读 CMS 公开接口，按既有 ID 接收名称与风味；本次未开启，预览不随 CMS 实时变更。其余字段不导入。

## 实测与限制

Mac Chrome 自动化，线上预览首屏每种尺寸各一个新上下文，无限速，桌面与手机视口并行。长图在相同代码本地导出，开启减少动态效果以展开完整内容；录像为正常动效本地交互，未模拟真实手机硬件。

|方案|预览 LCP 桌面 / 手机|本地 LCP 桌面 / 手机|本地交互最高事件时长 桌面 / 手机|本地完整访问资源量|
|---|---|---|---|---|
|A|4808 / 4904 ms|128 / 128 ms|120 / 120 ms|1.62 MB|
|B|3332 / 4184 ms|120 / 116 ms|64 / 64 ms|1.38 MB|
|C|4852 / 3312 ms|100 / 116 ms|56 / 48 ms|1.87 MB|

线上首屏 CLS 观察值均为 0。完整交互中初测筛选后列表移动，按筛选条件重置列表后六次无近期输入偏移累计均低于 0.002。检查 320、390、768、1024、1440 宽度未见整页横向溢出。测试覆盖切换产地、时间轴、筛选出六款拼配、查看详情、图片切换、Esc 关闭、双豆对比及发货。事件时长不等于真实 INP。未验证真实 iPhone Safari 或大陆用户分布。

线上 LCP 超过 2.5 秒目标。单独复测移动视口，首字节等待约 1.19–2.48 秒，首屏图与样式还需额外往返。下一轮先对比移动裁切和首图优先级、延后非当前豆色及空间图请求，再用真机与不同网络复测。首载 JS 构建报告 143 kB。npm 安装审计报告 0 漏洞。独立构建环境未安装 ESLint，另用仓库现有 ESLint 执行，0 错误、10 条原生 img 警告。

[线上记录](evidence/cloud.log) · [资源时序](evidence/network.log) · [本地交互](evidence/final.log) · [宽度记录](evidence/pages.log)

## 素材与业务缺口

1. 缺横竖版真实出豆视频、工作室全景与摄影权属确认。现用仓库静帧，概念图不能证明真实场地。需无文字干净母版和首帧封面。
2. 缺同批次时间、豆温、阶段日志与同机位连续照片。B 使用标注模拟的六张阶段图与插值曲线，不能据此生产。
3. 缺逐批处理法、海拔、杯测、放行、批号和溯源链接。历史风味仅作索引。仅一款有手冲档案、五款有烘焙度。需要逐 SKU 的可售规格、价格、库存及购买链接，现提供微信咨询。
4. 保留 V1 全部 48 张标签图，需另补逐款高清无字包装、熟豆及杯测照片。Logo 沿用现有线框源文件，待提供主标实心原件及授权字体文件。
5. 方向确认后再扩展子页、开展公开 CMS 数据同步验收与生产评估。当前未选定最终视觉方案。
