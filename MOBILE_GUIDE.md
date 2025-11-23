# 📱 PulseFeed Mobile App Setup Guide

PulseFeed has been converted into a hybrid mobile app using **Capacitor**. You can now run it on Android and iOS.

## 🚀 Prerequisites

1.  **Android Studio** (for Android)
2.  **Xcode** (for iOS, Mac only)
3.  **CocoaPods** (for iOS dependencies: `sudo gem install cocoapods`)

## ⚙️ Configuration (Important!)

Since your backend runs on your computer (`localhost`), your mobile phone needs to know how to reach it.

1.  Find your computer's **Local IP Address**:
    *   **Mac**: System Settings -> Wi-Fi -> Details (e.g., `192.168.1.5`)
    *   **Windows**: Run `ipconfig` in terminal (Look for IPv4 Address)

2.  Create a `.env` file in the `client` folder:
    ```bash
    VITE_API_URL=http://YOUR_IP_ADDRESS:5001
    # Example: VITE_API_URL=http://192.168.1.5:5001
    ```

3.  Rebuild the web app to apply changes:
    ```bash
    cd client
    npm run build
    npx cap sync
    ```

## 🤖 Running on Android

1.  Open the `client/android` folder in **Android Studio**.
2.  Wait for Gradle sync to finish.
3.  Connect your Android phone (USB Debugging enabled) or create an Emulator.
4.  Click the **Run** (▶️) button.

*Note: If using the Android Emulator, you can technically use `http://10.0.2.2:5001` as the API URL without finding your IP.*

## 🍎 Running on iOS (Mac Only)

1.  Ensure CocoaPods is installed: `sudo gem install cocoapods`
2.  Run `npx cap update ios` in the `client` folder to install dependencies.
3.  Open the `client/ios/App` folder in **Xcode**.
4.  Select your target (Simulator or Device).
5.  Click the **Run** (▶️) button.

## 🔄 Updating the App

Whenever you make changes to the React code (`client/src`):

1.  `npm run build` (in client folder)
2.  `npx cap sync` (copies the new build to Android/iOS folders)
3.  Re-run the app from Android Studio / Xcode.
