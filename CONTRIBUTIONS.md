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

- **Scope:** Core workspace, CSV & transaction workflows, anomaly engine & analytics integration across `CE1/`, `CE2/`, and `FE/` (to be committed on branch `simran`).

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
