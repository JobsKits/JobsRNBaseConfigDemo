# JobsRNComponents 维护规约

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

> 当前总行数：13（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

本包负责通用界面演示与路由分发。先读[上级规约](../AGENTS.md)、[包说明](./README.md)和[包清单](./package.json)，确认[公开入口](./src/index.ts)及消费方[演示页分发](../../App/Demo.tsx)。

## 一、<span id="contract">接口与生命周期</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 兼容 `@jobs-rn/controls` 和 `@jobs-rn/auth-door` 的旧导出，页面与 `supportsComponentDemo` 使用同一份映射。保留源文件名回退、手写笔迹、搜索历史和手势存储键。切换配色时复用当前组件，检查已打开的弹层、搜索高亮与原生选择器。
- 日期、时间和数字使用 `@jobs-rn/shell` 的 `formatLocale`，翻译查找继续使用原始语言键。中文系统下选择他加禄语，核对时钟、农历、日历、计时标记、数字动画和示例表格。导入的工作簿保留原文。
- [**AsyncStorage**](https://react-native-async-storage.github.io/async-storage/) `2.2.0` 保存演示手势 `jobs.rn.gesture-unlock`、分账号搜索 `jobs.rn.searcher.` 和手写笔迹 `jobs.rn.handwriting.savedStrokes.v1`。演示手势不能作为账号凭据。
- `@jobs-rn/components` 只从公开入口接入。保持 `private: true`，在清单中声明运行依赖，禁止从宿主目录或相邻包的内部文件反向取实现。

## 二、<span id="maintenance">联动与验证</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 更新实现时，同步[接入示例](./README.md#usage)、依赖、适用环境、存储、限制、百分制评分和两张 [**Mermaid**](https://mermaid.js.org) 图，再重建[组件官网](./.官网/index.html)与[目录官网](../.官网/index.html)。保留用途相关的 [**Three.js**](https://threejs.org/) 操作，离线核对交互结果和无图形加速时的回退。
- 在包目录执行 `npm run typecheck`。从工程根执行 `npm run check:packages -- @jobs-rn/components`、`npm run build:sites` 与 `npm run check:sites`，再按[工程规约](../../AGENTS.md)完成宿主回归。
- 打开步进器检查上下限，切换主题后测试输入与手写保存，再取消选取工作簿。 在[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)区分源码核对、构建、模拟器和真机结果，标明失败与跳过项。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
