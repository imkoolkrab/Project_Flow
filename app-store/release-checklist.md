# Flow App - Release Checklist

## Pre-Release Checklist

### Code Quality
- [ ] All tests passing (`npm test`)
- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] No ESLint warnings (`npm run lint`)
- [ ] Code review completed
- [ ] No console.log statements in production code

### Functionality Testing
- [ ] Timer works correctly (start, pause, resume, reset)
- [ ] Notifications work in background
- [ ] Sounds play correctly
- [ ] Haptic feedback works
- [ ] All screens navigate properly
- [ ] Deep links work correctly

### Premium Features
- [ ] RevenueCat integration working
- [ ] Purchases complete successfully
- [ ] Restore purchases works
- [ ] Premium features unlock correctly
- [ ] Paywall displays correctly

### Backend Integration
- [ ] Supabase authentication works
- [ ] Data syncs correctly
- [ ] Real-time updates work
- [ ] Offline mode functions properly

### Device Testing
- [ ] iPhone SE (small screen)
- [ ] iPhone 15 Pro (standard)
- [ ] iPhone 15 Pro Max (large screen)
- [ ] iPad (if supported)
- [ ] Apple Watch Series 7+
- [ ] iOS 16 minimum version
- [ ] iOS 17 latest version

### Widget Testing
- [ ] Small widget displays correctly
- [ ] Medium widget displays correctly
- [ ] Large widget displays correctly
- [ ] Widget updates properly
- [ ] Widget deep links work

### Watch App Testing
- [ ] Timer functions correctly
- [ ] Syncs with iPhone app
- [ ] Complications work
- [ ] Haptic feedback works
- [ ] Standalone mode works

### Performance
- [ ] App launches in < 2 seconds
- [ ] No memory leaks detected
- [ ] Smooth animations (60fps)
- [ ] Battery usage acceptable
- [ ] Network requests optimized

### Accessibility
- [ ] VoiceOver works throughout app
- [ ] Dynamic Type supported
- [ ] Sufficient color contrast
- [ ] Touch targets are 44pt minimum

### Security
- [ ] No sensitive data in logs
- [ ] API keys in environment variables
- [ ] HTTPS for all requests
- [ ] Secure token storage

---

## App Store Submission

### Assets
- [ ] App icon (all sizes) created
- [ ] Screenshots captured (all devices)
- [ ] App preview video (optional)
- [ ] Feature graphic (if needed)

### Metadata
- [ ] App name finalized
- [ ] Subtitle written (30 chars max)
- [ ] Description written (4000 chars max)
- [ ] Keywords optimized (100 chars max)
- [ ] What's New text written
- [ ] Support URL set
- [ ] Privacy Policy URL set
- [ ] Marketing URL set

### App Store Connect
- [ ] App created in App Store Connect
- [ ] Bundle ID registered
- [ ] In-App Purchases configured
- [ ] Subscription group set up
- [ ] Age rating configured
- [ ] Privacy information completed
- [ ] App category selected

### Certificates & Profiles
- [ ] Distribution certificate valid
- [ ] Provisioning profiles updated
- [ ] Push notification certificate valid
- [ ] App Groups configured

### TestFlight
- [ ] Internal testing completed
- [ ] External beta testing completed
- [ ] Beta feedback addressed
- [ ] Crash reports reviewed

---

## Submission

### Build
- [ ] Archive created
- [ ] Build uploaded to App Store Connect
- [ ] Build processed successfully

### Review Information
- [ ] Demo account credentials provided
- [ ] Review notes written
- [ ] Contact information updated
- [ ] Export compliance answered

### Final Checks
- [ ] All required fields completed
- [ ] No missing screenshots
- [ ] In-App Purchases in "Ready to Submit"
- [ ] Privacy information approved

### Submit
- [ ] Click "Submit for Review"
- [ ] Confirm submission details
- [ ] Monitor review status

---

## Post-Release

### Monitoring
- [ ] Monitor crash reports
- [ ] Track app reviews
- [ ] Check analytics for issues
- [ ] Monitor server health

### Marketing
- [ ] Social media announcement
- [ ] Press release (if applicable)
- [ ] Email to waitlist/subscribers
- [ ] Product Hunt launch (optional)

### Documentation
- [ ] Update changelog
- [ ] Tag release in git
- [ ] Update internal documentation
- [ ] Archive build artifacts

---

## Emergency Contacts

- **Lead Developer**: developer@flowapp.com
- **App Store Contact**: appstore@flowapp.com
- **Backend On-Call**: oncall@flowapp.com

## Rollback Plan

If critical issues are discovered:
1. Immediately pull app from sale if necessary
2. Submit expedited fix
3. Contact Apple for expedited review
4. Communicate with users via app/email

---

## Version History

| Version | Date | Notes |
|---------|------|-------|
| 1.0.0 | TBD | Initial release |
