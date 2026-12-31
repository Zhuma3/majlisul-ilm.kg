# عِلْم (majlisul-ilm.kg) — iOS App Guide

This repository includes a native **Capacitor iOS** project (`ios/`) that bundles the entire `majlisul-ilm.kg` academy (courses, offline books, slides, and interactive labs) into a standalone iPhone & iPad app ready for Xcode, TestFlight, and the Apple App Store.

## Prerequisites on Your Mac

1. **Xcode** (from the Mac App Store) — open it once to install iOS Simulator runtimes and accept the license.
2. **Node.js 20+** (`node -v`).
3. **CocoaPods** (needed once to install Capacitor's native iOS pods):
   ```bash
   sudo gem install cocoapods
   ```
   *(or via Homebrew: `brew install cocoapods`)*

## Without a Terminal

Run the **iOS Capacitor Build Check** workflow (Actions tab), download the `majlisul-ilm-iphone` artifact and unzip it. It already contains CocoaPods and the web files: open `ios/App/App.xcworkspace`, choose your Team and press Run.

YouTube videos and the hadith/Quran search in the app go through the published site (`yt_embed.html`, `_redirects`, `functions/api/_middleware.js`), so those files must be deployed.

## First-Time Setup & Run on iPhone / Simulator

Clone or pull this repository on your Mac, then run:

```bash
npm install
npm run ios:sync
npm run ios:open
```

`npm run ios:sync` does two things:
- Runs `scripts/build-www.mjs` to bundle all site files into `www/`.
- Copies `www/` into `ios/App/App/public` and runs `pod install` inside `ios/App`.

Then in **Xcode**:
1. Select the **App** project in the left sidebar → **Signing & Capabilities** tab.
2. Check **Automatically manage signing** and choose your **Team** (your Apple ID / Apple Developer account).
3. Verify the **Bundle Identifier** is `kg.majlisulilm.app` (or change it if you already registered another Bundle ID).
4. Pick an **iPhone Simulator** or your plugged-in **iPhone** from the top device bar and click **Run (▶)**.

## Updating the iOS App After Website Changes

Whenever you edit HTML, CSS, JS, or book data in the repository, sync the changes into the iOS app with:

```bash
npm run ios:sync
```

Then rebuild/run in Xcode.

## Publishing to TestFlight / App Store

1. In Xcode, select **Any iOS Device (arm64)** as the build destination.
2. Update **Version** (`MARKETING_VERSION`) and **Build** (`CURRENT_PROJECT_VERSION`) under **App → General**.
3. Go to **Product → Archive**.
4. In the Organizer window, click **Distribute App → App Store Connect → Upload**.
5. Once uploaded, open [App Store Connect](https://appstoreconnect.apple.com) to enable **TestFlight** or submit for **App Store Review**.

> **Note:** `Info.plist` already sets `ITSAppUsesNonExemptEncryption = false`, Arabic (`ar`) + English (`en`) localizations, `CFBundleDisplayName = عِلْم`, and an opaque 1024×1024 App Store icon (`AppIcon-512@2x.png`).
