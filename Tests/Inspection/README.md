# React Native WebSocket 自动巡检

## 🔥 <span id="前言">前言</span>

> 当前总行数：9（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

先把当前工程 App 安装到 iOS 模拟器或 Android 模拟器／真机。用 Debug 安装时保留 Metro。

## 一、<span id="inspection">巡检命令与结果</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

巡检依赖 Dart 和 Maestro，设备 ID 来自 `maestro list-devices`。巡检从首页搜索进入 WebSocket 页面，使用真实握手和文本帧核对双向收发。 [Maestro 设备说明](https://docs.maestro.dev/maestro-flows/flow-control-and-logic/specify-and-start-devices)

在工程根目录运行：

```bash
dart run Tests/Inspection/run_websocket.dart ios '<iOS 模拟器 UUID>'
dart run Tests/Inspection/run_websocket.dart android '<Android 设备序列号>'
```

iOS 模拟器使用 `127.0.0.1`，Android Studio 模拟器使用 `10.0.2.2`。Android 真机和电脑需在同一局域网，再把电脑的局域网 IPv4 作为第三个参数。测试使用临时端口，收到 App 的 `Hello WebSocket` 才返回测试消息。

`build/inspection/websocket-<运行时间>/` 保存 Maestro 步骤、`result.xml`、服务端 `websocket.log` 和连接／收发／断开三张截图。测试失败返回非零退出码。iPhone 真机可用 App 内同一页面手动联调。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
