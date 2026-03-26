# 📚 Library Management System
**React 18 + Node.js/Express + MongoDB**

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running on localhost:27017
  *(or: `docker run -d -p 27017:27017 mongo:7`)*

### Backend
```bash
cd backend
npm install
cp .env.example .env   # edit if needed
npm run seed           # loads demo users, 20 books, 10 members, 10 loans
npm run dev            # → http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev            # → http://localhost:5173
```

---

## 🐳 Docker (One command)
```bash
docker-compose up --build
# then seed:
docker-compose exec backend node seed.js
```

---

## 🔑 Demo Logins
| Email                   | Password  | Role       |
|-------------------------|-----------|------------|
| admin@library.com       | admin123  | admin      |
| librarian@library.com   | lib123    | librarian  |

---

## 🌐 API Endpoints

### Auth
- `POST /api/auth/login` — login, returns JWT
- `POST /api/auth/register` — register user
- `GET  /api/auth/me` — current user (protected)

### Books
- `GET    /api/books` — list (search, category, available, page)
- `GET    /api/books/:id`
- `POST   /api/books`
- `PUT    /api/books/:id`
- `DELETE /api/books/:id`

### Members
- `GET    /api/members` — list (search, memberType, page)
- `GET    /api/members/:id` — with active loans
- `POST   /api/members`
- `PUT    /api/members/:id`
- `DELETE /api/members/:id`

### Loans
- `GET  /api/issues` — list (status, page)
- `GET  /api/issues/overdue`
- `POST /api/issues` — issue a book
- `PUT  /api/issues/:id/return`
- `PUT  /api/issues/:id/renew`

### Stats
- `GET /api/stats` — dashboard summary

---

## ✨ Features
- **JWT Auth** — Admin & Librarian roles, protected routes
- **Books** — CRUD, search (text index), filter by category/availability
- **Members** — CRUD, auto member IDs, fine balance, active loan history
- **Loans** — Issue with live search, return with auto fine calc (₹2/day), renew (max 2x)
- **Overdue** — Dedicated tracker, days-late counter, total fines summary
- **Dashboard** — Live stat cards, recent activity feed, category breakdown
- **Toast notifications** — success / error / warning across all actions
- **Responsive UI** — Sidebar collapses on mobile

---

## 🗂 Project Structure
```
library-ms/
├── backend/
│   ├── config/db.js
│   ├── middleware/auth.js
│   ├── models/          User, Book, Member, Issue
│   ├── routes/          auth, books, members, issues, stats
│   ├── seed.js
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/common/   Sidebar, Topbar, Modal, ConfirmDialog, Pagination
│   │   ├── context/             AuthContext, ToastContext
│   │   ├── pages/               Login, Dashboard, Books, Members, Loans, Overdue, Settings
│   │   ├── utils/api.js
│   │   └── styles/globals.css
│   ├── vite.config.js
│   └── nginx.conf
├── docker-compose.yml
└── README.md
```

---

## ⚙️ Environment Variables (`backend/.env`)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/library_ms
JWT_SECRET=change_me_in_production
JWT_EXPIRES_IN=7d
FINE_PER_DAY=2
LOAN_PERIOD_DAYS=14
```

---

## 🎨 Stack
| Layer    | Tech                              |
|----------|-----------------------------------|
| Frontend | React 18, React Router 6, Vite 5  |
| Styling  | Pure CSS, CSS custom properties   |
| HTTP     | Axios with JWT interceptors       |
| Backend  | Node.js, Express 4                |
| Database | MongoDB 7, Mongoose 8             |
| Auth     | bcryptjs + jsonwebtoken           |
| Dates    | date-fns                          |
| Deploy   | Docker + nginx                    |
