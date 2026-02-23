/**
 * withSiriIntents — Expo config plugin for Siri & Apple Intelligence.
 *
 * This plugin:
 * 1. Adds NSSiriUsageDescription to Info.plist
 * 2. Enables App Shortcuts capability
 * 3. Configures CoreSpotlight indexing
 *
 * Requires: expo prebuild, iOS 16+, Xcode 14+
 */
const { withInfoPlist, withEntitlementsPlist, withPlugins } = require('expo/config-plugins');

/**
 * Add Siri usage description and related keys to Info.plist
 */
const withSiriInfoPlist = (config) => {
  return withInfoPlist(config, (config) => {
    // Siri usage description
    config.modResults.NSSiriUsageDescription =
      'Flow uses Siri to start focus sessions and check your productivity stats with voice commands.';

    // CoreSpotlight indexing
    config.modResults.CSSearchableItemAttributeSetIdentifiers = [
      'com.flowapp.focustimer.session',
      'com.flowapp.focustimer.achievement',
    ];

    return config;
  });
};

/**
 * Add Siri entitlements
 */
const withSiriEntitlements = (config) => {
  return withEntitlementsPlist(config, (config) => {
    // Siri capability
    config.modResults['com.apple.developer.siri'] = true;

    return config;
  });
};

/**
 * Main plugin entry point
 */
const withSiriIntents = (config) => {
  return withPlugins(config, [
    withSiriInfoPlist,
    withSiriEntitlements,
  ]);
};

module.exports = withSiriIntents;
