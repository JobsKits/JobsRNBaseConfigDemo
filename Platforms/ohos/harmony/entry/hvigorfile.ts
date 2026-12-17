import { hapTasks } from '@ohos/hvigor-ohos-plugin';
import { createRNOHModulePlugin } from '@rnoh/hvigor-plugin';

export default {
  system: hapTasks,
  plugins: [createRNOHModulePlugin({
    // 配置同步不接管设备上的端口转发。
    metro: null,
    codegen: { rnohModulePath: './oh_modules/@rnoh/react-native-openharmony' }
  })]
};
