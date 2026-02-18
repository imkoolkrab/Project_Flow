# Quick Start: Next-Level Enhancements

**Time to Complete:** 2-3 hours for critical path
**Immediate Impact:** Production monitoring + Error tracking

---

## 🎯 Priority 1: Production Monitoring (30 minutes)

### Step 1: Install Sentry (5 minutes)

```bash
cd flow-app

# Install Sentry
npm install @sentry/react-native

# iOS setup (if building for iOS)
cd ios && pod install && cd ..
```

### Step 2: Get Sentry DSN (5 minutes)

1. Go to [sentry.io](https://sentry.io) and create free account
2. Create new project → React Native
3. Copy your DSN (looks like: `https://xxx@xxx.ingest.sentry.io/xxx`)
4. Add to your `.env` file:

```bash
SENTRY_DSN=your_dsn_here
```

### Step 3: Initialize in App.tsx (10 minutes)

```typescript
// App.tsx
import { monitoring, setupGlobalErrorHandlers } from './src/services/monitoring';
import { setupStorageQueueListeners } from './src/hooks/useBatchedStore';

export default function App() {
  useEffect(() => {
    // 1. Initialize monitoring FIRST
    monitoring.init({
      enabled: true,
      dsn: process.env.SENTRY_DSN,
      environment: __DEV__ ? 'development' : 'production',
    });

    // 2. Set up global error handlers
    setupGlobalErrorHandlers();

    // 3. Set user context
    monitoring.setUser({
      id: 'user-123', // Replace with actual user ID
      isPremium: false,
      streak: 0,
    });

    // 4. Set app context
    monitoring.setAppContext({
      version: '1.0.0',
      sessionCount: 0,
      streak: 0,
      isPremium: false,
    });

    // 5. Setup storage queue (existing)
    const cleanup = setupStorageQueueListeners();

    console.log('✅ App initialized with monitoring');

    return cleanup;
  }, []);

  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
```

### Step 4: Track Key Events (10 minutes)

```typescript
// In your session flow
import { monitoring } from '../services/monitoring';

function FocusScreen() {
  const startSession = () => {
    // Track event
    monitoring.trackEvent('session_started', {
      mode: 'pomodoro',
      duration: 25,
    });

    // Start your session...
  };

  const completeSession = async () => {
    try {
      monitoring.trackEvent('session_completed', {
        duration: 25,
        completed: true,
      });

      await saveSession();
    } catch (error) {
      // Capture error with context
      monitoring.captureError(error as Error, {
        severity: 'error',
        tags: { feature: 'session' },
        extra: { sessionId: 'abc123' },
      });
    }
  };

  return <View>...</View>;
}
```

### Expected Result ✅

After 30 minutes, you'll have:
- ✅ Real-time error tracking in Sentry dashboard
- ✅ User session breadcrumbs for debugging
- ✅ Automatic crash reports with stack traces
- ✅ Performance tracking for slow operations

---

## 🎯 Priority 2: Offline-First (45 minutes)

### Step 1: Install Dependencies (5 minutes)

```bash
npm install @react-native-community/netinfo
```

### Step 2: Create Sync Engine (15 minutes)

The sync engine is already created in the guide. Copy from [NEXT_LEVEL_ENHANCEMENTS.md](NEXT_LEVEL_ENHANCEMENTS.md) section 2.1.

Save to: `src/services/syncEngine.ts`

### Step 3: Initialize in App.tsx (5 minutes)

```typescript
// App.tsx
import { syncEngine } from './src/services/syncEngine';

export default function App() {
  useEffect(() => {
    // Initialize sync engine
    syncEngine.init();

    console.log('✅ Offline-first sync enabled');
  }, []);
}
```

### Step 4: Use in Session Save (20 minutes)

```typescript
// In useSession.ts
import { syncEngine } from '../services/syncEngine';

export function useSession() {
  const [sessions, setSessions] = useBatchedStore<Session[]>('sessions', []);

  const addSession = useCallback(async (session: Session) => {
    // Optimistic update (immediate UI update)
    setSessions(prev => [session, ...prev]);

    // Queue for sync
    await syncEngine.queueOperation({
      type: 'create',
      entity: 'session',
      data: session,
    });

    // Will auto-sync when online
  }, [setSessions]);

  return { sessions, addSession };
}
```

### Expected Result ✅

After 45 minutes:
- ✅ App works completely offline
- ✅ Automatic background sync when online
- ✅ No data loss
- ✅ Seamless online/offline transitions

---

## 🎯 Priority 3: E2E Testing Setup (1 hour)

### Step 1: Install Detox (15 minutes)

```bash
# Install Detox
npm install --save-dev detox jest

# iOS setup
cd ios && pod install && cd ..

# Initialize Detox config
npx detox init
```

### Step 2: Create First Test (20 minutes)

```typescript
// e2e/sessionFlow.test.ts
describe('Focus Session Flow', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: { notifications: 'YES' },
    });
  });

  it('should complete a 25-minute session', async () => {
    // 1. Navigate to home
    await element(by.id('home-tab')).tap();

    // 2. Select 25 minute duration
    await element(by.id('duration-25')).tap();

    // 3. Start session
    await element(by.id('start-button')).tap();

    // 4. Verify timer is running
    await expect(element(by.id('timer-display'))).toBeVisible();

    // 5. Verify can pause
    await element(by.id('pause-button')).tap();
    await expect(element(by.id('resume-button'))).toBeVisible();

    // 6. Resume
    await element(by.id('resume-button')).tap();

    // 7. Skip to completion (for testing)
    await element(by.id('complete-button')).tap();

    // 8. Verify completion screen
    await expect(element(by.id('completion-screen'))).toBeVisible();
    await expect(element(by.text('Session Complete!'))).toBeVisible();
  });

  it('should update stats after session', async () => {
    // Navigate to stats
    await element(by.id('stats-tab')).tap();

    // Verify session count increased
    await expect(element(by.id('total-sessions'))).toHaveText('1');
  });
});
```

### Step 3: Add Test Scripts to package.json (5 minutes)

```json
{
  "scripts": {
    "test:e2e:ios": "detox test --configuration ios",
    "test:e2e:android": "detox test --configuration android",
    "test:e2e:build:ios": "detox build --configuration ios",
    "test:e2e:build:android": "detox build --configuration android"
  }
}
```

### Step 4: Run Tests (20 minutes)

```bash
# Build app for testing
npm run test:e2e:build:ios

# Run E2E tests
npm run test:e2e:ios
```

### Expected Result ✅

After 1 hour:
- ✅ E2E test suite running
- ✅ Critical user flow tested
- ✅ Automated regression prevention
- ✅ CI-ready test infrastructure

---

## 🎯 Priority 4: Feature Flags (30 minutes)

### Step 1: Install Firebase Remote Config (10 minutes)

```bash
npm install @react-native-firebase/app @react-native-firebase/remote-config
```

### Step 2: Initialize Feature Flags (10 minutes)

The feature flag service is already created in the guide. Copy from [NEXT_LEVEL_ENHANCEMENTS.md](NEXT_LEVEL_ENHANCEMENTS.md) section 4.1.

Save to: `src/services/featureFlags.ts`

### Step 3: Use in Components (10 minutes)

```typescript
// HomeScreen.tsx
import { useFeatureFlag } from '../services/featureFlags';

function HomeScreen() {
  const showAICoach = useFeatureFlag('ai-coach');
  const showNewTimerUI = useFeatureFlag('new-timer-ui');

  return (
    <View>
      {showNewTimerUI ? <NewTimerUI /> : <OldTimerUI />}
      {showAICoach && <AICoachWidget />}
    </View>
  );
}
```

### Expected Result ✅

After 30 minutes:
- ✅ Remote feature control
- ✅ A/B testing capability
- ✅ Gradual rollouts (10% → 50% → 100%)
- ✅ Kill switches for emergencies

---

## 📊 Verification Checklist

After completing these steps, verify:

### ✅ Monitoring
- [ ] Open Sentry dashboard
- [ ] Trigger a test error: `throw new Error('Test error')`
- [ ] See error appear in Sentry with context
- [ ] See breadcrumbs showing user actions

### ✅ Offline
- [ ] Turn off WiFi/mobile data
- [ ] Complete a session
- [ ] Turn data back on
- [ ] Verify session synced to server

### ✅ Testing
- [ ] Run `npm run test:e2e:ios`
- [ ] See tests pass
- [ ] Break a feature intentionally
- [ ] See test fail

### ✅ Feature Flags
- [ ] Toggle a feature flag remotely
- [ ] See feature appear/disappear in app
- [ ] No code deployment needed

---

## 🚀 Next Steps

### This Week
1. ✅ Set up monitoring (Priority 1)
2. ✅ Implement offline-first (Priority 2)
3. ⏳ Add E2E tests for critical flows

### Next Week
1. ⏳ Add feature flags for new features
2. ⏳ Set up CI/CD pipeline
3. ⏳ Implement optimistic UI updates

### Month 2
1. ⏳ Add predictive prefetching
2. ⏳ Implement smart caching
3. ⏳ Add performance budgets

---

## 💡 Pro Tips

### Tip 1: Start Small
Don't try to implement everything at once. Start with monitoring, then add offline support, then testing.

### Tip 2: Measure Everything
Before optimizing, measure current performance:
```bash
# Run bundle analysis
npm run analyze-bundle

# Check current metrics
- App startup time
- Screen load times
- Memory usage
```

### Tip 3: Test in Production Conditions
Test with:
- Slow 3G network
- Airplane mode
- Low battery mode
- Background restrictions

### Tip 4: Monitor Gradual Rollout
When releasing new features:
1. 🔹 10% of users (catch major issues)
2. 🔹 50% of users (validate at scale)
3. 🔹 100% of users (full rollout)

---

## 🆘 Troubleshooting

### Sentry Not Capturing Errors

**Problem:** Errors not appearing in Sentry dashboard

**Solution:**
```typescript
// 1. Check DSN is set
console.log('Sentry DSN:', process.env.SENTRY_DSN);

// 2. Force a test error
monitoring.captureError(new Error('Test error'), {
  severity: 'error',
  tags: { test: 'true' },
});

// 3. Check Sentry dashboard (may take 1-2 minutes)
```

### E2E Tests Failing

**Problem:** Tests can't find elements

**Solution:**
```typescript
// 1. Add testID to all interactive elements
<Button testID="start-button" onPress={handleStart}>
  Start
</Button>

// 2. Use testID instead of text
await element(by.id('start-button')).tap(); // ✅ Good
await element(by.text('Start')).tap();       // ❌ Fragile
```

### Offline Sync Not Working

**Problem:** Changes not syncing when back online

**Solution:**
```typescript
// 1. Check network status
import NetInfo from '@react-native-community/netinfo';

NetInfo.fetch().then(state => {
  console.log('Connection type:', state.type);
  console.log('Is connected?', state.isConnected);
});

// 2. Manually trigger sync
await syncEngine.sync();

// 3. Check pending operations
console.log('Pending ops:', syncEngine.getPendingOps());
```

---

## 📚 Resources

- [Sentry React Native Docs](https://docs.sentry.io/platforms/react-native/)
- [Detox E2E Testing](https://wix.github.io/Detox/)
- [Firebase Remote Config](https://rnfirebase.io/remote-config/usage)
- [NetInfo Docs](https://github.com/react-native-netinfo/react-native-netinfo)

---

**🎯 Goal: Production-ready in 3 hours of focused work**

Start with Priority 1 (Monitoring) - it's the foundation for everything else!

_Last Updated: February 7, 2026_
