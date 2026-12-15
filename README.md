# Streamify — Movie & Series Discovery and Subscription Platform

Streamify is a full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** web application inspired by modern streaming and movie discovery platforms. Users can browse movies and series, search and filter by genre or release year, watch trailer previews, manage multiple viewer profiles, build a personal watchlist, track viewing history, leave community reviews, explore **demonstration-only** subscription plans with coupon discounts, and manage catalog/users via an Admin Dashboard.

---

## Features

- **Dark Streaming UI:** Responsive dark theme built with React, Vite, Tailwind CSS, and Lucide icons.
- **Discovery & Home Page:** Hero banner, Continue Watching, Trending Movies, Popular Movies, Popular Series, and profile-aware Recommended content.
- **Search, Filter & Sort:** Real-time debounced search, genre pills, release year filter, and sorting by rating, release date, or title.
- **Title Details & Trailers:** Full metadata, trailer preview modal, Watch Now demo logger, watchlist toggle, episodes list (for series), and community reviews.
- **Authentication & Security:** JWT authentication, `bcryptjs` password hashing, protected private routes, and role-based Admin authorization.
- **Multi-Profile Management:** Create, edit, switch, and delete up to 5 viewer profiles per account (including Kids profiles and genre preferences).
- **Watchlist & Viewing History:** Save/remove titles and track watch progress.
- **Subscription Demo & Coupons:** Monthly/yearly plan comparison, coupon validation (`WELCOME20`, `STUDENT50`, `YEARLY30`), and **demo-only payment verification** (no real payments).
- **Admin Dashboard:** Overview analytics, CRUD management for movies/series, user management, subscription records, coupon management, and review moderation.

---

## Technologies Used

**Frontend:**
- React 18 + Vite
- Tailwind CSS
- React Router DOM
- Axios
- Lucide React Icons

**Backend & Database:**
- Node.js + Express.js
- MongoDB + Mongoose
- JSON Web Tokens (`jsonwebtoken`)
- Password Hashing (`bcryptjs`)
- `cors`, `dotenv`

---

## Folder Structure

```text
streamify/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── .env.example
├── .gitignore
└── README.md
```

---

## Setup & Installation

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (Local MongoDB Community Server or free MongoDB Atlas cluster)

### 2. MongoDB Configuration
- **Option A — Local MongoDB:** Install MongoDB Community Server and ensure the MongoDB service is running on `mongodb://127.0.0.1:27017`.
- **Option B — MongoDB Atlas:** Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas), add your IP to Network Access, and copy the connection string (`mongodb+srv://...`).

### 3. Environment Variables

Create `backend/.env` by copying `backend/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/streamify
JWT_SECRET=replace_with_a_long_random_secret_key_min_32_chars
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

Create `frontend/.env` by copying `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 5. Seed Sample Data into MongoDB

Make sure `backend/.env` is configured and MongoDB is running, then run:
```bash
cd backend
npm run seed
```

### 6. Run the Application

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend App (`http://localhost:5173`):**
```bash
cd frontend
npm run dev
```

---

## Demo Credentials (After Running `npm run seed`)

| Role | Email | Password |
| :--- | :--- | :--- |
| **User** | `demo@streamify.com` | `Demo@123` |
| **Admin** | `admin@streamify.com` | `Admin@123` |

**Demo Coupon Codes:** `WELCOME20` (20% off), `STUDENT50` (50% off monthly), `YEARLY30` (30% off yearly).

> **Note:** Subscription checkout and payment verification are **demonstration features only**. No real money or external payment gateway is connected.

---

## API Endpoint Reference

### Authentication
- `POST /api/auth/register` — Register a new user account
- `POST /api/auth/login` — Authenticate and receive JWT token
- `GET /api/auth/me` — Get current logged-in user & profiles (Private)
- `PUT /api/auth/me` — Update current user display name (Private)

### Movies & Series
- `GET /api/movies` — List movies (`?search=&genre=&year=&sort=`)
- `GET /api/movies/:id` — Get movie details and related titles
- `POST /api/movies` — Create movie (Admin)
- `PUT /api/movies/:id` — Update movie (Admin)
- `DELETE /api/movies/:id` — Delete movie (Admin)
- `GET /api/series` — List series (`?search=&genre=&year=&sort=`)
- `GET /api/series/:id` — Get series details and episodes
- `POST /api/series` — Create series (Admin)
- `PUT /api/series/:id` — Update series (Admin)
- `DELETE /api/series/:id` — Delete series (Admin)

### Watchlist, Profiles, History & Reviews (Private)
- `GET /api/watchlist` | `POST /api/watchlist` | `DELETE /api/watchlist/:id`
- `GET /api/profiles` | `POST /api/profiles` | `PUT /api/profiles/:id` | `DELETE /api/profiles/:id`
- `GET /api/history` | `POST /api/history` | `DELETE /api/history/:id` | `DELETE /api/history`
- `GET /api/reviews/:movieId` | `POST /api/reviews` | `DELETE /api/reviews/:id`
- `GET /api/notifications` | `PUT /api/notifications/:id/read`

### Subscriptions (Demo Only)
- `GET /api/subscriptions/plans` — Public list of demo plans
- `GET /api/subscriptions/my` — Current user's demo subscription (Private)
- `POST /api/subscriptions/validate-coupon` — Validate promo code (Private)
- `POST /api/subscriptions` — Create pending demo checkout (Private)
- `POST /api/subscriptions/verify-demo` — Simulate payment verification (Private)

### Admin (Protected + Admin Role)
- `GET /api/admin/dashboard` — Platform statistics & analytics
- `GET /api/admin/users` | `PUT /api/admin/users/:id` | `DELETE /api/admin/users/:id`
- `GET /api/admin/movies` — List all movies and series
- `GET /api/admin/subscriptions` — List all demo subscriptions
- `GET /api/admin/coupons` | `POST /api/admin/coupons` | `PUT /api/admin/coupons/:id` | `DELETE /api/admin/coupons/:id`
- `GET /api/admin/reviews` | `DELETE /api/admin/reviews/:id`
