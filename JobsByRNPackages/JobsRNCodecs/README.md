# JobsRNCodecs

![私有源码包](https://img.shields.io/badge/npm-private-2563eb) ![版本](https://img.shields.io/badge/version-1.0.0-087f5b)

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、用途与边界](#scope)
- [二、接入示例](#usage)
- [三、适用环境](#environment)
- [四、公开接口](#api)
- [五、依赖与调用](#dependencies)
- [六、架构](#architecture)
- [七、调用流程](#flow)
- [八、工程评分](#score)
- [九、验收](#validation)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：47（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[本地官网](./.官网/index.html) · [组件目录](../README.md) · [包清单](./package.json) · [公开入口](./src/index.ts) · [维护规约](./AGENTS.md)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNCodecs/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/codecs` 将文本压缩归档、历史归档读取、图像字节编码和 PNG 生成集中在纯函数中。图片前后缀用于辨认数据格式，请勿把编码结果当作加密数据。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。

```ts
import { compressString, decompressString, encodeImage, decodeImage, encodePNG } from '@jobs-rn/codecs';

export const restored = decompressString(compressString('示例文本'));
const pixels = new Uint8Array([32, 98, 210, 255]);
const png = encodePNG(1, 1, pixels);
export const bytes = decodeImage(encodeImage(png, 'Base64'), 'Base64');
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/codecs`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。需要 `Uint8Array` 与 [**pako**](https://github.com/nodeca/pako)。仅处理内存数据，图片选择、格式转换和文件读写交给宿主。

**存储**　无持久化。文本归档采用 `JobsZlib1:` 标记，支持读取匹配的历史二进制归档。图片编码字符串需要保留约定前后缀。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- `compressString` 与 `decompressString` 成对使用。去除空白后的归档和解压输出分别限制为 2,000,000 个字符串代码单元。无效归档或损坏数据会抛错。
- `imageCodecs` 与 `ImageCodec` 覆盖 Hexadecimal、Base16、Base32、Base64、Base85、MIME。`encodeImage` 和 `decodeImage` 必须使用同一编码。`encodeBase64` 只返回普通编码。
- `encodePNG(width, height, rgba)` 使用连续 RGBA 字节。宽高需为正整数，输入长度等于宽 × 高 × 4，调用方需限制图像尺寸。

六种格式均支持空字节往返。Base32、Base64 和 MIME 允许省略填充，显式填充必须完整。PNG 宽高必须为正整数。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[字符串演示](../JobsRNServices/src/Sections/utilities/stringTools.tsx)、[图片存储演示](../JobsRNServices/src/Sections/shared/photos.tsx)、[兼容导出](../JobsRNServices/src/index.ts)。

[清单](./package.json)声明的运行依赖由宿主提供，包括`pako ^2.1.0`。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["文本或图像字节"] --> B["公开编解码函数"]
    B --> C["压缩器或编码表"]
    C --> D["归档或 PNG 数据"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["输入原文"] --> B["压缩并加归档标记"]
    B --> C["识别标记和校验上限"]
    C --> D["还原原文或报告错误"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **81 / 100 分**。2026-12-26 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 入口分开处理文本、带标记图片和原始字节，公开编码选项类型。 |
| 接入 | 20 / 20 | 字符串演示按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 21 / 25 | 无需界面。同步压缩和整图缓冲会占用主线程与内存，宿主需先控制输入尺寸。 |
| 真机证据 | 0 / 15 | 待验。在目标运行时回读中英文及表情文本，逐种编码往返同一小图，并拒绝损坏归档。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/codecs
npm run test:packages
npm run check:sites
```

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-core.test.mjs)，6 项通过，失败与跳过均为 0。覆盖文本归档、六种图像编码、空字节、非法填充、PNG 扫描行解压和小数尺寸拒绝。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。在目标运行时回读中英文及表情文本，逐种编码往返同一小图，并拒绝损坏归档。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
