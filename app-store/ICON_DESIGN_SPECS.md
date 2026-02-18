# App Icon Design Specifications

**App Name**: Flow - Focus Timer & Productivity
**Brand Colors**: #EC4899 (Primary Pink), #F472B6 (Light Pink)
**Design Date**: February 8, 2026

---

## 🎨 DESIGN CONCEPT OPTIONS

### Option 1: Infinity Flow Symbol (RECOMMENDED)

**Visual Description:**
```
┌─────────────────────────┐
│                         │
│                         │
│      ╭──────╮           │
│     ╱        ╲          │
│    │    ∞    │         │  ← Infinity symbol in center
│     ╲        ╱          │     Represents "flow state"
│      ╰──────╯           │
│                         │
│                         │
└─────────────────────────┘

Background: Pink gradient (#EC4899 → #F472B6)
Symbol: White (#FFFFFF) with subtle shadow
Style: Minimalist, modern, clean
```

**Design Elements:**
- **Background**: Gradient from #EC4899 (bottom) to #F472B6 (top)
- **Main Symbol**: White infinity symbol (∞), bold and smooth
- **Style**: Flat design with subtle depth
- **Mood**: Calm, focused, infinite potential

**Figma Instructions:**
1. Create 1024×1024 frame
2. Add gradient background (linear, bottom to top)
3. Draw infinity symbol using pen tool or search "infinity icon"
4. Make symbol white (#FFFFFF)
5. Center perfectly
6. Add subtle drop shadow (optional): Y: 4px, Blur: 8px, Color: rgba(0,0,0,0.1)

---

### Option 2: Circular Timer with Flow

**Visual Description:**
```
┌─────────────────────────┐
│                         │
│       ╱───────╲        │
│     ╱     25    ╲      │  ← Circular timer
│    │             │      │
│    │      ∞      │      │  ← Infinity in center
│     ╲           ╱       │
│       ╲───────╱         │
│                         │
└─────────────────────────┘

Background: Solid #EC4899 or gradient
Circle: White with pink border
Number: "25" (Pomodoro reference)
Symbol: Small infinity below number
```

**Design Elements:**
- **Background**: Solid #EC4899 or gradient
- **Timer Circle**: White (#FFFFFF) with pink stroke (#EC4899)
- **Number**: "25" in bold, dark gray (#1E293B)
- **Infinity Symbol**: Small, pink, centered below number
- **Progress Arc**: Optional pink arc showing progress

**Figma Instructions:**
1. Create 1024×1024 frame with pink background
2. Draw circle 700×700, centered
3. Fill white, stroke pink (#EC4899), stroke weight 20px
4. Add text "25" (font size 180, bold, center aligned)
5. Add small infinity symbol below (100px wide)
6. Optional: Add arc showing 60% progress

---

### Option 3: Abstract Flow Waves

**Visual Description:**
```
┌─────────────────────────┐
│                         │
│    ～～～～～～          │  ← Flowing wave lines
│  ～～～～～～～～        │     Suggesting movement
│ ～～～～～～～～～       │     and "flow state"
│～～～～～～～～～～      │
│ ～～～～～～～～～       │
│  ～～～～～～～～        │
│    ～～～～～～          │
│                         │
└─────────────────────────┘

Background: Gradient (#F472B6 → #EC4899 → #8B5CF6)
Waves: White with varying opacity
Style: Modern, dynamic, energetic
```

**Design Elements:**
- **Background**: Three-color gradient (pink to purple)
- **Waves**: 3-5 curved lines, white, varying opacity (40%-80%)
- **Style**: Smooth, flowing curves suggesting motion
- **Mood**: Dynamic, energetic, flowing

**Figma Instructions:**
1. Create 1024×1024 frame
2. Add gradient background (linear, top to bottom):
   - Stop 1: #F472B6 (0%)
   - Stop 2: #EC4899 (50%)
   - Stop 3: #8B5CF6 (100%)
3. Draw 3-5 smooth curved lines using pen tool
4. Make lines white with varying opacity
5. Arrange to suggest flowing movement

---

### Option 4: Letter "F" Monogram

**Visual Description:**
```
┌─────────────────────────┐
│                         │
│                         │
│        ███████          │
│        ███              │
│        ███████          │  ← Stylized "F"
│        ███              │     Modern, bold
│        ███              │
│                         │
│                         │
└─────────────────────────┘

Background: Pink gradient
Letter: White "F" with modern typeface
Style: Bold, clean, professional
```

**Design Elements:**
- **Background**: Pink gradient (#EC4899 → #F472B6)
- **Letter**: Large "F" in bold, modern sans-serif
- **Color**: White (#FFFFFF) or pink-to-white gradient
- **Style**: Strong, confident, minimalist

**Figma Instructions:**
1. Create 1024×1024 frame with gradient background
2. Add text "F" (font: SF Pro Display Black or similar)
3. Font size: 600-700px
4. Color: White or gradient
5. Center perfectly
6. Optional: Add subtle geometric elements

---

## 📐 TECHNICAL SPECIFICATIONS

### iOS App Icon Requirements

```
Size: 1024×1024 pixels
Format: PNG
Color Space: RGB (no CMYK)
Transparency: NO (must have solid background)
Corner Radius: NONE (iOS adds automatically)
Shadow/Gloss: NONE (iOS adds automatically)
DPI: 72 or higher
File Size: Under 1MB (preferably under 500KB)
```

**Safe Zone:**
- Keep important elements inside 820×820 area (102px margin on all sides)
- iOS will add 22.37% corner radius
- Some platforms may crop further

**Testing:**
- Test at multiple sizes: 1024×1024, 180×180, 120×120, 60×60
- Should be recognizable at 64×64 and even 32×32
- Check on light and dark backgrounds

### Android App Icon Requirements

#### Standard Icon (Legacy)
```
Size: 512×512 pixels
Format: PNG
Transparency: Optional (but add shadow if using transparency)
Corner Radius: Add rounded corners (Google recommends 192×192 safe area)
Shadow: Add subtle shadow if using transparency
```

#### Adaptive Icon (Recommended)
```
Foreground Layer:
- Size: 1024×1024 pixels
- Format: PNG with transparency
- Safe Zone: Center icon in 728×728 area (148px margin)
- Content: Your main icon shape

Background Layer:
- Size: 1024×1024 pixels
- Format: PNG (can have transparency but not recommended)
- Content: Solid color (#EC4899) or gradient
```

**Android Icon Guidelines:**
- **Safe Zone**: 728×728 (center area that's always visible)
- **Full Bleed**: 1024×1024 (some may be cropped on different devices)
- **Keyline Shapes**: Test with circle, square, rounded square, squircle
- **No Text**: Avoid text in icons (will be too small)

---

## 🎨 COLOR PALETTE

### Primary Colors
```css
Pink Primary:   #EC4899    rgb(236, 72, 153)
Pink Light:     #F472B6    rgb(244, 114, 182)
Pink Lighter:   #FBCFE8    rgb(251, 207, 232)
Purple:         #8B5CF6    rgb(139, 92, 246)
Orange:         #FB923C    rgb(251, 146, 60)
```

### Neutral Colors
```css
White:          #FFFFFF    rgb(255, 255, 255)
Light Gray:     #F8FAFC    rgb(248, 250, 252)
Gray:           #64748B    rgb(100, 116, 139)
Dark Gray:      #475569    rgb(71, 85, 105)
Dark:           #1E293B    rgb(30, 41, 59)
Black:          #0F172A    rgb(15, 23, 42)
```

### Gradient Combinations
```css
Gradient 1: linear-gradient(135deg, #EC4899 0%, #F472B6 100%)
Gradient 2: linear-gradient(180deg, #F472B6 0%, #EC4899 100%)
Gradient 3: linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)
Gradient 4: linear-gradient(45deg, #FB923C 0%, #EC4899 100%)
```

---

## 📏 DESIGN GRID

### Icon Grid System
```
1024×1024 canvas divided into:
- 8×8 grid (128px squares)
- 16×16 grid (64px squares)
- 32×32 grid (32px squares)

Key measurements:
- Canvas: 1024×1024 px
- Safe zone: 820×820 px (margin: 102px)
- Center point: 512, 512
- Quarter points: 256, 768
```

### Alignment Guide
```
┌─────────────────────────┐
│  102px margin           │
│  ┌─────────────────┐   │
│  │                 │   │
│  │   Safe Zone     │   │  ← 820×820 safe zone
│  │   820×820       │   │
│  │                 │   │
│  └─────────────────┘   │
│                         │
└─────────────────────────┘
```

---

## 🖼️ EXPORT SETTINGS

### Figma Export Settings

**For iOS (1024×1024):**
```
1. Select icon frame
2. Export settings (right panel):
   - Format: PNG
   - Size: 1x (or 2x for extra quality, then resize in Photoshop)
   - Color Profile: sRGB
3. Export as: icon-1024.png
```

**For Android (512×512 and adaptive):**
```
Standard Icon (512×512):
1. Duplicate frame
2. Resize to 512×512
3. Export as PNG: icon-512.png

Adaptive Foreground (1024×1024):
1. Create separate frame with transparent background
2. Place icon in center (728×728 safe zone)
3. Export as PNG: icon-adaptive-foreground.png

Adaptive Background (1024×1024):
1. Create frame with solid color or gradient
2. No transparency
3. Export as PNG: icon-adaptive-background.png
```

### Photoshop Export Settings
```
File > Export > Export As...
- Format: PNG-24
- Transparency: Unchecked (for iOS main icon)
- Convert to sRGB: Checked
- Width: 1024px
- Height: 1024px
- Quality: 100%
```

---

## ✅ ICON DESIGN CHECKLIST

### Design Quality
- [ ] Icon is simple and recognizable
- [ ] Icon looks good at small sizes (64×64, 32×32)
- [ ] Icon is unique and memorable
- [ ] Icon represents the app's purpose (focus, productivity, timer)
- [ ] Icon follows platform design guidelines
- [ ] Icon matches brand colors (#EC4899, #F472B6)

### Technical Requirements
- [ ] iOS icon: 1024×1024, PNG, RGB, no transparency
- [ ] Android icon: 512×512 standard, PNG
- [ ] Android adaptive: 1024×1024 foreground + background, PNG
- [ ] No rounded corners or shadows added (iOS adds them)
- [ ] All important elements in safe zone (820×820)
- [ ] File size under 1MB
- [ ] sRGB color space

### Platform Testing
- [ ] Tested on iOS home screen (light mode)
- [ ] Tested on iOS home screen (dark mode)
- [ ] Tested on Android home screen
- [ ] Tested with Android adaptive icon (circle, square, rounded)
- [ ] Tested in App Store search results
- [ ] Tested in Google Play search results

### Accessibility
- [ ] Icon has sufficient contrast (passes WCAG guidelines)
- [ ] Icon is recognizable without color (for colorblind users)
- [ ] Icon doesn't rely solely on text
- [ ] Icon is clear and not too detailed

---

## 💡 DESIGN TIPS

### Do's ✅
- ✅ Keep it simple (one main element)
- ✅ Use high contrast colors
- ✅ Make it scalable (looks good at any size)
- ✅ Test on actual devices
- ✅ Use vector graphics (scales better)
- ✅ Follow platform guidelines
- ✅ Make it unique (stands out from competitors)
- ✅ Represent your app's core function

### Don'ts ❌
- ❌ Don't use photos or complex images
- ❌ Don't add text (too small to read)
- ❌ Don't use thin lines (won't scale well)
- ❌ Don't add rounded corners yourself (iOS adds them)
- ❌ Don't copy other app icons
- ❌ Don't use too many colors (3-4 max)
- ❌ Don't make it too detailed
- ❌ Don't use transparency for iOS main icon

---

## 🎯 DESIGN INSPIRATION

### Similar Apps (for reference, don't copy)
- **Forest**: Tree icon (green), simple and recognizable
- **Focus@Will**: Brain waves icon (blue), abstract
- **Tide**: Wave icon (blue), minimalist
- **Be Focused**: Tomato icon (red), literal (Pomodoro)
- **Focus Keeper**: Timer icon (red/white), clear purpose

### Design Style References
- **Minimalist**: Single shape, solid background
- **Gradient**: Modern, colorful, depth
- **Geometric**: Shapes, patterns, structured
- **Illustrative**: Small illustration, more detailed
- **Abstract**: Flowing shapes, artistic

---

## 📦 DELIVERABLES

When icon is complete, save these files:

```
app-store/assets/icon/
├── icon-1024.png                    # iOS App Store
├── icon-512.png                     # Google Play Store
├── icon-adaptive-foreground.png     # Android adaptive (foreground)
├── icon-adaptive-background.png     # Android adaptive (background)
├── icon-design-source.fig           # Figma source file (backup)
└── README.md                        # This file
```

---

## 🚀 NEXT STEPS

1. **Choose a design concept** (Option 1 recommended: Infinity symbol)
2. **Create in Figma or Canva** (follow instructions above)
3. **Export all required sizes** (1024×1024, 512×512, adaptive)
4. **Test on devices** (iOS and Android)
5. **Get feedback** from friends, family, potential users
6. **Iterate if needed** (design is iterative!)
7. **Update app.json** to point to your icon files

---

## 🎨 DESIGN BRIEF SUMMARY

**App Name**: Flow - Focus Timer & Productivity

**Icon Purpose**: Represent a focus/productivity timer app that helps users achieve "flow state"

**Target Audience**: Professionals, students, anyone wanting to improve focus and productivity

**Emotion/Feeling**: Calm, focused, productive, minimalist, modern, professional

**Key Concepts**:
- Flow state (infinite loop)
- Timer/time management
- Focus/concentration
- Productivity/achievement

**Colors**: Pink (#EC4899), light pink (#F472B6), white (#FFFFFF)

**Style**: Modern, minimalist, clean, professional

**Competitors**: Forest, Focus@Will, Tide, Be Focused, Pomodoro Timer

**Unique Selling Point**: Premium, modern design with infinity symbol representing limitless potential and flow state

---

**Ready to create your icon? Open Figma and follow Option 1 instructions above! 🎨**
