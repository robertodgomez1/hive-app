# Hive 🐝

A beekeeping companion app, built as a Progressive Web App (PWA). Install it on a phone like a native app. Updates arrive automatically.

## What's in this codebase

- **React + Vite** — the app itself
- **PWA configured** — installable from the browser, works offline, auto-updates
- **Local storage** — all hive data persists on the device (no backend yet)
- **In-app feedback** — tap the message icon on any screen; feedback is saved locally
- **Hidden admin panel** — tap the Hive logo on the home screen 5 times to view all feedback and export data
- **Photo capture + geolocation** — uses the device camera and GPS

---

## Running locally

```bash
npm install
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`). On a phone on the same Wi-Fi, you can visit your computer's IP to test.

---

## Deploying to Vercel (recommended — free, ~10 minutes)

This gets Kim a URL she can open and install on her phone.

### 1. Push the code to GitHub

```bash
cd hive-app
git init
git add .
git commit -m "initial hive"
```

Create a new empty repo at github.com, then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/hive.git
git branch -M main
git push -u origin main
```

### 2. Deploy

1. Go to **vercel.com** → sign in with GitHub (free)
2. Click **Add New Project** → import your `hive` repo
3. Vercel auto-detects Vite — just click **Deploy**
4. You'll get a URL like `hive-xyz.vercel.app`

### 3. Install on Kim's phone

**iPhone:**
1. Open the URL in Safari (must be Safari for installation, not Chrome)
2. Tap the Share button
3. Scroll down and tap **Add to Home Screen**
4. Hive now lives on her home screen like any other app

**Android:**
1. Open the URL in Chrome
2. Tap the menu (three dots)
3. Tap **Add to Home screen** or **Install app**

### 4. Auto-updates

Every time she opens the app while connected to Wi-Fi, it silently checks for updates and applies them in the background. No App Store, no manual updating.

### 5. (Optional) Point hiverva.com at it

In Vercel project settings → Domains → add `hiverva.com`. Vercel will give you DNS records to set wherever your domain is registered.

---

## The feedback loop

1. Kim taps the message icon, types feedback, hits send
2. Feedback is saved on her phone (visible in the admin panel)
3. **To get her feedback to you:** open the admin panel (tap logo 5x), tap **Export All** — this downloads a JSON file with all her feedback, hives, and visits
4. She emails or texts you the file
5. You paste it into a new Claude chat and ask for changes
6. Claude updates the code; you commit and push to GitHub
7. Vercel auto-deploys (about 60 seconds)
8. Next time Kim opens the app, the update arrives silently

**Future upgrade:** wire feedback to a real backend (Supabase, Firebase, or a simple API endpoint) so feedback flows to you automatically without an export step. Easy to add when you're ready.

---

## Path to App Store

When you want to ship to the real App Store:

1. The React code here ports to **React Native** (or **Capacitor**, which wraps the existing web app in a native shell — much faster)
2. **Capacitor route**: about a day of work to wrap. Same codebase. App Store + auto-updates via web.
3. **Native React Native route**: more work, but better native integrations (background notifications, hive cam streaming, etc.)
4. Either way you need an Apple Developer account ($99/year)

---

## File structure

```
hive-app/
├── public/              icons, favicon
├── src/
│   ├── App.jsx         the entire app
│   ├── main.jsx        entry, registers service worker
│   └── index.css       Tailwind
├── index.html
├── vite.config.js      PWA + build config
├── package.json
└── README.md
```

The whole app is in `src/App.jsx` — by design, so future edits are simple.
