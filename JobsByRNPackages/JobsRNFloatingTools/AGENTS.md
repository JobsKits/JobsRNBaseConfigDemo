# JobsRNFloatingTools 维护规约

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、接口与生命周期](#contract)
- [二、联动与验证](#maintenance)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：14（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

本包负责首页浮钟、首尾跳转与旋转计时。先读[上级规约](../AGENTS.md)、[包说明](./README.md)和[包清单](./package.json)，确认[公开入口](./src/index.ts)及消费方[首页浮层](../../App/Home.tsx)。

## 一、<span id="contract">接口与生命周期</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 保持点击音、翻译和导航由宿主注入。保护点按、长按及拖动阈值，触摸取消、焦点丢失或尺寸变化时清理手势，离开前台后停止计时。
- 计时秒数、暂停状态、吸边位置和按钮选中态仅存于组件内存。主页通过 `jobs.rn.preferences.v1` 的 `showClock` 保存显隐偏好。
- 保持 `FloatingToolsProps.colors` 可选。省略时保留默认配色，传入时同时使用 `floatingClock`、`floatingJump`、`floatingTimer` 与 `accentText`。文字和反馈环共用前景色。
- `@jobs-rn/floating-tools` 只从公开入口接入。保持 `private: true`，在清单中声明运行依赖，禁止从宿主目录或相邻包的内部文件反向取实现。

## 二、<span id="maintenance">联动与验证</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 更新实现时，同步[接入示例](./README.md#usage)、依赖、适用环境、存储、限制、百分制评分和两张 [**Mermaid**](https://mermaid.js.org) 图，再重建[组件官网](./.官网/index.html)与[目录官网](../.官网/index.html)。保留用途相关的 [**Three.js**](https://threejs.org/) 操作，离线核对交互结果和无图形加速时的回退。
- 拖动并暂停计时后切换宿主色表，确认吸边位置、暂停状态和秒数不变。核对首页浮钟浮在列表上方，拖动、隐藏及恢复时首组位置不变。转向后检查四边吸附和底部按钮避让。
- 在包目录执行 `npm run typecheck`。从工程根执行 `npm run check:packages -- @jobs-rn/floating-tools`、`npm run build:sites` 与 `npm run check:sites`，再按[工程规约](../../AGENTS.md)完成宿主回归。
- 在窄屏点按、长按和拖动时钟，检查吸边、首尾跳转、暂停及后台恢复。 在[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)区分源码核对、构建、模拟器和真机结果，标明失败与跳过项。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
