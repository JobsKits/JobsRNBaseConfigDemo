const path = require('node:path');

// 共享源码的裸包导入从所选平台解析，避免误用上层 Expo 的 React 或 RN。
module.exports = function platformConfig(root, adapter, harmony) {
  const shared = [__dirname, path.resolve(root, '../../JobsByRNPackages')];
  const modules = path.join(root, 'node_modules');
  const resolver = {
    nodeModulesPaths: [modules],
    resolveRequest(context, name, platform) {
      const sharedImport = shared.some(dir => context.originModulePath.startsWith(dir + path.sep));
      const ctx = sharedImport && !name.startsWith('.') && !path.isAbsolute(name)
        ? { ...context, originModulePath: path.join(root, 'index.js') }
        : context;
      if (harmony) return harmony(ctx, name, platform);
      const target = name.replace(/^react-native(?=\/|$)/, adapter);
      return ctx.resolveRequest(ctx, target, platform);
    },
  };
  if (adapter === 'react-native-windows') {
    resolver.blockList = [
      /[/\\]Platforms[/\\]windows[/\\]windows[/\\]/,
      /[/\\]react-native-windows[/\\](build|target)[/\\]/,
      /\.ProjectImports\.zip$/,
    ];
  }
  return { watchFolders: shared, resolver };
};
