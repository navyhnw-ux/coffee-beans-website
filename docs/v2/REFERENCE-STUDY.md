# ONE BEAN, ONE JOURNEY · 源码与版式研究

下列链接固定到本次实际读取的提交。采用交互思路或包的公共接口，未拷贝站点素材。性能栏是工程影响判断，实测另见验收报告。

|项目与文件|源码观察|许可证与迁移决策|性能影响|
|---|---|---|---|
|[Lenis · packages/core/src/lenis.ts](https://github.com/darkroomengineering/lenis/blob/5d74a656fb5519089dd6346edc8e5595e94f91d1/packages/core/src/lenis.ts#L856)|raf 把毫秒差转为秒驱动 advance，父时钟推进嵌套实例；部分输入路径拦截默认事件。|MIT。保留依赖供评审，当前页面使用系统滚动。|避免叠加 RAF 及横滑、对话框滚动冲突。|
|[GSAP · src/ScrollTrigger.js](https://github.com/greensock/GSAP/blob/5e6c35ff8eedea12d4f229129def635277d8b0f2/src/ScrollTrigger.js#L192)|更新与刷新分离，刷新合并到下一帧，滚动事件兼顾 Safari 同步更新。|[GSAP Standard License](https://gsap.com/standard-license/)，保留原包，非 MIT。使用 scrub 驱动 A/C 两幅静帧和章节标题，卸载时 revert。|仅在允许动效时异步加载。避免逐帧测量全文。|
|[Darkroom Satus · lib/webgl/components/canvas/index.tsx](https://github.com/darkroomengineering/satus/blob/7bb6870c3992f6802cb39efaacbd3bd281591e68/lib/webgl/components/canvas/index.tsx#L35)|动态导入 WebGLCanvas 并禁用该层 SSR，开发开关通过单独订阅控制。|MIT。沿用内容与增强层分离，静态输出首屏，不引入画布。|首屏无需等待 GPU 与贴图。|
|[React Three Fiber · packages/fiber/src/core/loop.ts](https://github.com/pmndrs/react-three-fiber/blob/d23a8b4b6415ba8df3516a37d379c076c5343e28/packages/fiber/src/core/loop.ts#L61)|loop 依据 frameloop、活跃状态和剩余帧决定执行订阅和渲染。|MIT。若收到真实 3D 包装，使用 demand 与 invalidate；本轮未装。|减少空闲绘制，仍有模型解码与显存成本。|
|[Drei · src/web/ScrollControls.tsx](https://github.com/pmndrs/drei/blob/cde4f6aedb2a8a2cc22ea6b6b5209ce4dca3d823/src/web/ScrollControls.tsx#L208)|逐帧按 delta 阻尼逼近 offset，变化超过 eps 才请求下一帧。|MIT。借鉴归一化进度映射，B 将一个滑块映射到六帧与曲线。|直接插值，避免第二个滚动容器与常驻 WebGL。|
|[Radix · packages/react/dialog/src/dialog.tsx](https://github.com/radix-ui/primitives/blob/aec970155d0bdf0fe7da1530b8041109239af5b3/packages/react/dialog/src/dialog.tsx#L342)|弹层随打开状态约束焦点，关闭后恢复触发点，分离外部交互与键盘退出。|MIT。用原生 dialog 与 showModal 实现详情、对比，保留 Escape 和关闭按钮。|浏览器承担模态语义，减少依赖。|

## 浏览器案例观察

在 Chrome 1280 × 830 观察首页。以下站点按保留版权处理，无公开授权可复用的品牌源码、字体或照片。路径为实际访问页面。

- [GLITCH /](https://glitchcoffee.com/) 首屏以大徽记和右侧章节圆点组织视线，菜单保留独立批发入口。A 把徽记缩回导航，用杯测桌的斜线引向标题，消费者和批发入口持续可见。
- [ONIBUS /](https://onibuscoffee.com/) 左上紧凑字标、远端功能导航与大块空白把照片压到折线附近。C 将留白移到左侧，右侧保持整袋比例，窄屏先看商品再看系列索引。
- [Darkroom /](https://www.darkroom.engineering/) 黑底、压缩红字与极小的角标形成尺度差。B 用暖橙色只指示工艺进度和参数，靠文字与豆色共同传达阶段。
- [Studio Freight /](https://www.studiofreight.com/) 小画面在大面积白底上错位排列，索引与主体独立。A 用图文行替代重复卡片，维持短扫描路径。
- Kurasu 两次本地加载超时，未作为截图研究证据。
