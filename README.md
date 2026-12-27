# Tide Cue

Can a blink guide a boat? Three small lights bring the last boat back to Busan.

[Watch the 42-second film with English captions](https://hibi89.github.io/tide-cue/) · [Direct MP4](https://raw.githubusercontent.com/hibi89/tide-cue/main/docs/TideCue.mp4)

[![One window lit as the boat approaches the lighthouse](docs/scene.jpg)](https://hibi89.github.io/tide-cue/)

## Run locally

Tested on Windows x64, Node.js 24, Chrome and a default webcam. The hosted page plays the film only. Use a trusted single-user machine for the camera app.

~~~sh
git clone https://github.com/hibi89/tide-cue.git
cd tide-cue
npm ci
npm test
npm start
~~~

Open http://127.0.0.1:4187/ in one tab. Close any other app using the camera. **Preview** uses simulated events without a key, camera or recording. The test also uses simulated events to check the actual browser handler.

For live play, get your own [Presage developer key](https://physiology.presagetech.com/portal/dashboard). No shared account or key is included. Use your included measurement allowance. The native SDK needs network access for authentication and permission to use the default webcam. On Windows allow camera access for desktop apps.

1. Play alone, enter the key locally and confirm camera consent. Leave recording unchecked unless you want a silent local copy of the scene.
2. Select **Start camera**. Face the camera in even light and wait for **Receiving signal**. A short startup delay is normal.
3. Blink naturally with about two seconds between blinks. The third light brings the boat home. Stop early with **Stop & clear**. The session ends automatically after arrival or a 60-second timeout.
4. If acquisition stalls, stop, check camera access and lighting, then retry. Close the app with Ctrl+C. There is no medical interpretation or assessment of the player.

## From blink to light

[Sensor](sensor.cjs) requests MetricType.BLINKING from @smartspectra/node-sdk 3.5.0. It decodes face.blinking samples and passes a timestamp and detected flag through [localhost](server.cjs) to [the game](app.js). The first open sample arms detection. A false-to-true transition can light one window. Repeated nonzero timestamps are skipped. A 1.95-second cooldown uses browser arrival time, so delayed or batched samples can merge. A held blink cannot advance the boat twice. [Canvas art](scene.js) animates the response.

## Consent, retention and production

No camera starts on page load. The SDK runs in a separate local process. The app keeps the key and live samples in memory during play and does not write the key, camera frames, microphone input or a raw event log to disk. SDK telemetry and accumulated output are disabled. Presage handles authentication and usage under its own terms. See [SDK privacy](https://smartspectra.presagetech.com/docs/telemetry-and-privacy). No AI service receives gameplay from this app.

Optional recording saves the canvas including visible blink timing to outputs/Live-*.webm on this computer until manually deleted. Stop ends capture but does not delete saved files. The published demo includes the creator's own gameplay from 0:08 to 0:27.967 at 1x, with editorial titles, sound and AI narration. Public copies can persist. No player webcam image is included.

Built for the [DEV Presage Round Two challenge](https://dev.to/challenges/presage-2026-12-09). Solo project with AI assistance for development and production. AI speech by Supertonic 3 with IL LABS VOICE direction.
