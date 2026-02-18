# Widget Implementation Guide

This guide provides step-by-step instructions for implementing native widgets for the Flow app on iOS and Android.

## Overview

The Flow app supports three widget sizes:
- **Small Widget**: Quick stats (today's focus time, streak)
- **Medium Widget**: Active timer with controls
- **Large Widget**: Weekly overview with 7-day chart

## iOS Implementation (WidgetKit)

### 1. Create Widget Extension

```bash
# In Xcode, add a new target
File > New > Target > Widget Extension
Name: FlowWidget
```

### 2. Widget Configuration (Swift)

Create `FlowWidget.swift`:

```swift
import WidgetKit
import SwiftUI

struct FlowWidgetEntry: TimelineEntry {
    let date: Date
    let todayFocusMinutes: Int
    let todayGoal: Int
    let currentStreak: Int
    let activeSession: ActiveSession?
    let weeklyStats: [DayStats]
}

struct ActiveSession {
    let isActive: Bool
    let remainingTime: Int
    let sessionType: String
}

struct DayStats {
    let day: String
    let minutes: Int
    let completed: Bool
}

// Data Provider
struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> FlowWidgetEntry {
        FlowWidgetEntry(
            date: Date(),
            todayFocusMinutes: 45,
            todayGoal: 90,
            currentStreak: 7,
            activeSession: nil,
            weeklyStats: []
        )
    }

    func getSnapshot(in context: Context, completion: @escaping (FlowWidgetEntry) -> ()) {
        let entry = loadWidgetData()
        completion(entry)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<FlowWidgetEntry>) -> ()) {
        let entry = loadWidgetData()
        let timeline = Timeline(entries: [entry], policy: .after(Date().addingTimeInterval(300))) // Refresh every 5 min
        completion(timeline)
    }

    private func loadWidgetData() -> FlowWidgetEntry {
        // Read from shared container
        let sharedDefaults = UserDefaults(suiteName: "group.com.flow.app")

        guard let jsonData = sharedDefaults?.data(forKey: "widgetData"),
              let data = try? JSONDecoder().decode(WidgetData.self, from: jsonData) else {
            return placeholder(in: .init(family: .systemMedium))
        }

        return FlowWidgetEntry(
            date: Date(),
            todayFocusMinutes: data.todayFocusMinutes,
            todayGoal: data.todayGoal,
            currentStreak: data.currentStreak,
            activeSession: data.activeSession.isActive ? ActiveSession(
                isActive: true,
                remainingTime: data.activeSession.remainingTime ?? 0,
                sessionType: data.activeSession.sessionType ?? "focus"
            ) : nil,
            weeklyStats: data.weeklyStats.map { DayStats(day: $0.day, minutes: $0.minutes, completed: $0.completed) }
        )
    }
}

// Small Widget View
struct SmallWidgetView: View {
    let entry: FlowWidgetEntry

    var body: some View {
        ZStack {
            ContainerRelativeShape()
                .fill(LinearGradient(
                    colors: [Color(hex: "007AFF"), Color(hex: "005BBF")],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                ))

            VStack(spacing: 8) {
                Image(systemName: "target")
                    .font(.system(size: 24))
                    .foregroundColor(.white)

                Text("\(entry.todayFocusMinutes)m")
                    .font(.system(size: 28, weight: .bold))
                    .foregroundColor(.white)

                Text("of \(entry.todayGoal)m goal")
                    .font(.system(size: 12))
                    .foregroundColor(.white.opacity(0.8))

                if entry.currentStreak > 0 {
                    HStack(spacing: 4) {
                        Image(systemName: "flame.fill")
                            .font(.system(size: 10))
                        Text("\(entry.currentStreak) day streak")
                            .font(.system(size: 10))
                    }
                    .foregroundColor(.orange)
                }
            }
            .padding()
        }
        .widgetURL(URL(string: "flow://widget?action=view-stats"))
    }
}

// Medium Widget View
struct MediumWidgetView: View {
    let entry: FlowWidgetEntry

    var body: some View {
        ZStack {
            ContainerRelativeShape()
                .fill(Color(hex: "1C1C1E"))

            HStack(spacing: 16) {
                // Progress Ring
                VStack {
                    ZStack {
                        Circle()
                            .stroke(Color.gray.opacity(0.2), lineWidth: 8)
                            .frame(width: 80, height: 80)

                        Circle()
                            .trim(from: 0, to: CGFloat(entry.todayFocusMinutes) / CGFloat(entry.todayGoal))
                            .stroke(Color(hex: "007AFF"), style: StrokeStyle(lineWidth: 8, lineCap: .round))
                            .frame(width: 80, height: 80)
                            .rotationEffect(.degrees(-90))

                        VStack(spacing: 2) {
                            Text("\(entry.todayFocusMinutes)")
                                .font(.system(size: 20, weight: .bold))
                                .foregroundColor(.white)
                            Text("min")
                                .font(.system(size: 10))
                                .foregroundColor(.gray)
                        }
                    }
                }

                // Stats
                VStack(alignment: .leading, spacing: 8) {
                    Text("Today's Focus")
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundColor(.white)

                    if let session = entry.activeSession {
                        HStack {
                            Image(systemName: "timer")
                                .foregroundColor(.green)
                            Text("\(formatTime(session.remainingTime)) left")
                                .font(.system(size: 14))
                                .foregroundColor(.white)
                        }
                    } else {
                        HStack {
                            Image(systemName: "checkmark.circle.fill")
                                .foregroundColor(.green)
                            Text("\(Int((Double(entry.todayFocusMinutes) / Double(entry.todayGoal)) * 100))% complete")
                                .font(.system(size: 14))
                                .foregroundColor(.white)
                        }
                    }

                    if entry.currentStreak > 0 {
                        HStack {
                            Image(systemName: "flame.fill")
                                .foregroundColor(.orange)
                            Text("\(entry.currentStreak) day streak")
                                .font(.system(size: 14))
                                .foregroundColor(.white)
                        }
                    }
                }

                Spacer()
            }
            .padding()
        }
        .widgetURL(URL(string: "flow://widget?action=start-session"))
    }

    private func formatTime(_ seconds: Int) -> String {
        let minutes = seconds / 60
        let secs = seconds % 60
        return String(format: "%02d:%02d", minutes, secs)
    }
}

// Large Widget View
struct LargeWidgetView: View {
    let entry: FlowWidgetEntry

    var body: some View {
        ZStack {
            ContainerRelativeShape()
                .fill(Color(hex: "1C1C1E"))

            VStack(spacing: 12) {
                // Header
                HStack {
                    VStack(alignment: .leading) {
                        Text("This Week")
                            .font(.system(size: 18, weight: .bold))
                            .foregroundColor(.white)
                        Text("\(entry.weeklyStats.reduce(0) { $0 + $1.minutes })m of 630m goal")
                            .font(.system(size: 14))
                            .foregroundColor(.gray)
                    }
                    Spacer()
                    Image(systemName: "calendar")
                        .font(.system(size: 24))
                        .foregroundColor(Color(hex: "007AFF"))
                }

                // Bar Chart
                HStack(alignment: .bottom, spacing: 8) {
                    ForEach(entry.weeklyStats, id: \.day) { day in
                        VStack(spacing: 4) {
                            RoundedRectangle(cornerRadius: 4)
                                .fill(day.completed ? Color(hex: "34C759") : Color(hex: "007AFF"))
                                .frame(width: 30, height: max(10, CGFloat(day.minutes) / 90.0 * 80))

                            Text(day.day)
                                .font(.system(size: 10))
                                .foregroundColor(.gray)
                        }
                    }
                }
                .frame(height: 100)

                // Today's Stats
                HStack(spacing: 20) {
                    StatBadge(icon: "target", value: "\(entry.todayFocusMinutes)m", label: "Today")
                    StatBadge(icon: "flame.fill", value: "\(entry.currentStreak)", label: "Streak", iconColor: .orange)
                    StatBadge(icon: "checkmark.circle.fill", value: "\(entry.weeklyStats.filter { $0.completed }.count)/7", label: "Days", iconColor: .green)
                }
            }
            .padding()
        }
        .widgetURL(URL(string: "flow://widget?action=view-weekly"))
    }
}

struct StatBadge: View {
    let icon: String
    let value: String
    let label: String
    var iconColor: Color = Color(hex: "007AFF")

    var body: some View {
        VStack(spacing: 4) {
            Image(systemName: icon)
                .foregroundColor(iconColor)
            Text(value)
                .font(.system(size: 16, weight: .semibold))
                .foregroundColor(.white)
            Text(label)
                .font(.system(size: 10))
                .foregroundColor(.gray)
        }
    }
}

// Widget Configuration
@main
struct FlowWidget: Widget {
    let kind: String = "FlowWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { entry in
            FlowWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Flow Focus")
        .description("Track your focus time and streaks")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

struct FlowWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    let entry: FlowWidgetEntry

    var body: some View {
        switch family {
        case .systemSmall:
            SmallWidgetView(entry: entry)
        case .systemMedium:
            MediumWidgetView(entry: entry)
        case .systemLarge:
            LargeWidgetView(entry: entry)
        @unknown default:
            SmallWidgetView(entry: entry)
        }
    }
}

// Color Extension
extension Color {
    init(hex: String) {
        let scanner = Scanner(string: hex)
        var rgb: UInt64 = 0
        scanner.scanHexInt64(&rgb)

        let r = Double((rgb >> 16) & 0xFF) / 255.0
        let g = Double((rgb >> 8) & 0xFF) / 255.0
        let b = Double(rgb & 0xFF) / 255.0

        self.init(red: r, green: g, blue: b)
    }
}
```

### 3. Configure App Groups

1. In Xcode, select your main app target
2. Go to "Signing & Capabilities"
3. Add "App Groups" capability
4. Create group: `group.com.flow.app`
5. Repeat for Widget Extension target

### 4. Update React Native Bridge

Modify `widgetService.ts` to write to App Groups:

```typescript
// In iOS native module (Objective-C/Swift)
@objc
func updateWidgetData(_ data: NSDictionary) {
  let sharedDefaults = UserDefaults(suiteName: "group.com.flow.app")
  if let jsonData = try? JSONSerialization.data(withJSONObject: data) {
    sharedDefaults?.set(jsonData, forKey: "widgetData")
  }
  WidgetCenter.shared.reloadAllTimelines()
}
```

---

## Android Implementation (Glance Widgets)

### 1. Add Dependencies

In `android/app/build.gradle`:

```gradle
dependencies {
    // Glance Widgets
    implementation "androidx.glance:glance-appwidget:1.0.0"
    implementation "androidx.glance:glance-material3:1.0.0"
}
```

### 2. Widget Configuration (Kotlin)

Create `FlowWidget.kt`:

```kotlin
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.provideContent
import androidx.glance.layout.*
import androidx.glance.text.Text
import androidx.compose.runtime.Composable
import androidx.glance.GlanceModifier
import androidx.glance.action.clickable
import androidx.glance.action.actionStartActivity
import androidx.glance.unit.ColorProvider
import android.content.Context
import com.google.gson.Gson
import java.io.File

data class WidgetData(
    val todayFocusMinutes: Int,
    val todayGoal: Int,
    val currentStreak: Int,
    val activeSession: ActiveSession,
    val weeklyStats: List<DayStats>
)

data class ActiveSession(
    val isActive: Boolean,
    val remainingTime: Int?,
    val sessionType: String?
)

data class DayStats(
    val day: String,
    val minutes: Int,
    val completed: Boolean
)

class FlowWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            val data = loadWidgetData(context)
            FlowWidgetContent(data)
        }
    }

    private fun loadWidgetData(context: Context): WidgetData {
        return try {
            val file = File(context.filesDir, "widget-data.json")
            val json = file.readText()
            Gson().fromJson(json, WidgetData::class.java)
        } catch (e: Exception) {
            WidgetData(0, 90, 0, ActiveSession(false, null, null), emptyList())
        }
    }
}

@Composable
fun FlowWidgetContent(data: WidgetData) {
    Column(
        modifier = GlanceModifier
            .fillMaxSize()
            .background(ColorProvider(day = Color(0xFF1C1C1E), night = Color(0xFF000000)))
            .padding(16.dp)
            .clickable(actionStartActivity<MainActivity>())
    ) {
        // Widget header
        Row(
            modifier = GlanceModifier.fillMaxWidth(),
            horizontalAlignment = Alignment.Horizontal.CenterHorizontally
        ) {
            Text(
                text = "Today's Focus",
                style = TextStyle(
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = ColorProvider(Color.White)
                )
            )
        }

        Spacer(modifier = GlanceModifier.height(12.dp))

        // Progress
        Row(
            modifier = GlanceModifier.fillMaxWidth(),
            verticalAlignment = Alignment.Vertical.CenterVertically
        ) {
            Text(
                text = "${data.todayFocusMinutes}m",
                style = TextStyle(
                    fontSize = 32.sp,
                    fontWeight = FontWeight.Bold,
                    color = ColorProvider(Color(0xFF007AFF))
                )
            )
            Spacer(modifier = GlanceModifier.width(8.dp))
            Text(
                text = "of ${data.todayGoal}m",
                style = TextStyle(
                    fontSize = 16.sp,
                    color = ColorProvider(Color.Gray)
                )
            )
        }

        Spacer(modifier = GlanceModifier.height(8.dp))

        // Streak
        if (data.currentStreak > 0) {
            Row(verticalAlignment = Alignment.Vertical.CenterVertically) {
                Text(
                    text = "🔥",
                    style = TextStyle(fontSize = 16.sp)
                )
                Spacer(modifier = GlanceModifier.width(4.dp))
                Text(
                    text = "${data.currentStreak} day streak",
                    style = TextStyle(
                        fontSize = 14.sp,
                        color = ColorProvider(Color.White)
                    )
                )
            }
        }
    }
}

class FlowWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = FlowWidget()
}
```

### 3. Widget Manifest

In `android/app/src/main/AndroidManifest.xml`:

```xml
<receiver
    android:name=".FlowWidgetReceiver"
    android:exported="true">
    <intent-filter>
        <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
    </intent-filter>
    <meta-data
        android:name="android.appwidget.provider"
        android:resource="@xml/flow_widget_info" />
</receiver>
```

Create `android/app/src/main/res/xml/flow_widget_info.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="180dp"
    android:minHeight="120dp"
    android:updatePeriodMillis="300000"
    android:initialLayout="@layout/flow_widget_loading"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen"
    android:description="@string/widget_description"
    android:previewImage="@drawable/widget_preview" />
```

### 4. React Native Bridge

Create native module to trigger widget updates:

```kotlin
// FlowWidgetModule.kt
class FlowWidgetModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName() = "FlowWidgetModule"

    @ReactMethod
    fun updateWidget() {
        val context = reactApplicationContext
        val glanceManager = GlanceAppWidgetManager(context)
        val glanceIds = glanceManager.getGlanceIds(FlowWidget::class.java)

        glanceIds.forEach { glanceId ->
            FlowWidget().update(context, glanceId)
        }
    }
}
```

---

## Integration with React Native App

### 1. Update Session Hooks

In your focus session logic:

```typescript
import { WidgetService } from '../services/widgetService';

// When starting a session
const startSession = async (duration: number, type: 'focus' | 'break') => {
  // ... existing code

  await WidgetService.syncSessionToWidget(
    true,
    Date.now(),
    duration,
    type
  );
};

// When completing a session
const completeSession = async () => {
  // ... existing code

  await WidgetService.syncSessionToWidget(false);
  await WidgetService.updateDailyStats(todayFocusMinutes, dailyGoal, streak);
};
```

### 2. Handle Deep Links

In `App.tsx`:

```typescript
import { Linking } from 'react-native';
import { WidgetService, WIDGET_ACTIONS } from './services/widgetService';

useEffect(() => {
  const handleDeepLink = (event: { url: string }) => {
    const deepLink = WidgetService.parseWidgetDeepLink(event.url);

    if (deepLink) {
      switch (deepLink.action) {
        case WIDGET_ACTIONS.START_FOCUS_SESSION:
          navigation.navigate('Focus');
          // Start session automatically
          break;
        case WIDGET_ACTIONS.VIEW_STATS:
          navigation.navigate('Stats');
          break;
        case WIDGET_ACTIONS.VIEW_WEEKLY:
          navigation.navigate('Analytics');
          break;
      }
    }
  };

  Linking.addEventListener('url', handleDeepLink);

  return () => {
    Linking.removeAllListeners('url');
  };
}, []);
```

### 3. Background Updates

Use background tasks to keep widget data fresh:

```typescript
import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';

const WIDGET_SYNC_TASK = 'widget-sync-task';

TaskManager.defineTask(WIDGET_SYNC_TASK, async () => {
  try {
    // Get latest stats
    const todayStats = await getSessionStats();
    const weeklyStats = await getWeeklyStats();

    // Update widget
    await WidgetService.updateDailyStats(
      todayStats.focusMinutes,
      todayStats.goal,
      todayStats.streak
    );

    await WidgetService.updateWeeklyStats(weeklyStats);

    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch (error) {
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

// Register task
await BackgroundFetch.registerTaskAsync(WIDGET_SYNC_TASK, {
  minimumInterval: 15 * 60, // 15 minutes
  stopOnTerminate: false,
  startOnBoot: true,
});
```

---

## Testing

### iOS
1. Build widget extension
2. Run on simulator: `Product > Run > FlowWidget`
3. Long-press home screen > Add Widget > Flow Focus
4. Test all three sizes

### Android
1. Build app with widget receiver
2. Run on emulator
3. Long-press home screen > Widgets > Flow Focus
4. Test deep links and data updates

---

## Best Practices

1. **Data Freshness**: Update widget data immediately after session changes
2. **Battery Efficiency**: Use reasonable refresh intervals (5-15 min)
3. **Error Handling**: Always provide fallback UI for missing data
4. **Deep Links**: Test all widget tap actions
5. **Design Consistency**: Match app's visual style in widgets
6. **Privacy**: Don't show sensitive information in lock screen widgets

---

## Troubleshooting

**iOS: Widget not updating**
- Check App Groups configuration
- Verify `WidgetCenter.shared.reloadAllTimelines()` is called
- Check widget data file permissions

**Android: Widget crashes on tap**
- Verify deep link intent filter in manifest
- Check MainActivity export settings
- Test actionStartActivity parameters

**Data not syncing**
- Verify FileSystem permissions
- Check JSON serialization format matches native parser
- Ensure background tasks are registered
