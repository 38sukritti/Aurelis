# Team Contributions — AURELIS

## Repository Branches

- `main` — Complete baseline structure (`CE1/`, `CE2/`, `FE/`, `README.md`, `CONTRIBUTIONS.md`, `.gitignore`)
- `sukritti` — Sukritti (`38sukritti`)
- `simran` — Simran (`simrann-ux`)
- `harshita` — Harshita (`Harshita Malhotra`)

Each contributor works on their own branch off `main` and submits changes through Pull Requests.

---

## Sukritti (`38sukritti`)

**Scope:** Authentication & APIs · Landing page & authentication UI · Frontend/backend integration

- **FE (React):**
  - App shell & integration: `FE/index.html`, `FE/package.json`, `FE/vite.config.js`, `FE/src/main.jsx`, `FE/src/App.jsx`, `FE/src/context/WorkspaceContext.jsx`, `FE/src/utils/api.js`
  - Pages: `FE/src/pages/LandingPage.jsx`, `FE/src/pages/AuthPage.jsx`
  - Styles: `FE/src/styles/home.css`, `FE/src/styles/auth.css`
- **CE1 (Vanilla JS):**
  - HTML & CSS: `CE1/index.html`, `CE1/login.html`, `CE1/css/home.css`, `CE1/css/auth.css`
  - JS: `CE1/js/auth.js`, `CE1/js/api.js`, `CE1/js/storage.js`, `CE1/js/app.js`
- **CE2 (Auth APIs & API Testing, plus matching copies in `CE1/backend/`):**
  - Auth API & middleware: `CE2/src/controllers/authController.js`, `CE2/src/routes/authRoutes.js`, `CE2/src/middleware/authMiddleware.js`
  - API tests & Postman: `CE2/tests/auth.test.js`, `CE2/postman/AURELIS.postman_collection.json`, `CE2/postman/AURELIS-Local.postman_environment.json`, `CE2/postman/AURELIS-Render.postman_environment.json`

---

## Simran (`simrann-ux`)

**Scope:** Anomaly detection · Statistical analysis · Analytics & visualizations · Backend architecture & database

- **FE (React):**
  - Anomaly & Stats Logic: `FE/src/utils/statistics.js`, `FE/src/utils/anomalyEngine.js`, `FE/src/utils/insights.js`
  - Pages: `FE/src/pages/AnomaliesPage.jsx`, `FE/src/pages/AnalyticsPage.jsx`, `FE/src/pages/SettingsPage.jsx`
  - Components & Charts: `FE/src/components/AnomalyDrawer.jsx`, `FE/src/components/AnomalyGauge.jsx`, `FE/src/components/DonutChart.jsx`
  - Unit Tests: `FE/tests/anomalyEngine.test.js`
- **CE1 (Vanilla JS):**
  - Anomaly & Stats: `CE1/anomalies.html`, `CE1/css/anomalies.css`, `CE1/js/anomalies.js`, `CE1/js/anomalyDetector.js`, `CE1/js/anomalyEngine.js`, `CE1/js/statistics.js`, `CE1/js/insights.js`, `CE1/js/dnnSimulation.js`
  - Analytics & Charts: `CE1/js/charts.js`
- **CE2 (Backend Architecture & Database, plus matching copies in `CE1/backend/`):**
  - Server & DB: `CE2/src/server.js`, `CE2/src/app.js`, `CE2/src/config/db.js`
  - Models & Middleware: `CE2/src/models/User.js`, `CE2/src/models/Transaction.js`, `CE2/src/models/Settings.js`, `CE2/src/middleware/databaseMiddleware.js`, `CE2/src/middleware/errorMiddleware.js`
  - Settings & Seed Data: `CE2/src/controllers/settingsController.js`, `CE2/src/routes/settingsRoutes.js`, `CE2/src/utils/demoTransactions.js`
  - Tests: `CE2/tests/testSetup.js`, `CE2/tests/settings.test.js`

---

## Harshita (`harshitamalhotra195`)

**Scope:** Dashboard · Transactions · Transaction management UI

- **FE (React):**
  - Pages: `FE/src/pages/DashboardPage.jsx`, `FE/src/pages/TransactionsPage.jsx`, `FE/src/pages/LearningPage.jsx`
  - Components & Modals: `FE/src/components/SidebarLayout.jsx`, `FE/src/components/TransactionModal.jsx`, `FE/src/components/ImportCsvModal.jsx`, `FE/src/components/VideoModal.jsx`
  - Helpers & Notifications: `FE/src/context/ToastContext.jsx`, `FE/src/utils/csv.js`, `FE/src/utils/format.js`
  - Styles: `FE/src/styles/base.css`, `FE/src/styles/components.css`, `FE/src/styles/responsive.css`
- **CE1 (Vanilla JS):**
  - HTML & Docs: `CE1/dashboard.html`, `CE1/app.html`, `CE1/README.md`
  - CSS: `CE1/css/style.css`, `CE1/css/components.css`, `CE1/css/dashboard.css`, `CE1/css/responsive.css`
  - JS: `CE1/js/dashboard.js`, `CE1/js/router.js`, `CE1/js/ui.js`, `CE1/js/utils.js`, `CE1/js/transactions.js`, `CE1/js/csv.js`, `CE1/js/data.js`
- **CE2 (Transaction APIs & CSV Tests, plus matching copies in `CE1/backend/`):**
  - Transaction Routes & Validation: `CE2/src/controllers/transactionController.js`, `CE2/src/routes/transactionRoutes.js`, `CE2/src/utils/transactionInput.js`
  - Tests: `CE2/tests/transactions.test.js`, `CE2/tests/csv.test.js`
