# JobsRNContainers 维护规约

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

> 当前总行数：16（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

本包负责微应用、离线资源与隔离会话。先读[上级规约](../AGENTS.md)、[包说明](./README.md)和[包清单](./package.json)，确认[公开入口](./src/index.tsx)及消费方[演示页分发](../../App/Demo.tsx)。

## 一、<span id="contract">接口与生命周期</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- Unity 和 Flutter 演示沿用原路由 ID。验证宿主回执、消息来源与请求号，分别记录离线演练和实际引擎联调。
- 保持本地来源、动作白名单、文件名和命名空间校验。隔离账户、离线练习桌面及可配置网址，检查错误来源、无效参数和离页重载。
- JobsRemoteKits 的单文件资源与上游保持一致，文案经[适配器](./src/Sections/micro-apps/practice.ts)绑定。更新后核对[练习语言测试](../../Tests/runtime-containers-i18n.test.mjs)与授权、拒绝、切换语言、收回、到期和停止。浏览器仅接受当前本地页面的消息。
- 运行[主题切换测试](../../Tests/runtime-lab-theme.test.mjs)，按浅色、深色、浅色的顺序切换。核对练习画布的定位点、授权计时，以及微应用、账户页与离线包的输入和计数。
- 验证草稿时间时，把应用切到他加禄语，在中文系统下新建草稿，切语言后核对原文不变。
- 手机端用 `expo-file-system ~58.0.15` 按需访问文档目录下的 `JobsMicroAppLab`。网页使用同源 `localStorage`，键以 `localStorage://JobsMicroAppLab/` 开头。两端按命名空间和文件名读写，清空只影响当前模块或账号。
- `@jobs-rn/containers` 只从公开入口接入。保持 `private: true`，在清单中声明运行依赖，禁止从宿主目录或相邻包的内部文件反向取实现。

## 二、<span id="maintenance">联动与验证</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 更新实现时，同步[接入示例](./README.md#usage)、依赖、适用环境、存储、限制、百分制评分和两张 [**Mermaid**](https://mermaid.js.org) 图，再重建[组件官网](./.官网/index.html)与[目录官网](../.官网/index.html)。保留用途相关的 [**Three.js**](https://threejs.org/) 操作，离线核对交互结果和无图形加速时的回退。
- 在包目录执行 `npm run typecheck`。从工程根执行 `npm run check:packages -- @jobs-rn/containers`、`npm run build:sites` 与 `npm run check:sites`，再按[工程规约](../../AGENTS.md)完成宿主回归。
- 交替写入两个账户并清空其中一个，检查另一账户。测试越权消息拒绝及断网重载。 在[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)区分源码核对、构建、模拟器和真机结果，标明失败与跳过项。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
