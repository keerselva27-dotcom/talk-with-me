# Talk With Me

> Sometimes, you don't need an answer. You just need someone to listen.

## Product overview

Talk With Me is a voice-first space for young working professionals and students in India to say how they feel out loud, without being interrupted or judged. The person speaks, the app records the audio in their browser, and they can play it back, download it to their own device, or delete it.

It is an emotional expression tool. It is **not** therapy, a diagnosis, medical advice or emergency support, and it does not replace a mental health professional.

This is a frontend-only first version. There is no backend, no database, and no account system. It now includes a local demo AI-conversation UI and best-effort browser-driven translation, but no server-side AI integration.

## Features

- **Waveform-first start experience and privacy explainer.** The welcome screen centers "Start Talking" as a waveform-driven call to action, and a "Before you begin" screen explains microphone use before the first permission request.
- **Real voice recording** with the browser's `getUserMedia`, `MediaRecorder` and Web Audio APIs: start, pause, resume and stop, with an elapsed timer.
- **Live waveform** drawn from an `AnalyserNode`, plus a "Microphone on" badge whenever the mic is open.
- **Playback, download and instant delete** of the recording. Audio is kept in memory only and is discarded when the person leaves or refreshes the page.
- **Optional AI conversation screen** with full-screen chat layout, automatic attachment of the recorded audio, and best-effort mixed-language text translation to English.
- **Error handling with recovery actions:** permission denied, no microphone, microphone in use, unsupported browser, insecure page, recorder failure, empty recording, playback failure, and leaving mid-recording.
- **Language preferences** (English, Tamil, Hindi, Telugu, Kannada, Malayalam). The screen distinguishes the app's interface language (English only today) from speech recognition (not implemented for any language).
- **Professional support** with sample profiles and a mock booking flow. Everything on this screen is demonstration data, labelled as such, and nothing is sent anywhere. It also shows the Tele-MANAS helpline (14416) and 112.

## Technology stack

React 18, TypeScript, Vite 5, Tailwind CSS 3, lucide-react icons, self-hosted fonts (`@fontsource`), browser-native APIs. Production image: Node 20 (build stage) and Nginx 1.27 (serve stage).

## Project structure

```
Dockerfile, docker-compose.yml, .env.example, .dockerignore, .gitignore
nginx/               Nginx server config (port 3000, SPA fallback, /healthz) and security headers
e2e/                 Optional browser test scripts (Python + Playwright)
src/
  App.tsx            Screen state, leave-confirmation, session wiring
  pages/             Welcome, Intro, Session, Complete, Language, Support
  components/        Button, PageShell, MicOrb, Waveform, MicIndicator, ErrorPanel, ConfirmDialog, SafetyNote, DemoBadge
  hooks/useRecorder.ts   Microphone, MediaRecorder and AnalyserNode lifecycle
  data/              Languages and demo professionals
  types/, utils/     Shared types and formatting helpers
```

## Local development

Requires Node.js 18 or newer.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run typecheck
npm run build      # outputs to dist/
```

The microphone only works on `localhost` or HTTPS pages.

## Docker setup

Requires Docker with Compose v2. No `.env` file and no API keys are needed.

```bash
docker compose up --build
```

Then open **http://localhost:3000**.

- **Application port:** 3000 (the container listens on 3000, and Compose publishes it on host port 3000).
- To publish a different host port, copy `.env.example` to `.env` and set `HOST_PORT`.
- **Health check:** the container exposes `/healthz` (returns `ok`). Run `docker compose ps` to see the health status.
- Stop with `Ctrl+C`, then `docker compose down`.

Browsers treat `http://localhost` as secure, so the microphone works there. If you open the app from another machine using plain HTTP, the browser will block the microphone, and the app will say so. Use HTTPS in front of the container for that case.

## Optional browser tests

`e2e/flow.py` and `e2e/navigation.py` drive the running app in headless Chromium with a fake microphone. They need Python, `pip install playwright` and `playwright install chromium`. They are not part of the Docker build.

```bash
BASE_URL=http://localhost:3000 python3 e2e/flow.py
BASE_URL=http://localhost:3000 python3 e2e/navigation.py
```

## Known limitations

- **AI chat is demo-level in this version.** Replies are local supportive responses, and mixed-language translation to English is best-effort.
- **Interface is English only.** The other five languages are listed but not translated.
- **Professionals and bookings are demonstration data.** No real booking is possible.
- **Nothing is saved.** Recordings live in browser memory and are lost on refresh. The only way to keep one is the download button.
- **Pausing keeps the microphone open** (nothing is recorded while paused). The "Microphone on" badge says so.
- **Audio format varies by browser** (usually WebM in Chrome and Firefox, MP4 in Safari). Safari, iOS and physical microphones have not been tested by the author.
- **The author's test coverage is the two browser scripts above.** There are no unit tests.
- **Docker image not built by the author.** The authoring environment had no Docker. The Dockerfile and Compose file are unverified as a built image. The same `npm ci` build and the exact Nginx configuration were run and tested outside Docker.
- **Helpline numbers** (Tele-MANAS 14416, emergency 112) should be re-checked against official sources before any public launch.
