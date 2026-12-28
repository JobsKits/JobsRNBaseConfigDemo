# JobsByRNPackages 维护规约

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、工作区与依赖](#package)
- [二、文档与站点](#documentation)
- [三、验收](#verify)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：22（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

先核对[工程规约](../AGENTS.md)、[组件目录](./README.md)与目标包的 `AGENTS.md`。修改范围以当前 [**React Native**](https://reactnative.dev/) 工程内由 Jobs 维护的源码为限。

## 一、<span id="package">工作区与依赖</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 复用前先看真实调用和现有包。按可独立使用的能力拆包，页面业务、权限确认、导航和宿主资源留在应用层。组件通过参数和回调接入，禁止读取宿主源码、跨包相对路径及外部工程资源。
- 新包目录用 `JobsRN...`，清单名用 `@jobs-rn/...`。保持 `private: true`，`main` 和 `types` 指向同一源码入口。提供包级 `tsconfig.json` 与 `npm run typecheck`。组件集合下的 `.官网/` 只承载站点。
- 运行依赖按实际导入写进 `peerDependencies`，约束和[宿主依赖](../package.json)对齐。根依赖直接登记每个本地包的精确版本，同步[锁文件](../package-lock.json)，保留安装后本地解析校验。禁止环依赖、深层导入和私有包发布。
- 改包名或公开接口前先查所有消费者，保留必要的兼容导出。资源优先作为参数传入，包自带的静态资源放 `Resource/`，不得依赖其他仓库或开发机绝对路径。

## 二、<span id="documentation">文档与站点</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 变更源码时，同步本目录索引、对应包 `README.md`、`AGENTS.md`、[宿主说明](../README.md)与[资产盘点](<../.项目相关报告/RN App 骨架资产盘点.md>)。说明入口、行为、默认值、持久化、生命周期、平台差异和验证结果。
- 每包保留唯一的 `<!-- jobs-rn:start -->` 至 `<!-- jobs-rn:end -->` 区块，按[读取逻辑](../Scripts/Tools/PackageSites/readme.mjs)维护九个章节。第一个 `ts` 或 `tsx` 代码块必须是可独立编译的真实接入示例。架构与流程提供可编辑的 [**Mermaid**](https://mermaid.js.org) 源码，当前生成器支持线性图。
- 每包在 `.官网/index.html` 提供独立入口。更新[分类、示例与交互状态](../Scripts/Tools/PackageSites/examples.mjs)，对照公开 API 检查 [**Three.js**](https://threejs.org/) 操作结果。自建依赖指向对应组件官网，外部依赖指向经核对的 [**GitHub**](https://github.com) 项目。生成页通过源文档与模板维护。
- 评分总分 100，逐项记录分值、证据与失分原因。源码与依赖变动后复评，分清静态检查、运行测试、两端编译及真机记录，标注日期、环境、用例范围、失败和跳过。

## 三、<span id="verify">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

从工程根运行以下命令。先复核源文档，再生成官网并执行全套检查。

```shell
npm run build:sites
npm run check
npm run bundle:ios
npm run bundle:android
```

- [包检查](../Scripts/Tools/Packages/check.mjs)会跟踪宿主实际依赖链，并将每个包和接入片段放入临时宿主编译。调整公共 API 后补正常、无效和边界输入的运行测试，并按工程规约实际编译、运行受影响平台。
- 打开[汇总官网](./.官网/index.html)，检查分类、搜索、排序、各包跳转及返回。逐站检查离线资源、三项主题、窄屏、键盘、触控、图表缩放和无图形加速回退。不得把站点演示当作真实客户端运行证据。
- 只记录实际运行结果。网络服务、真实设备和托管发布单独核验。未获用户授权时不提交、不推送、不发布。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
