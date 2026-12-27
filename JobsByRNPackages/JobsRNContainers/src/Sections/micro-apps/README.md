# 微应用与容器技术学习 Demo 源码

![Jobs出品，必属精品](https://picsum.photos/1500/400)

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：13（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

这些文件由 JobsRNContainers 的公共入口供功能实验室调用。首页入口列表见 [Section 说明](<../../../../../App/Sections/micro-apps/README.md>)。

## 一、<span id="details">示例与源码</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- [Sessions.tsx](<Sessions.tsx>)
- [PlatformLab.tsx](<PlatformLab.tsx>)
- [OfflinePWA.tsx](<OfflinePWA.tsx>)
- [JobsRemoteKits 原生宿主](./JobsRemoteKits.tsx)与[浏览器宿主](./JobsRemoteKits.web.tsx)分别使用 WebView 和脚本沙箱。打开「微应用与容器技术学习 → JobsRemoteKits」，在练习桌面试拒绝、允许 30 秒、输入和收回。[语言适配器](./practice.ts)按[应用语言](./practice.json)更新提示、剩余秒数、画布和无障碍名称。仅操作本地画布，没有系统录屏或真实控制。
- [单文件内容](./JobsRemoteKits.json)的 `html` 值逐字节保留 JobsRemoteKits 的 `Demo/Embedded/index.html`。更新时从组件重新生成并核对解码后的字节，禁止改为远程页面。运行 `npm run check:catalog`、`npm run typecheck`、`npm run bundle:android`、`npm run bundle:ios`。原生安装后还需检查页面退出和重开状态。
- [内嵌本地页面](../../LabFrame.tsx)在手机应用中使用 WebView，网页使用仅允许脚本的独立 iframe。微应用草稿由宿主处理。浏览器仅检查本地离线包，外部 HTTPS 检查请使用手机应用。
- [MicroApp.tsx](<MicroApp.tsx>)
- [Sandbox.tsx](<Sandbox.tsx>)

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
