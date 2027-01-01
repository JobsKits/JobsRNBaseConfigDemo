# React Native 自动巡检

## 🔥 <span id="前言">前言</span>

> 当前总行数：47（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

先把当前工程 App 安装到 iOS 模拟器或 Android 模拟器／真机。用 Debug 安装时保留 Metro。在工程根目录运行 `node --test --test-name-pattern "iPad" Tests/platforms.test.mjs/platforms.test.mjs Tests/runtime-ui.test.mjs` 可检查设备配置、目录宽度与菜单高度。系统分屏和浮钟位置还需在 iPad 上检查。

## 一、<span id="inspection">WebSocket 巡检命令与结果</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

巡检依赖 Dart 和 Maestro，设备 ID 来自 `maestro list-devices`。巡检从首页搜索进入 WebSocket 页面，使用真实握手和文本帧核对双向收发。 [Maestro 设备说明](https://docs.maestro.dev/maestro-flows/flow-control-and-logic/specify-and-start-devices)

在工程根目录运行：

```bash
dart run Tests/Inspection/run_websocket.dart ios '<iOS 模拟器 UUID>'
dart run Tests/Inspection/run_websocket.dart android '<Android 设备序列号>'
```

iOS 模拟器使用 `127.0.0.1`，Android Studio 模拟器使用 `10.0.2.2`。Android 真机和电脑需在同一局域网，再把电脑的局域网 IPv4 作为第三个参数。测试使用临时端口，收到 App 的 `Hello WebSocket` 才返回测试消息。

`build/inspection/websocket-<运行时间>/` 保存 Maestro 步骤、`result.xml`、服务端 `websocket.log` 和连接／收发／断开三张截图。测试失败返回非零退出码。iPhone 真机可用 App 内同一页面手动联调。

## 二、<span id="locales">逐页检查语言</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

[浏览器巡检](./check-locales.mjs)需要本机 [**Chrome**](https://www.google.com/chrome/) 和 [**Playwright**](https://playwright.dev/) 的 playwright-core。下面将巡检依赖和结果留在构建目录。从工程根目录执行，重复运行会更新对应页面截图和记录。

```bash
npm install --prefix build/inspection/tools --no-save --ignore-scripts playwright-core@1.65.1
npx expo export --platform web --output-dir build/inspection/web
node Tests/Inspection/check-locales.mjs build/inspection/web build/inspection/pages build/inspection/tools/node_modules/playwright-core
```

最后一条命令可以追加语言代码与路由正则，例如 `en "^(JobsRemoteKitsDemo|JobsSwiftCommentDemoVC)$"`。默认按[目录](../../JobsByRNPackages/JobsRNCatalog/src/catalog.ts)逐个进入 147 个一级与 25 个二级入口，在 11 种语言下检查首屏文案、占位符、读屏标签及可见内嵌页。浏览器只允许访问本地导出，关闭开屏和悬浮钟。每个语言子目录按路由 ID 保存 PNG 与 JSON。

在最后一条命令前加 `THEME=1` 可同时检查系统浅色、手动深色、系统深色下手动浅色、切回跟随与系统再变浅。核对偏好、整页实际背景色、可见 iframe 主题和 JobsRemoteKits 共享按钮。可用 `WORKERS=1` 降低并发。

## 三、<span id="native-theme">两端模拟器逐页切换语言和主题</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

先安装根工程锁定的依赖。请使用独立模拟器，巡检会写入 App 偏好、历史和示例数据。文件从工程根目录解析，设备参数必须指向同一台已启动的模拟器。使用原生模块及静态资源匹配的 iOS 模拟器 Release 构建与 Android Debug 构建。变更原生依赖或配置后按[构建说明](../../README.md#getting-started)重建。不要复用真机应用或分发巡检包。

[准备脚本](./native/prepare.mjs)仅在 `build/native-audit/` 生成临时入口，保留实际页面、包分派、导航、状态管理和存储。关闭开屏与转场，给已挂载视图绑定引用，记录首页、二级入口、主题按钮与返回按钮的实际回调。[中转服务](./native/relay.cjs)仅监听本机 8765 与 8082 端口。每个平台同时连接一台设备和一个巡检进程。正式 App 不连接巡检服务。

```bash
node Tests/Inspection/native/prepare.mjs
node Tests/Inspection/native/relay.cjs
```

另开终端，设置 `IOS_ID`、`ANDROID_ID` 为实际设备标识。iOS 将 `IOS_APP` 设为本地模拟器构建产物路径，复制后仅在副本更新 JS。Android 使用开发服务器端口为 8082 的 Debug 包，`ANDROID_APK` 指向它的路径。单平台运行时跳过另一平台。

```bash
OUT=build/native-audit
ditto "$IOS_APP" "$OUT/JobsRNDemo.app"
node_modules/.bin/expo export:embed --entry-file "$OUT/index.ts" --platform ios --dev false --bytecode --bundle-output "$OUT/JobsRNDemo.app/main.jsbundle"
xcrun simctl install "$IOS_ID" "$OUT/JobsRNDemo.app"
xcrun simctl launch "$IOS_ID" com.jobs.JobsRNBaseConfigDemo

adb -s "$ANDROID_ID" install -r "$ANDROID_APK"
adb -s "$ANDROID_ID" reverse tcp:8082 tcp:8082
adb -s "$ANDROID_ID" reverse tcp:8765 tcp:8765
CI=1 node_modules/.bin/expo start --localhost --port 8097
```

在第三个终端为同一组模拟器设置设备标识。开发服务器启动后执行下列步骤，等中转服务显示设备连接，再开始该平台的巡检。每次修改源码后重新生成入口、导出 iOS 包并重新启动 Metro 和 App。

```bash
adb -s "$ANDROID_ID" shell am start -n com.jobs.jobsrnbaseconfigdemo/.MainActivity
for MODE in light dark; do
  NIGHT=no
  if [ "$MODE" = dark ]; then NIGHT=yes; fi
  xcrun simctl ui "$IOS_ID" appearance "$MODE"
  adb -s "$ANDROID_ID" shell cmd uimode night "$NIGHT"
  node Tests/Inspection/native/run.mjs ios "$IOS_ID" "$MODE"
  node Tests/Inspection/native/run.mjs android "$ANDROID_ID" "$MODE"
  node Tests/Inspection/native/run.mjs ios "$IOS_ID" "$MODE" --shell
  node Tests/Inspection/native/run.mjs android "$ANDROID_ID" "$MODE" --shell
done
node Tests/Inspection/native/gallery.mjs
```

- [驱动](./native/drive.js)调用已绑定的页面按钮回调，语言用宿主偏好接口切换。系统浅色时每页采集 13 步，覆盖全部 11 种语言。系统深色时每页采集 4 步。每批均核对手选白天、黑夜、恢复跟随，以及返回首页的语言和外观。`--shell` 另从设置行循环切换，检查首页、抽屉、设置、设备、世界时钟、最近使用、崩溃列表和详情、搜索。
- [巡检脚本](./native/run.mjs)核对活动路由、原生视图高度和文字、译后标题、主题偏好、有效色表、原生 Appearance。非中日文检查意外汉字，仅按页面放行已知姓名、头像首字和验证码字形。JobsRemoteKits 另外等待截图中出现相应主题的共享按钮，仍需查阅内嵌正文和画布。宿主文字树不包含网页和键盘布局。
- 末尾可传路由正则。默认保存每页英文双图与 JobsRemoteKits 各语言图。`SHOTS=sample` 时仅为 JobsRemoteKits 截图，其他页面仍逐页记录。`RESUME=1` 先按当前检查条件复核同一构建的已有记录，补跑缺失和异常页。将设备标识换成 `--verify` 可离线复验该批记录。更换构建后不要用续跑跳过受影响页面。
- 用浏览器打开 `build/native-audit/index.html` 查看批次、明暗图与逐步文字。宿主截图在各批次的 `shell/`。如果另外保存了本地练习实点截图，生成器会按[约定文件名](./native/gallery.mjs)从同级的 `ios-remote-taps/` 与 `android-remote-taps/` 读取，独立显示授权、切换、拦截和停止四个状态。缺截图、缺记录与失败分开显示。待移植页只核对占位内容。该结果不能代替真实触摸、全部交互分支、真机权限、外部站点、联网能力或母语审校。
- 结束后停止中转服务与 Metro，移除本次建立的两条 adb reverse 映射，并恢复测试前的系统外观或关闭专用模拟器。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
