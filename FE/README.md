# AURELIS React Frontend (`FE`)

React 18 + React Router + Vite conversion of the `CE1` vanilla JavaScript frontend.

## Development Setup

```bash
npm install
npm run dev
```

During local development (`FE/vite.config.js`), Vite runs on `http://localhost:5173` and proxies `/api` requests to the `CE2` Express backend at `http://localhost:5050`.

## Production Build & Backend Integration

```bash
npm run build
```

Builds static assets into `FE/dist/`. When `SERVE_FRONTEND=true` in `CE2/.env`, `CE2/src/app.js` serves `FE/dist/` directly alongside `/api/*` routes.

## Frontend Integration Surface

- `src/utils/api.js` — Bearer JWT session storage (`aurelis_token`) and `apiRequest` client targeting `VITE_API_URL` or `/api`
- `src/context/WorkspaceContext.jsx` — Auth flows (`/auth/login`, `/auth/register`, `/auth/demo`, `/auth/me`), CRUD/CSV transaction sync, and threshold settings
- `src/pages/LandingPage.jsx` & `src/pages/AuthPage.jsx` — Public landing experience, interactive Z-score sandbox, and login/registration/demo workspace entry
