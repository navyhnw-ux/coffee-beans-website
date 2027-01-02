# 微信咖啡工具箱 V01 候选
独立于 Coffee OS 商业小程序；无云端、账号、订单、支付或数据上传。测试配置使用 touristappid，不是正式发布 AppID。
在上层目录安装 esbuild@0.25.12 后运行 node build-wechat.mjs，导出 release-wechat/；在微信开发者工具导入该目录（非源码目录），选择自己的独立 AppID。CI 提供 ZIP；解压外层归档后再解压内部 ZIP。不得覆盖原销售小程序。
支持烘焙失重率与 DTR、CSV 文本分析及 BT/ET 曲线和双锅比较、三种冲煮、20锅档案、JSON文本合并备份、50条风味笔记、Canvas海报及小程序转发。曲线绘图抽样、统计基于原始采样；海报内容可能节选。无真实设备验收前不得宣称正式可发布。
验收需核对 WXML/WXSS 编译、iOS/Android 布局与画布、相册授权、转发、备份、重启后存储、错误保护。node wechat-check.mjs 是模拟原生 API 的 JS 测试，不是微信官方工具测试。