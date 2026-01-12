# Flow App - Assets Generation Guide

## Icon Design Specifications

### Design Philosophy
The Flow app icon features a **premium analog clock** on a **vibrant blue gradient** background, representing:
- ⏰ **Time Management** - The clock metaphor
- 🎯 **Focus** - Clean, minimal design
- 💙 **Trust & Calm** - iOS blue (#007AFF)
- ⚡ **Energy** - Pink accent (#FF2D55) on second hand

### Color Palette
| Color | Hex | Usage |
|-------|-----|-------|
| Primary Blue | #007AFF | Background, branding |
| Dark Blue | #0055D4 | Gradient end |
| White | #FFFFFF | Clock face |
| Dark Gray | #1A1A1A | Hour/minute hands, markers |
| Pink/Red | #FF2D55 | Second hand, accent |
| Light Gray | #C0C0C0 | Minor markers |

---

## Required Icon Sizes

### iOS App Icons (Required)
| Size | Scale | Pixels | Usage |
|------|-------|--------|-------|
| 1024x1024 | 1x | 1024px | App Store |
| 180x180 | 3x | 180px | iPhone (@3x) |
| 120x120 | 2x | 120px | iPhone (@2x) |
| 167x167 | 2x | 167px | iPad Pro |
| 152x152 | 2x | 152px | iPad |
| 76x76 | 1x | 76px | iPad |
| 40x40 | 1x | 40px | Spotlight |
| 80x80 | 2x | 80px | Spotlight (@2x) |
| 120x120 | 3x | 120px | Spotlight (@3x) |
| 60x60 | 3x | 60px | Settings |
| 58x58 | 2x | 58px | Settings (@2x) |
| 29x29 | 1x | 29px | Settings |

### Android App Icons (Required)
| Size | Density | Pixels | Usage |
|------|---------|--------|-------|
| 512x512 | - | 512px | Play Store |
| 192x192 | xxxhdpi | 192px | Launcher |
| 144x144 | xxhdpi | 144px | Launcher |
| 96x96 | xhdpi | 96px | Launcher |
| 72x72 | hdpi | 72px | Launcher |
| 48x48 | mdpi | 48px | Launcher |

### Android Adaptive Icons
| Component | Size | Notes |
|-----------|------|-------|
| Foreground | 432x432 | Clock on transparent |
| Background | 432x432 | Blue gradient |
| Safe zone | 300x300 | Center 66dp margin |

---

## Generating Icons from SVG

### Option 1: Online Tools (Recommended for Quick Start)
1. **Figma** (Free)
   - Import `icon-source.svg`
   - Export at required sizes
   - Use "Export" panel with presets

2. **Canva** (Free)
   - Upload SVG
   - Resize and download PNG

3. **CloudConvert** (Free)
   - Convert SVG to PNG at specific sizes

4. **App Icon Generator** (Free)
   - https://appicon.co/
   - Upload 1024x1024 PNG
   - Downloads all iOS/Android sizes

### Option 2: Command Line (ImageMagick)
```bash
# Install ImageMagick
# macOS: brew install imagemagick
# Windows: choco install imagemagick
# Linux: apt install imagemagick

# Generate iOS icons
convert icon-source.svg -resize 1024x1024 icon-1024.png
convert icon-source.svg -resize 180x180 icon-180.png
convert icon-source.svg -resize 120x120 icon-120.png
convert icon-source.svg -resize 167x167 icon-167.png
convert icon-source.svg -resize 152x152 icon-152.png
convert icon-source.svg -resize 76x76 icon-76.png

# Generate Android icons
convert icon-source.svg -resize 512x512 icon-512.png
convert icon-source.svg -resize 192x192 icon-192.png
convert icon-source.svg -resize 144x144 icon-144.png
convert icon-source.svg -resize 96x96 icon-96.png
convert icon-source.svg -resize 72x72 icon-72.png
convert icon-source.svg -resize 48x48 icon-48.png
```

### Option 3: Node.js Script
```bash
npm install sharp
node scripts/generate-icons.js
```

---

## Splash Screen Assets

### iOS Launch Screens
| Device | Size | Orientation |
|--------|------|-------------|
| iPhone 15 Pro Max | 1290x2796 | Portrait |
| iPhone 15 Pro | 1179x2556 | Portrait |
| iPhone 14 Plus | 1284x2778 | Portrait |
| iPhone SE | 750x1334 | Portrait |
| iPad Pro 12.9" | 2048x2732 | Portrait |
| iPad Pro 11" | 1668x2388 | Portrait |

### Android Splash
| Density | Size |
|---------|------|
| xxxhdpi | 1280x1920 |
| xxhdpi | 960x1600 |
| xhdpi | 640x960 |
| hdpi | 480x800 |
| mdpi | 320x480 |

---

## Screenshot Requirements

### Apple App Store

#### iPhone 6.7" Display (Required)
- **Size:** 1290 x 2796 pixels
- **Devices:** iPhone 15 Pro Max, 14 Pro Max
- **Count:** 3-10 screenshots

#### iPhone 6.5" Display (Required)
- **Size:** 1284 x 2778 pixels
- **Devices:** iPhone 14 Plus, 13 Pro Max, 12 Pro Max
- **Count:** 3-10 screenshots

#### iPhone 5.5" Display (Required)
- **Size:** 1242 x 2208 pixels
- **Devices:** iPhone 8 Plus, 7 Plus, 6s Plus
- **Count:** 3-10 screenshots

#### iPad Pro 12.9" (Required if supporting iPad)
- **Size:** 2048 x 2732 pixels
- **Count:** 3-10 screenshots

### Google Play Store

#### Phone Screenshots
- **Size:** 1080 x 1920 pixels (min)
- **Ratio:** 16:9 or 9:16
- **Count:** 2-8 screenshots

#### Tablet 7" Screenshots
- **Size:** 1200 x 1920 pixels (min)
- **Count:** 2-8 screenshots

#### Tablet 10" Screenshots
- **Size:** 1920 x 1200 pixels (min)
- **Count:** 2-8 screenshots

#### Feature Graphic (Required)
- **Size:** 1024 x 500 pixels exactly
- **Format:** JPG or PNG (no alpha)

---

## Screenshot Content Guide

### Screenshot 1: Hero Shot
**Title:** "Focus Like Never Before"
**Content:** Home screen with beautiful clock, "Begin Focus" button visible
**Key Elements:**
- Premium clock face prominently displayed
- Clean UI visible
- Time visible showing the live clock

### Screenshot 2: Clock Collection
**Title:** "9 Premium Clock Styles"
**Content:** Clock picker modal open showing all styles
**Key Elements:**
- Multiple clock previews visible
- "DIGITAL" badges on new clocks
- Selection indicator on one clock

### Screenshot 3: Active Session
**Title:** "Deep Focus Mode"
**Content:** Timer screen during active session
**Key Elements:**
- Analog clock countdown
- Ambient sounds panel
- Progress indicator

### Screenshot 4: AI Insights
**Title:** "Smart Recommendations"
**Content:** Home screen with AI insight card expanded
**Key Elements:**
- AI sparkle icon
- Personalized message
- Suggested optimal times

### Screenshot 5: Wellness Features
**Title:** "Balance Work & Wellness"
**Content:** Breathing exercise in progress
**Key Elements:**
- Breathing animation circle
- "Breathe In" / "Breathe Out" text
- Calming UI

### Screenshot 6: Stats Dashboard
**Title:** "Track Your Progress"
**Content:** Stats screen with charts and achievements
**Key Elements:**
- Weekly chart
- Streak counter
- Achievement badges

### Screenshot 7: Settings
**Title:** "Fully Customizable"
**Content:** Settings screen
**Key Elements:**
- iOS-style grouped settings
- Clock style option
- Theme options

---

## Screenshot Design Tips

### Do's ✅
- Use device frames (optional but professional)
- Add descriptive titles above screenshots
- Show real app content
- Highlight key features
- Use consistent styling across all screenshots
- Ensure text is readable

### Don'ts ❌
- Don't show personal data
- Don't use low-quality images
- Don't overcrowd with text
- Don't show error states
- Don't use misleading imagery

### Tools for Creating Screenshots
1. **Figma** - Free, great for mockups
2. **Sketch** - Mac only
3. **Photoshop** - Professional
4. **AppLaunchpad** - Online screenshot generator
5. **LaunchMatic** - Automated screenshot tool
6. **Rotato** - 3D device mockups

---

## Feature Graphic (Google Play)

### Size
1024 x 500 pixels

### Content Guidelines
- App icon on the left
- App name prominently displayed
- Tagline: "Focus. Flow. Achieve."
- Key feature screenshots or illustrations
- Brand colors (blue gradient background)

### Template Layout
```
┌─────────────────────────────────────────────────────┐
│                                                     │
│   [Icon]   Flow                                     │
│            Focus Timer & Wellness                   │
│                                                     │
│   "Focus. Flow. Achieve."          [Phone Mockup]  │
│                                                     │
│   ★ 9 Clock Styles  ★ AI Insights  ★ Wellness     │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## App Preview Video (Optional but Recommended)

### Apple App Store
- **Duration:** 15-30 seconds
- **Format:** H.264, .mov or .mp4
- **Resolution:** Match screenshot sizes
- **Audio:** Optional (muted by default)

### Google Play
- **Duration:** 30 seconds - 2 minutes
- **Format:** YouTube link
- **Resolution:** 1080p minimum

### Video Script Outline
```
0:00-0:03  App icon animation / Logo
0:03-0:08  Home screen, tap on clock
0:08-0:12  Clock picker, select a style
0:12-0:16  Select duration, tap "Begin Focus"
0:16-0:22  Timer running, show ambient sounds
0:22-0:26  Session complete celebration
0:26-0:28  Stats/achievements view
0:28-0:30  Logo + "Download Now"
```

---

## File Organization

```
assets/
├── icons/
│   ├── ios/
│   │   ├── icon-1024.png      # App Store
│   │   ├── icon-180@3x.png    # iPhone
│   │   ├── icon-120@2x.png    # iPhone
│   │   ├── icon-167.png       # iPad Pro
│   │   ├── icon-152.png       # iPad
│   │   └── ...
│   ├── android/
│   │   ├── icon-512.png       # Play Store
│   │   ├── mipmap-xxxhdpi/
│   │   ├── mipmap-xxhdpi/
│   │   ├── mipmap-xhdpi/
│   │   ├── mipmap-hdpi/
│   │   └── mipmap-mdpi/
│   └── adaptive/
│       ├── foreground.png
│       └── background.png
├── splash/
│   ├── ios/
│   └── android/
├── screenshots/
│   ├── iphone-6.7/
│   ├── iphone-6.5/
│   ├── iphone-5.5/
│   ├── ipad-12.9/
│   └── android/
├── marketing/
│   ├── feature-graphic.png
│   └── promo-video.mp4
└── source/
    ├── icon-source.svg
    ├── splash-source.svg
    └── adaptive-icon-foreground.svg
```

---

## Quick Start Checklist

### Minimum Required Assets
- [ ] App icon 1024x1024 (both stores)
- [ ] App icon 512x512 (Play Store)
- [ ] 3 iPhone screenshots (6.7", 6.5", 5.5")
- [ ] Feature graphic 1024x500 (Play Store)
- [ ] Splash screen image

### Recommended Additional Assets
- [ ] iPad screenshots
- [ ] App preview video
- [ ] Promotional images for social media
- [ ] Press kit assets

---

## Export Settings

### PNG Export
- **Color:** sRGB
- **Bit Depth:** 8-bit (24-bit color)
- **Compression:** Maximum quality
- **Transparency:** No (for icons), Yes (for adaptive icon foreground)

### JPG Export (Feature Graphic)
- **Quality:** 90-100%
- **Color:** sRGB
- **Progressive:** No

---

*Last Updated: January 2026*
