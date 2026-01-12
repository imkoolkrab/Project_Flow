# Flow App - Deployment Guide

## Pre-Deployment Checklist

### 1. Developer Accounts

#### Apple Developer Program
- [ ] Enroll at https://developer.apple.com/programs/
- [ ] Pay $99/year fee
- [ ] Complete identity verification (may take 24-48 hours)
- [ ] Create App Store Connect record for Flow

#### Google Play Developer
- [ ] Register at https://play.google.com/console
- [ ] Pay $25 one-time fee
- [ ] Complete identity verification
- [ ] Create app listing in Play Console

#### Expo Account
- [ ] Create account at https://expo.dev
- [ ] Link to EAS Build service
- [ ] Get your project ID

---

### 2. Update Configuration Files

#### app.json - Replace Placeholders
```bash
# Replace these values in app.json:
YOUR_PROJECT_ID → Your Expo project ID
YOUR_EAS_PROJECT_ID → Your EAS project ID
your-expo-username → Your Expo username
```

#### eas.json - Replace Placeholders
```bash
# Replace these values in eas.json:
YOUR_APPLE_ID@email.com → Your Apple ID email
YOUR_APP_STORE_CONNECT_APP_ID → From App Store Connect
YOUR_APPLE_TEAM_ID → From Apple Developer portal
```

---

### 3. Legal Documents - Action Items

#### Privacy Policy
- [ ] Update contact email addresses
- [ ] Add your business address
- [ ] Host at https://flowapp.com/privacy
- [ ] Update URL in app.json

#### Terms of Service
- [ ] Update business name and address
- [ ] Choose arbitration location (state)
- [ ] Host at https://flowapp.com/terms

#### EULA
- [ ] Update business details
- [ ] Review Apple/Google specific sections
- [ ] Submit to App Store Connect

---

### 4. Asset Preparation

#### App Icon
Create icons in these sizes:
- [ ] 1024x1024 (App Store)
- [ ] 512x512 (Google Play)
- [ ] 180x180 (@3x iOS)
- [ ] 120x120 (@2x iOS)
- [ ] 192x192 (Android xxxhdpi)
- [ ] 144x144 (Android xxhdpi)

#### Screenshots
- [ ] iPhone 6.7" (1290 x 2796)
- [ ] iPhone 6.5" (1284 x 2778)
- [ ] iPhone 5.5" (1242 x 2208)
- [ ] iPad Pro 12.9" (2048 x 2732)
- [ ] Android Phone (1080 x 1920)
- [ ] Android Tablet 7" (1200 x 1920)
- [ ] Android Tablet 10" (1600 x 2560)

#### Feature Graphic (Google Play)
- [ ] 1024 x 500 px

---

## Build & Deploy Commands

### 1. Install EAS CLI
```bash
npm install -g eas-cli
eas login
```

### 2. Configure Project
```bash
cd flow-app
eas build:configure
```

### 3. Development Build (Testing)
```bash
# iOS Simulator
eas build --profile development --platform ios

# Android APK
eas build --profile development --platform android
```

### 4. Preview Build (Internal Testing)
```bash
# iOS (TestFlight internal)
eas build --profile preview --platform ios

# Android (APK for testers)
eas build --profile preview --platform android
```

### 5. Production Build
```bash
# iOS (App Store)
eas build --profile production --platform ios

# Android (Google Play AAB)
eas build --profile production --platform android

# Both platforms
eas build --profile production --platform all
```

### 6. Submit to Stores
```bash
# iOS - Submit to App Store
eas submit --platform ios

# Android - Submit to Google Play
eas submit --platform android
```

---

## Google Play Setup

### Service Account Key (Required for automated submission)

1. Go to Google Cloud Console
2. Create new project or select existing
3. Enable Google Play Android Developer API
4. Create Service Account
5. Download JSON key
6. Save as `google-services-key.json` in project root
7. In Play Console, add service account email with "Release manager" permissions

### First-time Setup
```bash
# Build the AAB
eas build --profile production --platform android

# Download the AAB from EAS dashboard

# Upload manually to Play Console for first release
# After first release, automated submission works
```

---

## Apple App Store Setup

### Certificates & Profiles
EAS handles this automatically when you run:
```bash
eas build --profile production --platform ios
```

### App Store Connect
1. Create new App in App Store Connect
2. Fill in app information
3. Set up pricing (free with IAP, or paid)
4. Configure in-app purchases
5. Submit EULA

### TestFlight
```bash
# Build for TestFlight
eas build --profile preview --platform ios

# Submit to TestFlight
eas submit --platform ios --profile preview
```

---

## Environment Variables

### Required Secrets (store in EAS)
```bash
# Set via EAS CLI
eas secret:create --name SENTRY_DSN --value "your-sentry-dsn"
eas secret:create --name ANALYTICS_KEY --value "your-analytics-key"
```

### Or use .env file locally
```env
# .env.local (don't commit!)
EXPO_PUBLIC_API_URL=https://api.flowapp.com
EXPO_PUBLIC_SENTRY_DSN=your-sentry-dsn
```

---

## Post-Deployment

### Monitor
- [ ] Set up Sentry for crash reporting
- [ ] Configure Firebase Analytics
- [ ] Monitor App Store Connect analytics
- [ ] Monitor Google Play Console vitals

### Reviews
- [ ] Respond to user reviews promptly
- [ ] Track common feedback themes
- [ ] Plan updates based on feedback

### Updates
```bash
# OTA Update (JS only, no native changes)
eas update --branch production

# Full Update (native changes)
eas build --profile production --platform all
eas submit --platform all
```

---

## Troubleshooting

### iOS Build Fails
```bash
# Clear cache and rebuild
eas build --profile production --platform ios --clear-cache
```

### Android Build Fails
```bash
# Check for gradle issues
eas build --profile production --platform android --clear-cache
```

### Submission Rejected
- Check rejection reason in App Store Connect / Play Console
- Common issues:
  - Missing privacy policy
  - Incomplete metadata
  - Guideline violations
  - Bugs or crashes

---

## Cost Summary

| Item | Cost | Frequency |
|------|------|-----------|
| Apple Developer Program | $99 | Annual |
| Google Play Developer | $25 | One-time |
| EAS Build (Free tier) | $0 | 30 builds/month |
| EAS Build (Production) | $99 | Monthly (if needed) |
| Domain (flowapp.com) | ~$12 | Annual |
| Hosting (legal pages) | ~$0-20 | Monthly |

---

## Timeline Estimate

| Phase | Tasks | Duration |
|-------|-------|----------|
| Account Setup | Developer accounts, EAS | 1-3 days |
| Asset Creation | Icons, screenshots | 2-3 days |
| Legal Setup | Host policies, domain | 1-2 days |
| Testing | Internal, beta testing | 3-7 days |
| Submission | Submit to both stores | 1 day |
| Review | Apple (1-2 days), Google (hours-3 days) | 1-3 days |
| **Total** | | **~2-3 weeks** |

---

## Support Resources

- Expo Documentation: https://docs.expo.dev
- EAS Build: https://docs.expo.dev/build/introduction/
- EAS Submit: https://docs.expo.dev/submit/introduction/
- App Store Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Google Play Policies: https://play.google.com/console/about/guides/

---

*Good luck with your launch! 🚀*
