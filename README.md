# Sudoku — MERN edition

A themed Sudoku game with user accounts. Infinite puzzles, 10 themes, animations,
per-user saved games and stats — all persisted to MongoDB.

## Stack

- **MongoDB** + **Mongoose** (local)
- **Express** + JWT auth + bcryptjs
- **React 18** (Vite) + React Router

## Requirements

- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017`
  (or set `MONGO_URI` in `server/.env`)

## Setup

From the project root:

```bash
npm run install:all
```

This installs root, server, and client dependencies.

The server already has a working `server/.env` for local dev. **Change `JWT_SECRET`
before deploying anywhere real.**

## Run

```bash
npm run dev
```

Starts both server (port **4000**) and client (port **5173**) concurrently.
Open <http://localhost:5173>. Register an account and play.

You can also start them separately:

```bash
npm run server   # backend only
npm run client   # frontend only
```

## Build for production

```bash
npm run build        # builds the client to client/dist
npm --prefix server start
```

Serve `client/dist/` with any static host (or have Express serve it).

## Controls

- **Click / Arrow keys** — select cell
- **1–9** — place number
- **Shift + 1–9** — write that digit as a **note** in the selected cell (toggles on/off)
- **N** — toggle persistent notes mode (then plain 1–9 also writes notes)
- **Backspace / Delete / 0** — erase
- **Ctrl+Z** — undo
- **H** — hint (limited per difficulty)
- **Space** — pause / resume
- **Esc** — close modal

The number-pad buttons accept `Shift+click` to enter notes as well.

## File layout

```
sudoku/
├── package.json                  # root scripts (install:all, dev)
├── server/
│   ├── server.js                 # express app entry
│   ├── config/db.js              # mongoose connection
│   ├── middleware/auth.js        # JWT verify + signToken
│   ├── models/User.js            # user + embedded settings/stats/currentGame
│   └── routes/
│       ├── auth.js               # /api/auth/{register,login,me}
│       └── user.js               # /api/me/{settings,game,stats/*}
└── client/
    ├── vite.config.js            # proxies /api -> :4000
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx               # routes
        ├── index.css             # global + theme CSS variables
        ├── api.js                # fetch wrapper + token store
        ├── context/AuthContext.jsx
        ├── lib/
        │   ├── sudoku.js         # generator + validator + utils
        │   ├── themes.js         # theme list
        │   ├── audio.js          # WebAudio sound cues
        │   ├── confetti.js       # win confetti
        │   └── defaults.js
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   └── Game.jsx          # main game controller
        └── components/
            ├── Header.jsx
            ├── Board.jsx
            ├── NumPad.jsx
            ├── Controls.jsx
            ├── InfoBar.jsx
            ├── Modal.jsx
            ├── SettingsModal.jsx
            ├── StatsModal.jsx
            ├── WinModal.jsx
            ├── LoseModal.jsx
            └── ProtectedRoute.jsx
```

## What's persisted in MongoDB

Each `User` document stores:

- `username`, `passwordHash`
- `settings` — theme, highlights, mistake limit, sound, animations, cell size, etc.
- `stats.{easy,medium,hard,expert}` — played, won, best time, best score, total time
- `currentGame` — full snapshot (puzzle, solution, board, notes, mistakes, hints, elapsed, score)

Settings persist instantly. The active game auto-saves after each move (debounced).
Wins are recorded server-side and clear the saved game.

## Themes

Light · Midnight · Neon · Sunset · Forest · Ocean · Lavender · Paper · Terminal · Rose

All defined as CSS variables — adding a new theme is just appending a block in
[client/src/index.css](client/src/index.css) and an entry in [client/src/lib/themes.js](client/src/lib/themes.js).
