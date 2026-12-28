# JobsRNShell 维护规约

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

> 当前总行数：17（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

本包负责主题、语言和全局偏好。先读[上级规约](../AGENTS.md)、[包说明](./README.md)和[包清单](./package.json)，确认[公开入口](./src/index.ts)及消费方[宿主根组件](../../App/App.tsx)、[设置页](../../App/Settings.tsx)。

## 一、<span id="contract">接口与生命周期</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 保留 `jobs.rn.preferences.v1`、语义色与已知语言代码。系统主题变化时仅跟随模式实时切换，确保已有页面、系统栏和新页面一致，异步写入按更新顺序完成。
- [**AsyncStorage**](https://react-native-async-storage.github.io/async-storage/) `2.2.0` 使用 `jobs.rn.preferences.v1`，依序保存偏好、收藏、历史及首次安装时间。读取失败时应用默认设置并暴露 `storageError`。
- [偏好提供者](./src/preferences.tsx)只在 [**iOS**](https://developer.apple.com/ios/) 和 [**Android**](https://developer.android.com/) 同步 `Appearance.setColorScheme`。跟随系统时传 `auto`，切换明暗前后要同时核对上下文色表和原生弹层。
- `@jobs-rn/shell` 只从公开入口接入。保持 `private: true`，在清单中声明运行依赖，禁止从宿主目录或相邻包的内部文件反向取实现。

## 二、<span id="maintenance">联动与验证</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 更新实现时，同步[接入示例](./README.md#usage)、依赖、适用环境、存储、限制、百分制评分和两张 [**Mermaid**](https://mermaid.js.org) 图，再重建[组件官网](./.官网/index.html)与[目录官网](../.官网/index.html)。保留用途相关的 [**Three.js**](https://threejs.org/) 操作，离线核对交互结果和无图形加速时的回退。
- 在[色表](./src/theme-colors.ts)中成对维护明暗字段，包括 `keyboardAppearance` 与浮控背景。检查照片来源面板的取消键对比度，取消时不调用相册或相机。
- 在包目录执行 `npm run typecheck`。从工程根执行 `npm run check:packages -- @jobs-rn/shell`、`npm run build:sites` 与 `npm run check:sites`，再按[工程规约](../../AGENTS.md)完成宿主回归。
- 调整搜索高亮时，核对分组和行内使用相同的匹配规则。用[搜索测试](../../Tests/runtime-search.test.mjs)检查原文无缺字或重复。
- 调整紧凑导航栏时，在默认字号与辅助字号下核对[首页](../../App/Home.tsx)实际下缘、浮钟及目录起点。
- 用中文系统核对他加禄语日期与数字。共享宿主只解析纯语言模块，避免引入 Expo。
- 在设置页循环切换三种主题，改变系统外观，打开详情并重启核对偏好。 在[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)区分源码核对、构建、模拟器和真机结果，标明失败与跳过项。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
