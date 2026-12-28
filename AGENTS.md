# Jobs RN 基础工程维护规约

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、工程边界](#scope)
- [二、验收与交付](#validation)
- [三、项目官网按变更同步](#site-sync)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：27（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

适用于本仓 Jobs 自维护的 [**React Native**](https://reactnative.dev/) Demo 和私有源码包。先读[工程说明](./README.md)、[资产盘点](<./.项目相关报告/RN App 骨架资产盘点.md>)与[路由表](<./.项目相关报告/RN 路由对照表.md>)。改包还须读取[组件规约](./JobsByRNPackages/AGENTS.md)及目标包的 `AGENTS.md`、`README.md`。

## 一、<span id="scope">工程边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 先核对本仓状态和实际调用方。保留已有改动，跳过第三方、生成代码、`node_modules/`、原生生成目录和构建产物。遇到 `.codegraph/` 时优先查询现有索引，再结合工作树查漏。
- [应用入口](./index.ts)装载 [App](./App/App.tsx)。宿主负责路由、设备确认、权限、资源注入与持久化策略。目录标识、分组顺序和旧链接对照 [**Swift**](https://www.swift.org/) UIKit。新入口同时接入 [catalog](./JobsByRNPackages/JobsRNCatalog/src/catalog.ts)、分发和真实页面。仅登记目录时标为待接入。
- 使用 [**TypeScript**](https://www.typescriptlang.org/) 和本仓 [**npm**](https://www.npmjs.com/) workspaces。可独立复用的能力归 [JobsByRNPackages](./JobsByRNPackages/README.md)。从公开入口按包名导入，宿主与各包保持私有。保留安装后校验及已有兼容导出。
- [共享宿主](./Platforms/shared/App.tsx)与手机端依赖隔离。可移植入口允许依赖无原生插件的控件与纯逻辑，用[共享 Metro 配置](./Platforms/shared/metro.js)解析本地源码，React 及 RN 使用各端版本。新增依赖后分别核对三端的依赖图。
- [**Expo**](https://expo.dev/) 从 [app.json](./app.json) 生成手机原生工程。不要直接维护生成的 Podfile、Pods 或 Gradle 工程。[JobsMobileDB 模块](./modules/jobs-mobile-db/README.md)另有上游同步与校验约定，改公共 UI 不顺带更新数据库。
- 外观沿用宿主语义色、语言与现有存储键。切换后保留表单和选区。页面卸载要取消计时、网络请求及订阅，退到后台按现有约定暂停。设备采集仅由用户触发，不把配对信息、凭据或设备数据写进测试日志和站点。

## 二、<span id="validation">验收与交付</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在本仓根目录执行。只检查一个包时传完整包名。

```sh
npm ci
npm run check:packages -- @jobs-rn/timers
npm run check
npm run bundle:ios
npm run bundle:android
```

- [检查工具](./Scripts/Tools/Packages/README.md)在临时宿主编译接入示例。组件变更要补行为和异常测试。三个可选平台未安装时会跳过依赖图检查，不能记录为通过。
- 改动公共 API、依赖、示例、评分或验收证据，须同步[目录](./JobsByRNPackages/README.md)、对应包文档及[官网](./JobsByRNPackages/.官网/index.html)。运行 `npm run build:sites` 后复检，按[官网说明](./Scripts/Tools/PackageSites/README.md)验证离线交互和窄屏降级。
- 影响手机端的改动按[构建流程](./.github/workflows/rn-demo-build.yml)编译两端，实测从正常入口进入涉及的功能。更新资产表和路由对照，分别标注源码、模拟器、真机、托管验证、跳过项及复测条件。保留报告在 `.项目相关报告/`。
- 网站导出仅收录静态资源。未获授权不发布、不改远端配置、不提交、不推送，也不改父仓 gitlink。

## 三、<span id="site-sync">项目官网按变更同步</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 每次改代码都在本仓核对 `git status --short`、`git diff --name-status` 和 `git diff --cached --name-status`，含新增、删除、重命名与未跟踪项。跨提交用 `git diff --name-status 基线 目标`，需要追溯行为时再读 `git log -p -- 路径`。区分已有工作，同轮只同步和复验受影响内容。内部修改未改变对外行为时，说明核对范围与依据。
- [项目官网](./.官网/index.html)使用单行全名 `JobsRNBaseConfigDemo`。路由、菜单、手势或默认值改动时核对受影响的交互、截图及限制。首页模型中的示例在设备内进入、操作与返回，验证鼠标、触摸和窄屏，保留网页滚动位置。实际设备能力、网页模拟和待验项分别标注。
- 组件或接口变动时同步[组件目录](./JobsByRNPackages/.官网/index.html)、对应独立站、示例、接入说明、影响到的上下游和评分依据。安装、架构、脚本、测试或发布流程变动时只核对涉及的工程说明、图表和验证证据。
- [依赖数据中心](./.官网/Dependencies/graph.json)是唯一底稿。人通过官网查上下游，工具按 `schemaVersion` 分开读取清单声明和 `resolved` 锁定关系。依赖或锁文件变化按[安装与核验说明](./Scripts/README.md#dependency-graph)重建并检查。禁止在工程根另存长报告或手改生成数据。
- 工程脚本留在 [Scripts](./Scripts/README.md)，盘点与证据留在 `.项目相关报告/`，只维护一份项目首页。交付前核对改动、网站同步结果和测试范围。经授权推送后，按同一提交核对站点发布、实际页面及对应工程构建。提交、推送和父仓指针分别遵守授权范围。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
