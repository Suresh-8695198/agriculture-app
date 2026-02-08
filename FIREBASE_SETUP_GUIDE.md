# Firebase & Google Sign-In Setup Guide

## Current Status
✅ **App is now running in Expo Go** (Firebase temporarily disabled)
❌ **Google Sign-In will NOT work** until you complete the steps below

## Why This Is Needed
Firebase and Google Sign-In require **native code** that isn't included in Expo Go. You need to create a **Custom Development Build**.

---

## Step-by-Step Setup

### 1️⃣ Set Up Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (or select existing)
3. Enable **Google Authentication**:
   - Go to **Authentication** → **Sign-in method**
   - Enable **Google** provider
   - Note down the **Web Client ID** (you'll need this later)

### 2️⃣ Add Android App to Firebase

1. In Firebase Console, click **Add app** → **Android**
2. Enter package name: `com.agriculture.app`
3. Download the `google-services.json` file
4. **Place it in your project root**: 
   ```
   d:\PK SOTWARE SOLUTIONS\React Native App\agriculture-app\google-services.json
   ```

### 3️⃣ Update Web Client ID

Open `app/login.tsx` and update line 38:
```tsx
const GOOGLE_WEB_CLIENT_ID = 'YOUR_ACTUAL_WEB_CLIENT_ID.apps.googleusercontent.com';
```

Replace with the Web Client ID from Firebase Console.

### 4️⃣ Uncomment Firebase Code

In `app/login.tsx`, uncomment:
- Lines 2-3: Firebase imports
- Lines 48-51: GoogleSignin configuration
- Lines 60-113: The entire authentication function

And remove the placeholder Alert (lines 57-67).

### 5️⃣ Build the Development Build

**Prerequisites:**
- Android Studio installed
- Android emulator running OR physical device connected

**Run this command:**
```powershell
npx expo run:android
```

This will:
- Install native dependencies
- Build a custom version of your app
- Install it on your device/emulator

**⏱️ First build takes 5-10 minutes**

### 6️⃣ Run Your App

After the build completes, you can run:
```powershell
npx expo start --dev-client
```

Then press `a` to open on Android.

---

## Quick Reference

| Step | Command |
|------|---------|
| Install dependencies | `npm install` |
| Build for Android | `npx expo run:android` |
| Start dev server | `npx expo start --dev-client` |

---

## Troubleshooting

### "google-services.json not found"
- Make sure the file is in the project root (same folder as `package.json`)
- File name must be exactly `google-services.json`

### "Build failed"
- Make sure Android Studio is installed
- Check that ANDROID_HOME environment variable is set
- Try: `npx expo prebuild --clean`

### "Module not found" after build
- Clear cache: `npx expo start --clear`
- Rebuild: `npx expo run:android`

---

## For Now (Testing Without Firebase)

Your app will run in Expo Go with:
- ✅ Language selection
- ✅ Login screen UI
- ❌ Google Sign-In (shows placeholder message)

Once you complete the setup above, Google Sign-In will work fully!
