# React Native 组件官网

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、生成与核对](#generate)
- [二、离线交互与验收](#verify)
- [三、共享运行资源](#assets)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：25（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

双击[组件目录](../../../JobsByRNPackages/.官网/index.html)，断网也能搜索包名、依赖和用途。点击分类环图或图例筛选，按名称或分数排序。组件卡片新开子站，[数据库与版本](../../../JobsByRNPackages/.官网/index.html#storage)可直达每个包的存储说明。

## 一、<span id="generate">生成与核对</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在本目录执行以下命令。只需工程指定的 [**Node.js**](https://nodejs.org/)，无需启动模拟器或安装应用依赖。

```sh
node generate.mjs
node generate.mjs --check
```

- [生成入口](./generate.mjs)按[宿主清单](../../../package.json)与[工作区](../../../JobsByRNPackages/README.md)逐包比对名称、版本和私有属性。依赖按实际清单分组，自建包链接本地官网，外援链接 [**GitHub**](https://github.com/) 项目。桌面及鸿蒙宿主版本取自各端独立清单。
- 无参数只改有差异的目录与子站 `index.html`，保留其他资源。`--check` 只读检查，打印待同步文件。缺包、评分不平、文档不全、未知依赖、缺资源或页面过期时返回非零退出码。先修正文档、清单或模板，再重建。工程根目录对应 `npm run build:sites` 和 `npm run check:sites`。
- [文档解析](./readme.mjs)读取各包 `README.md` 中的 `jobs-rn:start` 与 `jobs-rn:end` 注释之间的内容，忽略外层目录和行数。参照[目录包](../../../JobsByRNPackages/JobsRNCatalog/README.md)，保留九个章节标识和存储段。评分须按本包实际结果修订，生成器只复算分项。架构与调用流程使用 [**Mermaid**](https://mermaid.js.org/) 线性流程图，支持 `flowchart LR`、`flowchart TD` 与按顺序编号的方框箭头。网页按连接顺序纵排，保留原始源码。复杂拓扑需先扩展解析器。
- 在[场景清单](./examples.mjs)登记分类、示例动作及返回值。新增模型同步[三维场景](../../../JobsByRNPackages/.官网/Scene.js)和[页面模板](./layout.mjs)。浏览器只模拟操作过程，不访问设备、发送凭据或操作实际数据库。

## 二、<span id="verify">离线交互与验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

主题与语言默认跟随系统，支持白天、黑夜和十种语言。浏览器允许时在 `localStorage` 记录 `jobs-component-theme` 和 `jobs-component-language`。目录与各组件共用[语言交互](../../../JobsByRNPackages/.官网/Language.js)和[站内译文](../../../JobsByRNPackages/.官网/LanguageData.js)，包说明与验证记录保留未翻译的原文。拖动或点按场景，亦可用方向键切换，`Home` 复位。无图形加速时可操作场景下方按钮。图表支持滚轮、双指、鼠标中键拖动和键盘缩放，方向键平移，`0` 复位。代码折叠后仍可复制。

[可选浏览器验收](./verify.mjs)使用本机 [**Chrome**](https://www.google.com/chrome/) 与独立的 [**Playwright**](https://playwright.dev/) 依赖目录。示例在临时目录安装工具，不改变应用依赖。已有独立依赖时可直接传入该目录。指定 `CHROME_PATH` 可改用本机其他兼容浏览器。指定 `RN_SITE_SCREENSHOTS` 为已有输出目录可保存核对截图。

```sh
tools_dir="$(mktemp -d)"
npm install --prefix "$tools_dir" --no-audit --no-fund playwright-core@1.57.0
node verify.mjs "$tools_dir"
```

逐站核对宽窄布局、桌面图形、触控降级、主题和语言恢复、筛选、新开标签、锚点、图表与代码操作。控制台给出测试结果，失败时定位到断言或浏览器错误。触控模拟和原生手机实测分开登记。

## 三、<span id="assets">共享运行资源</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

[**Three.js**](https://threejs.org/) `0.180.0` 与同版圆角几何体通过 [**esbuild**](https://esbuild.github.io/) 生成[共享离线库](../../../JobsByRNPackages/.官网/Three.js)，文件头保留上游许可。场景和排版沿用 Jobs 自有组件官网代码，并使用本工程的交互数据。只在变更图形依赖或导出时执行[重建工具](./build-three.mjs)，会替换共享库，之后重新核对全部页面。

```sh
tools_dir="$(mktemp -d)"
npm install --prefix "$tools_dir" --no-audit --no-fund esbuild@0.28.2 three@0.180.0
node build-three.mjs "$tools_dir"
```

[导出工具](./export.mjs)按锁文件复制静态资源，参数须为尚不存在的输出目录。例如执行 `node export.mjs "$(mktemp -d)/site"` 后，打开输出根目录的 `index.html` 即可进入组件目录。导出物只包含站点，离线查阅源码与 README 请保留完整工作树。

部署静态站时保留 `JobsByRNPackages/.官网/` 的全部脚本和样式，以及各包的 `.官网/index.html`。官网之间通过相对路径跳转，离线源码链接指向工作树，在本仓的 [**GitHub Pages**](https://pages.github.com/) 下指向 `main` 分支。生成或检查不会发布站点。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
