const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { createHarmonyMetroConfig } = require('@react-native-oh/react-native-harmony/metro.config');
const platformConfig = require('../shared/metro');

const adapter = '@react-native-oh/react-native-harmony';
const harmony = createHarmonyMetroConfig({ reactNativeHarmonyPackageName: adapter });
module.exports = mergeConfig(getDefaultConfig(__dirname), harmony,
  platformConfig(__dirname, adapter, harmony.resolver.resolveRequest));
