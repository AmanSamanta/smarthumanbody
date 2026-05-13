# Health Metrics Analyzer

A cross-platform React Native (TypeScript) app for tracking personal health metrics including heart rate (PPG), temperature, blood pressure estimates, BMR/BMI, and AI health insights.

---

## Features

| Feature | Details |
|---|---|
| 🔐 Auth | Firebase Email/Password + offline guest mode |
| ❤️ Heart Rate | Camera-based PPG algorithm (red-channel analysis) |
| 🌡️ Temperature | Manual input with °C/°F toggle & trend chart |
| 💊 Blood Pressure | Algorithmic estimation with clinical disclaimer |
| ⚖️ BMI / BMR | Mifflin-St Jeor equation, TDEE, macros, activity chart |
| 📊 Analytics | Weekly trend charts, 7-day summary stats |
| 🤖 AI Insights | Rule-based health suggestions for all metrics |
| 🌙 Dark Mode | System-synced or manually toggled |
| 🔔 Notifications | Daily reminders + abnormal-value alerts (Notifee) |
| ☁️ Cloud Sync | Firestore sync (when authenticated) |
| 💾 Offline | Full SQLite + AsyncStorage local persistence |

---

## Tech Stack

- React Native 0.85 + TypeScript
- React Navigation 6 (native stack + bottom tabs)
- Redux Toolkit 2 with typed hooks
- SQLite (`react-native-sqlite-storage`) for local DB
- Firebase (`@react-native-firebase/app`, `auth`, `firestore`)
- VisionCamera 4 for PPG heart rate
- Notifee for local notifications
- react-native-chart-kit + react-native-svg for charts

---

## Installation

### 1. Install JS dependencies

```bash
npm install
```

### 2. Android Setup

**a. Firebase configuration**
1. Go to [Firebase Console](https://console.firebase.google.com) → your project → Android app.
2. Download `google-services.json` and place it at `android/app/google-services.json`.

**b. AndroidManifest.xml permissions** — add inside `<manifest>`:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.FLASHLIGHT" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
```

**c. Run:**
```bash
npx react-native run-android
```

### 3. iOS Setup

**a. Firebase configuration**
1. Download `GoogleService-Info.plist` from Firebase Console → iOS app.
2. Place at `ios/medicalApp/GoogleService-Info.plist` and add to Xcode target.

**b. Info.plist** — add camera usage description:

```xml
<key>NSCameraUsageDescription</key>
<string>Camera is used to measure your heart rate using the flashlight sensor.</string>
```

**c. Install pods & run:**
```bash
cd ios && pod install && cd ..
npx react-native run-ios
```

---

## Project Structure

```
src/
├── components/charts/     # HeartRateChart, HealthTrendChart
├── components/common/     # AppButton, AppCard, AppInput, ...
├── constants/             # App constants, API config
├── database/              # SQLite schema & CRUD
├── hooks/                 # useTheme, useCamera (PPG)
├── navigation/            # Auth, Tab, App navigators
├── screens/               # All 8 screens
├── services/              # Firebase, Notifications, API
├── store/                 # Redux slices
├── theme/                 # Colors, typography, spacing
├── types/                 # Shared TypeScript interfaces
└── utils/                 # calculations, validators, ...
```

---

## Heart Rate Measurement (PPG)

The `useCamera` hook implements a simplified PPG algorithm:
1. Capture red channel intensity from VisionCamera frames
2. Buffer 30 seconds of data at ~30 fps
3. Detrend → smooth → peak-detect → BPM

> In development a `setInterval` simulation is used. Replace in `src/hooks/useCamera.ts` with a real VisionCamera `FrameProcessor` for production.

---

## Firebase (Optional)

The app works **offline-first**. If no Firebase project is configured, login falls back to a local guest profile and all data is stored in SQLite only.


## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
