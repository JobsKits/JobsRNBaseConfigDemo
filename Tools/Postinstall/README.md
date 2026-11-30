# 安装后钩子

根工程的 `scripts.postinstall` 调用 [postinstall.mjs](./postinstall.mjs)。脚本从自身位置解析工程根，读取私有 npm workspace 的声明，并核对应用实际解析到的入口与本地源码是否一致。App 入口或图标缺失、版本不一致以及 workspace 链接缺失时，钩子返回非零退出码。修正对应声明后重新运行 `npm ci` 或 `npm run postinstall`。
