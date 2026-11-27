# Pikmin’s Turkey Rice Adventure!

Grade 5 English speaking practice for Sing An Elementary School in Chiayi. The home page uses the official uploaded artwork. Tap **Start Adventure** or a mission card. The first visit to a mission in each browser-tab session opens the microphone test. Say **Go straight** to pass the test and continue to the selected mission.

| Mission | Restaurant | Start |
| --- | --- | --- |
| 1 · The First Bite | Xing An Turkey Rice (興安火雞肉飯) | Illustrated school gate |
| 2 · The Street Explorer | Datong Turkey Rice (大同火雞肉飯) | Xingmei 6th Road immediately east of START |
| 3 · The Lost Pikmin | Heping Chiayi Turkey Rice (和平嘉義火雞肉飯) | Xingmei 6th Road immediately east of START |
| 4 · The Turkey Rice Master | Chiayi Ren Turkey Rice (嘉義人火雞肉飯) | Xingmei 6th Road directly north of the school gate |

In a mission, tap the microphone and say **Go straight**, **Turn right**, or **Turn left**. Left and right follow Pikmin’s current facing indicator. A crossing directly ahead accepts **Go straight**. Use **Undo Last Move** to back out of a wrong turn or a dead end. Undo restores the previous position and orientation and keeps the distance already traveled for scoring. Reaching the restaurant ends the mission automatically. The result includes score and successful command count. Star rewards, rice collection, and persistent progress have yet to be implemented. Microphone readiness lasts for the browser-tab session.

## Play and publish

1. Open **Repository Settings → Pages**. Set the source to **Deploy from a branch**, select `main` and `/(root)`, and save.
2. Commit or merge an update into `main`. Keep the files at their existing relative paths.
3. Check **Actions → pages build and deployment**. After it succeeds, open **Settings → Pages → Visit site**.
4. Test in Safari on a school iPad over HTTPS. If an older copy is displayed, try a new Private tab.

## Asset and network notes

- The source upload `homepage.png` is preserved. `homepage.jpg` displays the same full 3:2 artwork at 1200 × 800 and is 288,940 bytes. The home page does not preload mission images.
- Missions 1–3 load the revised original JPGs, at 175,587, 172,177, and 194,218 bytes respectively, and their individual character sprites. Revised thumbnails are available for future use. Mission 4 loads the original Map 4 JPG (158,455 bytes) and Pikmin 4.
- The map overlays were checked against the revised artwork. Roads, starts, crossings and restaurant approach geometry remain aligned with the existing navigation coordinates. Coordinates measured from the original image dimensions are converted to percentages when shown.
- The browser’s speech service may process speech remotely. The game stores no audio. A static site load check cannot measure school Wi-Fi or simultaneous browser speech-recognition quality.

## Local testing

Run `python3 -m http.server 3017 --bind 127.0.0.1` and open the home page in a local browser. Run `node --test tests/*.mjs` for navigation, scoring, and mock recognition tests. A mission URL opened locally with `?debug=1` displays the navigation overlay.

On a school iPad, check the first-use microphone test and its handoff to the selected mission. Test all three commands, a wrong turn, Undo, and an automatic finish. Repeat with several devices at once before testing with the whole class. If microphone access is denied, check **Safari → Website Settings → Microphone**. If recognition is unavailable on a managed iPad, ask the school device administrator to check Safari permissions and speech recognition.
