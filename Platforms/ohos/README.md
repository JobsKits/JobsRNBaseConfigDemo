# <span id="前言">Jobs 鸿蒙靶场</span>

[![React Native](https://img.shields.io/badge/React_Native-0.86.3-blue)](https://reactnative.dev/) [![RNOH](https://img.shields.io/badge/RNOH-0.86.1-green)](https://gitcode.com/OpenHarmony-RN)

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#jobs-toc-heading-1)
- [一、平台边界](#scope)
- [二、配置与复查](#verify)
- [三、依赖兼容](#overrides)

</details>
<!-- jobs-toc:end -->

## <span id="jobs-toc-heading-1" data-jobs-toc="v2">🔥 前言</span><!-- jobs-toc:heading-end -->

> 当前总行数：18（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

## 一、<span id="scope">平台边界</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

[**鸿蒙**](https://developer.huawei.com/consumer/cn/) 单独使用 [**React Native**](https://reactnative.dev/) `0.86.3` 和 [**RNOH**](https://gitcode.com/OpenHarmony-RN) `0.86.1`。子包有自己的依赖和锁文件，保留主工程的 [**Expo**](https://expo.dev/) 版本。[入口](./index.js) 注册 `JobsRNBaseConfigDemo`，由[原生页面](./harmony/entry/src/main/ets/pages/Index.ets) 加载，页面代码复用 [`Platforms/shared`](../shared/)。

[私有包](./package.json) 的 `jobsRNOH.versionPolicy` 设为 `highest-compatible-stable`。一键配置会在 [**npm**](https://www.npmjs.com/) 和 [**OHPM**](https://ohpm.openharmony.cn/) 都发布的版本中，按当前框架、原生 SDK 和项目约束筛选最高兼容稳定版。两端适配包锁定同一版本。手工执行 `npm ci` 只恢复当前锁文件。

## 二、<span id="verify">配置与复查</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

在本目录使用 [**Node.js**](https://nodejs.org/) 的兼容版本，范围见 `package.json` 的 `engines`。先安装 [**DevEco Studio**](https://developer.huawei.com/consumer/cn/deveco-studio/) 对应工具和 SDK，确保命令行能找到 `ohpm`、`hvigorw`、`JAVA_HOME` 和 `DEVECO_SDK_HOME`。

```sh
npm ci
npm audit
node --test Tests/RNOHDependencies.test.cjs
cd harmony
ohpm install --all
hvigorw --no-daemon tasks
```

`npm ci` 重建本目录的依赖，并[准备本地插件](./Scripts/PrepareHvigor.mjs/README.md)。最后一步会触发自动链接和代码生成，只检查配置与任务列表。签名、应用编译和上机运行需另外验证。

## 三、<span id="overrides">依赖兼容</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 仅在鸿蒙命令行工具的依赖链覆盖 `tar` 和 `json5-writer` 下的 `jscodeshift`。后者使用 `17.3.0`，去掉旧版 `micromatch`、`decode-uri-component` 和 `temp` 依赖链。
- `RNOH CLI 0.86.1` 需要 `extract({ cwd })` 返回可写流。[本地适配](./Packages/RNOHArchive/index.cjs) 将其接到 [**tar**](https://www.npmjs.com/package/tar) `8.1.9` 的异步接口。实际归档解析由上游库处理，适配层只提供此工具用到的解压方法。
- 升级命令行工具后，复查[归档及配置回写测试](./Tests/RNOHDependencies.test.cjs)和原生自动链接。上游已兼容新接口时，移除相应覆盖及本地适配。审计结果仅覆盖本目录的 `package-lock.json`。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
