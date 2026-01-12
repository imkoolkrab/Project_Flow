/**
 * Icon Generation Script for Flow App
 *
 * Generates all required icon sizes for iOS and Android from source SVG
 *
 * Prerequisites:
 *   npm install sharp
 *
 * Usage:
 *   node scripts/generate-icons.js
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// Configuration
const SOURCE_ICON = path.join(__dirname, '../assets/icon-source.svg');
const OUTPUT_DIR = path.join(__dirname, '../assets/generated');

// iOS icon sizes
const IOS_ICONS = [
  { size: 1024, name: 'icon-1024.png', desc: 'App Store' },
  { size: 180, name: 'icon-60@3x.png', desc: 'iPhone @3x' },
  { size: 120, name: 'icon-60@2x.png', desc: 'iPhone @2x' },
  { size: 167, name: 'icon-83.5@2x.png', desc: 'iPad Pro' },
  { size: 152, name: 'icon-76@2x.png', desc: 'iPad' },
  { size: 76, name: 'icon-76.png', desc: 'iPad @1x' },
  { size: 120, name: 'icon-40@3x.png', desc: 'Spotlight @3x' },
  { size: 80, name: 'icon-40@2x.png', desc: 'Spotlight @2x' },
  { size: 40, name: 'icon-40.png', desc: 'Spotlight' },
  { size: 87, name: 'icon-29@3x.png', desc: 'Settings @3x' },
  { size: 58, name: 'icon-29@2x.png', desc: 'Settings @2x' },
  { size: 29, name: 'icon-29.png', desc: 'Settings' },
  { size: 60, name: 'icon-20@3x.png', desc: 'Notification @3x' },
  { size: 40, name: 'icon-20@2x.png', desc: 'Notification @2x' },
  { size: 20, name: 'icon-20.png', desc: 'Notification' },
];

// Android icon sizes
const ANDROID_ICONS = [
  { size: 512, name: 'play-store-512.png', desc: 'Play Store' },
  { size: 192, name: 'mipmap-xxxhdpi/ic_launcher.png', desc: 'xxxhdpi' },
  { size: 144, name: 'mipmap-xxhdpi/ic_launcher.png', desc: 'xxhdpi' },
  { size: 96, name: 'mipmap-xhdpi/ic_launcher.png', desc: 'xhdpi' },
  { size: 72, name: 'mipmap-hdpi/ic_launcher.png', desc: 'hdpi' },
  { size: 48, name: 'mipmap-mdpi/ic_launcher.png', desc: 'mdpi' },
];

// Android adaptive icon sizes (foreground/background)
const ANDROID_ADAPTIVE = [
  { size: 432, name: 'mipmap-xxxhdpi/ic_launcher_foreground.png' },
  { size: 324, name: 'mipmap-xxhdpi/ic_launcher_foreground.png' },
  { size: 216, name: 'mipmap-xhdpi/ic_launcher_foreground.png' },
  { size: 162, name: 'mipmap-hdpi/ic_launcher_foreground.png' },
  { size: 108, name: 'mipmap-mdpi/ic_launcher_foreground.png' },
];

// Notification icons (white silhouette)
const NOTIFICATION_ICONS = [
  { size: 96, name: 'drawable-xxxhdpi/ic_notification.png' },
  { size: 72, name: 'drawable-xxhdpi/ic_notification.png' },
  { size: 48, name: 'drawable-xhdpi/ic_notification.png' },
  { size: 36, name: 'drawable-hdpi/ic_notification.png' },
  { size: 24, name: 'drawable-mdpi/ic_notification.png' },
];

// Ensure output directories exist
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

// Generate a single icon
async function generateIcon(source, outputPath, size, description = '') {
  try {
    ensureDir(path.dirname(outputPath));

    await sharp(source)
      .resize(size, size, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .png()
      .toFile(outputPath);

    console.log(`✓ Generated ${size}x${size}: ${path.basename(outputPath)} ${description ? `(${description})` : ''}`);
  } catch (error) {
    console.error(`✗ Failed to generate ${outputPath}:`, error.message);
  }
}

// Main generation function
async function generateAllIcons() {
  console.log('🎨 Flow App Icon Generator\n');
  console.log('='.repeat(50));

  // Check if source exists
  if (!fs.existsSync(SOURCE_ICON)) {
    console.error(`❌ Source icon not found: ${SOURCE_ICON}`);
    console.log('\nPlease ensure icon-source.svg exists in the assets folder.');
    process.exit(1);
  }

  // Create output directories
  ensureDir(path.join(OUTPUT_DIR, 'ios'));
  ensureDir(path.join(OUTPUT_DIR, 'android'));

  // Generate iOS icons
  console.log('\n📱 Generating iOS Icons...\n');
  for (const icon of IOS_ICONS) {
    const outputPath = path.join(OUTPUT_DIR, 'ios', icon.name);
    await generateIcon(SOURCE_ICON, outputPath, icon.size, icon.desc);
  }

  // Generate Android icons
  console.log('\n🤖 Generating Android Icons...\n');
  for (const icon of ANDROID_ICONS) {
    const outputPath = path.join(OUTPUT_DIR, 'android', icon.name);
    await generateIcon(SOURCE_ICON, outputPath, icon.size, icon.desc);
  }

  // Generate Android adaptive icons (foreground)
  console.log('\n🔄 Generating Android Adaptive Icons...\n');
  const foregroundSource = path.join(__dirname, '../assets/adaptive-icon-foreground.svg');
  if (fs.existsSync(foregroundSource)) {
    for (const icon of ANDROID_ADAPTIVE) {
      const outputPath = path.join(OUTPUT_DIR, 'android', icon.name);
      await generateIcon(foregroundSource, outputPath, icon.size, 'foreground');
    }
  } else {
    console.log('⚠️  Adaptive icon foreground SVG not found, skipping...');
  }

  // Generate notification icons
  console.log('\n🔔 Generating Notification Icons...\n');
  const notificationSource = path.join(__dirname, '../assets/notification-icon.svg');
  if (fs.existsSync(notificationSource)) {
    for (const icon of NOTIFICATION_ICONS) {
      const outputPath = path.join(OUTPUT_DIR, 'android', icon.name);
      await generateIcon(notificationSource, outputPath, icon.size, 'notification');
    }
  } else {
    console.log('⚠️  Notification icon SVG not found, skipping...');
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('✅ Icon generation complete!\n');
  console.log(`Output directory: ${OUTPUT_DIR}`);
  console.log('\nNext steps:');
  console.log('1. Copy ios/ icons to your Xcode project');
  console.log('2. Copy android/ icons to android/app/src/main/res/');
  console.log('3. Upload play-store-512.png to Google Play Console');
  console.log('4. Upload icon-1024.png to App Store Connect');
}

// Run the generator
generateAllIcons().catch(console.error);
