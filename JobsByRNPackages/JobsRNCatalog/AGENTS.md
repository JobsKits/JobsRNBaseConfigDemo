# JobsRNCatalog 维护规约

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

> 当前总行数：12（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

本包负责目录分组、路由标识与标题本地化。先读[上级规约](../AGENTS.md)、[包说明](./README.md)和[包清单](./package.json)，确认[公开入口](./src/index.ts)及消费方[应用目录索引](../../App/catalog.ts)、[演示页标题](../../App/Demo.tsx)、[多端共享页](../../Platforms/shared/App.tsx)。

## 一、<span id="contract">接口与生命周期</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 修改 `CatalogEntry`、目录数据或翻译时保留稳定 ID，核对收藏、历史、父子入口和[逐路由对照](<../../.项目相关报告/RN 路由对照表.md>)，额外运行 `npm run check:catalog`。
- 分组与翻译随源码分发，无持久化。用户顺序、收藏和最近访问由宿主保存。
- `@jobs-rn/catalog` 只从公开入口接入。保持 `private: true`，在清单中声明运行依赖，禁止从宿主目录或相邻包的内部文件反向取实现。

## 二、<span id="maintenance">联动与验证</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 更新实现时，同步[接入示例](./README.md#usage)、依赖、适用环境、存储、限制、百分制评分和两张 [**Mermaid**](https://mermaid.js.org) 图，再重建[组件官网](./.官网/index.html)与[目录官网](../.官网/index.html)。保留用途相关的 [**Three.js**](https://threejs.org/) 操作，离线核对交互结果和无图形加速时的回退。
- 在包目录执行 `npm run typecheck`。从工程根执行 `npm run check:packages -- @jobs-rn/catalog`、`npm run build:sites` 与 `npm run check:sites`，再按[工程规约](../../AGENTS.md)完成宿主回归。
- 切换简繁中文，打开嵌套入口后返回，确认收藏仍指向原页面。 在[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)区分源码核对、构建、模拟器和真机结果，标明失败与跳过项。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
