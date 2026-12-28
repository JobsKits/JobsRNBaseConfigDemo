# 安装后钩子

## 🔥 <span id="前言">前言</span>

> 当前总行数：3（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

根工程的 `scripts.postinstall` 调用 [postinstall.mjs](./postinstall.mjs)。脚本从自身位置解析工程根，读取私有 npm workspace 的声明，并核对应用实际解析到的入口与本地源码是否一致。宿主和各包须为私有，包的 `main` 与 `types` 须指向同一个包内 `src` 入口。包目录同级的[汇总官网](../../../JobsByRNPackages/.官网/index.html)只提供静态资源，安装检查跳过该目录。App 入口或图标缺失、版本不一致以及 workspace 链接缺失时，钩子返回非零退出码。修正对应声明后重新运行 `npm ci` 或 `npm run postinstall`。

原校验全部通过后，调用[依赖图谱生成器](../Dependencies/graph.mjs)更新项目官网。校验失败不写图谱。附加同步失败只告警，手动重建、只读检查与回归命令见[脚本说明](../../README.md#dependency-graph)。
