/**
 * withLiveActivity — Expo config plugin for iOS Live Activity (StandBy Mode Timer).
 *
 * This plugin:
 * 1. Adds Live Activity support to Info.plist
 * 2. Adds required entitlements for push-based updates
 *
 * Requires: expo prebuild, iOS 16.1+, Xcode 14+
 */
const { withInfoPlist, withEntitlementsPlist, withPlugins } = require('expo/config-plugins');

/**
 * Add Live Activity support to the main app's Info.plist
 */
const withLiveActivityInfoPlist = (config) => {
  return withInfoPlist(config, (config) => {
    // Enable Live Activities
    config.modResults.NSSupportsLiveActivities = true;
    config.modResults.NSSupportsLiveActivitiesFrequentUpdates = true;

    return config;
  });
};

/**
 * Add push notification entitlements needed for Live Activity updates
 */
const withLiveActivityEntitlements = (config) => {
  return withEntitlementsPlist(config, (config) => {
    // Push notifications are needed for remote Live Activity updates
    config.modResults['aps-environment'] = 'development';

    return config;
  });
};

/**
 * Main plugin entry point
 */
const withLiveActivity = (config) => {
  return withPlugins(config, [
    withLiveActivityInfoPlist,
    withLiveActivityEntitlements,
  ]);
};

module.exports = withLiveActivity;
