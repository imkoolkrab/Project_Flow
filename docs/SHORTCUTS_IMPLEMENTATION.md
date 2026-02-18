# Siri Shortcuts Implementation Guide

This guide provides complete instructions for implementing Siri Shortcuts and iOS Shortcuts app integration for the Flow app.

## Overview

Siri Shortcuts allow users to:
- Start focus sessions with voice commands ("Hey Siri, start deep work")
- Create custom automation workflows
- Add app actions to the Shortcuts app
- Get intelligent Siri suggestions based on usage patterns

## Prerequisites

- iOS 12+ (Siri Shortcuts)
- iOS 14+ (App Intents - modern approach)
- Xcode 14+
- Swift 5.5+

---

## Part 1: Define Custom Intents

### 1. Create Intents Definition File

In Xcode:
1. File > New > File > SiriKit Intent Definition File
2. Name it `FlowIntents.intentdefinition`
3. Add to both main app and Intents Extension targets

### 2. Define Intents

Add the following intents in the Intent Definition editor:

#### StartFocusIntent

**Display Name**: Start Focus Session
**Category**: Productivity
**Suggested Invocation Phrase**: "Start deep work"

**Parameters**:
- `duration` (Integer, optional)
  - Display Name: Duration
  - Default Value: 25
  - Prompt: "For how long?"

- `category` (String, optional)
  - Display Name: Category
  - Options: Work, Study, Reading, Writing, Coding, Design
  - Prompt: "What will you work on?"

- `silent` (Boolean, optional)
  - Display Name: Silent Mode
  - Default Value: false

**Response**:
```
{
  "success": Boolean,
  "sessionId": String,
  "message": String
}
```

**Shortcut Types**: Watch, Widget, Siri

#### StartBreakIntent

**Display Name**: Take a Break
**Category**: Health & Fitness
**Suggested Invocation Phrase**: "Take a break"

**Parameters**:
- `duration` (Integer, optional)
  - Default Value: 5

#### ViewStatsIntent

**Display Name**: View Focus Stats
**Category**: Information
**Suggested Invocation Phrase**: "Check my progress"

**Response**:
```
{
  "todayMinutes": Integer,
  "weeklyMinutes": Integer,
  "currentStreak": Integer
}
```

#### LogMoodIntent

**Display Name**: Log Mood
**Category**: Health & Fitness
**Suggested Invocation Phrase**: "Log my mood"

**Parameters**:
- `mood` (String)
  - Options: Amazing, Good, Okay, Bad, Terrible

---

## Part 2: Modern Approach - App Intents (iOS 16+)

For iOS 16+, use the newer App Intents framework instead of SiriKit:

### 1. Create App Intents

Create `FlowAppIntents.swift`:

```swift
import AppIntents
import UIKit

// MARK: - Start Focus Session Intent

struct StartFocusIntent: AppIntent {
    static var title: LocalizedStringResource = "Start Focus Session"
    static var description = IntentDescription("Begin a focus session with Flow")
    static var openAppWhenRun: Bool = true

    @Parameter(title: "Duration (minutes)", default: 25)
    var duration: Int

    @Parameter(title: "Category")
    var category: FocusCategory?

    @Parameter(title: "Silent Mode", default: false)
    var silent: Bool

    static var parameterSummary: some ParameterSummary {
        Summary("Start \(\.$duration) minute focus session") {
            \.$category
            \.$silent
        }
    }

    func perform() async throws -> some IntentResult & ProvidesDialog {
        // Start session via deep link
        let url = URL(string: "flow://shortcut?action=start-focus&duration=\(duration)&silent=\(silent)")!

        await MainActor.run {
            UIApplication.shared.open(url)
        }

        return .result(dialog: "Starting \(duration)-minute focus session")
    }
}

enum FocusCategory: String, AppEnum {
    case work = "Work"
    case study = "Study"
    case reading = "Reading"
    case writing = "Writing"
    case coding = "Coding"
    case design = "Design"

    static var typeDisplayRepresentation = TypeDisplayRepresentation(name: "Focus Category")
    static var caseDisplayRepresentations: [FocusCategory: DisplayRepresentation] = [
        .work: "Work",
        .study: "Study",
        .reading: "Reading",
        .writing: "Writing",
        .coding: "Coding",
        .design: "Design",
    ]
}

// MARK: - Start Break Intent

struct StartBreakIntent: AppIntent {
    static var title: LocalizedStringResource = "Take a Break"
    static var description = IntentDescription("Start a break with Flow")
    static var openAppWhenRun: Bool = true

    @Parameter(title: "Duration (minutes)", default: 5)
    var duration: Int

    func perform() async throws -> some IntentResult & ProvidesDialog {
        let url = URL(string: "flow://shortcut?action=start-break&duration=\(duration)")!

        await MainActor.run {
            UIApplication.shared.open(url)
        }

        return .result(dialog: "Starting \(duration)-minute break")
    }
}

// MARK: - View Stats Intent

struct ViewStatsIntent: AppIntent {
    static var title: LocalizedStringResource = "View Focus Stats"
    static var description = IntentDescription("Check your focus statistics")
    static var openAppWhenRun: Bool = true

    func perform() async throws -> some IntentResult & ProvidesDialog & ShowsSnippetView {
        // Load stats from shared container
        let stats = loadStats()

        return .result(
            dialog: "Today: \(stats.todayMinutes) minutes. This week: \(stats.weeklyMinutes) minutes. Current streak: \(stats.currentStreak) days.",
            view: StatsView(stats: stats)
        )
    }

    private func loadStats() -> FocusStats {
        // Read from App Groups shared storage
        guard let sharedDefaults = UserDefaults(suiteName: "group.com.flow.app"),
              let data = sharedDefaults.data(forKey: "focusStats"),
              let stats = try? JSONDecoder().decode(FocusStats.self, from: data) else {
            return FocusStats(todayMinutes: 0, weeklyMinutes: 0, currentStreak: 0)
        }
        return stats
    }
}

struct FocusStats: Codable {
    let todayMinutes: Int
    let weeklyMinutes: Int
    let currentStreak: Int
}

struct StatsView: View {
    let stats: FocusStats

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Image(systemName: "target")
                    .foregroundColor(.blue)
                Text("Focus Stats")
                    .font(.headline)
            }

            Divider()

            StatRow(icon: "calendar.badge.clock", label: "Today", value: "\(stats.todayMinutes) min")
            StatRow(icon: "chart.bar", label: "This Week", value: "\(stats.weeklyMinutes) min")
            StatRow(icon: "flame.fill", label: "Streak", value: "\(stats.currentStreak) days")
        }
        .padding()
    }
}

struct StatRow: View {
    let icon: String
    let label: String
    let value: String

    var body: some View {
        HStack {
            Image(systemName: icon)
                .foregroundColor(.secondary)
                .frame(width: 24)
            Text(label)
                .foregroundColor(.secondary)
            Spacer()
            Text(value)
                .fontWeight(.semibold)
        }
    }
}

// MARK: - Log Mood Intent

struct LogMoodIntent: AppIntent {
    static var title: LocalizedStringResource = "Log Mood"
    static var description = IntentDescription("Quickly log your current mood")
    static var openAppWhenRun: Bool = false

    @Parameter(title: "Mood")
    var mood: MoodType

    func perform() async throws -> some IntentResult & ProvidesDialog {
        // Save mood to shared storage
        saveMood(mood)

        return .result(dialog: "Mood logged as \(mood.rawValue)")
    }

    private func saveMood(_ mood: MoodType) {
        guard let sharedDefaults = UserDefaults(suiteName: "group.com.flow.app") else { return }

        let entry = MoodEntry(mood: mood.rawValue, timestamp: Date())

        if let data = try? JSONEncoder().encode(entry) {
            var entries = sharedDefaults.array(forKey: "moodEntries") as? [Data] ?? []
            entries.append(data)
            sharedDefaults.set(entries, forKey: "moodEntries")
        }
    }
}

enum MoodType: String, AppEnum {
    case amazing = "Amazing"
    case good = "Good"
    case okay = "Okay"
    case bad = "Bad"
    case terrible = "Terrible"

    static var typeDisplayRepresentation = TypeDisplayRepresentation(name: "Mood")
    static var caseDisplayRepresentations: [MoodType: DisplayRepresentation] = [
        .amazing: DisplayRepresentation(title: "😄 Amazing", subtitle: "Feeling great!"),
        .good: DisplayRepresentation(title: "🙂 Good", subtitle: "Pretty good"),
        .okay: DisplayRepresentation(title: "😐 Okay", subtitle: "Just okay"),
        .bad: DisplayRepresentation(title: "😕 Bad", subtitle: "Not great"),
        .terrible: DisplayRepresentation(title: "😞 Terrible", subtitle: "Really struggling"),
    ]
}

struct MoodEntry: Codable {
    let mood: String
    let timestamp: Date
}

// MARK: - Quick Meditation Intent

struct QuickMeditationIntent: AppIntent {
    static var title: LocalizedStringResource = "Quick Meditation"
    static var description = IntentDescription("Start a quick meditation session")
    static var openAppWhenRun: Bool = true

    @Parameter(title: "Duration (minutes)", default: 5)
    var duration: Int

    func perform() async throws -> some IntentResult & ProvidesDialog {
        let url = URL(string: "flow://shortcut?action=quick-meditation&duration=\(duration)")!

        await MainActor.run {
            UIApplication.shared.open(url)
        }

        return .result(dialog: "Starting \(duration)-minute meditation")
    }
}

// MARK: - App Shortcuts Provider

struct FlowAppShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: StartFocusIntent(),
            phrases: [
                "Start deep work in \(.applicationName)",
                "Begin focus session with \(.applicationName)",
                "Start focusing in \(.applicationName)",
            ],
            shortTitle: "Start Focus",
            systemImageName: "target"
        )

        AppShortcut(
            intent: StartBreakIntent(),
            phrases: [
                "Take a break in \(.applicationName)",
                "Start a break with \(.applicationName)",
            ],
            shortTitle: "Take Break",
            systemImageName: "cup.and.saucer"
        )

        AppShortcut(
            intent: ViewStatsIntent(),
            phrases: [
                "Check my progress in \(.applicationName)",
                "Show my stats in \(.applicationName)",
                "View my focus time in \(.applicationName)",
            ],
            shortTitle: "View Stats",
            systemImageName: "chart.bar"
        )

        AppShortcut(
            intent: LogMoodIntent(),
            phrases: [
                "Log my mood in \(.applicationName)",
                "Record how I feel in \(.applicationName)",
            ],
            shortTitle: "Log Mood",
            systemImageName: "face.smiling"
        )

        AppShortcut(
            intent: QuickMeditationIntent(),
            phrases: [
                "Quick meditation in \(.applicationName)",
                "Start meditation with \(.applicationName)",
            ],
            shortTitle: "Meditate",
            systemImageName: "leaf"
        )
    }
}
```

### 2. Update Info.plist

Add to `Info.plist`:

```xml
<key>NSUserActivityTypes</key>
<array>
    <string>StartFocusIntent</string>
    <string>StartBreakIntent</string>
    <string>ViewStatsIntent</string>
    <string>LogMoodIntent</string>
    <string>QuickMeditationIntent</string>
</array>

<key>INIntents</key>
<array>
    <string>StartFocusIntent</string>
    <string>StartBreakIntent</string>
    <string>ViewStatsIntent</string>
    <string>LogMoodIntent</string>
    <string>QuickMeditationIntent</string>
</array>
```

---

## Part 3: Donation & Suggestions

### 1. Donate User Activities

When users perform actions, donate them to Siri to enable suggestions:

```swift
import Intents

class ShortcutsManager {
    static func donateStartFocus(duration: Int, category: String?) {
        let intent = StartFocusIntent()
        intent.duration = duration as NSNumber
        intent.category = category

        let interaction = INInteraction(intent: intent, response: nil)
        interaction.identifier = "start-focus-\(Date().timeIntervalSince1970)"

        interaction.donate { error in
            if let error = error {
                print("Failed to donate: \(error.localizedDescription)")
            } else {
                print("Successfully donated StartFocusIntent")
            }
        }
    }

    static func donateViewStats() {
        let intent = ViewStatsIntent()
        let interaction = INInteraction(intent: intent, response: nil)
        interaction.donate { _ in }
    }

    static func donateLogMood(mood: String) {
        let intent = LogMoodIntent()
        intent.mood = mood
        let interaction = INInteraction(intent: intent, response: nil)
        interaction.donate { _ in }
    }
}
```

### 2. React Native Bridge

Create native module to donate from JavaScript:

**iOS (Objective-C)**:

```objc
// RNShortcutsModule.h
#import <React/RCTBridgeModule.h>

@interface RNShortcutsModule : NSObject <RCTBridgeModule>
@end
```

```objc
// RNShortcutsModule.m
#import "RNShortcutsModule.h"
#import "FlowApp-Swift.h" // Import Swift bridge

@implementation RNShortcutsModule

RCT_EXPORT_MODULE();

RCT_EXPORT_METHOD(donateStartFocus:(NSInteger)duration
                  category:(NSString *)category) {
    [ShortcutsManager donateStartFocusWithDuration:duration category:category];
}

RCT_EXPORT_METHOD(donateViewStats) {
    [ShortcutsManager donateViewStats];
}

RCT_EXPORT_METHOD(donateLogMood:(NSString *)mood) {
    [ShortcutsManager donateLogMoodWithMood:mood];
}

@end
```

**TypeScript Usage**:

```typescript
import { NativeModules } from 'react-native';

const { RNShortcutsModule } = NativeModules;

// After user starts a session
RNShortcutsModule.donateStartFocus(25, 'Work');

// After viewing stats
RNShortcutsModule.donateViewStats();

// After logging mood
RNShortcutsModule.donateLogMood('amazing');
```

---

## Part 4: Deep Link Handling

### 1. Configure URL Scheme

In `app.json`:

```json
{
  "expo": {
    "scheme": "flow",
    "ios": {
      "infoPlist": {
        "CFBundleURLTypes": [
          {
            "CFBundleURLSchemes": ["flow"]
          }
        ]
      }
    }
  }
}
```

### 2. Handle Incoming Links

In `App.tsx`:

```typescript
import { useEffect } from 'react';
import * as Linking from 'expo-linking';
import { ShortcutsService } from './services/shortcutsService';

function App() {
  useEffect(() => {
    // Handle initial URL (app opened from shortcut)
    Linking.getInitialURL().then(handleShortcutURL);

    // Handle URLs while app is running
    const subscription = Linking.addEventListener('url', (event) => {
      handleShortcutURL(event.url);
    });

    return () => subscription.remove();
  }, []);

  const handleShortcutURL = async (url: string | null) => {
    if (!url) return;

    const shortcut = ShortcutsService.parseShortcutURL(url);
    if (!shortcut) return;

    const navigation = await ShortcutsService.handleShortcutAction(
      shortcut.action,
      shortcut.parameters
    );

    if (navigation) {
      // Navigate to appropriate screen
      navigationRef.current?.navigate(navigation.screen, navigation.params);
    }
  };

  return <NavigationContainer ref={navigationRef}>{/* ... */}</NavigationContainer>;
}
```

---

## Part 5: Shortcuts App Integration

### 1. Create Shortcut Templates

Users can add custom shortcuts in the Shortcuts app. Provide templates:

**Quick Focus (25 min)**:
```
Open URL: flow://shortcut?action=start-focus&duration=25
```

**Deep Work (60 min)**:
```
Open URL: flow://shortcut?action=start-focus&duration=60&category=Work
```

**Evening Meditation**:
```
If: Time is 7:00 PM
Open URL: flow://shortcut?action=quick-meditation&duration=10
```

**Daily Review**:
```
If: Time is 8:00 PM
Open URL: flow://shortcut?action=view-weekly
```

### 2. Automation Triggers

Suggest these automations to users:

- **Work Hours**: Start 25-min focus at 9 AM, 11 AM, 2 PM, 4 PM
- **Break Reminder**: 5-min break every 2 hours
- **Evening Wind-down**: Meditation at 8 PM
- **Commute**: Log mood when leaving work
- **Location-based**: Start focus when arriving at office/library

---

## Part 6: Testing

### Test Voice Commands

1. Say: "Hey Siri, start deep work"
2. Say: "Hey Siri, take a break in Flow"
3. Say: "Hey Siri, check my progress in Flow"
4. Say: "Hey Siri, log my mood as amazing in Flow"

### Test Shortcuts App

1. Open Shortcuts app
2. Tap "+" to create new shortcut
3. Search for "Flow" actions
4. Add action and configure
5. Test by running the shortcut

### Test Deep Links

```bash
xcrun simctl openurl booted "flow://shortcut?action=start-focus&duration=25"
```

---

## Part 7: Best Practices

### 1. Donation Strategy

- Donate after every significant action
- Don't over-donate (max once per action per session)
- Include relevant parameters for context

### 2. Phrase Design

- Use natural language
- Include app name for disambiguation
- Provide multiple phrase variations
- Keep phrases under 8 words

### 3. Intent Responses

- Provide clear confirmation messages
- Include relevant data in responses
- Handle errors gracefully
- Use dialog variations for personality

### 4. Privacy

- Don't expose sensitive data in intent responses
- Use authentication for personal data
- Respect user privacy settings

---

## Part 8: Publishing

### App Store Requirements

1. **App Clips**: Consider adding App Clips for lightweight access
2. **Siri Suggestions**: Ensure intents are properly categorized
3. **Privacy**: Declare all data collection in Privacy Nutrition Label
4. **Testing**: Test on multiple iOS versions (16+, 17+)

### Submission Checklist

- [ ] All intents tested with Siri
- [ ] Deep links working correctly
- [ ] Shortcuts app integration verified
- [ ] Donation happening appropriately
- [ ] Intent responses provide value
- [ ] Privacy policy updated
- [ ] App Groups configured
- [ ] Screenshots include Shortcuts examples

---

## Troubleshooting

**Siri doesn't recognize phrases**:
- Verify intents are in Info.plist
- Check phrase formatting (no special characters)
- Ensure app is installed from TestFlight/App Store
- Wait 24 hours after first install for indexing

**Deep links not working**:
- Verify URL scheme in app.json
- Check Linking.addEventListener is set up
- Test with xcrun simctl openurl
- Ensure navigation ref is ready

**Donations not appearing**:
- Check App Groups configuration
- Verify shared container access
- Ensure donation code is being called
- Look for errors in console logs

---

## Resources

- [Apple: SiriKit Documentation](https://developer.apple.com/documentation/sirikit)
- [Apple: App Intents Framework](https://developer.apple.com/documentation/appintents)
- [Apple: Shortcuts User Guide](https://support.apple.com/guide/shortcuts)
- [Expo: Linking Documentation](https://docs.expo.dev/guides/linking/)
