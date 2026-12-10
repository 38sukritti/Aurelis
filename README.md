# AURELIS — Recurring Expense Anomaly Detector

A personal financial intelligence platform that builds a per-category spending baseline (mean and standard deviation) and flags statistically unusual transactions using Z-score anomaly detection.

---

## Live Deployments

- **Frontend (React Static Site):** https://aurelis-1-sizo.onrender.com
- **Backend API (`CE2` Web Service):** https://aurelis-p3ah.onrender.com
- **API Health Check:** https://aurelis-p3ah.onrender.com/api/health

---

## Repository Structure

```text
Aurelis/
├── CE1/               # Evaluation 1: Original HTML, CSS, Vanilla JS app + backend API
├── CE2/               # Evaluation 2: Standalone Node.js / Express 5 MVC REST API + tests
├── FE/                # Final Project: React + Vite conversion of CE1 frontend
├── CONTRIBUTIONS.md   # Team member responsibilities and branch workflow
├── README.md          # Root project overview and quick start
└── .gitignore         # Ignored dependencies, build artifacts, and secrets
```

---

## Folder Overview

### 1. `CE1/` — Continuous Evaluation 1
- Vanilla HTML5, CSS3, and ES6+ JavaScript multi-page / SPA application (`index.html`, `login.html`, `dashboard.html`, `app.html`, `anomalies.html`, `css/`, `js/`).
- Includes its paired `CE1/backend/` API for persistent user accounts, transactions, and settings.
- Details: [`CE1/README.md`](CE1/README.md)

### 2. `CE2/` — Continuous Evaluation 2 (Backend API)
- Standalone **Node.js + Express 5 + Mongoose (MongoDB)** backend following MVC architecture (`src/models/`, `src/controllers/`, `src/routes/`, `src/middleware/`, `src/config/`, `src/utils/`).
- Endpoints:
  - `GET /api/health` — Server and database status
  - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/demo`, `GET /api/auth/me`
  - `GET/POST/DELETE /api/transactions`, `GET/PUT/DELETE /api/transactions/:id`, `POST /api/transactions/import`, `POST /api/transactions/demo`, `GET /api/transactions/export`
  - `GET/PUT /api/settings`
- Includes Postman collection/environments in `CE2/postman/` and **42 automated tests** (`node:test` + Supertest) in `CE2/tests/`.
- Details: [`CE2/README.md`](CE2/README.md)

### 3. `FE/` — React Frontend
- Complete React 18 + React Router + Vite conversion of the `CE1` frontend (`FE/src/pages/`, `FE/src/components/`, `FE/src/context/`, `FE/src/utils/`, `FE/src/styles/`).
- Includes **6 automated unit tests** for the statistical anomaly engine in `FE/tests/anomalyEngine.test.js`.
- Proxies `/api` requests to `http://localhost:5050` during local development (`FE/vite.config.js`), connects to `VITE_API_URL` in split deployments, or builds into `FE/dist/` for serving by `CE2`.
- Details: [`FE/README.md`](FE/README.md)

---

## Quick Start

### Run Backend (`CE2`)
```bash
cd CE2
npm install
cp .env.example .env   # Configure MONGODB_URI and JWT_SECRET
npm test               # Run automated API test suite
npm run dev            # Start API on http://localhost:5050
```

### Run React Frontend (`FE`)
```bash
cd FE
npm install
npm run dev            # Start Vite dev server on http://localhost:5173
npm run build          # Build production bundle into FE/dist
node --test "tests/*.test.js"
```

---

## Separate Deployment on Render (`CE2` Backend + `FE` Frontend)

1. **Backend Web Service (`CE2/`):**
   - **Root Directory:** `CE2`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
   - **Environment Variables:** `MONGODB_URI`, `JWT_SECRET` (32+ chars), `NODE_ENV=production`, `SERVE_FRONTEND=false`, `ENABLE_DEMO_LOGIN=true`, `CLIENT_URL=https://aurelis-1-sizo.onrender.com`
2. **Frontend Static Site (`FE/`):**
   - **Root Directory:** `FE`
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Publish Directory:** `dist`
   - **Environment Variable:** `VITE_API_URL=https://aurelis-p3ah.onrender.com/api`
   - **Redirects/Rewrites:** `/*` → `/index.html` (`Rewrite`) so React Router routes work on refresh.

---

## Branch Workflow

- `main` — Protected baseline containing `CE1/`, `CE2/`, and `FE/`
- `sukritti` — Sukritti's personal feature branch (`sukritti -> main` via PR)
- `simran` — Simran's personal feature branch
- `harshita` — Harshita's personal feature branch
