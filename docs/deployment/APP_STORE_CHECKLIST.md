# Flow App - Complete App Store Submission Checklist

## Pre-Submission Requirements

### ✅ Developer Accounts
- [ ] Apple Developer Program ($99/year) - https://developer.apple.com/programs/
- [ ] Google Play Developer ($25 one-time) - https://play.google.com/console
- [ ] Expo/EAS Account (free) - https://expo.dev

### ✅ Business Setup
- [ ] Business name registered (LLC/Corporation recommended)
- [ ] D-U-N-S Number obtained (required for Apple, free, takes 2-3 weeks)
- [ ] Business bank account (for receiving payments)
- [ ] Tax information ready (W-9 for US, tax forms for other countries)

---

## Legal Documents

### ✅ Privacy Policy
- [ ] Document created: `legal/PRIVACY_POLICY.md`
- [ ] Hosted at public URL (e.g., https://flowapp.com/privacy)
- [ ] Covers GDPR requirements (EU users)
- [ ] Covers CCPA requirements (California users)
- [ ] Covers COPPA requirements (if targeting children)
- [ ] Lists all data collected
- [ ] Explains data usage
- [ ] Provides contact information
- [ ] Includes data deletion instructions

### ✅ Terms of Service
- [ ] Document created: `legal/TERMS_OF_SERVICE.md`
- [ ] Hosted at public URL (e.g., https://flowapp.com/terms)
- [ ] Includes limitation of liability
- [ ] Includes dispute resolution/arbitration clause
- [ ] Includes class action waiver
- [ ] Covers subscription terms (if applicable)

### ✅ End User License Agreement (EULA)
- [ ] Document created: `legal/EULA.md`
- [ ] Apple-specific terms included (Section 13)
- [ ] Google-specific terms included (Section 14)
- [ ] License grant clearly defined
- [ ] Restrictions clearly stated

---

## App Assets

### ✅ App Icon
- [ ] Source SVG created: `assets/icon-source.svg`
- [ ] iOS 1024x1024 PNG (App Store)
- [ ] iOS 180x180 PNG (iPhone @3x)
- [ ] iOS 120x120 PNG (iPhone @2x)
- [ ] iOS 167x167 PNG (iPad Pro)
- [ ] iOS 152x152 PNG (iPad)
- [ ] Android 512x512 PNG (Play Store)
- [ ] Android adaptive icon foreground
- [ ] Android adaptive icon background

### ✅ Splash Screen
- [ ] Source SVG created: `assets/splash-source.svg`
- [ ] iOS launch images (all sizes)
- [ ] Android splash images (all densities)

### ✅ Notification Icon (Android)
- [ ] Source SVG created: `assets/notification-icon.svg`
- [ ] White silhouette on transparent background
- [ ] All density sizes generated

### ✅ Screenshots

#### Apple App Store
- [ ] iPhone 6.7" (1290 x 2796) - 3-10 screenshots
- [ ] iPhone 6.5" (1284 x 2778) - 3-10 screenshots
- [ ] iPhone 5.5" (1242 x 2208) - 3-10 screenshots
- [ ] iPad Pro 12.9" (2048 x 2732) - If supporting iPad

#### Google Play Store
- [ ] Phone (1080 x 1920 min) - 2-8 screenshots
- [ ] 7" Tablet (1200 x 1920) - Optional
- [ ] 10" Tablet (1920 x 1200) - Optional
- [ ] Feature Graphic (1024 x 500) - **Required**

### ✅ App Preview Video (Optional but Recommended)
- [ ] 15-30 second video
- [ ] Shows key features
- [ ] No misleading content
- [ ] Uploaded to YouTube (for Google Play)

---

## Store Metadata

### ✅ Apple App Store
- [ ] App Name (30 chars): "Flow - Focus Timer"
- [ ] Subtitle (30 chars): "Pomodoro, Meditation & Focus"
- [ ] Promotional Text (170 chars)
- [ ] Description (4000 chars)
- [ ] Keywords (100 chars)
- [ ] What's New (release notes)
- [ ] Support URL
- [ ] Marketing URL
- [ ] Privacy Policy URL
- [ ] Category: Productivity
- [ ] Secondary Category: Health & Fitness
- [ ] Age Rating: 4+
- [ ] Copyright: © 2026 Flow App
- [ ] Contact info for review team

### ✅ Google Play Store
- [ ] App Name (50 chars): "Flow - Focus Timer & Pomodoro"
- [ ] Short Description (80 chars)
- [ ] Full Description (4000 chars)
- [ ] Category: Productivity
- [ ] Content Rating questionnaire completed
- [ ] Data Safety section completed
- [ ] Target audience declared
- [ ] Contact email
- [ ] Privacy Policy URL

---

## Technical Configuration

### ✅ app.json Configuration
- [ ] `name`: App display name
- [ ] `slug`: URL-safe identifier
- [ ] `version`: Semantic version (1.0.0)
- [ ] `ios.bundleIdentifier`: com.flowapp.focustimer
- [ ] `ios.buildNumber`: Increment for each build
- [ ] `android.package`: com.flowapp.focustimer
- [ ] `android.versionCode`: Increment for each build
- [ ] `icon`: Path to icon
- [ ] `splash`: Splash screen config
- [ ] `orientation`: portrait
- [ ] Privacy manifest (iOS)
- [ ] Required permissions declared

### ✅ eas.json Configuration
- [ ] Development profile configured
- [ ] Preview profile configured
- [ ] Production profile configured
- [ ] Submit configuration for iOS
- [ ] Submit configuration for Android
- [ ] Google service account key path

### ✅ Required Credentials
- [ ] Apple Team ID
- [ ] Apple App Store Connect App ID
- [ ] Apple signing certificates (EAS handles)
- [ ] Google Play service account JSON key
- [ ] Expo project ID

---

## Testing

### ✅ Pre-Launch Testing
- [ ] Test on multiple iOS devices/simulators
- [ ] Test on multiple Android devices/emulators
- [ ] Test all user flows
- [ ] Test offline functionality
- [ ] Test notifications
- [ ] Test background timer
- [ ] Test in-app purchases (sandbox)
- [ ] Performance testing
- [ ] Memory leak testing
- [ ] Crash testing

### ✅ Beta Testing
- [ ] TestFlight internal testing (iOS)
- [ ] TestFlight external testing (iOS)
- [ ] Google Play internal testing
- [ ] Google Play closed testing
- [ ] Gather feedback from beta testers
- [ ] Fix critical bugs

---

## In-App Purchases (If Applicable)

### ✅ Apple In-App Purchases
- [ ] Products created in App Store Connect
- [ ] Pricing set for all regions
- [ ] Product descriptions written
- [ ] Review information provided
- [ ] Screenshot of purchase screen
- [ ] Tested in sandbox environment

### ✅ Google Play Billing
- [ ] Products created in Play Console
- [ ] Pricing set
- [ ] Subscription terms defined
- [ ] Grace period configured
- [ ] Free trial configured (if applicable)
- [ ] Tested with license testers

---

## Build & Submit

### ✅ Production Build
```bash
# Build for both platforms
eas build --profile production --platform all

# Or build separately
eas build --profile production --platform ios
eas build --profile production --platform android
```

### ✅ iOS Submission
```bash
eas submit --platform ios
```
- [ ] Build uploaded to App Store Connect
- [ ] App information complete
- [ ] Screenshots uploaded
- [ ] App Review information filled
- [ ] Submit for review

### ✅ Android Submission
```bash
eas submit --platform android
```
- [ ] AAB uploaded to Play Console
- [ ] Store listing complete
- [ ] Content rating complete
- [ ] Pricing & distribution set
- [ ] Roll out to production

---

## Post-Submission

### ✅ App Review
- [ ] Monitor App Store Connect for review status
- [ ] Monitor Play Console for review status
- [ ] Respond promptly to any rejection feedback
- [ ] Resubmit if necessary

### ✅ Launch Day
- [ ] Verify app is live on both stores
- [ ] Test download and installation
- [ ] Monitor crash reports
- [ ] Monitor user reviews
- [ ] Social media announcement
- [ ] Press release (if applicable)

### ✅ Post-Launch Monitoring
- [ ] Set up Sentry/Crashlytics for crash reporting
- [ ] Monitor analytics
- [ ] Respond to user reviews
- [ ] Track key metrics:
  - Downloads
  - Active users
  - Retention rate
  - Crash-free rate
  - Average rating

---

## Common Rejection Reasons & Prevention

### Apple App Store

| Reason | Prevention |
|--------|------------|
| **Guideline 2.1 - Crashes/Bugs** | Thorough testing before submission |
| **Guideline 2.3 - Accurate Metadata** | Screenshots match actual app |
| **Guideline 3.1.1 - IAP Required** | Use Apple IAP for digital goods |
| **Guideline 4.2 - Minimum Functionality** | Ensure app provides value |
| **Guideline 5.1.1 - Data Collection** | Accurate privacy labels |
| **Guideline 5.1.2 - Privacy Policy** | Must have privacy policy URL |

### Google Play

| Reason | Prevention |
|--------|------------|
| **Policy violation** | Review all policies before submission |
| **Deceptive behavior** | Accurate store listing |
| **Malicious behavior** | No hidden functionality |
| **Privacy issues** | Complete Data Safety section |
| **Broken functionality** | Test on multiple devices |

---

## Timeline Summary

| Phase | Duration | Tasks |
|-------|----------|-------|
| **Preparation** | 1-2 weeks | Accounts, legal, assets |
| **Development** | Complete | App is ready |
| **Testing** | 1-2 weeks | Beta testing, bug fixes |
| **Submission** | 1 day | Upload builds, fill metadata |
| **Review** | 1-7 days | Apple: 24-48hrs, Google: hours-3 days |
| **Launch** | 1 day | Go live, announce |

---

## Quick Reference Commands

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure project
eas build:configure

# Build for development
eas build --profile development --platform all

# Build for production
eas build --profile production --platform all

# Submit to stores
eas submit --platform ios
eas submit --platform android

# OTA update (JS changes only)
eas update --branch production
```

---

## Support & Resources

- **Expo Docs:** https://docs.expo.dev
- **EAS Build:** https://docs.expo.dev/build/introduction/
- **App Store Guidelines:** https://developer.apple.com/app-store/review/guidelines/
- **Google Play Policies:** https://play.google.com/console/about/guides/
- **App Store Connect:** https://appstoreconnect.apple.com
- **Google Play Console:** https://play.google.com/console

---

**Good luck with your launch! 🚀**

*Last Updated: January 2026*
