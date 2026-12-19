# COGNIS

A full-stack cognitive science research platform for building, deploying, and analyzing behavioral experiments with anonymized participant tracking and millisecond-level reaction time measurement.

---

## Features

- **Researcher Portal**
  - Email/password authentication and **Google OAuth 2.0 Sign-In** (JWT-protected API)
  - **Experiment Builder** supporting multiple paradigms:
    - Stroop Color-Word Interference
    - Eriksen Flanker Task
    - Simple Reaction Time (variable ITI + false-start detection)
    - Working Memory (N-Back)
    - Custom trial-based paradigms
  - One-click publishing with shareable public participant links (`/experiment/:publicId`)
  - Legacy unique study link generator (`/study/:studyCode`)
  - **Analytics & Results Dashboard** with accuracy, mean/median RT, congruency interference delta, and trial-by-trial logs
  - **IRB-Compliant Data Export** to **CSV** (UTF-8 BOM, Excel/R/SPSS/JASP ready) and **JSON** — participant emails are permanently excluded from exports and results endpoints
  - **Light & Dark Mode** with persistent theme preference and `⌘K` / `Ctrl+K` quick search shortcut

- **Participant Experience**
  - No account required — join directly via a researcher's shareable link
  - Automatic **Anonymous Participant ID** generation (`P-XXXXXXXX`)
  - Single-submission enforcement per email per experiment/study
  - High-resolution reaction time capture via `window.performance.now()`
  - Keyboard and click controls tailored to each paradigm

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, React Router 7, Lucide React, Google Identity Services |
| **Backend** | Node.js, Express 5, MongoDB, Mongoose 9, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv` |
| **Deployment** | Vercel (separate `backend` and `frontend` projects) |

---

## Project Structure

```text
Cognis/
├── backend/
│   ├── api/
│   │   └── index.js                 # Vercel serverless entry point
│   ├── src/
│   │   ├── app.js                   # Express app, CORS, DB middleware, routes, error handlers
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── experiment.controller.js
│   │   │   └── study.controller.js
│   │   ├── db/
│   │   │   ├── db.js                # Cached serverless-safe Mongoose connection
│   │   │   └── models/
│   │   │       ├── Experiment.js
│   │   │       ├── ExperimentSession.js
│   │   │       ├── Researcher.js
│   │   │       ├── StudentSubmission.js
│   │   │       └── Study.js
│   │   ├── middleware/
│   │   │   └── auth.middleware.js   # JWT authentication middleware
│   │   └── routes/
│   │       ├── auth.routes.js
│   │       ├── experiment.routes.js
│   │       └── study.routes.js
│   ├── server.js                    # Local development server entry point
│   ├── vercel.json                  # Vercel routing config for Express API
│   └── package.json
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── layout/              # Sidebar, Topbar
    │   │   ├── GoogleAuthButton.jsx
    │   │   ├── LoginForm.jsx
    │   │   └── RegisterForm.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── LandingPage.jsx
    │   │   ├── auth/
    │   │   ├── experiment/          # ExperimentRunner
    │   │   ├── participant/
    │   │   ├── researcher/          # Dashboard, Builder, Results, Participants, Analytics, Export, Settings
    │   │   └── student/             # StudentStudyPage
    │   ├── services/
    │   │   └── api.js               # API client wrapper
    │   ├── App.jsx
    │   ├── Auth.css
    │   ├── index.css                # Design system & dark/light theme tokens
    │   └── main.jsx
    ├── vercel.json                  # SPA rewrite rule for React Router
    ├── vite.config.js               # Dev proxy (/api -> http://localhost:3000)
    └── package.json
```

---

## Local Development Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas cluster or local MongoDB instance
- Google Cloud OAuth 2.0 Client ID (optional, required only for Google Sign-In)

### 1. Clone the repository
```bash
git clone https://github.com/cpr-1234/Cognis.git
cd Cognis
```

### 2. Configure & run the Backend
```bash
cd backend
npm install
```

Create `backend/.env`:
```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_jwt_secret
JWT_EXPIRES_IN=7d
GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

Start the server:
```bash
npm run dev
```
The API will run at `http://localhost:3000`. Check `http://localhost:3000/api/health` to verify.

### 3. Configure & run the Frontend
```bash
cd ../frontend
npm install
```

Create `frontend/.env`:
```env
# Leave empty locally to use Vite's proxy to http://localhost:3000
VITE_API_URL=
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

Start the dev server:
```bash
npm run dev
```
Open `http://localhost:5173`.

---

## Environment Variables

### Backend (`backend/.env` / Vercel Backend Project)
| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection URI (`MONGO_DB` is also supported as a fallback) |
| `JWT_SECRET` | Yes | Secret key used to sign and verify JWT tokens |
| `JWT_EXPIRES_IN` | No | Token expiration duration (default: `7d`) |
| `GOOGLE_CLIENT_ID` | For OAuth | Google OAuth 2.0 Client ID used to verify ID token audience |
| `PORT` | No | Local server port (default: `3000`; not needed on Vercel) |

### Frontend (`frontend/.env` / Vercel Frontend Project)
| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Production | Deployed backend base URL (no trailing `/`, no `/api`). Mark as **Config** (public) on Vercel. |
| `VITE_GOOGLE_CLIENT_ID` | For OAuth | Same Google OAuth 2.0 Client ID configured on the backend. Mark as **Config** (public) on Vercel. |

> **Security Note:** Never commit `.env` files to version control, and never expose `MONGODB_URI` or `JWT_SECRET` with a `VITE_` prefix.

---

## API Overview

### Health
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Basic service status |
| `GET` | `/health` | Public | Backend health & DB readyState |
| `GET` | `/api/health` | Public | API health & DB readyState |

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new researcher account |
| `POST` | `/api/auth/login` | Public | Login with email and password |
| `POST` | `/api/auth/google` | Public | Verify Google ID token and sign in / sign up |
| `GET` | `/api/auth/me` | JWT | Get current authenticated researcher profile |
| `PUT` | `/api/auth/profile` | JWT | Update researcher profile details |

### Experiments (`/api`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/experiments` | JWT | Create a new draft experiment |
| `GET` | `/api/experiments` | JWT | List researcher's experiments |
| `GET` | `/api/experiments/:id` | JWT | Get experiment config by ID |
| `PUT` | `/api/experiments/:id` | JWT | Update experiment config |
| `POST` | `/api/experiments/:id/publish` | JWT | Publish experiment and generate `publicId` |
| `DELETE` | `/api/experiments/:id` | JWT | Delete an experiment |
| `GET` | `/api/experiments/:id/results` | JWT | Get anonymized completed sessions |
| `GET` | `/api/experiment/:publicId` | Public | Load published experiment metadata |
| `POST` | `/api/experiment/:publicId/start` | Public | Register participant email & generate anonymous ID |
| `POST` | `/api/session/:sessionId/submit` | Public | Submit trial responses & compute summary stats |

### Study Links (`/api`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/studies` | Public | List study links |
| `GET` | `/api/study/:studyCode` | Public | Fetch study info by study code |
| `POST` | `/api/student/signup` | Public | Register participant email & get anonymous ID |
| `POST` | `/api/student/submit-reading` | Public | Submit one reading per email per study |
| `POST` | `/api/study/create` | JWT | Create a unique study link |
| `GET` | `/api/study/:studyCode/readings` | JWT | View anonymized readings for a study |

---

## Deploying on Vercel

Deploy the **backend** and **frontend** as two separate Vercel projects from the same repository:

1. **MongoDB Atlas Network Access**
   - Allow `0.0.0.0/0` so Vercel serverless functions can connect.

2. **Backend Project**
   - Root Directory: `backend`
   - Framework Preset: `Other`
   - Environment Variables (Secret): `MONGODB_URI`, `JWT_SECRET`, `GOOGLE_CLIENT_ID` (and optional `JWT_EXPIRES_IN=7d`)
   - Disable **Deployment Protection** for the production domain if enabled.
   - Verify `https://<your-backend-url>/api/health` returns JSON with `200 OK`.

3. **Frontend Project**
   - Root Directory: `frontend`
   - Framework Preset: `Vite` (Output Directory: `dist`)
   - Environment Variables (**Config**):
     - `VITE_API_URL=https://<your-backend-url>` (no trailing slash, no `/api`)
     - `VITE_GOOGLE_CLIENT_ID=<same client ID as backend>`
   - Redeploy whenever environment variables change (Vite embeds `VITE_*` values at build time).

4. **Google Cloud Console (OAuth 2.0)**
   - Add `https://<your-frontend-url>` (no trailing slash) under **Authorized JavaScript origins**.
   - Keep `http://localhost:5173` for local development.
   - If the OAuth consent screen is in **Testing** mode, add your login account under **Test users**.

---

## Scripts

| Directory | Command | Description |
| --- | --- | --- |
| `backend/` | `npm run dev` | Start API server with nodemon |
| `backend/` | `npm start` | Start API server with Node.js |
| `frontend/` | `npm run dev` | Start Vite dev server |
| `frontend/` | `npm run build` | Build production bundle to `dist/` |
| `frontend/` | `npm run preview` | Preview production build locally |
| `frontend/` | `npx oxlint src` | Lint frontend source files |
