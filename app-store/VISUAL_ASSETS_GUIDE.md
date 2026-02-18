# Visual Assets Creation Guide for Flow App

**Last Updated: February 8, 2026**

---

## 📁 FOLDER STRUCTURE

All visual assets are organized in the following structure:

```
app-store/
└── assets/
    ├── icon/                        # App icons
    │   ├── icon-1024.png           # 1024×1024 (App Store)
    │   ├── icon-512.png            # 512×512 (Google Play)
    │   └── icon-adaptive.png       # 1024×1024 (Android adaptive)
    ├── screenshots/
    │   ├── iphone/
    │   │   ├── 6.7-inch/          # iPhone 15 Pro Max, 14 Pro Max, 13 Pro Max (1290×2796)
    │   │   ├── 6.5-inch/          # iPhone 11 Pro Max, XS Max (1242×2688)
    │   │   └── 5.5-inch/          # iPhone 8 Plus (1242×2208)
    │   ├── ipad/
    │   │   ├── 12.9-inch/         # iPad Pro 12.9" (2048×2732)
    │   │   └── 11-inch/           # iPad Pro 11" (1668×2388)
    │   └── android/
    │       ├── phone/             # 1080×1920 or 1440×2560
    │       └── tablet/            # 1600×2560 or 2048×2732
    ├── feature-graphic/
    │   └── feature-graphic.png    # 1024×500 (Google Play)
    └── video/
        ├── app-preview-ios.mp4    # 15-30 seconds (optional)
        └── app-preview-android.mp4 # Up to 2 minutes (optional)
```

---

## 🎨 DESIGN SYSTEM & BRAND COLORS

Based on your app.json, here are your brand colors:

### Primary Colors
```
Primary Pink:     #EC4899  (RGB: 236, 72, 153)
Background Light: #F8FAFC  (RGB: 248, 250, 252)
Background White: #FFFFFF  (RGB: 255, 255, 255)
Text Dark:        #1E293B  (RGB: 30, 41, 59)
Text Medium:      #475569  (RGB: 71, 85, 105)
Text Light:       #64748B  (RGB: 100, 116, 139)
```

### Gradients (for modern look)
```
Gradient 1: #EC4899 → #F472B6  (Pink gradient)
Gradient 2: #EC4899 → #8B5CF6  (Pink to purple)
Gradient 3: #F472B6 → #FB923C  (Pink to orange)
```

### Typography
- **Headings**: SF Pro Display (iOS) / Roboto Bold (Android)
- **Body**: SF Pro Text (iOS) / Roboto Regular (Android)
- **App Name**: "Flow" or "Flow - Focus Timer"

---

## 📱 APP ICON SPECIFICATIONS

### Icon Design Concept

**Flow App Icon Options:**

#### Option 1: Infinity Symbol (Representing Flow State)
```
Design Elements:
- Infinity symbol (∞) in bright pink (#EC4899)
- Subtle gradient background (#F472B6 to #FB923C)
- Minimalist, modern design
- Rounded corners (handled by OS)
```

#### Option 2: Timer/Clock with Infinity
```
Design Elements:
- Circular timer/clock shape
- Infinity symbol integrated into the clock face
- Pink accent color (#EC4899)
- Clean, professional look
```

#### Option 3: Abstract Flow Lines
```
Design Elements:
- Flowing curved lines suggesting motion
- Pink gradient (#EC4899 to #F472B6)
- Modern, abstract design
- Minimalist aesthetic
```

### Icon Requirements

#### iOS App Icon
- **Size**: 1024×1024 pixels
- **Format**: PNG (no transparency)
- **Color Space**: RGB
- **Corner Radius**: Do NOT add rounded corners (iOS adds automatically)
- **Shadow/Gloss**: Do NOT add effects (iOS adds automatically)
- **Safe Zone**: Keep important elements 20% from edges

#### Android App Icon
- **Size**: 512×512 pixels (standard) OR 1024×1024 (adaptive)
- **Format**: PNG with transparency (for adaptive icon)
- **Adaptive Icon**: Foreground + background layers
  - **Foreground**: 1024×1024, transparent PNG, icon centered in 728×728 safe zone
  - **Background**: 1024×1024, solid color or gradient
- **Legacy Icon**: 512×512 with rounded corners

---

## 📸 SCREENSHOT SPECIFICATIONS

### Screenshot Design Principles

1. **Show Key Features**: Focus timer, statistics, achievements, settings
2. **Add Captions**: Short, compelling text highlighting benefits
3. **Use Device Frames**: Makes screenshots look professional
4. **Consistent Style**: Use same color scheme across all screenshots
5. **High Quality**: Export at 2x or 3x resolution

### Required Screenshots

#### For iPhone (5 screenshots required, 3 sizes each = 15 total)

**Sizes:**
1. **6.7-inch** (1290×2796): iPhone 15 Pro Max, 14 Pro Max
2. **6.5-inch** (1242×2688): iPhone 11 Pro Max, XS Max
3. **5.5-inch** (1242×2208): iPhone 8 Plus

**Recommended Screens to Capture:**

1. **Screenshot 1: Timer Screen**
   - Caption: "Stay Focused with Pomodoro Timer"
   - Shows: Active timer with beautiful circular progress
   - Highlights: Clean UI, time remaining, pause/play buttons

2. **Screenshot 2: Statistics Dashboard**
   - Caption: "Track Your Productivity Journey"
   - Shows: Weekly/monthly stats, charts, focus time
   - Highlights: Beautiful data visualization

3. **Screenshot 3: Achievements/Badges**
   - Caption: "Unlock Achievements & Stay Motivated"
   - Shows: Achievement badges, progress, milestones
   - Highlights: Gamification elements

4. **Screenshot 4: Customization**
   - Caption: "Customize Your Focus Experience"
   - Shows: Timer settings, themes, sound options
   - Highlights: Personalization features

5. **Screenshot 5: Insights**
   - Caption: "Get AI-Powered Productivity Insights"
   - Shows: Insights screen with recommendations
   - Highlights: Smart features, trends, tips

#### For iPad (3 screenshots required, 2 sizes each = 6 total)

**Sizes:**
1. **12.9-inch** (2048×2732): iPad Pro 12.9"
2. **11-inch** (1668×2388): iPad Pro 11"

**Recommended Screens:**

1. **Screenshot 1: Dashboard Overview**
   - Shows: Timer + stats in tablet layout
   - Highlights: Optimized for larger screen

2. **Screenshot 2: Statistics & Analytics**
   - Shows: Detailed charts and graphs
   - Highlights: More data visible on tablet

3. **Screenshot 3: Settings & Customization**
   - Shows: Full settings panel
   - Highlights: Easy configuration on iPad

#### For Android (5-8 screenshots required)

**Sizes:**
- **Phone**: 1080×1920 (minimum) or 1440×2560 (recommended)
- **Tablet**: 1600×2560 or 2048×2732 (optional)

**Recommended Screens:** (Same as iPhone but Android-styled)

1. Timer Screen
2. Statistics Dashboard
3. Achievements
4. Customization
5. Insights

---

## 🖼️ FEATURE GRAPHIC (GOOGLE PLAY)

### Specifications
- **Size**: 1024×500 pixels
- **Format**: PNG or JPEG
- **File Size**: Max 1MB
- **Usage**: Displayed at top of Play Store listing

### Design Concept

**Feature Graphic Design Options:**

#### Option 1: Hero Image with App Screenshot
```
Layout:
- Left side: App screenshot showing timer
- Right side: Text overlay
  - "Flow"
  - "Master Your Focus"
  - "Track • Achieve • Improve"
- Background: Pink gradient (#EC4899 to #F472B6)
```

#### Option 2: Minimalist Brand Focus
```
Layout:
- Center: Large "Flow" wordmark
- Infinity symbol integrated
- Tagline: "Premium Focus Timer"
- Background: Subtle gradient
```

#### Option 3: Feature Showcase
```
Layout:
- Three app screenshots side-by-side
- Captions underneath each
- Pink accent bar at top or bottom
- App icon in corner
```

---

## 🎥 APP PREVIEW VIDEO (OPTIONAL)

### iOS App Preview

**Specifications:**
- **Duration**: 15-30 seconds
- **Resolution**: 1080×1920 (portrait) or 1920×1080 (landscape)
- **Format**: .mp4, .mov, .m4v
- **File Size**: Max 500MB
- **Frame Rate**: 30 fps or 60 fps

**Content Ideas:**
1. Open app → Start timer → Focus session → Complete
2. Show statistics → Achievements → Insights
3. Demo customization features
4. Smooth transitions, upbeat background music

### Android App Preview

**Specifications:**
- **Duration**: 30 seconds - 2 minutes
- **Resolution**: 1080×1920 (portrait) or 1920×1080 (landscape)
- **Format**: .mp4, .webm
- **File Size**: Max 100MB
- **Frame Rate**: 30 fps

**Content Ideas:** (Similar to iOS but can be longer)

---

## 🛠️ TOOLS & RESOURCES

### Design Tools

#### Free Tools
1. **Figma** (Web-based)
   - Best for: UI design, prototyping
   - Cost: Free tier available
   - Link: https://figma.com

2. **Canva** (Web-based)
   - Best for: Quick graphics, feature graphic
   - Cost: Free tier available
   - Link: https://canva.com

3. **GIMP** (Desktop)
   - Best for: Image editing (Photoshop alternative)
   - Cost: Free
   - Link: https://gimp.org

4. **Inkscape** (Desktop)
   - Best for: Vector graphics (Illustrator alternative)
   - Cost: Free
   - Link: https://inkscape.org

#### Paid Tools (Professional)
1. **Adobe Photoshop** - $20.99/month
2. **Adobe Illustrator** - $20.99/month
3. **Sketch** (Mac only) - $99/year
4. **Affinity Designer** - $69.99 one-time

### Screenshot Creation Tools

#### Device Frame Mockups
1. **Figma Device Mockups** (Free)
   - Built-in device frames in Figma

2. **MockUPhone** (Web)
   - Free mockup generator
   - Link: https://mockuphone.com

3. **Screely** (Web)
   - Free, instant mockups
   - Link: https://screely.com

4. **Rotato** (Mac) - $49
   - Animated 3D device mockups
   - Link: https://rotato.app

5. **Previewed** (Web) - Free tier
   - Professional mockups
   - Link: https://previewed.app

#### Screenshot Design Services
1. **Screenshot Creator** (iOS App) - Free
   - Quick screenshot design on iPhone

2. **AppLaunchpad** - $99-$299
   - Professional screenshot design
   - Link: https://theapplaunchpad.com

3. **AppFollow Screenshot Builder** - Free
   - Web-based tool
   - Link: https://appfollow.io/tools/screenshot-builder

### Screen Recording for Videos

#### iOS
1. **Built-in Screen Recording**
   - Settings > Control Center > Add Screen Recording
   - Swipe down, tap record button

2. **QuickTime Player** (Mac)
   - Connect iPhone, use New Movie Recording
   - Select iPhone as source

#### Android
1. **Built-in Screen Recording** (Android 11+)
   - Quick Settings > Screen Record

2. **AZ Screen Recorder** (Free app)
   - More features than built-in

#### Video Editing
1. **DaVinci Resolve** (Free)
   - Professional video editor
   - Link: https://blackmagicdesign.com/products/davinciresolve

2. **iMovie** (Mac/iOS) - Free
   - Simple, user-friendly

3. **CapCut** (Free)
   - Mobile-friendly video editor

---

## 📝 STEP-BY-STEP: CREATING ASSETS

### Step 1: Create App Icon (1-2 hours)

#### Using Figma (Recommended)

1. **Set Up Canvas**
   ```
   - Create new Figma file
   - Add frame: 1024×1024 (name: "App Icon")
   - Set background: #FFFFFF or gradient
   ```

2. **Design Icon**
   ```
   - Choose one of the design concepts (infinity symbol, clock, flow lines)
   - Use colors: #EC4899 (primary pink), #F472B6 (light pink)
   - Keep design centered in 820×820 safe zone
   - Ensure design looks good at small sizes (64×64 preview)
   ```

3. **Export**
   ```
   Figma: Select frame → Export → PNG → 1024×1024 → Export
   Save as: app-store/assets/icon/icon-1024.png
   ```

4. **Create Additional Sizes**
   ```
   - Duplicate frame
   - Resize to 512×512
   - Export as: icon-512.png
   ```

#### Using Canva

1. **Create Design**
   ```
   - Select "Custom size": 1024×1024
   - Search for "App Icon" templates
   - Customize with your colors and text
   - Download as PNG
   ```

#### Hire a Designer (Fastest)
- **Fiverr**: $5-$50 for app icon design
- **99designs**: $299-$1,299 for design contest
- **Upwork**: $50-$200 for freelance designer

### Step 2: Capture Screenshots (2-3 hours)

#### Method 1: Using iOS Simulator (Mac only)

1. **Start Simulator**
   ```bash
   # In your project directory
   npm start
   # Press 'i' to open iOS simulator

   # Or manually:
   open -a Simulator
   ```

2. **Capture Screenshots**
   ```
   - Navigate to each screen in your app
   - Press: Cmd + S (saves to Desktop)
   - Repeat for each device size:
     - iPhone 15 Pro Max (6.7-inch)
     - iPhone 11 Pro Max (6.5-inch)
     - iPhone 8 Plus (5.5-inch)
   ```

3. **Organize Files**
   ```bash
   # Move screenshots to correct folders
   mv ~/Desktop/Simulator*.png app-store/assets/screenshots/iphone/6.7-inch/
   ```

#### Method 2: Using Real Device

1. **Run App on Device**
   ```bash
   # iOS
   npm run ios

   # Android
   npm run android
   ```

2. **Take Screenshots**
   - **iOS**: Press Volume Up + Side Button
   - **Android**: Press Power + Volume Down

3. **Transfer to Computer**
   - **iOS**: AirDrop, iCloud, or cable
   - **Android**: USB cable or Google Photos

#### Method 3: Using Design Tools (Professional Look)

1. **Export App UI from Figma/Design Files**
   - If you have design files, export individual screens

2. **Use Screenshot Mockup Tools**
   - Upload your app screenshots
   - Add device frames
   - Add captions and branding
   - Export high-resolution images

### Step 3: Add Captions to Screenshots (1-2 hours)

#### Using Figma (Recommended)

1. **Import Screenshots**
   ```
   - Create new Figma file: "App Screenshots"
   - Import device mockups (search Figma Community for "iPhone mockup")
   - Place your screenshots inside device frames
   ```

2. **Add Captions**
   ```
   - Add text layer above device
   - Font: SF Pro Display Bold (iOS) / Roboto Bold (Android)
   - Size: 60-80px
   - Color: #1E293B (dark) or #EC4899 (brand pink)
   - Text examples:
     - "Master Your Focus"
     - "Track Your Progress"
     - "Unlock Achievements"
     - "Customize Everything"
     - "Get Smart Insights"
   ```

3. **Add Subtitles (Optional)**
   ```
   - Smaller text below caption
   - Font: SF Pro Text Regular
   - Size: 40-50px
   - Color: #64748B (gray)
   - Text examples:
     - "Pomodoro technique made simple"
     - "Visualize your productivity journey"
     - "Stay motivated with rewards"
   ```

4. **Export All Sizes**
   ```
   For each device size:
   - Select frame
   - Export → PNG → 2x or 3x resolution
   - Organize by device size folder
   ```

#### Using Canva

1. **Use Template**
   - Search for "App Screenshot" templates
   - Upload your screenshots
   - Add text and branding
   - Download all variations

### Step 4: Create Feature Graphic (1 hour)

#### Design in Figma

1. **Create Canvas**
   ```
   - Frame size: 1024×500
   - Name: "Feature Graphic"
   ```

2. **Design Layout**
   ```
   Option 1: Screenshot + Text
   - Left 40%: App screenshot (scaled)
   - Right 60%: Text overlay
     - "Flow" (large, bold)
     - "Premium Focus Timer"
     - "Track • Achieve • Improve"
   - Background: Gradient (#EC4899 to #F472B6)

   Option 2: Text-Only
   - Center: "Flow" wordmark
   - Subtitle: "Master Your Focus"
   - Background: Pink gradient
   - App icon in corner
   ```

3. **Export**
   ```
   - Export → PNG → 1024×500
   - Save as: feature-graphic.png
   ```

#### Use Canva
- Search for "Google Play Feature Graphic" templates
- Customize and download

### Step 5: Create App Preview Video (Optional, 3-5 hours)

#### Simple Method (Screen Recording)

1. **Record App Usage**
   ```
   iOS:
   - Enable screen recording
   - Open app
   - Perform key actions (start timer, view stats, etc.)
   - Stop recording

   Android:
   - Use built-in screen recorder or AZ Screen Recorder
   - Record app walkthrough
   ```

2. **Edit Video**
   ```
   Using iMovie (Mac/iOS):
   - Import screen recording
   - Trim to 15-30 seconds (iOS) or 30-60 seconds (Android)
   - Add transitions
   - Add background music (royalty-free from YouTube Audio Library)
   - Add text overlays (feature highlights)
   - Export in required resolution
   ```

3. **Export Settings**
   ```
   iOS App Preview:
   - Resolution: 1080×1920 (portrait)
   - Format: .mp4 or .mov
   - Frame rate: 30 fps
   - Max 500 MB

   Android:
   - Resolution: 1080×1920 or 1920×1080
   - Format: .mp4 or .webm
   - Frame rate: 30 fps
   - Max 100 MB
   ```

#### Professional Method (Hire Freelancer)

- **Fiverr**: $50-$200 for app preview video
- **Upwork**: $100-$500 for professional video editor
- **Freelancer.com**: $75-$300

---

## ✅ ASSET CHECKLIST

### App Icon
- [ ] 1024×1024 PNG (iOS App Store)
- [ ] 512×512 PNG (Google Play Store)
- [ ] 1024×1024 adaptive icon foreground (Android)
- [ ] 1024×1024 adaptive icon background (Android)
- [ ] Icon looks good at small sizes (test at 64×64)
- [ ] No rounded corners or shadows added
- [ ] RGB color space
- [ ] No transparency (for main icon)

### iPhone Screenshots (5 screenshots × 3 sizes = 15 files)
- [ ] 6.7-inch (1290×2796) - 5 screenshots
- [ ] 6.5-inch (1242×2688) - 5 screenshots
- [ ] 5.5-inch (1242×2208) - 5 screenshots
- [ ] All screenshots have captions
- [ ] All screenshots use consistent styling
- [ ] All screenshots show key features

### iPad Screenshots (3 screenshots × 2 sizes = 6 files)
- [ ] 12.9-inch (2048×2732) - 3 screenshots
- [ ] 11-inch (1668×2388) - 3 screenshots
- [ ] All screenshots optimized for tablet layout
- [ ] All screenshots have captions

### Android Screenshots (5-8 screenshots)
- [ ] Phone (1080×1920 or 1440×2560) - 5-8 screenshots
- [ ] Tablet (optional) - 3-5 screenshots
- [ ] All screenshots have captions
- [ ] All screenshots match Android design style

### Feature Graphic
- [ ] 1024×500 PNG or JPEG
- [ ] File size under 1 MB
- [ ] Professional design with branding
- [ ] Text is readable
- [ ] High quality, no pixelation

### App Preview Video (Optional)
- [ ] iOS video (15-30 seconds, 1080×1920, .mp4/.mov, max 500MB)
- [ ] Android video (30-120 seconds, 1080×1920, .mp4/.webm, max 100MB)
- [ ] Video shows key features
- [ ] Background music (royalty-free)
- [ ] Text overlays for clarity
- [ ] Professional editing and transitions

---

## 🚀 QUICK START OPTIONS

### Option 1: DIY (Free, 8-12 hours total time)
1. Use Figma or Canva for icon and graphics
2. Capture screenshots using simulator or device
3. Add captions using Figma or Canva
4. Record screen for app preview video (optional)
5. Edit with free tools (iMovie, DaVinci Resolve)

**Cost: $0**
**Time: 8-12 hours**

### Option 2: Hire Designer (Fastest, 2-3 days)
1. Hire designer on Fiverr or Upwork
2. Provide brand guidelines (colors, fonts)
3. Review and approve designs
4. Receive all assets ready for upload

**Cost: $200-$500**
**Time: 2-3 days (designer working time)**

### Option 3: Use Templates (Fast, 4-6 hours)
1. Purchase screenshot templates from Gumroad, Creative Market
2. Customize with your app screenshots
3. Export all sizes
4. Use templates for feature graphic too

**Cost: $20-$50 for templates**
**Time: 4-6 hours**

### Option 4: Hybrid Approach (Recommended)
1. Create simple app icon yourself (Figma/Canva) - 1 hour
2. Capture screenshots yourself - 1 hour
3. Hire designer on Fiverr to add captions and polish - $50-$100, 1-2 days
4. Skip video initially (add later)

**Cost: $50-$100**
**Time: 2-3 days total, 2 hours your time**

---

## 💡 PRO TIPS

### Icon Design Tips
1. **Test at Small Sizes**: Your icon should be recognizable at 64×64 or even 32×32
2. **Avoid Text**: Text is hard to read at small sizes
3. **High Contrast**: Use colors that contrast well
4. **Simple is Better**: Complex designs don't scale well
5. **Unique**: Make sure it stands out from competitors

### Screenshot Tips
1. **First Screenshot is Critical**: This shows in search results
2. **Show, Don't Tell**: Demonstrate features visually
3. **Captions Above Screen**: Some devices crop bottom text
4. **Localize**: Create versions for different languages (optional)
5. **Update Regularly**: Refresh screenshots when adding new features

### Feature Graphic Tips
1. **Mobile Preview**: Test how it looks on mobile devices
2. **No Important Text at Edges**: May be cropped on some devices
3. **High Contrast**: Make text easily readable
4. **Brand Consistent**: Use your app's color scheme

### Video Tips
1. **Hook in First 3 Seconds**: Show most exciting feature first
2. **No Audio Narration**: Users often watch muted
3. **Use Text Overlays**: Explain features visually
4. **Music**: Use upbeat, royalty-free music
5. **Short and Sweet**: Shorter is better (15-30 seconds ideal)

---

## 📦 TEMPLATE FILES

I'll create template files with exact specifications for you to use.

---

## 🎯 NEXT STEPS

1. **Choose Your Approach**: DIY, hire designer, or hybrid
2. **Create App Icon**: Start with icon (most important)
3. **Capture Screenshots**: Run app and take screenshots
4. **Add Polish**: Add captions and device frames
5. **Create Feature Graphic**: Design for Google Play
6. **Optional: Create Video**: Record and edit app preview
7. **Organize Files**: Place in correct folders
8. **Upload to Stores**: Use during app submission

---

## 📞 NEED HELP?

### Freelancer Platforms
- **Fiverr**: https://fiverr.com (search "app store screenshots")
- **Upwork**: https://upwork.com (post job for "mobile app designer")
- **99designs**: https://99designs.com (design contest)
- **Dribbble**: https://dribbble.com/jobs (hire from portfolio)

### Design Communities
- **Figma Community**: Free templates and mockups
- **Behance**: Inspiration and designer portfolios
- **Reddit**: r/graphic_design, r/iOSProgramming

### Learning Resources
- **YouTube**: Search "how to create app store screenshots"
- **Apple Design Resources**: https://developer.apple.com/design/resources/
- **Google Material Design**: https://material.io/design

---

**Good luck with your app store assets! 🚀**

**Remember: Perfect is the enemy of done. Start with good-enough assets and improve them over time based on user feedback and A/B testing.**

---

**Questions? Review this guide and the template files in the assets folder.**
