# Flow App Icon Specification

## Design Concept

The Flow app icon represents the concept of focused flow state through a modern, minimal design that combines productivity and mindfulness themes.

## Icon Elements

### Primary Symbol
A stylized timer/circle motif that suggests:
- Continuous flow and focus
- Time awareness without stress
- Progress and momentum

### Color Palette
- **Primary Gradient**: #4F46E5 (Indigo) → #7C3AED (Purple)
- **Accent**: #10B981 (Emerald) - for progress indicator
- **Background**: Deep gradient for depth

### Style Guidelines
- Clean, minimal design
- Subtle gradients for depth
- No text or small details
- Works well at all sizes (16px to 1024px)
- Recognizable silhouette

## Required Sizes

### iOS App Icon
| Size | Scale | Pixels | Usage |
|------|-------|--------|-------|
| 20pt | 2x | 40x40 | iPad Notifications |
| 20pt | 3x | 60x60 | iPhone Notifications |
| 29pt | 2x | 58x58 | iPad Settings |
| 29pt | 3x | 87x87 | iPhone Settings |
| 40pt | 2x | 80x80 | iPad Spotlight |
| 40pt | 3x | 120x120 | iPhone Spotlight |
| 60pt | 2x | 120x120 | iPhone App |
| 60pt | 3x | 180x180 | iPhone App |
| 76pt | 2x | 152x152 | iPad App |
| 83.5pt | 2x | 167x167 | iPad Pro App |
| 1024pt | 1x | 1024x1024 | App Store |

### Apple Watch
| Size | Scale | Pixels | Usage |
|------|-------|--------|-------|
| 24pt | 2x | 48x48 | 38mm Notification Center |
| 27.5pt | 2x | 55x55 | 42mm Notification Center |
| 29pt | 2x | 58x58 | Companion Settings |
| 29pt | 3x | 87x87 | Companion Settings |
| 40pt | 2x | 80x80 | 38mm Home Screen |
| 44pt | 2x | 88x88 | 42mm Home Screen |
| 50pt | 2x | 100x100 | 44mm Home Screen |
| 86pt | 2x | 172x172 | Short Look 38mm |
| 98pt | 2x | 196x196 | Short Look 42mm |
| 108pt | 2x | 216x216 | Short Look 44mm |
| 1024pt | 1x | 1024x1024 | App Store |

## Icon Variations

### 1. Primary Icon (Default)
- Full gradient background
- White/light symbol
- Used for: App icon, App Store

### 2. Dark Mode Optimized
- Slightly adjusted for dark backgrounds
- Maintains visibility and contrast

### 3. Notification Icon
- Simplified version for small sizes
- Higher contrast

### 4. Widget Icon
- Matches widget styling
- Consistent with widget color scheme

## Technical Requirements

- Format: PNG (no transparency for iOS)
- Color Space: sRGB
- No alpha channel
- No rounded corners (iOS applies automatically)
- No shadows or gloss (iOS 7+)

## Asset Catalog Structure

```
Assets.xcassets/
├── AppIcon.appiconset/
│   ├── Contents.json
│   ├── icon-20@2x.png
│   ├── icon-20@3x.png
│   ├── icon-29@2x.png
│   ├── icon-29@3x.png
│   ├── icon-40@2x.png
│   ├── icon-40@3x.png
│   ├── icon-60@2x.png
│   ├── icon-60@3x.png
│   ├── icon-76@2x.png
│   ├── icon-83.5@2x.png
│   └── icon-1024.png
└── WatchAppIcon.appiconset/
    ├── Contents.json
    └── [watch icon sizes...]
```

## Figma/Sketch Template

Create the master icon at 1024x1024 with:
- 100px safe zone margins
- Centered symbol (824x824 max)
- Export slices for all required sizes

## Preview Mockups

Generate preview mockups showing the icon:
1. On iOS home screen (light & dark mode)
2. In App Store search results
3. On Apple Watch home screen
4. In Settings app
5. As notification badge

## Accessibility

- Ensure sufficient contrast
- Test with color blindness simulators
- Icon should be recognizable in grayscale
