# 🛡️ SafeFamily SOS - Tactical Emergency Response Command Center

SafeFamily SOS is a production-ready, mobile-first Family Emergency Response Progressive Web Application (PWA). It provides an offline-first command console for broadcasting emergency signals, logging coordinate history, managing emergency contacts, generating scannable medical IDs, and coordinating tracking groups.

---

## ✨ Key Features

- **🚨 One-Tap SOS Core**: High-alert button equipped with a 2-second hold-to-activate visual ring (to prevent accidental triggers). Triggers a looping synthesizer siren and Text-to-Speech vocal alarm, and opens native messaging sharing links. Can only be canceled using a secure **Security PIN**.
- **👥 4-Contact Emergency List**: Supports a maximum of 4 trusted emergency contacts. Features email and phone number storage, validation, direct speed-dial links, and quick SMS warning shares.
- **📍 Real-Time Location Tracker**: Continuous, high-accuracy GPS monitoring that plots your location with accuracy circles. If location permissions are blocked or signal is lost, the console flags it and falls back to testing coordinates.
- **🗺️ Leaflet OpenStreetMap HUD**: A fully-integrated mapping interface to watch family circle members dynamically in real-time.
- **🎤 Hands-Free Voice Triggers**: Integrates the Web Speech Recognition API. When active, saying *"Help Help"* or *"Activate SOS"* triggers the emergency broadcast hands-free.
- **🔊 Synthesized Vocal Alerts**: Utilizes the Web Speech Synthesis API to announce emergency details aloud from the device speaker.
- **💳 QR Medical ID**: An offline profile card containing blood type, allergies, medications, and custom instructions. Translates details into a compressed, low-density QR code for first responders to scan offline.
- **📡 Offline Emergency Mode**: Employs **Dexie.js (IndexedDB)** for client-side storage. The app remains fully interactive offline, queuing up Firestore sync requests and resolving them once you reconnect.
- **📱 PWA Standalone Install**: Fully installable on iOS, Android, and Desktop via custom caching service workers.

---

## 🛠️ Technology Stack & APIs

- **Core**: React.js (Vite), JavaScript ES6+
- **Styling**: Tailwind CSS v4, PostCSS, Autoprefixer (Glassmorphic dark/light console)
- **Mapping**: OpenStreetMap, Leaflet.js, React-Leaflet
- **Local Cache & Storage**: Dexie.js (IndexedDB wrapper)
- **Cloud Database & Auth**: Firebase Auth & Firebase Firestore
- **Device Sensors / Web APIs**:
  - Web Geolocation API
  - Web Speech API (Synthesis & Recognition)
  - Web Audio API (Siren frequencies)
  - Web Share API / native `sms:` links

---

## ⚙️ Step-by-Step Local Setup

1. **Clone and Enter Repository**:
   ```bash
   git clone https://github.com/moggcodez/Family-Emergency-Response-App.git
   cd "Family-Emergency-Response-App"
   ```
2. **Install Packages**:
   ```bash
   npm install
   ```
3. **Set Up Database Configurations**:
   Create a free project on [Firebase Console](https://console.firebase.google.com/), enable Email Auth & Firestore, copy config keys, duplicate `.env.example` as `.env` and fill them in:
   ```bash
   cp .env.example .env
   ```
4. **Launch Dev Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.
   
   *Note: If no `.env` credentials are set up, the app automatically launches in **Sandbox Demo Mode** utilizing local mock storage wrappers so you can test logins and circles instantly offline.*

---

## 🚀 Deployment to GitHub Pages

1. Build the production package relative bundle:
   ```bash
   npm run build
   ```
2. Push your changes and run the deployment compiler:
   ```bash
   npm run deploy
   ```
3. Under **Repository > Settings > Pages**, select the `gh-pages` branch. The app will be live at:
   `https://moggcodez.github.io/Family-Emergency-Response-App/`
