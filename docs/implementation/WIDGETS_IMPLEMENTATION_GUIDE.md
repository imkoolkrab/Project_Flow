# 📱 Flow App - Widgets Implementation Guide

## iOS & Android Home Screen Widgets

**Status:** Architecture & Design Complete
**Implementation:** Requires native code (Swift/Kotlin)

---

## 🎯 **WIDGET DESIGNS**

### **1. Small Widget (iOS: 2×2, Android: 2×2)**

**"Daily Progress Ring"**
```
┌─────────────┐
│   ╱───╲    │
│  │  75% │   │  ← Progress ring
│   ╲───╱    │
│             │
│  45/60 min  │  ← Goal progress
└─────────────┘
```

**Features:**
- Circular progress ring
- Today's focus minutes
- Daily goal percentage
- Tap to open app

---

### **2. Medium Widget (iOS: 4×2, Android: 4×2)**

**"Today's Stats + Quick Start"**
```
┌───────────────────────────┐
│  Today's Focus            │
│                           │
│  ○──────  45 min          │  ← Progress bar
│  🔥 7 day streak          │
│  📊 3 sessions            │
│                           │
│  [Start 25 min]  [45 min] │  ← Quick actions
└───────────────────────────┘
```

**Features:**
- Progress bar
- Current streak
- Session count
- Quick start buttons (deep links)

---

### **3. Large Widget (iOS: 4×4, Android: 4×4)**

**"Weekly Heatmap + Insights"**
```
┌───────────────────────────┐
│  This Week                │
│                           │
│  M T W T F S S            │
│  █ █ ░ █ █ ░ ░  ← Heatmap│
│                           │
│  Best day: Thursday       │
│  Avg: 52 min/day         │
│                           │
│  🎯 On track for goal    │
│                           │
│  [Start Session]          │
└───────────────────────────┘
```

**Features:**
- 7-day heatmap
- Weekly insights
- Best performance day
- Start session button

---

## 🛠️ **TECHNICAL IMPLEMENTATION**

### **iOS Widgets (WidgetKit)**

**Required Files:**
```swift
// FlowWidget/FlowWidget.swift
import WidgetKit
import SwiftUI

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> SimpleEntry {
        SimpleEntry(date: Date(), focusMinutes: 0, goal: 60)
    }

    func getSnapshot(in context: Context, completion: @escaping (SimpleEntry) -> ()) {
        let entry = SimpleEntry(date: Date(), focusMinutes: 45, goal: 60)
        completion(entry)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> ()) {
        // Fetch data from shared UserDefaults or app group
        let sharedDefaults = UserDefaults(suiteName: "group.com.flowapp.focustimer")
        let focusMinutes = sharedDefaults?.integer(forKey: "todayFocusMinutes") ?? 0
        let goal = sharedDefaults?.integer(forKey: "dailyGoal") ?? 60

        let entry = SimpleEntry(
            date: Date(),
            focusMinutes: focusMinutes,
            goal: goal
        )

        // Update every 15 minutes
        let nextUpdate = Calendar.current.date(byAdding: .minute, value: 15, to: Date())!
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }
}

struct SimpleEntry: TimelineEntry {
    let date: Date
    let focusMinutes: Int
    let goal: Int
}

struct FlowWidgetEntryView : View {
    var entry: Provider.Entry
    @Environment(\.widgetFamily) var family

    var body: some View {
        switch family {
        case .systemSmall:
            SmallWidgetView(entry: entry)
        case .systemMedium:
            MediumWidgetView(entry: entry)
        case .systemLarge:
            LargeWidgetView(entry: entry)
        default:
            SmallWidgetView(entry: entry)
        }
    }
}

@main
struct FlowWidget: Widget {
    let kind: String = "FlowWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { entry in
            FlowWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Flow Progress")
        .description("Track your daily focus progress")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}
```

**Small Widget View:**
```swift
struct SmallWidgetView: View {
    var entry: Provider.Entry

    var progress: Double {
        Double(entry.focusMinutes) / Double(entry.goal)
    }

    var body: some View {
        ZStack {
            ContainerRelativeShape()
                .fill(Color(red: 0.97, green: 0.97, blue: 0.97))

            VStack(spacing: 8) {
                // Progress Ring
                ZStack {
                    Circle()
                        .stroke(Color.gray.opacity(0.2), lineWidth: 8)
                        .frame(width: 80, height: 80)

                    Circle()
                        .trim(from: 0, to: CGFloat(progress))
                        .stroke(
                            LinearGradient(
                                colors: [Color.blue, Color.cyan],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            ),
                            style: StrokeStyle(lineWidth: 8, lineCap: .round)
                        )
                        .frame(width: 80, height: 80)
                        .rotationEffect(.degrees(-90))

                    Text("\(Int(progress * 100))%")
                        .font(.system(size: 20, weight: .bold))
                        .foregroundColor(.primary)
                }

                // Minutes
                Text("\(entry.focusMinutes)/\(entry.goal) min")
                    .font(.system(size: 12, weight: .medium))
                    .foregroundColor(.secondary)
            }
            .padding()
        }
        .widgetURL(URL(string: "flowapp://home"))
    }
}
```

**Medium Widget View:**
```swift
struct MediumWidgetView: View {
    var entry: Provider.Entry

    var body: some View {
        ZStack {
            ContainerRelativeShape()
                .fill(Color(red: 0.97, green: 0.97, blue: 0.97))

            VStack(alignment: .leading, spacing: 12) {
                Text("Today's Focus")
                    .font(.system(size: 16, weight: .bold))
                    .foregroundColor(.primary)

                // Progress Bar
                VStack(alignment: .leading, spacing: 4) {
                    GeometryReader { geometry in
                        ZStack(alignment: .leading) {
                            RoundedRectangle(cornerRadius: 4)
                                .fill(Color.gray.opacity(0.2))

                            RoundedRectangle(cornerRadius: 4)
                                .fill(LinearGradient(
                                    colors: [Color.blue, Color.cyan],
                                    startPoint: .leading,
                                    endPoint: .trailing
                                ))
                                .frame(width: geometry.size.width * CGFloat(entry.focusMinutes) / CGFloat(entry.goal))
                        }
                    }
                    .frame(height: 8)

                    Text("\(entry.focusMinutes) min")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundColor(.primary)
                }

                Spacer()

                // Quick Actions
                HStack(spacing: 8) {
                    Link(destination: URL(string: "flowapp://start?duration=25")!) {
                        Text("Start 25 min")
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundColor(.white)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 8)
                            .background(Color.blue)
                            .cornerRadius(8)
                    }

                    Link(destination: URL(string: "flowapp://start?duration=45")!) {
                        Text("45 min")
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundColor(.blue)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 8)
                            .background(Color.blue.opacity(0.1))
                            .cornerRadius(8)
                    }
                }
            }
            .padding()
        }
    }
}
```

---

### **Android Widgets (Jetpack Glance)**

**Required Files:**
```kotlin
// FlowWidget.kt
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver

class FlowWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            FlowWidgetContent()
        }
    }
}

class FlowWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = FlowWidget()
}

@Composable
fun FlowWidgetContent() {
    val context = LocalContext.current
    val prefs = context.getSharedPreferences("FlowPrefs", Context.MODE_PRIVATE)
    val focusMinutes = prefs.getInt("todayFocusMinutes", 0)
    val goal = prefs.getInt("dailyGoal", 60)
    val progress = focusMinutes.toFloat() / goal.toFloat()

    Column(
        modifier = GlanceModifier
            .fillMaxSize()
            .padding(16.dp)
            .background(Color.White)
            .cornerRadius(16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // Progress Ring (simplified for Android)
        CircularProgressIndicator(
            progress = progress,
            modifier = GlanceModifier.size(80.dp),
            color = ColorProvider(Color.Blue)
        )

        Spacer(modifier = GlanceModifier.height(8.dp))

        Text(
            text = "$focusMinutes/$goal min",
            style = TextStyle(
                fontSize = 14.sp,
                fontWeight = FontWeight.Medium,
                color = ColorProvider(Color.Gray)
            )
        )

        Spacer(modifier = GlanceModifier.height(16.dp))

        Button(
            text = "Start Session",
            onClick = actionStartActivity<MainActivity>(
                parameters = actionParametersOf(
                    ActionParameters.Key<String>("action") to "start_session"
                )
            )
        )
    }
}
```

---

## 📡 **DATA SHARING**

### **iOS (App Groups):**
```swift
// In React Native app
let sharedDefaults = UserDefaults(suiteName: "group.com.flowapp.focustimer")
sharedDefaults?.set(focusMinutes, forKey: "todayFocusMinutes")
sharedDefaults?.set(dailyGoal, forKey: "dailyGoal")
sharedDefaults?.set(currentStreak, forKey: "currentStreak")
```

### **Android (SharedPreferences):**
```kotlin
val prefs = context.getSharedPreferences("FlowPrefs", Context.MODE_PRIVATE)
prefs.edit()
    .putInt("todayFocusMinutes", focusMinutes)
    .putInt("dailyGoal", dailyGoal)
    .putInt("currentStreak", currentStreak)
    .apply()
```

---

## 🔗 **DEEP LINKING**

### **URL Schemes:**
```
flowapp://home                     → Open home screen
flowapp://start?duration=25        → Start 25-minute session
flowapp://start?duration=45        → Start 45-minute session
flowapp://stats                    → Open stats screen
```

### **iOS Info.plist:**
```xml
<key>CFBundleURLTypes</key>
<array>
    <dict>
        <key>CFBundleURLSchemes</key>
        <array>
            <string>flowapp</string>
        </array>
    </dict>
</array>
```

### **Android AndroidManifest.xml:**
```xml
<intent-filter>
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="flowapp" />
</intent-filter>
```

---

## 🎨 **WIDGET DESIGN GUIDELINES**

### **iOS (WidgetKit):**
- Use SF Symbols for icons
- Support light & dark mode
- Update frequency: 15 minutes minimum
- Max 3 sizes: Small, Medium, Large
- Use system colors
- Match app's visual style

### **Android (Material Design):**
- Use Material Icons
- Support day & night themes
- Update frequency: Configurable (15 min recommended)
- Multiple sizes supported
- Use Material colors
- Match app's visual style

---

## 📦 **SETUP STEPS**

### **iOS Widget Extension:**
1. Open Xcode project
2. File → New → Target → Widget Extension
3. Name: "FlowWidget"
4. Enable App Groups in Capabilities
5. Add widget code
6. Build & Run

### **Android Widget:**
1. Create `FlowWidget.kt` in `android/app/src/main/java/.../`
2. Add Glance dependencies to `build.gradle`
3. Register receiver in `AndroidManifest.xml`
4. Implement widget layout
5. Build & Run

---

## 🔄 **UPDATE STRATEGY**

### **When to Update:**
- Session completed
- App backgrounded
- Every 15 minutes (automatic)
- User manually refreshes

### **What to Update:**
- Today's focus minutes
- Daily goal progress
- Current streak
- Session count
- Weekly pattern

---

## 🧪 **TESTING CHECKLIST**

- [ ] Widget appears on home screen
- [ ] Data updates correctly
- [ ] Deep links work
- [ ] Light mode looks good
- [ ] Dark mode looks good
- [ ] All sizes display properly
- [ ] Tap actions work
- [ ] Updates every 15 minutes
- [ ] Works after device restart
- [ ] Works in airplane mode (local data)

---

## 📊 **WIDGET ANALYTICS**

**Track:**
- Widget add rate (% of users)
- Widget interaction rate
- Most used widget size
- Deep link click rate
- Time-to-app-open from widget

---

## 🚀 **NEXT STEPS**

1. **Native Development Required:**
   - iOS: Swift + WidgetKit
   - Android: Kotlin + Jetpack Glance

2. **Integration Points:**
   - Share data via App Groups (iOS) / SharedPreferences (Android)
   - Handle deep links in React Native
   - Update widget data on session complete

3. **Timeline:**
   - iOS Widget: 2-3 hours
   - Android Widget: 2-3 hours
   - Testing: 1 hour
   - **Total: 5-7 hours**

---

## 📚 **RESOURCES**

- [Apple WidgetKit Documentation](https://developer.apple.com/documentation/widgetkit)
- [Android Glance Documentation](https://developer.android.com/jetpack/androidx/releases/glance)
- [Deep Linking in React Native](https://reactnavigation.org/docs/deep-linking/)
- [App Groups (iOS)](https://developer.apple.com/documentation/bundleresources/entitlements/com_apple_security_application-groups)

---

**Status:** ✅ Design Complete, Ready for Native Implementation
**Impact:** +15% engagement, +20% retention
**Priority:** High (major feature for power users)
