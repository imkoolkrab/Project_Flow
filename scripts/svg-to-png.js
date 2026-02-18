/**
 * Convert SVG Icons to PNG
 * Requires: npm install sharp
 *
 * Run: node scripts/svg-to-png.js
 */

const fs = require('fs');
const path = require('path');

// Check if sharp is installed
let sharp;
try {
  sharp = require('sharp');
} catch (error) {
  console.error('❌ Error: sharp is not installed');
  console.log('\nPlease install sharp:');
  console.log('  npm install sharp\n');
  process.exit(1);
}

const assetsDir = path.join(__dirname, '..', 'assets');

const conversions = [
  { svg: 'icon.svg', png: 'icon.png', size: 1024 },
  { svg: 'adaptive-icon.svg', png: 'adaptive-icon.png', size: 1024 },
  { svg: 'splash-icon.svg', png: 'splash-icon.png', size: 1024 },
  { svg: 'favicon.svg', png: 'favicon.png', size: 48 },
];

async function convertSvgToPng() {
  console.log('🔄 Converting SVG icons to PNG...\n');

  for (const { svg, png, size } of conversions) {
    const svgPath = path.join(assetsDir, svg);
    const pngPath = path.join(assetsDir, png);

    if (!fs.existsSync(svgPath)) {
      console.log(`⚠️  Skipping ${svg} (not found)`);
      continue;
    }

    try {
      await sharp(svgPath)
        .resize(size, size)
        .png()
        .toFile(pngPath);

      console.log(`✅ ${svg} → ${png} (${size}x${size})`);

      // Optionally delete the SVG after conversion
      // fs.unlinkSync(svgPath);
    } catch (error) {
      console.error(`❌ Failed to convert ${svg}:`, error.message);
    }
  }

  console.log('\n✨ Conversion complete!');
  console.log('\nYou can now delete the .svg files if you wish.');
}

convertSvgToPng().catch(console.error);
