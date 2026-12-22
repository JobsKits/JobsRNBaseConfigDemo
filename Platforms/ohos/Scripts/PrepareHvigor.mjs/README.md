# <span id="前言">准备鸿蒙构建插件</span>

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#jobs-toc-heading-1)
- [一、安装与补齐归档](#usage)

</details>
<!-- jobs-toc:end -->

---

## <span id="jobs-toc-heading-1" data-jobs-toc="v2">🔥 前言</span><!-- jobs-toc:heading-end -->

> 当前总行数：8（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[准备脚本](./PrepareHvigor.mjs) 由[鸿蒙子包](../../package.json)的 `postinstall` 触发，读取已安装的 [**RNOH**](https://gitcode.com/OpenHarmony-RN) 命令行工具版本，原样复制配套归档到子包的 `.rnoh/hvigor.tgz`。短路径可避免 [**pnpm**](https://pnpm.io/) 缓存文件名超长。[插件配置](../../harmony/hvigor/hvigor-config.json5) 使用此相对路径。

## 一、<span id="usage">安装与补齐归档</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

在 `Platforms/ohos` 执行 `npm ci` 即可。已安装开发依赖但跳过生命周期脚本时，执行 `npm run postinstall` 补齐。脚本按内容判断是否更新，拒绝将符号链接目录作为输出目录。归档缺失时请先核对依赖安装情况，勿修改第三方源码。

[返回鸿蒙靶场](../../README.md)

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
