# App Store Visual Assets

**App**: Flow - Focus Timer & Productivity
**Purpose**: Complete guide and templates for creating professional app store assets
**Last Updated**: February 8, 2026

---

## 📚 DOCUMENTATION INDEX

### 🚀 **START HERE**: [VISUAL_ASSETS_GUIDE.md](VISUAL_ASSETS_GUIDE.md)
**Complete guide** to creating all visual assets (13,000 words)
- Tool recommendations (Figma, Canva, etc.)
- Step-by-step workflows
- Design concepts and templates
- Time and cost estimates
- Freelancer platforms

### 🎨 [ICON_DESIGN_SPECS.md](ICON_DESIGN_SPECS.md)
**Detailed app icon specifications** (6,000 words)
- 4 design concept options
- Technical requirements (iOS & Android)
- Color palette and brand guidelines
- Export settings
- Do's and don'ts

### 📸 [SCREENSHOT_SPECS.md](SCREENSHOT_SPECS.md)
**Screenshot creation guide** (8,000 words)
- 5 screenshot templates with captions
- Device-specific specifications
- Typography and spacing guidelines
- Caption examples and best practices
- File naming conventions

### ✅ [ASSETS_CHECKLIST.md](ASSETS_CHECKLIST.md)
**Comprehensive completion checklist** (5,000 words)
- 10-phase checklist (setup to submission)
- Progress tracker
- Time and cost estimates
- Quality review criteria
- Minimum viable assets (MVP)

---

## 🛠️ TOOLS & SCRIPTS

### [generate-placeholder-images.py](generate-placeholder-images.py)
Python script to generate placeholder images with correct dimensions

**Requirements:**
```bash
pip install pillow
```

**Usage:**
```bash
cd app-store
python generate-placeholder-images.py
```

**What it does:**
- Creates placeholder images for all required sizes
- Shows correct dimensions on each image
- Helps visualize the asset requirements
- Saves files in correct folder structure

**Note:** Replace placeholder images with your actual designs!

---

## 📁 FOLDER STRUCTURE

```
app-store/
├── README.md                          # This file
├── VISUAL_ASSETS_GUIDE.md            # Complete guide (START HERE)
├── ICON_DESIGN_SPECS.md              # Icon design specifications
├── SCREENSHOT_SPECS.md                # Screenshot specifications
├── ASSETS_CHECKLIST.md                # Completion checklist
├── generate-placeholder-images.py     # Script to generate placeholders
│
└── assets/
    ├── icon/
    │   ├── icon-1024.png                    # iOS App Store icon
    │   ├── icon-512.png                     # Android Play Store icon
    │   ├── icon-adaptive-foreground.png     # Android adaptive (foreground)
    │   ├── icon-adaptive-background.png     # Android adaptive (background)
    │   └── icon-design-source.fig           # Source file (Figma/PSD)
    │
    ├── screenshots/
    │   ├── iphone/
    │   │   ├── 6.7-inch/                    # iPhone 15 Pro Max (1290×2796)
    │   │   │   ├── 01-timer.png
    │   │   │   ├── 02-statistics.png
    │   │   │   ├── 03-achievements.png
    │   │   │   ├── 04-customization.png
    │   │   │   └── 05-insights.png
    │   │   ├── 6.5-inch/                    # iPhone 11 Pro Max (1242×2688)
    │   │   │   └── (5 files)
    │   │   └── 5.5-inch/                    # iPhone 8 Plus (1242×2208)
    │   │       └── (5 files)
    │   │
    │   ├── ipad/
    │   │   ├── 12.9-inch/                   # iPad Pro 12.9" (2048×2732)
    │   │   │   ├── 01-dashboard.png
    │   │   │   ├── 02-statistics.png
    │   │   │   └── 03-settings.png
    │   │   └── 11-inch/                     # iPad Pro 11" (1668×2388)
    │   │       └── (3 files)
    │   │
    │   └── android/
    │       └── phone/                       # Android Phone (1080×1920)
    │           ├── 01-timer.png
    │           ├── 02-statistics.png
    │           ├── 03-achievements.png
    │           ├── 04-customization.png
    │           └── 05-insights.png
    │
    ├── feature-graphic/
    │   └── feature-graphic.png              # Google Play (1024×500)
    │
    └── video/                               # Optional
        ├── app-preview-ios.mp4              # iOS (15-30 sec, max 500MB)
        └── app-preview-android.mp4          # Android (30-120 sec, max 100MB)
```

---

## 📋 REQUIRED ASSETS SUMMARY

### App Icons (4 files)
- ✓ `icon-1024.png` - 1024×1024, PNG, RGB, no transparency (iOS)
- ✓ `icon-512.png` - 512×512, PNG (Android)
- ✓ `icon-adaptive-foreground.png` - 1024×1024, PNG with transparency (Android)
- ✓ `icon-adaptive-background.png` - 1024×1024, PNG (Android)

### iPhone Screenshots (15 files)
- ✓ 6.7-inch (1290×2796): 5 screenshots
- ✓ 6.5-inch (1242×2688): 5 screenshots
- ✓ 5.5-inch (1242×2208): 5 screenshots

### iPad Screenshots (6 files)
- ✓ 12.9-inch (2048×2732): 3 screenshots
- ✓ 11-inch (1668×2388): 3 screenshots

### Android Screenshots (5+ files)
- ✓ Phone (1080×1920 or 1440×2560): 5-8 screenshots
- ○ Tablet (optional): 3-5 screenshots

### Feature Graphic (1 file)
- ✓ `feature-graphic.png` - 1024×500, PNG/JPG, max 1MB (Google Play)

### App Preview Videos (2 files, optional)
- ○ iOS: 15-30 seconds, 1080×1920, .mp4/.mov, max 500MB
- ○ Android: 30-120 seconds, 1080×1920, .mp4/.webm, max 100MB

**Total Required: 26 files minimum (4 icons + 15 iPhone + 6 iPad + 1 feature graphic)**
**With Android: 31 files minimum**
**With videos: 33 files**

---

## 🚀 QUICK START

### Option 1: DIY (Free, 8-12 hours)
1. **Read**: [VISUAL_ASSETS_GUIDE.md](VISUAL_ASSETS_GUIDE.md)
2. **Design Icon**: Follow [ICON_DESIGN_SPECS.md](ICON_DESIGN_SPECS.md)
3. **Capture Screenshots**: Run app on devices/simulators
4. **Design Screenshots**: Add captions using Figma/Canva
5. **Create Feature Graphic**: Use [SCREENSHOT_SPECS.md](SCREENSHOT_SPECS.md) templates
6. **Check Quality**: Use [ASSETS_CHECKLIST.md](ASSETS_CHECKLIST.md)

**Tools**: Figma (free), Canva (free), iOS Simulator (free)
**Cost**: $0
**Time**: 8-12 hours

### Option 2: Hire Designer (Fastest, $200-$500)
1. **Post Job**: Fiverr, Upwork, or 99designs
2. **Brief Designer**: Share app + brand guidelines
3. **Review Designs**: Provide feedback
4. **Receive Assets**: Get all 33 files ready

**Recommended Platforms**:
- **Fiverr**: $50-$200 (search "app store screenshots")
- **Upwork**: $100-$500 (post "mobile app designer" job)
- **99designs**: $299-$1,299 (design contest)

**Cost**: $200-$500
**Time**: 2-5 days (designer working)

### Option 3: Hybrid (Recommended, $50-$100)
1. **Capture Screenshots**: Do yourself (1-2 hours)
2. **Create Basic Icon**: Figma/Canva (1 hour)
3. **Hire Polish**: Fiverr designer adds captions & styling ($50-$100)
4. **Review**: Check and approve (30 minutes)

**Cost**: $50-$100
**Time**: 2-3 days total, 2-3 hours your time

---

## 📚 LEARNING RESOURCES

### Design Tools
- **Figma**: https://figma.com - Web-based design tool (FREE)
- **Canva**: https://canva.com - Easy graphic design (FREE)
- **MockUPhone**: https://mockuphone.com - Device mockups (FREE)
- **Previewed**: https://previewed.app - Professional mockups (FREE tier)

### Tutorials
- **YouTube**: Search "how to create app store screenshots"
- **Figma Community**: Free templates and mockups
- **Apple Design Resources**: https://developer.apple.com/design/resources/
- **Google Material Design**: https://material.io/design

### Platform Guidelines
- **Apple App Store**: https://developer.apple.com/app-store/product-page/
- **Google Play Store**: https://developer.android.com/distribute/marketing-tools/device-art-generator

---

## 💡 PRO TIPS

### Icon Design
1. **Simple is Better**: One main element, recognizable at 64×64
2. **Test at Small Sizes**: Should look good at 32×32
3. **Use High Contrast**: Colors that pop
4. **No Text**: Text is too small on icons
5. **Unique**: Stand out from competitors

### Screenshots
1. **First Screenshot is King**: Shows in search results
2. **Show, Don't Tell**: Demonstrate features visually
3. **Captions Above**: Some devices crop bottom text
4. **Use Real Data**: Impressive but realistic
5. **Update Regularly**: Refresh when adding features

### Feature Graphic
1. **Mobile-First**: Test on mobile device
2. **High Contrast**: Text must be readable
3. **Brand Consistent**: Use app colors
4. **No Small Text**: May be cropped on devices

### Videos (Optional)
1. **Hook First 3 Seconds**: Show best feature first
2. **No Audio Narration**: Users watch muted
3. **Use Text Overlays**: Explain without sound
4. **Short & Sweet**: 15-30 seconds ideal
5. **Royalty-Free Music**: Avoid copyright issues

---

## ⚠️ COMMON MISTAKES TO AVOID

### ❌ Don't Do This:
- Don't add rounded corners to iOS icons (iOS does it automatically)
- Don't use text in icons (too small to read)
- Don't use transparency in main iOS icon
- Don't show placeholder text ("Lorem Ipsum") in screenshots
- Don't use low-resolution images (will look pixelated)
- Don't crop important UI elements
- Don't use copyrighted music in videos
- Don't submit same screenshots for all device sizes (looks lazy)

### ✅ Do This Instead:
- Let iOS add rounded corners
- Use symbols or simple graphics in icons
- Use solid background for iOS icons
- Use real, impressive data in screenshots
- Export at highest quality (2x or 3x)
- Show full screens with proper framing
- Use royalty-free music from YouTube Audio Library
- Create properly sized screenshots for each device

---

## 📊 QUALITY STANDARDS

Your assets are ready when:

### Icon
- ✓ Recognizable at 32×32 pixels
- ✓ Works on light and dark backgrounds
- ✓ Unique and memorable
- ✓ Represents your app's purpose
- ✓ Meets technical specs (dimensions, format, color space)

### Screenshots
- ✓ High quality (no pixelation)
- ✓ Compelling captions
- ✓ Show key features
- ✓ Consistent styling
- ✓ Professional mockups
- ✓ Real, impressive data

### Feature Graphic
- ✓ Eye-catching design
- ✓ Readable on mobile
- ✓ Under 1MB file size
- ✓ Represents brand
- ✓ No important text at edges

### Overall
- ✓ All files correct dimensions
- ✓ All files proper format
- ✓ All files organized correctly
- ✓ Positive feedback from 3-5 people
- ✓ Looks professional compared to competitors

---

## 🎯 SUCCESS METRICS

After launch, track these metrics to optimize your assets:

### App Store Optimization (ASO)
- **Impression to Product Page**: Are people clicking your icon?
- **Product Page to Install**: Are screenshots converting?
- **A/B Test**: Try different screenshots/captions
- **Compare Competitors**: Analyze top apps in your category

### Improvement Cycle
1. **Launch** with your initial assets
2. **Measure** conversion rates (App Store Connect / Play Console)
3. **Analyze** which screenshots work best
4. **Test** new variations
5. **Update** assets every 3-6 months

---

## 📞 NEED HELP?

### Technical Issues
- **File won't export?** Check format and color space (PNG, RGB)
- **File too large?** Compress with TinyPNG or ImageOptim
- **Wrong dimensions?** Double-check in Figma/Photoshop before export
- **Can't capture screenshots?** Use iOS Simulator or Android Emulator

### Design Help
- **Not a designer?** Hire on Fiverr ($50-$200)
- **Need inspiration?** Browse App Store for similar apps
- **Stuck on captions?** Use examples from [SCREENSHOT_SPECS.md](SCREENSHOT_SPECS.md)
- **Colors not working?** Stick to brand colors: #EC4899, #F472B6

### Platform Help
- **Apple Review Issues**: https://developer.apple.com/support/
- **Google Play Issues**: https://support.google.com/googleplay/android-developer/
- **Figma Questions**: https://help.figma.com
- **Canva Questions**: https://www.canva.com/help

---

## ✅ FINAL CHECKLIST

Before submitting to stores:

- [ ] All 33 files created and organized
- [ ] All files meet technical specifications
- [ ] All assets look professional
- [ ] Tested on actual devices
- [ ] Got feedback from 3-5 people
- [ ] Compared with competitor apps
- [ ] Legal documents ready (Privacy Policy, Terms)
- [ ] App store listings written
- [ ] Ready to submit for review!

---

## 🎉 YOU'RE READY!

Once all assets are complete:

1. ✅ Upload to **Apple App Store Connect**
2. ✅ Upload to **Google Play Console**
3. ✅ Submit for review
4. ✅ Monitor approval status
5. ✅ Launch and celebrate! 🚀

**Estimated time from asset creation to approval:**
- Apple: 24-72 hours
- Google: 24-72 hours
- **Total: 2-5 days to live on stores!**

---

## 📖 DOCUMENTATION SUMMARY

| Document | Purpose | Length | Read Time |
|----------|---------|--------|-----------|
| **README.md** | Overview and quick start | 2,500 words | 10 min |
| **VISUAL_ASSETS_GUIDE.md** | Complete guide with tools and workflows | 13,000 words | 45 min |
| **ICON_DESIGN_SPECS.md** | App icon design specifications | 6,000 words | 20 min |
| **SCREENSHOT_SPECS.md** | Screenshot creation guide | 8,000 words | 30 min |
| **ASSETS_CHECKLIST.md** | Completion checklist | 5,000 words | 20 min |

**Total Documentation: ~35,000 words**

---

## 🌟 GOOD LUCK!

You now have **everything you need** to create professional, FAANG-level visual assets for your app!

**Remember**: Perfect is the enemy of done. Start with good-enough assets and improve them over time based on user feedback and A/B testing.

**Questions?** Review the detailed guides or hire a designer to help!

---

**Let's get Flow launched! 🚀📱**

---

**Last Updated**: February 8, 2026
**Version**: 1.0
**Created by**: Claude Code Assistant
**For**: Flow - Focus Timer & Productivity App
