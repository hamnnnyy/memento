const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Disable package exports resolution so Firebase packages use their
// react-native / main fields instead of the exports default (ESM).
// Without this, @firebase/app resolves to ESM and @firebase/auth RN bundle
// resolves to CJS, creating two @firebase/component instances with separate
// registries — causing "Component auth has not been registered yet".
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
