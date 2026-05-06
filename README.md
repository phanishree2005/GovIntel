# GovIntel
### AI-Powered Government Scheme Discovery Platform
> *"Your guide to every government scheme you deserve."*

![GovIntel](https://img.shields.io/badge/GovIntel-v1.0-534AB7?style=for-the-badge)
![Node](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb)

**Live:** https://govintel.vercel.app  
**API:** https://govintel-api.onrender.com

---

## What is GovIntel?

GovIntel helps Indian citizens discover government schemes they're eligible for through a hybrid AI chatbot and intelligent rule-based matching engine. It covers 22+ real schemes including PM-KISAN, PMAY, Ayushman Bharat, Startup India, and more.

- **Hybrid NLP:** AI parses intent and extracts entities (income, occupation, state) — with a regex fallback if the API is unavailable
- **Rule-based engine:** Actual matching is done by a scoring pipeline — works without AI
- **Personalized:** Save schemes, track history, and get recommendations based on your profile

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS v3 + Zustand + React Query |
| Backend | Node.js + Express (layered architecture) |
| Database | MongoDB Atlas (Mongoose) |
| Auth | JWT in httpOnly cookies + refresh token |
| AI | OpenAI GPT-3.5-turbo (optional — falls back gracefully) |
| Deployment | Vercel (frontend) + Render (backend) |

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- OpenAI API key (optional)

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/govintel.git
cd govintel

# Install backend
cd backend
npm install

# Install frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables

**Backend** — copy `.env.example` to `.env`:
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<user>:<pass>@govintel-cluster.xxxxx.mongodb.net/govintel
JWT_ACCESS_SECRET=your_32+_char_secret_here
JWT_REFRESH_SECRET=your_other_32+_char_secret_here
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
OPENAI_API_KEY=sk-...          # Optional
CLIENT_URL=http://localhost:5173
```

**Frontend** — `.env` is pre-configured for local dev:
```
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed the Database

```bash
cd backend
npm run seed
```

Expected output:
```
[GovIntel] Seeding database...
[GovIntel] ✓ 22 schemes inserted successfully.
[GovIntel] Database ready.
```

### 4. Run Locally

Open two terminals:

```bash
# Terminal 1 — Backend
cd backend
npm run dev
# → Server running on port 5000

# Terminal 2 — Frontend
cd frontend
npm run dev
# → http://localhost:5173
```

---

## Environment Variable Reference

### Backend (`backend/.env`)

| Variable | Description | Required |
|---|---|---|
| `PORT` | Server port | No (default 5000) |
| `NODE_ENV` | `development` or `production` | Yes |
| `MONGO_URI` | MongoDB Atlas connection string | Yes |
| `JWT_ACCESS_SECRET` | Secret for access tokens (min 32 chars) | Yes |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens (min 32 chars) | Yes |
| `JWT_ACCESS_EXPIRES` | Access token TTL (default `15m`) | No |
| `JWT_REFRESH_EXPIRES` | Refresh token TTL (default `7d`) | No |
| `OPENAI_API_KEY` | OpenAI API key for NLP parsing | No (fallback works) |
| `CLIENT_URL` | Frontend URL for CORS | Yes |

### Frontend (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |

---

## API Endpoints

```
POST   /api/auth/register        Register new user
POST   /api/auth/login           Login
POST   /api/auth/logout          Logout
POST   /api/auth/refresh         Refresh access token
GET    /api/auth/me              Get current user

POST   /api/chat                 Send chat message (AI + matching)
POST   /api/match                Direct profile-based matching

GET    /api/schemes              List/search schemes
GET    /api/schemes/:id          Scheme detail
POST   /api/schemes/bookmark     Toggle bookmark (auth required)
POST   /api/schemes              Create scheme (admin)
PUT    /api/schemes/:id          Update scheme (admin)
DELETE /api/schemes/:id          Soft-delete scheme (admin)
PATCH  /api/schemes/:id/restore  Restore scheme (admin)

GET    /api/profile              Get user profile + saved schemes
PUT    /api/profile              Update profile
GET    /api/profile/history      Search history

GET    /api/admin/stats          Dashboard analytics (admin)
GET    /api/admin/users          User list (admin)
```

All responses follow:
```json
{ "success": true, "message": "...", "data": {}, "pagination": {} }
```

---

## Creating an Admin Account

After registering, connect to MongoDB and update:
```js
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

---

## Deployment

### Backend → Render
1. Create a new **Web Service** on [render.com](https://render.com)
2. Connect your GitHub repo, set root to `backend/`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add all environment variables from `.env.example`

### Frontend → Vercel
1. Import repo on [vercel.com](https://vercel.com)
2. Set root directory to `frontend/`
3. Add env var: `VITE_API_URL=https://govintel-api.onrender.com/api`

---

## Project Structure

```
govintel/
├── backend/
│   ├── config/         # DB connection
│   ├── controllers/    # Request handlers
│   ├── middleware/     # Auth, validation, rate limiting, errors
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routers
│   ├── services/       # Business logic (matchingEngine, aiService, authService)
│   ├── utils/          # JWT helpers, response wrappers
│   ├── seed.js         # 22 real Indian schemes
│   └── server.js
└── frontend/
    └── src/
        ├── components/ # Navbar, SchemeCard
        ├── pages/      # Chat, Results, Detail, Login, Register, Profile, Admin
        ├── services/   # Axios API client
        └── store/      # Zustand auth + chat stores
```

---

*GovIntel — Built to make government benefits accessible to every Indian citizen.*
