# 🎬 CineVault — Movie & Web Series Streaming Platform

A Netflix-style streaming and downloading website built as a learning project. The frontend is plain HTML, CSS and JavaScript. It works on its own as a static site, and an **optional Node.js + Express + MongoDB backend** adds accounts, a saved watchlist, saved content requests and a database-driven catalog.

> **Educational project.** Movie titles, descriptions and poster images belong to their respective owners and are used only to make the UI look realistic. No copyrighted video is distributed with this repository.

---

## 📁 Project Structure

```
cinevault/
├── index.html       Main page
├── style.css        Styles
├── app.js           Frontend logic: catalog, search, filters, video player, watchlist, requests
├── auth.js          Talks to the backend + the Sign In / Create Account popup
├── config.js        ⚙️ The one setting that turns the backend on or off
├── Posters/         Poster & backdrop images
├── movies data/     (LOCAL ONLY, git-ignored) your own video files
└── backend/         Optional REST API (Node + Express + MongoDB)
    ├── server.js, app.js, config/
    ├── models/      User, Title, WatchlistItem, ContentRequest
    ├── routes/      auth, catalog, watchlist, requests
    ├── middleware/  JWT auth, rate limiting
    ├── seed/        catalog.json + seed / make-admin scripts
    └── tests/       integration tests
```

---

## 🚀 Quick Start — frontend only

Open `index.html` in a browser. With `config.js` left as `""` there is no sign-in and everything (watchlist, requests) is saved in your browser's `localStorage`.

---

## 🖥️ Run the backend locally

You need **Node.js 18+** and a MongoDB database (either [MongoDB Community](https://www.mongodb.com/try/download/community) on your PC, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster).

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
```

Open `backend/.env` and fill in:

| Variable | What to put |
|---|---|
| `MONGO_URI` | Your connection string, e.g. `mongodb://127.0.0.1:27017/cinevault` |
| `JWT_SECRET` | A long random string (32+ chars). Generate one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CLIENT_URL` | Websites allowed to call the API, comma-separated (the defaults cover local development) |

The server refuses to start if `MONGO_URI` or a strong `JWT_SECRET` is missing — on purpose.

```bash
npm run seed     # loads the 27-title catalog into the database
npm run dev      # starts the API on http://localhost:5000
```

Then set the address in `config.js` (in the project root):

```js
window.CINEVAULT_API_URL = "http://localhost:5000";
```

Reload the site: a **Sign In** button appears in the navbar.

### What the backend adds

- 👤 **Accounts** — sign up / sign in (passwords hashed with bcrypt, login via JWT).
- 📌 **Watchlist saved to your account** — follows you across devices. The navbar **Watchlist** button opens your list.
- 📝 **Requests saved to your account.**
- 🎞️ **Catalog from the database** — the page draws instantly from the built-in list, then refreshes from the API in the background (so a sleeping server never delays loading).

Signed out, or if the backend is unreachable, the site falls back to its browser-only behaviour. On sign-in, anything saved on that device is merged into the account. On sign-out, the watchlist is cleared from the device (it stays on the account).

### API

| Method | Endpoint | Notes |
|---|---|---|
| GET | `/api/health` | Server + database status |
| POST | `/api/auth/register` · `/api/auth/login` | Returns `{ token, user }` |
| GET | `/api/auth/me` | Needs `Authorization: Bearer <token>` |
| GET | `/api/movies` · `/api/series` | Public catalog |
| GET / POST | `/api/watchlist` | 🔒 List / add `{ contentType, contentId }` |
| DELETE | `/api/watchlist/:type/:id` | 🔒 |
| GET / POST / DELETE | `/api/requests` | 🔒 Your requests (DELETE clears all of yours) |
| DELETE | `/api/requests/:id` | 🔒 Only your own |
| GET | `/api/requests/admin/all` | 🛡️ Admin: every request (`?status=pending`) |
| PATCH | `/api/requests/admin/:id` | 🛡️ Admin: `{ status, adminNote }` |

### Admin

Admin rights are never granted through the website or API. After creating your account on the site, run this yourself:

```bash
cd backend
npm run make-admin -- you@example.com
```

There is no admin screen in the UI yet; admin actions are API calls (e.g. with Postman or curl).

### Tests

```bash
cd backend
MONGO_URI_TEST=mongodb://127.0.0.1:27017/cinevault_test npm test
```

The tests start the real API against a **throwaway** database and drop it afterwards. They refuse to run unless the database name ends in `_test`, so they can't touch real data.

### Security

- Passwords: bcrypt-hashed, never returned by any endpoint; login answers are identical for "wrong password" and "unknown email".
- Login tokens are verified against the database on every request, so deleted accounts and removed admins lose access immediately.
- All input is type-checked (blocks NoSQL-injection tricks), request bodies are size-limited, security headers via `helmet`, and rate limits apply (10 logins / 15 min / IP, 8 sign-ups / hour / IP).
- CORS only allows the sites listed in `CLIENT_URL` (localhost is allowed only outside production).
- Everything user-written is escaped before it is shown on the page.
- Known trade-off: the login token lives in `localStorage`, which is common for small projects but means a cross-site-scripting bug would expose it. There is no email verification or password reset yet.

---

## ▶️ Video Playback — Local vs Public Mode

The player is a real HTML5 `<video>` player (seek, ±10s skip, mute, speed, fullscreen) and Download saves the real file. The app detects where it's running:

| Where it runs | What plays |
|---|---|
| **Your own computer** (`file://` or `localhost`) | The real file in each movie's `video:` field, e.g. `"movies data/Superman 2025.mp4"` |
| **A public website** | A free demo clip — *"Big Buck Bunny"* © Blender Foundation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) — with credit shown. Downloads are disabled. |

This is controlled by `IS_PUBLIC_DEMO` in `app.js`. `movies data/` is in `.gitignore`, so your own video files are never committed or deployed.

**Browser notes:** `.mp4` plays almost everywhere; `.mkv` often doesn't play in Chrome (convert to `.mp4` with HandBrake or ffmpeg). Subtitles (CC button) only work if the file has an embedded subtitle track.

---

## 🖼 Adding Posters & Backdrops

1. Put the image in `Posters/` (e.g. `Superman.jpg`, and `Superman (T).jpg` for the backdrop).
2. Point the entry at it — in `app.js` **and** in `backend/seed/catalog.json`, then run `npm run seed` again if you use the backend:
   ```js
   poster: "Posters/Superman.jpg",
   backdrop: "Posters/Superman (T).jpg",
   ```
3. Hard-refresh (Ctrl+Shift+R).

File names are **case-sensitive** once deployed (GitHub Pages runs on Linux): `Poor Things.jpg` ≠ `poor things.jpg`.

---

## 🌐 Deploying

You deploy two separate things: the **website** (static files) and, optionally, the **API** (a Node server + database).

### 1. Website → GitHub Pages (free)

1. `git init`, `git add .`, then run `git status` and **confirm `movies data/` and any `.env` are NOT listed**.
2. Commit and push to a **public** GitHub repo.
3. Repo **Settings → Pages → Deploy from branch → main / (root)**.
4. Your site appears at `https://YOUR-NAME.github.io/REPO-NAME/`.

(The `backend/` source code gets published too. That's fine — it contains no secrets as long as `.env` stays git-ignored.)

### 2. API → Render + MongoDB Atlas (free tiers — check their current terms)

**Database (Atlas):** create a free cluster → *Database Access*: add a user with a password → *Network Access*: allow access from anywhere (`0.0.0.0/0`; Render's addresses change) → *Connect → Drivers* and copy the connection string. Put a database name in it, e.g. `.../cinevault?retryWrites=true&w=majority`.

**Fill the database once** (from your PC): put the Atlas string in `backend/.env` as `MONGO_URI`, then run `npm run seed`, and later `npm run make-admin -- you@example.com`.

**Server (Render):** New → *Web Service* → pick your repo, then:

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

Add these **environment variables** on Render (never in the repo):

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `MONGO_URI` | your Atlas connection string |
| `JWT_SECRET` | a new long random string |
| `CLIENT_URL` | your website's origin only, e.g. `https://YOUR-NAME.github.io` (no path, no trailing slash) |

### 3. Connect the website to the API

In `config.js`, set your Render address (must be `https://`), commit and push:

```js
window.CINEVAULT_API_URL = "https://your-api.onrender.com";
```

**Expect a slow first request:** free servers usually go to sleep when idle, so the first sign-in after a quiet period can take up to a minute. The site shows "Please wait…" and the page itself still loads instantly from its built-in catalog.

---

## ⚠️ Honest Limitations

- Quality buttons (480p–4K) are visual only — each movie has a single file.
- Series episodes don't have video files; only movies play.
- No language/audio switching; the gear menu offers playback speed.
- Content requests are only saved to the database for signed-in users (guests keep them in the browser), and there is no admin screen yet.
- No email verification, password reset, or "log out of all devices".
- No ticket booking (built once, intentionally removed).

## 🛠 Tech Stack

Frontend: HTML5, CSS3, vanilla JavaScript. Backend: Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, helmet.

## 📝 License

For educational/portfolio purposes only.
