# 技术选型与模块

## 调研

| 项目 | 许可与取舍 |
|---|---|
| [Shotcandy](https://github.com/btahir/shotcandy) | MIT。参考按发布场景选择尺寸和外框的做法。交互式网页及其字体资源不随本项目分发。 |
| [Snapmatte](https://github.com/TBSKR/snapmatte) | MIT，字体另有许可。参考发布前检查敏感信息的流程。当前不承诺自动检测。 |
| [Flameshot](https://github.com/flameshot-org/flameshot) | 主代码 GPLv3+。参考矩形、箭头和编号交互，不移植 Qt 桌面代码。 |
| [Sharp](https://github.com/lovell/sharp) / [libvips](https://github.com/libvips/libvips) | Apache-2.0 / LGPL-2.1。Sharp 直接处理位图，用其已有 SVG 能力绘制外框、蒙版和渐变，无需独立浏览器。 |
| [Ajv](https://github.com/ajv-validator/ajv) | MIT。直接编译 JSON Schema，避免维护第二套参数规则。 |

前三者仅作设计参考。npm 安装依赖，若打包分发原生库，需另核对其许可及随附声明。StoryState 样图用于演示和测试，开源项目许可不覆盖该素材。

## 模块

- [安装器](../scripts/install.mjs) 使用随包分发的 npm-shrinkwrap.json 安装依赖。可选的 [Playwright 脚本](../scripts/capture.mjs) 负责捕获公开页面和元素。
- [配置校验](../scripts/config.mjs) 读取 [JSON Schema](configuration.schema.json)，相对于配置文件解析素材路径。
- [聚焦](../scripts/focus.mjs) 先遮挡，再裁剪和标注。[教程](../scripts/tutorial.mjs) 排列截图和步骤说明。二者复用 [渲染器](../scripts/render.mjs) 的画布和 PNG 导出逻辑。
- [回归检查](../scripts/review.mjs) 在临时目录中重新渲染配置，与仓库中的基准图逐像素比较。设计取舍见 [实图评审](../examples/review.md)。
