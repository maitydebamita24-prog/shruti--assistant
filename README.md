# SHRUTI — Multilingual Elderly Care Voice Companion

**SHRUTI** is an elderly-friendly, accessible web application built to empower senior citizens with a simple voice-first and large-button interface for daily independence, safety, and smart-home control.

## Key Features

1. **Multilingual Voice Assistant**: Supports **English**, **Hindi (हिन्दी)**, **Bengali (বাংলা)**, **Tamil (தமிழ்)**, **Telugu (తెలుగు)**, and **Marathi (मराठी)** with full UI translation and localized quick prompts.
2. **Voice Recognition & Speech Responses**: Uses the browser's Web Speech API (`SpeechRecognition` + `speechSynthesis`) with adjustable **Slow Voice** speed, **Mute** toggle, and an always-available text & chip-based command fallback.
3. **SOS Emergency Assistance & 3 Emergency Contacts**:
   - Pinned header **SOS EMERGENCY** button + 3-second cancellable countdown modal.
   - Editable slots for **3 Emergency Contacts** persisted locally.
   - One-tap **Call (`tel:`)**, **SOS SMS (`sms:`)**, and **Live GPS Location Sharing** (`navigator.geolocation` + Google Maps link + `navigator.share` / clipboard fallback).
4. **Medicine Reminders & Daily Care**:
   - Add, track, and reset daily medicines by time and slot (`Morning`, `Afternoon`, `Evening`, `Night`).
   - Background reminder checker + spoken alert + **Test Reminder Alert** button.
   - Daily water glass tracker and care checklist.
5. **Weather & News Briefings**:
   - Live weather via **Open-Meteo** (no API key required) across major cities, with **Read Weather Aloud**.
   - Accessible news cards with **Read News Aloud** (supports optional live news proxy via `.env`).
6. **Smart TV & Smart-Device Controls**:
   - Large-button Smart TV remote (Power, Volume +/-, Mute, Channel +/-, presets) controllable by tap or voice.
   - Smart Home controls for Living Room Light, Bedroom Fan, Bedroom AC (temperature +/-), Main Door Lock, and Bathroom Geyser.
7. **Smartphone Application Controls**:
   - Quick-launch cards for Phone Dialer, WhatsApp, YouTube, Google Maps, Live Camera Preview (`getUserMedia`), and Spoken Time, plus Wi-Fi, Bluetooth, Flashlight, Brightness, and Volume controls.
8. **Elderly-Friendly Accessibility**:
   - Minimum `19px` base typography, `56px+` touch targets, keyboard focus rings, **Extra Large Text** toggle, and **High Contrast** mode.

## Folder Structure

```text
shruti/
├── .env.example
├── .gitignore
├── index.html
├── manifest.webmanifest
├── package.json
├── server.js
├── sw.js
├── README.md
├── assets/
│   └── icons/shruti-icon.svg
├── scripts/
│   └── serve.ps1
├── src/
│   ├── js/
│   │   ├── app.js
│   │   ├── assistant.js
│   │   ├── config.js
│   │   ├── i18n.js
│   │   ├── medicines.js
│   │   ├── phone-apps.js
│   │   ├── smart-home.js
│   │   ├── sos.js
│   │   ├── speech.js
│   │   ├── storage.js
│   │   └── weather-news.js
│   └── styles/
│       ├── base.css
│       ├── components.css
│       └── tokens.css
└── tests/
    └── assistant.test.html
```

## Tech Stack

- **Frontend**: Semantic HTML5, modular CSS3 (design tokens + high-contrast themes), zero-dependency modular JavaScript (`ES5/ES6` compatible), Web Speech API, Geolocation API, MediaDevices API, Service Worker PWA.
- **Weather & News**: Free Open-Meteo REST API (default) + optional Node.js proxy (`server.js`) for OpenWeatherMap and GNews/NewsAPI.
- **Optional Backend**: Zero-dependency Node.js `http` server (`server.js`).

## Getting Started

### Option 1: Zero-Dependency Run (Windows PowerShell)

```powershell
powershell -ExecutionPolicy Bypass -File scripts/serve.ps1
```
Then open `http://localhost:4173` in **Google Chrome** or **Microsoft Edge** (recommended for Web Speech API support).

### Option 2: Run with Node.js (Optional API Proxy)

1. Copy `.env.example` to `.env` (optional, only if you want OpenWeatherMap/GNews):
   ```bash
   cp .env.example .env
   ```
2. Start the server (requires Node.js 18+, zero `npm install` needed):
   ```bash
   npm start
   ```
3. Open `http://localhost:3000`.

### Option 3: Static Hosting (GitHub Pages / Netlify / Vercel)

Upload the repository to GitHub and enable **GitHub Pages** on the `main` branch (`/root`) — no build step is required.

## API Configuration (`.env.example`)

Never commit `.env` or real API keys to GitHub (`.gitignore` already excludes `.env`).
- `PORT`: Local server port (default `3000`).
- `OPENWEATHER_API_KEY`: Optional OpenWeatherMap key (automatically falls back to free Open-Meteo).
- `NEWS_API_KEY` & `NEWS_API_PROVIDER`: Optional `gnews` or `newsapi` key (automatically falls back to built-in briefings).

## Running Tests

Serve the project and open `/tests/assistant.test.html` in a browser to run the unit test suite for multilingual i18n, intent detection, storage, and medicine helpers.
