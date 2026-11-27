# Pikmin’s Turkey Rice Adventure!

**Speak it! Guide it! Find the Turkey Rice!**

The home page offers **Mission 1: The First Bite**, **Mission 2: The Street Explorer**, and **Mission 3: The Lost Pikmin**. Mission 2 uses the visible road immediately east of the START artwork as its confirmed spawn point. The microphone compatibility test remains available on the home page. The game stores no audio. The browser’s recognition service may process speech remotely.

## Publish the test on GitHub Pages

1. Open the existing `Sharmaine1720/Turkey-Rice-Maps` repository on GitHub. The deployable files are `index.html`, `styles.css`, `microphone.js`, `speech.js`, `mission.html`, `mission-2.html`, `mission-3.html`, `mission.css`, `mission.js`, `navigation.js`, `maps.js`, `assets/`, and the original JPGs. Keep their paths relative to the repository root.
2. Commit the files to `main`. In **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save. If Pages is already configured for `main` and the root, committing the files triggers a rebuild.
3. Once GitHub shows that deployment succeeded, open the HTTPS URL displayed in **Settings → Pages** directly in Safari on a school iPad.
4. Tap **Tap to Speak**, allow the microphone if prompted, wait for **Listening...**, and say **Go straight!** Check the transcript and the **Microphone Ready! Let’s Play!** message.
5. Try once without speaking and check that **Try Again** is available. Try one unrelated phrase, then repeat the target phrase. Start a test, switch tabs, return, and confirm that you can retry.
6. Repeat with five iPads on school Wi-Fi. Have five students tap and speak at about the same time. Note any incorrect transcripts, long delays, or network failures. Speak close to the iPad in a normal voice. The browser may recognize nearby speakers.
7. Choose a mission from the home page. Try the five spoken commands from the map, take a wrong turn, use **Turn around** to recover, and finish at the restaurant marked on that map. Verify the results screen, then choose **Replay Mission** to test a fresh start. Share any places where the sprite appears off the road or sidewalk.

If Safari denies microphone access, use the Safari page menu to check **Website Settings → Microphone**. If access is managed or unavailable, ask the school’s device administrator to check Safari permissions and speech recognition on the iPad. For network errors, confirm the test page is reachable over school Wi-Fi and try again. A browser that reports unsupported speech recognition cannot run the voice-only workflow.

## Asset inspection

All source images are valid JPEGs. File sizes below are bytes. The full maps are served from the original files. Each already meets the 100–200 KB target. Full-size quality-90 WebP trial encodes were larger, so the JPEGs retain the original label clarity and proportions. Thumbnails are 300 × 200 WebP. Character sprites use an edge-connected background removal pass and retain the original artwork and small grounding shadows.

| Source | Dimensions | Original bytes | Runtime bytes | Thumbnail bytes |
| --- | ---: | ---: | ---: | ---: |
| map1.jpg | 1536 × 1024 | 151,025 | 151,025 | 26,736 |
| map2.jpg | 1535 × 1024 | 168,069 | 168,069 | 28,174 |
| map3.jpg | 1536 × 1024 | 163,758 | 163,758 | 26,612 |
| map4.jpg | 1536 × 1024 | 158,455 | 158,455 | 27,594 |
| pikmin1.jpg | 1920 × 1080 | 32,071 | 7,998 | |
| pikmin2.jpg | 3120 × 1755 | 69,557 | 8,422 | |
| pikmin3.jpg | 3120 × 1755 | 53,522 | 8,654 | |
| pikmin4.jpg | 3120 × 1755 | 51,413 | 10,916 | |

| Map | Visible restaurant and school markers | Road layout notes for the later navigation pass |
| --- | --- | --- |
| 1 | Xing An Turkey Rice (興安火雞肉飯), No. 1 Xingmei 6th Road. Main gate below the central crossing. | Xingmei 6th Road runs east–west with a diagonal Xingmei Road junction to the east. The frontage and crossing connect the gate side to the restaurant side. |
| 2 | Datong Turkey Rice (大同火雞肉飯), No. 113 Minzu Road. School and START graphic on the west side near Xingmei 6th Road. | Rectilinear interior roads connect to diagonal Minzu Road beside Bazhang River. The drawing marks the school but does not clearly draw a separate gate. |
| 3 | Heping Turkey Rice, No. 107 Heping Road. School and START graphic southwest of the Xingmei Road junction. | Xingmei and Heping roads bound the internal cross streets. Use 和平嘉義火雞肉飯 as the confirmed mission name. The supplied illustration prints 興安嘉義火雞肉飯. The gate is not drawn separately. |
| 4 | Chiayi Ren Turkey Rice (嘉義人火雞肉飯), No. 157 Chuiyang Road. Main gate marked at the south edge between Xingmei and Minzu roads. | Right-angle streets and multiple crossings lead toward Chuiyang Road at the north edge. Confirm the gate-to-road connection before tracing it. |

The precise gate-to-road points on Maps 3 and 4 need confirmation before those graphs are finalized.

## Local verification

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root, then open the root page in a local browser. Run `node --test tests/*.mjs` to exercise mocked speech, navigation, and scoring. On the local mission page, add `debug=1` to the query string to view the graph. The overlay is hidden on the normal student URL. A loopback browser check and simulated recognition events do not verify actual microphone permission or speech service behavior on school iPads.

The checkpoint initially requests the HTML, CSS, two JS modules, and one WebP sprite, about 20 KB before transport overhead. It does not request full-resolution maps. Timing on school Wi-Fi and simultaneous microphone behavior require the iPad checkpoint.
