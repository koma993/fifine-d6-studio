# Fifine D6 Studio

Desktop app for configuring the FIFINE AmpliGame D6 (including rev. 2 `3142:0060`). The distributed app bundles Electron/Chromium and all runtime dependencies. End users do not need Python, Node.js, Chrome, or a separate local server.

## For people using the app

- macOS: open the downloaded `.dmg` and drag **Fifine D6 Studio** to Applications.
- Windows: run `Fifine D6 Studio Setup.exe`. It installs for the current Windows user, adds the app to the Start menu and appears in installed apps for uninstalling. Closing the window hides D6 Studio in the notification area; choose **Выход** from its tray menu to quit. The app enables Windows startup once and starts hidden in the tray, while its background window keeps D6 connected and synchronized.
- The sidebar has three sections: **Устройство** (connect the D6, LCD brightness, RGB ring), **Плагины** (OBS Studio and Discord) and **Клавиши** (what each key does and how it looks). The status bar at the top always shows whether D6, OBS and Discord are connected.
- After approving the D6 once, Studio reconnects to that authorized USB device automatically at startup and when it is plugged back in. It uploads the current key images, labels, brightness and RGB settings on connection, then automatically syncs visual key changes as you edit. The **Синхронизировать** button remains available to force a refresh. The first connection still needs the **Подключить D6** button so macOS can grant device access.
- After the first USB permission, the D6 connects automatically. Its screens update when you edit captions, icons, images, or colors. Use **Синхронизировать** only to force a refresh.
- Profiles save automatically. **Сохранить в файл** / **Открыть файл…** export and import `.d6profile` files with images, actions, and OBS host/port settings, so they can move between Mac and Windows.
- Connect OBS Studio once in **Плагины**; the app keeps one WebSocket session for all OBS key actions. In **Клавиши**, choose **OBS Studio** and pick a scene or an action (stream, record, replay buffer, mute a source, virtual camera) from the list. When **Запомнить пароль** is checked, the app encrypts the password in system storage and reconnects automatically on launch; the password is not written to the portable profile.
- Choose **Запустить приложение** for a key and browse to a `.app` on Mac or an `.exe`/Start Menu shortcut on Windows. Windows also lets you select installed Microsoft Store apps. The app uses the program's icon on the key when available; a custom symbol or uploaded image can replace it. If the selected app is running, its existing window is brought forward and restored only if minimized; otherwise the app starts in its own working directory. Mac and Windows app selections are stored separately in the portable profile.
- Discord mute/deafen use the same global shortcuts configured in Discord **User Settings → Keybinds**; the **Плагины** section lists the steps.
- Telegram messages are sent from your own Telegram account after you connect it in **Плагины** and select a personal chat. The encrypted login session stays in the operating system's app data and is never included in a profile or GitHub upload.
- Studio checks GitHub Releases on startup and downloads new versions in the background. On Windows, click **«Перезапустить и обновить»** when the download finishes. On macOS, click **«Открыть DMG»**, then drag the new app into Applications and confirm replacement.

## Building installers

Build the installer on each target platform. macOS produces a `.dmg`; Windows produces a `Setup.exe` installer. The generated packages bundle the app runtime, so the build machine's Node.js is only needed by developers, not app users.

1. Install Node.js 22 or later on the build machine.
2. Run `npm install` once in this folder.
3. Run `npm run make`.
4. Find the installer under `out/make/`.

Push a version tag such as `v0.5.0` to build both installers and publish them as downloadable files on the matching GitHub Release. Running the **Build installers** GitHub Action manually builds both platforms and keeps the installers as workflow artifacts.

macOS builds use the build machine's CPU architecture. Windows installers should be built on Windows. For public distribution, sign the macOS app and Windows installer with the project's certificates to avoid operating-system trust warnings.

## Development

- `npm start` starts the Electron app from source.
- `npm run package` creates an unpacked app bundle.
- `npm run make` creates platform installers.

The main process serves the UI on loopback and runs desktop actions. The renderer uses WebHID for the D6; its permission handler only grants the matching `3142:0060` device. macOS hotkeys may require enabling Accessibility for the app in System Settings.

## Features

- Edit all 15 LCD keys with icons, captions, rounded images, and optional accent overlay.
- Preserve image proportions with centered crop and send high-quality 112×112 JPEGs to the deck.
- Bind keys to platform-specific hotkeys, commands, URLs, apps, macros, OBS requests, Discord keybinds, HTTP requests, or plugin commands.
- Control the 23-LED RGB ring and save its color/effect/brightness in profiles.
- Save profiles locally and export/import self-contained `.d6profile` files.
