# JobsRNBaseConfigDemo · 交互体验与依赖数据中心

![Jobs出品，必属精品](../icon.png)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、数据同步](#sync)
- [二、发布与核对](#publish)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

[主站](./index.html) · [Bazel 构建](./index.html#bazel) · [组件目录](../JobsByRNPackages/.官网/index.html) · [数据底稿](./Dependencies/graph.json) · [项目规约](../AGENTS.md) · [Pages 工作流](../.github/workflows/website-pages.yml) · [macOS 与 Windows 本地构建与测试](../Scripts/fastlane/README.md)

**[首屏手机](./index.html#overview) · [交互体验](./index.html#lab) · [直接试用示例](./index.html#lab/JobsSwiftCalendarDemoVC)**

首屏标题完整显示 `JobsRNBaseConfigDemo`，名称前不加图标。首屏的[十语简介](./explorer.js)说明 App 支持 iPhone 和 iPad。上下两部手机独立导航，只预览手机布局。可在机内打开示例、返回上一级，点屏幕底部手势条回到首页。拖动机框旋转，点机框复位。机框聚焦时，用方向键旋转，按 `Home` 复位，按 `Esc` 返回。要体验旋转和分屏，请在 iPad 上[运行 App](../README.md#getting-started)。

下方手机在首页时，右栏列出五个快捷示例，点选后只在下方手机打开。两部手机与外层目录共用[筛选规则](../App/catalogFilter.ts)。先按当前语言的标题和可见副标题匹配，完整路由标识、控制器名、组名和分段名也能定位。没有直接结果时再按分组或分段片段查找。外层目录还支持按路由片段和源码路径补查，回车打开第一项。返回时保留搜索词和分组。桌面三栏与中间手机等高，搜索和分组固定，长列表与右侧说明各自滚动。窄屏依次改为两栏和单栏。

两部手机的目录、搜索和详情都使用工程的[图标映射](../App/catalog.ts)和[主题色](../JobsByRNPackages/JobsRNShell/src/theme-colors.ts)。各自的上下安全区、状态文字和手势条跟随机内主题。切换任一手机的外观后，另一部手机保留原设置。

[Unity WebGL](./index.html#lab/UnityDemoVC) 与 [Flutter Web](./index.html#lab/FlutterDemoVC) 在机内用「演练 +1」和 Web「发送 +1」验证宿主回执。官网不加载外部引擎，实际连接见[工程说明](../README.md#demo-guide)。

两处各嵌入本工程的 Expo Web 构建，提供 19 组、172 个入口，含原工程的 41 个待移植说明。原生扩展以目标端为准。 官网跳过启动广告，限制设备权限和外部请求。两处的偏好与临时存储隔离，刷新后恢复默认值。需要 WebAssembly 或浏览器文件系统的功能请用 localhost 或 HTTPS 验证。 请勿输入真实账户信息。路由条目含下级或条件入口，不能据此推算真机已验证的功能数。

图片加载页和按钮背景使用同一张[瀑布照片](https://unsplash.com/photos/VB-w_3dnyvI)（Andrew Coelho，[Unsplash 许可](https://unsplash.com/license)）。官网使用 [Picsum 1039](https://picsum.photos/id/1039/info) 的[离线副本](./Tools/Resources/picsum-1039.jpg)，手机端保留网络加载和缓存演示。

[设备投影和目录](./lab.js)使用随站提供的 [**Three.js**](https://threejs.org/) 将屏幕投影到机身。[应用交互](./phone.js)读取[本工程目录](./Phone/routes.js)。在工程根目录执行 [生成工具](./Tools/phone.mjs)对应的 `node .官网/Tools/phone.mjs` 更新嵌入应用和资源清单，先按工程说明安装依赖，追加 `--check` 只核对。在[首页](./index.html)的 `#demo-nearby` 元素上，用 `data-examples` 按展示顺序列出五个路由 ID。执行 `node .官网/Tools/site.mjs --check` 核对主站清单、示例入口和脚本。

对照手机、桌面与鸿蒙宿主的 npm 依赖，查看各端实际锁定的版本。 点击立方体或名称原地展开，可以切换依赖项与使用方。箭头由使用方指向依赖方。拖动或按左右键旋转，双指或加减键缩放，Home 复位。图中最多预览六个直连节点，下方清单可查看全部及间接关系。无 WebGL 时仍可操作标签和清单。

右上角的日月图标切换白天、黑夜或跟随系统。地球图标显示当前语言，可选简体中文、繁体中文、藏文、英文、日文、法文、西班牙文、德文、俄文、韩文或跟随系统。两项默认跟随系统，浏览器允许时在本地保存。语言按浏览器偏好顺序匹配，无匹配时显示简体中文。切换时保留图谱、搜索和筛选，包名、路径和命令保持原文。

## 一、<span id="sync">数据同步</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

来源为 `package.json · JobsByRNPackages/*/package.json · package-lock.json · Platforms/*/package-lock.json`。npm 安装成功并通过原有 postinstall 校验后同步。禁用脚本时手动生成。

在仓库根执行第一条命令生成，第二条只读检查。图谱未变时保留文件。双击主站时读取本地派生缓存，新检出可用 `node .官网/Tools/site.mjs --offline` 从底稿生成缓存，或直接在网页选取当前工程的 graph.json。HTTP 访问直接读取该 JSON。

```shell
node Scripts/Tools/Dependencies/graph.mjs
node Scripts/Tools/Dependencies/graph.mjs --check
node .官网/Tools/site.mjs --check
```

AI 先校验 schemaVersion 为 1。nodes 为节点名，internal 为本仓标识，specs 记录声明位置，edges 每一对按使用方、依赖方排列。resolved 存放锁定结果，direct 对应宿主直接引入，versions 按节点名查版本。没有解析结果时只展示声明，缺失字段表示无数据。节点数量包含依赖和宿主时不能当作自研组件数。修改时从 Git 差异追踪受影响的入口、组件和说明。

## 二、<span id="publish">发布与核对</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

Windows 本机构建先用[随包助手](./Tools/GitHealth.mjs)检查 [**Git for Windows**](https://gitforwindows.org/)。缺失时安装，旧版升级至官方最新稳定版。安装器校验大小和 SHA-256，完成后复检。无法查版时仅在已有 Git 可用的情况下警告并继续。`--check` 和 `--offline` 只检查本机版本，不联网安装。浏览器直接打开成品无需 Git。

[Pages 目标地址](https://jobskits.github.io/JobsRNBaseConfigDemo/) 在 main 分支推送后由工作流导出，先构建组件站，再用 jobs-pages 属性和固定文件清单导出主站。本地生成不提交、不部署。发布后检查同一提交的运行结论、真实页面与下载内容。

场景使用 [Three.js](https://threejs.org/) r180，本地 MIT 许可随脚本保留。几何与关系线由本站按选中节点绘制。验收时分别检查手机和桌面布局、三种主题、语言、搜索、点击、触控、键盘、无 WebGL 回退和原组件链接。浏览器模拟与真机结果分开记录。

<a id="🔚" href="#前言">我是有底线的➤点我回到首页</a>
