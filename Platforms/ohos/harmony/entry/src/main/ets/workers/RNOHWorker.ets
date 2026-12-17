import { setupRNOHWorker } from '@rnoh/react-native-openharmony/src/main/ets/setupRNOHWorker';
import { createRNOHPackages } from '../RNOHPackagesFactory';

setupRNOHWorker({
  createWorkerRNInstanceConfig: () => ({
    thirdPartyPackagesFactory: createRNOHPackages
  })
});
