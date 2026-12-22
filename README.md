# 🎬 Reel Lab

A crazy-good Instagram content planner — plan ideas, write hooks, track your pipeline, and schedule posts, all in one place.

Built for creators mixing **AI tips**, **crazy design prompts**, and **viral reels** — with or without face reveals.

## ✨ Features

- **Dashboard** — live stats on total ideas, posted content, pipeline size, and saved hooks, with category/face breakdowns.
- **Ideas board** — a drag-and-drop kanban: `Idea → Scripting → Filming → Editing → Posted`.
- **Calendar** — a weekly view to schedule when each idea goes live.
- **Hook Bank** — save your best scroll-stopping opening lines, tagged for quick recall.
- Confetti + toast celebrations when you mark something as Posted 🎉
- All data saved locally in your browser (`localStorage`) — no backend, no sign-up.

## 🚀 Running it

### In a browser
Just open `index.html`, or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

### As a Mac app (Electron)

```bash
npm install
npm start
```

### Build a distributable `.dmg`

```bash
npm run dist:mac
```

The built app lands in `dist/`.

## 🛠 Tech

Plain HTML, CSS and JavaScript — no framework, no build step. Packaged as a desktop app with [Electron](https://www.electronjs.org/).
