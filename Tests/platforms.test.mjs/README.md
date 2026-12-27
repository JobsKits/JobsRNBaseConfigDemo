# <span id="前言">RN 独立平台测试</span>

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#jobs-toc-heading-1)

</details>
<!-- jobs-toc:end -->

---

## <span id="jobs-toc-heading-1" data-jobs-toc="v2">🔥 前言</span><!-- jobs-toc:heading-end -->

> 当前总行数：7（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

按[平台说明](../../Platforms/README.md)准备依赖，在靶场根目录执行 `npm run check:platforms`。

[测试入口](./platforms.test.mjs)检查每个平台的清单、原生入口和依赖锁。检测到对应的 `node_modules` 后，进一步从该平台的入口解析 Metro 模块图。检查共享页面实际引用[基础控件](../../JobsByRNPackages/JobsRNControls/README.md)和[计时](../../JobsByRNPackages/JobsRNTimers/README.md)源码，React 与 RN 保持使用各平台安装的版本。若平台未安装，第二项会显示跳过。完整验证应通过六项，跳过零项。检查过程不安装依赖或启动应用。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
