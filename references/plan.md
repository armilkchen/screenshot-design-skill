# 技术选型与阶段边界

## 调研

| 项目 | 许可与取舍 |
|---|---|
| [Shotcandy](https://github.com/btahir/shotcandy) | MIT。参考按发布场景选择尺寸和外框的做法。交互式网页及其字体资源不随本项目分发。 |
| [Snapmatte](https://github.com/TBSKR/snapmatte) | MIT，字体另有许可。参考发布前检查敏感信息的流程。当前不承诺自动检测。 |
| [Flameshot](https://github.com/flameshot-org/flameshot) | 主代码 GPLv3+。参考矩形、箭头和编号交互，不移植 Qt 桌面代码。 |
| [Sharp](https://github.com/lovell/sharp) / [libvips](https://github.com/libvips/libvips) | Apache-2.0 / LGPL-2.1。Sharp 直接处理位图，用其已有 SVG 能力绘制外框、蒙版和渐变，无需独立浏览器。 |
| [Ajv](https://github.com/ajv-validator/ajv) | MIT。直接编译 JSON Schema，避免维护第二套参数规则。 |

前三者仅作设计参考。npm 安装依赖，若打包分发原生库，需另核对其许可及随附声明。StoryState 样图仅作本地测试，开源项目许可不覆盖该素材。

## 模块与交付顺序

1. Beautify。宿主读取或截图、规划及目检。scripts/config.mjs 负责 Schema 和路径，scripts/render.mjs 计算布局、合成 PNG。tests 验证完整性与复现。五张同源图通过视觉评审后再扩展。
2. Focus。扩展同一 Schema 的 mode 分支。crop、redactions、重点矩形均使用方向修正后的源图像素。先实色遮挡，再从安全副本裁剪、生成放大图。每个视图按 画布位置 = 内容左上角 + (源点 − 裁剪原点) × 缩放率 映射。DOM 框先与截图原点统一到页面 CSS 坐标，视口框加滚动量，再减截图起点，乘实际截图像素与 CSS 尺寸之比。避免重复计算 DPR。加入箭头、编号、聚焦和避让测试。
3. Tutorial。先做编号、全图加局部，再做左右说明和多步局部。标签与连线使用画布像素并检查相交及越界。只有复杂排版确有需要才评估 HTML/CSS 和 Playwright，基础模式保持独立。
4. 结合 StoryState 帮助文档扩充案例，覆盖仪表盘、编辑器、窄侧栏、弹窗、深浅色、移动、教程、敏感信息与多比例。用 Claude Code 和 Codex 分别实测，跨平台对比。

本轮不提供后两种模式的占位参数。首版范围止于三模式，排除云端服务、在线编辑器、批量、对比、营销样机、视频与授权系统。
