# <span id="前言">Jobs RN · macOS</span>

[![macOS](https://img.shields.io/badge/macOS-14%2B-0369a1)](./macos/Podfile)
[![React Native macOS](https://img.shields.io/badge/react--native--macos-0.83.2-2563eb)](https://github.com/microsoft/react-native-macos)

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#jobs-toc-heading-1)
- [一、单独准备依赖](#setup)
- [二、工程入口](#sources)

</details>
<!-- jobs-toc:end -->

---

## <span id="jobs-toc-heading-1" data-jobs-toc="v2">🔥 前言</span><!-- jobs-toc:heading-end -->

> 当前总行数：22（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

在[靶场根目录](../../README.md)的「一键配置 RN 项目」中勾选 macOS。配置工具准备本目录的 JavaScript 依赖和原生 Pods，完成后返回配置结果。

## 一、<span id="setup">单独准备依赖</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

在 Mac 上安装 [**Xcode**](https://developer.apple.com/xcode/)、[**Node.js**](https://nodejs.org/) 和 [**CocoaPods**](https://cocoapods.org/)。从靶场根目录执行以下命令。

```sh
cd Platforms/macos
npm ci
pod install --deployment --project-directory=macos
```

`npm ci` 按[本端锁文件](./package-lock.json)重建本端的 `node_modules/`。[**React Native macOS**](https://github.com/microsoft/react-native-macos) 0.83.2 配套 React Native 0.83.10 和 React 19.2.0。依赖与上层 Expo 工程独立，保留手机端原有版本。

`pod install --deployment` 按[原生锁文件](./macos/Podfile.lock)还原依赖，生成 `macos/JobsRNBaseConfigDemo.xcworkspace`。首次安装需要联网下载第三方源码和 Hermes。此过程不编译或启动应用。

## 二、<span id="sources">工程入口</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| 入口 | 职责 |
| --- | --- |
| [package.json](./package.json) | 定义本端依赖和脚本。`npm run pods` 用于按 Podfile 安装或更新锁文件。`npm start` 启动 Metro，`npm run macos` 单独构建并启动应用。 |
| [index.js](./index.js) | 将[共享界面](../shared/App.tsx)注册为 `JobsRNBaseConfigDemo`，与原生窗口使用同一个组件名。 |
| [metro.config.js](./metro.config.js) | 通过[共享解析规则](../shared/metro.js)让本端加载自己的 React 和 macOS 适配包。 |
| [Podfile](./macos/Podfile) | 从本端适配包加载原生配置脚本。依赖安装和安装后处理都使用同一套桌面源码。 |
| [Xcode 工程](./macos/JobsRNBaseConfigDemo.xcodeproj/project.pbxproj) | 仅包含 `JobsRNBaseConfigDemo-macOS` 应用目标，最低支持 macOS 14。安装 Pods 后请从工作区进入。 |
| [Swift 窗口](./macos/JobsRNBaseConfigDemo/JobsRNBaseConfigDemoApp.swift) | 调试配置连接 Metro，发布配置读取应用内的 `main.jsbundle`。 |

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
