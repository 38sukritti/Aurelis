# AURELIS React Frontend (`FE`)

React 18 + React Router + Vite conversion of the `CE1` vanilla JavaScript frontend.

## Development Setup

```bash
npm install
npm run dev
```

During local development (`FE/vite.config.js`), Vite runs on `http://localhost:5173` and proxies `/api` requests to the `CE2` Express backend at `http://localhost:5050`.

## Production Build & Testing

```bash
npm run build
node --test "tests/*.test.js"
```

- `npm run build` outputs static assets into `FE/dist/`.
- `node --test "tests/*.test.js"` runs the 6 statistical and anomaly engine unit tests in `FE/tests/anomalyEngine.test.js`.

## Deployment Options

### Option A — Separate Static Site on Render (Current Production Setup)
- **Live URL:** https://aurelis-1-sizo.onrender.com
- **Root Directory:** `FE`
- **Build Command:** `npm install --include=dev && npm run build`
- **Publish Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://aurelis-p3ah.onrender.com/api` *(no trailing `/`, must be set before building)*
- **Redirects/Rewrites:** `/*` → `/index.html` (`Rewrite`) for React Router pages (`/login`, `/dashboard`, `/transactions`, `/anomalies`, `/analytics`, `/learning`, `/settings`)
- Ensure `CLIENT_URL=https://aurelis-1-sizo.onrender.com` is configured on the `CE2` backend for CORS.

### Option B — Served Directly by `CE2`
When `SERVE_FRONTEND=true` in `CE2/.env` and `FE/dist/` exists, `CE2/src/app.js` serves `FE/dist/` directly alongside `/api/*` routes.

## Frontend Integration Surface

- `src/utils/api.js` — Bearer JWT session storage (`aurelis_token`) and `apiRequest` client targeting `VITE_API_URL` or `/api`
- `src/context/WorkspaceContext.jsx` — Auth flows (`/auth/login`, `/auth/register`, `/auth/demo`, `/auth/me`), CRUD/CSV transaction sync, and threshold settings
- `src/pages/LandingPage.jsx` & `src/pages/AuthPage.jsx` — Public landing experience, interactive Z-score sandbox, and login/registration/demo workspace entry
