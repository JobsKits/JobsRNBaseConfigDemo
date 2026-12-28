# 项目脚本

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、项目级 Agent Skills](#jobs-toc-heading-2)
- [二、开发与验证工具](#jobs-toc-heading-3)
- [三、官网依赖数据中心](#dependency-graph)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：19（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

## <span id="jobs-toc-heading-2" data-jobs-toc="v2">一、项目级 Agent Skills</span><!-- jobs-toc:heading-end -->

在工程根目录运行 `./Scripts/ScriptsByAI.command/ScriptsByAI.command`，安装或更新本工程的 [Agent Skills](./ScriptsByAI.command/README.md)。

iOS 原生目录与 Podfile 由 Expo 生成。项目级 Skills 使用本节的独立入口。

## <span id="jobs-toc-heading-3" data-jobs-toc="v2">二、开发与验证工具</span><!-- jobs-toc:heading-end -->

- [Fastlane 本地任务](./fastlane/README.md) · 双击 [macOS 菜单](./fastlane/【MacOS】🚀Fastlane.command/【MacOS】🚀Fastlane.command)或 [Windows 菜单](./fastlane/【WindowsOS】🚀Fastlane.ps1/【WindowsOS】🚀Fastlane.cmd)，运行组件测试和类型检查，导出两端 Metro 资源。
- [npm 安装校验](<./Tools/Postinstall/README.md>) · 核对 Expo 启动资源与私有工作区
- [组件编译与测试](./Tools/Packages/README.md) · 核对包边界、宿主引用和文档示例
- [组件官网](./Tools/PackageSites/README.md) · 生成、离线浏览器检查与静态导出
- [iOS 部署目标](./Tools/DeploymentTarget.xcconfig) · 供本地和持续集成构建使用

## 三、<span id="dependency-graph">官网依赖数据中心</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

[安装钩子](./Tools/Postinstall/postinstall.mjs)在 `npm ci` 和 `npm install` 的原有校验成功后调用[离线生成器](./Tools/Dependencies/graph.mjs)，自动创建或更新 [graph.json](../.官网/Dependencies/graph.json)。只读 [package.json](../package.json)、工作区清单与 [package-lock.json](../package-lock.json)，无须联网、安装工具或加载依赖代码。按 [jobsRNPlatforms](../package.json) 同时读取 [MacOS、Windows 和鸿蒙的独立宿主](../Platforms/README.md)。各端在自己的安装收尾同步整张图，鸿蒙先准备 Hvigor。只统计 npm 依赖，原生 Pods、Gradle 与 OHPM 各自核对。

- 在[项目官网](../.官网/index.html)查看依赖和使用方。程序读取 `schemaVersion: 1`。顶层 `specs` 给出本地清单路径，`edges` 每对值按使用方、依赖方排列，`direct` 汇集宿主直接声明。声明包括运行、开发、可选和同伴依赖。
- `resolved` 按锁文件中的链接和嵌套位置解析，`versions` 按节点标识索引。同名实例按版本和上下文区分。平台未必实际安装所有候选包，锁中未解析的可选引用只记入 `notes`。仅发布名称、版本、关系和清单相对路径，省略下载地址和凭据。
- 缺锁、版本不一致或原校验失败保留上次数据。原校验失败按原逻辑报错，附加同步异常只告警。内容相同不重写，变化时用临时文件原子替换。本地双击使用的 `offline.js` 缓存随图重建，不提交、不发布。使用 `--ignore-scripts` 或缺缓存时从本仓根执行第一条命令。第二条只读核验，数据缺失或过期返回非零。第三条执行[隔离回归](./Tools/Dependencies/graph.test.mjs)。

```sh
node Scripts/Tools/Dependencies/graph.mjs
node Scripts/Tools/Dependencies/graph.mjs --check
node --test Scripts/Tools/Dependencies/graph.test.mjs
```

<a id="🔚" href="#前言">我是有底线的➤点我回到首页</a>
