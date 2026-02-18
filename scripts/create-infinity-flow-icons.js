/**
 * Create Infinity Flow Icon Assets
 * Generates SVG source files with Ocean Blue gradient + Infinity symbol
 *
 * Run: node scripts/create-infinity-flow-icons.js
 * Then convert SVGs to PNGs using an online tool or:
 *   npm install sharp
 *   node scripts/svg-to-png.js
 */

const fs = require('fs');
const path = require('path');

// Fuchsia with Silver gradient (Premium metallic fuchsia-silver blend)
const FUCHSIA = {
  start: '#EC4899',
  middle: '#E880C0',
  end: '#D8D8D8'
};

/**
 * Generate Infinity Flow SVG with Ocean Blue gradient
 */
function generateInfinityFlowSVG(size, options = {}) {
  const {
    withBackground = true,
    roundedCorners = true,
    transparent = false
  } = options;

  const strokeWidth = size * 0.0055;
  const dotRadius = strokeWidth * 0.7;
  const cornerRadius = roundedCorners ? size * 0.22 : 0;

  // Calculate positioning to center the infinity symbol
  const infinityWidth = size * 0.55;
  const infinityHeight = size * 0.33;
  const offsetX = (size - infinityWidth) / 2;
  const offsetY = (size - infinityHeight) / 2;
  const scale = infinityWidth / 100;

  const defs = `
    <defs>
      <!-- Fuchsia/Hot Pink Gradient Background -->
      <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${FUCHSIA.start};stop-opacity:1" />
        <stop offset="50%" style="stop-color:${FUCHSIA.middle};stop-opacity:1" />
        <stop offset="100%" style="stop-color:${FUCHSIA.end};stop-opacity:1" />
      </linearGradient>

      <!-- White gradient for infinity symbol -->
      <linearGradient id="infinityGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style="stop-color:#ffffff;stop-opacity:1" />
        <stop offset="50%" style="stop-color:#ffffff;stop-opacity:0.96" />
        <stop offset="100%" style="stop-color:#ffffff;stop-opacity:0.92" />
      </linearGradient>

      <!-- Glass shine effect -->
      <linearGradient id="shineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style="stop-color:#ffffff;stop-opacity:0.20" />
        <stop offset="40%" style="stop-color:#ffffff;stop-opacity:0.08" />
        <stop offset="100%" style="stop-color:#ffffff;stop-opacity:0" />
      </linearGradient>

      <!-- Drop shadow -->
      <filter id="dropShadow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="${size * 0.008}"/>
        <feOffset dx="0" dy="${size * 0.006}" result="offsetblur"/>
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.15"/>
        </feComponentTransfer>
        <feMerge>
          <feMergeNode/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
  `;

  const background = withBackground ? `
    <!-- Background with rounded corners -->
    <rect
      width="${size}"
      height="${size}"
      fill="${transparent ? 'none' : 'url(#bgGradient)'}"
      rx="${cornerRadius}"
      ry="${cornerRadius}"
    />
  ` : '';

  const infinitySymbol = `
    <!-- Infinity Flow Symbol (centered) -->
    <g transform="translate(${offsetX}, ${offsetY}) scale(${scale})">
      <!-- Main infinity path - elegant flowing loops -->
      <path
        d="M 15,30 C 15,15 25,15 35,30 C 45,45 55,45 65,30 C 75,15 85,15 85,30 C 85,45 75,45 65,30 C 55,15 45,15 35,30 C 25,45 15,45 15,30 Z"
        stroke="url(#infinityGrad)"
        stroke-width="${strokeWidth / scale}"
        stroke-linecap="round"
        stroke-linejoin="round"
        fill="none"
        filter="url(#dropShadow)"
      />

      <!-- Accent dots at intersections for visual interest -->
      <circle cx="35" cy="30" r="${dotRadius / scale}" fill="white" opacity="0.95" />
      <circle cx="65" cy="30" r="${dotRadius / scale}" fill="white" opacity="0.95" />
    </g>
  `;

  const shineEffect = withBackground && roundedCorners ? `
    <!-- Glass shine overlay (top portion) -->
    <rect
      width="${size}"
      height="${size * 0.42}"
      fill="url(#shineGradient)"
      rx="${cornerRadius}"
      ry="${cornerRadius}"
      style="pointer-events: none;"
    />
  ` : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  ${defs}
  ${background}
  ${infinitySymbol}
  ${shineEffect}
</svg>`;
}

/**
 * Main function to generate all required icon assets
 */
function generateAllIcons() {
  const assetsDir = path.join(__dirname, '..', 'assets');

  // Ensure assets directory exists
  if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
  }

  console.log('🎨 Generating Infinity Flow App Icons with Fuchsia-Silver Gradient\n');
  console.log('═'.repeat(60));
  console.log('');

  const icons = [
    {
      name: 'icon.svg',
      size: 1024,
      options: { withBackground: true, roundedCorners: true },
      desc: 'Main app icon (iOS/Android)'
    },
    {
      name: 'adaptive-icon.svg',
      size: 1024,
      options: { withBackground: true, roundedCorners: false },
      desc: 'Android adaptive icon foreground'
    },
    {
      name: 'splash-icon.svg',
      size: 1024,
      options: { withBackground: true, roundedCorners: true },
      desc: 'Splash screen icon'
    },
    {
      name: 'favicon.svg',
      size: 512,
      options: { withBackground: true, roundedCorners: true },
      desc: 'Web favicon'
    },
  ];

  // Generate each icon
  icons.forEach(({ name, size, options, desc }) => {
    const svg = generateInfinityFlowSVG(size, options);
    const filepath = path.join(assetsDir, name);

    fs.writeFileSync(filepath, svg, 'utf8');
    console.log(`✅ ${name.padEnd(22)} (${size}x${size})  - ${desc}`);
  });

  console.log('');
  console.log('═'.repeat(60));
  console.log('\n📝 Next Steps:\n');
  console.log('1. Convert SVG to PNG using one of these methods:\n');
  console.log('   Option A - Online Tool:');
  console.log('   • Go to https://svgtopng.com/');
  console.log('   • Upload each .svg file');
  console.log('   • Download as .png (same dimensions)\n');
  console.log('   Option B - ImageMagick (if installed):');
  console.log('   • cd assets');
  console.log('   • magick icon.svg icon.png');
  console.log('   • magick adaptive-icon.svg adaptive-icon.png');
  console.log('   • magick splash-icon.svg splash-icon.png');
  console.log('   • magick favicon.svg -resize 48x48 favicon.png\n');
  console.log('   Option C - Sharp (recommended):');
  console.log('   • npm install sharp');
  console.log('   • node scripts/svg-to-png.js\n');
  console.log('2. Delete the .svg files after conversion (keep only .png)\n');
  console.log('3. Run your app to see the new Infinity Flow logo!\n');
  console.log('✨ All SVG source files generated successfully!');
  console.log('');
}

// Run the generator
try {
  generateAllIcons();
} catch (error) {
  console.error('❌ Error generating icons:', error);
  process.exit(1);
}
