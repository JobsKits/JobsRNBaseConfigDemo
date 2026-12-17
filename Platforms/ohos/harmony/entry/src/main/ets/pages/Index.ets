import {
  AnyJSBundleProvider,
  JSBundleProvider,
  MetroJSBundleProvider,
  ResourceJSBundleProvider,
  RNApp,
  RNOHCoreContext,
  RNOHErrorDialog
} from '@rnoh/react-native-openharmony';
import { createRNOHPackages } from '../RNOHPackagesFactory';

const appKey = 'JobsRNBaseConfigDemo';

@Entry
@Component
struct Index {
  @StorageLink('RNOHCoreContext') private context: RNOHCoreContext | undefined = undefined;

  // 发行包只使用原生资源。调试时允许先连接 Metro，再回退到本地资源。
  private bundleProvider(context: RNOHCoreContext): JSBundleProvider {
    const bundle = new ResourceJSBundleProvider(context.uiAbilityContext.resourceManager, 'bundle.harmony.js');
    if (context.isDebugModeEnabled) {
      return new AnyJSBundleProvider([new MetroJSBundleProvider(), bundle]);
    }
    return bundle;
  }

  build() {
    Column() {
      if (this.context) {
        if (this.context.isDebugModeEnabled) {
          RNOHErrorDialog({ ctx: this.context })
        }
        RNApp({
          appKey: appKey,
          rnInstanceConfig: {
            name: appKey,
            createRNPackages: createRNOHPackages,
            fontResourceByFontFamily: {},
            enableDebugger: this.context.isDebugModeEnabled
          },
          jsBundleProvider: this.bundleProvider(this.context)
        })
      }
    }
    .width('100%')
    .height('100%')
  }
}
