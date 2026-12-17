const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const platformConfig = require('../shared/metro');

module.exports = mergeConfig(getDefaultConfig(__dirname), platformConfig(__dirname, 'react-native-windows'));
