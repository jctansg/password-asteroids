# Password Asteroids

A neon arcade typing shooter: asteroids encrypted with dangerous passwords hurtle toward Earth. Type each password exactly to crack and destroy it before it breaches the defence line — longer and more complex passwords score more.

**Live:** https://jctansg.github.io/password-asteroids/

## Features
- Type real passwords to blast asteroids — every correct character fires a laser from the turret
- Six difficulty tiers (Common → Fort Knox) worth 50–800 points each, shown as badges on every asteroid
- Levels rise with your score; spawn rate and password complexity scale up to wave 10
- Win at 500+ points (FIREWALL SECURED), breach below that
- Synthesised Web Audio music and sound effects — no audio files, no backend
- Keyboard and touch input (on-screen keyboard button on mobile)
- Sound toggle, share button, and works as a PWA — installable and cached for offline play
- Twelve languages, picked from the language selector in the topbar

## Languages

English, 中文, हिन्दी, Español, Français, Bahasa Indonesia, Português, Русский, العربية, 日本語, 한국어, Tiếng Việt — pick a language in the topbar.

## Play

Open `index.html` in any browser — no build step, no signup, no storage. The game stores nothing; scores live only for the session.

## Run locally

Any static server from the repo root or this folder:

```bash
python3 -m http.server 8000
# → http://localhost:8000/password-asteroids/index.html
```

## Structure

```
password-asteroids/
├── index.html … vn.html   # one page per language
├── style.css              # all styles (dark neon theme + topbar)
├── app.js                 # game engine, audio, input (ES module)
├── i18n.js                # dictionaries + t()/applyStaticI18n()
├── sw.js                  # service worker (PWA offline cache)
├── manifest.webmanifest   # PWA manifest
└── icon.svg / og-image.png
```

Migrated from the single-file original at `cybergames/password-asteroids.html`, which remains unchanged.

## License

MIT
