# Hare Krishna Temple Tirunelveli – Official Bilingual Website

Official full-stack bilingual (English & தமிழ்) web application for **Hare Krishna Temple Tirunelveli** (ISKCON), built with React, Vite, Tailwind CSS, Express.js, and MySQL.

## Visual & Devotional Highlights

- **Primary Deity Photograph**: Uses the actual uploaded temple altar photograph (`frontend/public/images/temple-deity-altar.jpg`) uncropped and unmodified as the visual centrepiece of the homepage hero.
- **Authorized Śrīla Prabhupāda Images**: Uses the uploaded Śrīla Prabhupāda portrait (`frontend/public/images/srila-prabhupada.jpg`) and temple murti photograph (`frontend/public/images/prabhupada-temple-murti.jpg`).
- **Complete Bilingual Support (`English | தமிழ்`)**: Central translation system + MySQL-backed bilingual content across all pages (Home, Daily Darshan Timings, Festivals, Sunday Love Feast, Spiritual Classes, Śrīla Prabhupāda, and Contact Us).
- **Timezone**: Configured for `Asia/Kolkata` (+05:30).

---

## Project Structure

```text
hare-krishna-temple/
├── frontend/
│   ├── public/images/       # Actual temple Deity & Śrīla Prabhupāda photos
│   ├── public/robots.txt
│   ├── public/sitemap.xml
│   └── src/
│       ├── admin/           # Admin login & 11-module management dashboard
│       ├── components/      # Navbar, Footer, SectionHeader, StatusStates
│       ├── context/         # LanguageContext & AuthContext
│       ├── layouts/         # PublicLayout
│       ├── pages/           # All public pages
│       ├── services/        # Axios API client
│       ├── translations/    # English (en.js) & Tamil (ta.js) dictionaries
│       └── utils/           # Asia/Kolkata date/time & address helpers
├── backend/
│   ├── config/              # Env & MySQL connection pool
│   ├── controllers/         # Public, Auth, and Admin controllers
│   ├── middleware/          # JWT cookie auth, RBAC, Multer image upload, errors
│   ├── routes/              # /api/public, /api/auth, /api/admin
│   ├── scripts/initDb.js    # Runs schema.sql, seed.sql, and initial super_admin
│   ├── uploads/             # Uploaded festival & gallery images
│   └── server.js
├── database/
│   ├── schema.sql           # MySQL tables (utf8mb4)
│   └── seed.sql             # Official Darshan timings, Sunday schedule, Prabhupada essay, contact info
└── .env.example
```

---

## Local Setup Instructions

### 1. Configure Environment Variables

Copy `.env.example` to `backend/.env`:

```powershell
Copy-Item .env.example backend\.env
```

Edit `backend/.env` with your actual MySQL credentials, a strong `JWT_SECRET` (at least 32 random characters), and a strong `ADMIN_INITIAL_PASSWORD` for the first administrator account.

### 2. Initialize MySQL Database

Ensure MySQL 8.0+ is running, then run:

```powershell
cd backend
npm run db:init
```

This creates the `hare_krishna_temple_tirunelveli` database, applies `database/schema.sql`, seeds official temple data from `database/seed.sql`, and creates the initial `super_admin` user using `bcrypt` hashing (only if `ADMIN_INITIAL_PASSWORD` was customized).

### 3. Run Backend & Frontend in Development

Terminal 1 (Backend API on port `5000`):

```powershell
cd backend
npm run dev
```

Terminal 2 (Frontend Vite dev server on port `5173`):

```powershell
cd frontend
npm run dev
```

- Public Website: `http://localhost:5173`
- Admin Login: `http://localhost:5173/admin/login`
- Admin Dashboard: `http://localhost:5173/admin/dashboard`

---

## Admin Dashboard Modules

1. **Dashboard Overview** – Live counts and quick status
2. **Daily Darshan Timings** – Edit Morning/Evening start & end times and notices (EN & TA)
3. **Sunday Love Feast** – Add, edit, delete, reorder, and mark Prasadam items for Morning & Evening
4. **Festival Management** – Create, edit, upload festival images, set dates, special schedules, and publish/unpublish
5. **Spiritual Classes** – Manage class descriptions and optional day/time/teacher details
6. **Announcements** – Publish normal or important notices with optional expiry dates
7. **Śrīla Prabhupāda Content** – Independent English & Tamil editors so editing one language never overwrites the other
8. **Temple Contact Details** – Manage address, phone numbers, WhatsApp, and email
9. **Website Language Content** – Customize key site headings and greetings
10. **Image Management** – Upload JPG/PNG/WebP images (up to 5 MB) while protecting primary Deity and Śrīla Prabhupāda photographs
11. **Admin Account Settings** – Update profile, change password, download JSON database backup, and create editor/admin accounts

---

## Production Build & Deployment Notes

### Build Frontend

```powershell
cd frontend
npm run build
```

Output is generated in `frontend/dist/`.

### Deployment Guidance (Free-Tier Initial Setup)

1. **Frontend (Vercel or Netlify)**:
   - Connect the repository and set the root directory to `frontend`.
   - Build command: `npm run build`, output directory: `dist`.
   - Configure `VITE_API_BASE_URL` to your deployed backend `/api` URL (e.g., `https://api.yourdomain.org/api`) and configure SPA fallback rewrites to `/index.html`.
2. **Backend (Node.js Host – e.g., Render / Railway / Koyeb free tier)**:
   - Set root directory to `backend`, start command `npm start`.
   - Note: Free-tier Node hosts may sleep after inactivity or have ephemeral local disk storage for `/uploads`—consider mounting persistent storage or object storage if uploading many festival images on ephemeral hosts.
   - Set `NODE_ENV=production`, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none` (if frontend and backend are on different domains), `FRONTEND_URL=https://your-temple-domain.com`, and a strong `JWT_SECRET`.
3. **MySQL Database (Free-tier MySQL / Aiven / Railway / PlanetScale-compatible MySQL)**:
   - Free tiers carry storage/connection limits and may pause or expire; keep regular backups using the Admin Dashboard **Download Backup** button.
   - Run `schema.sql`, `seed.sql`, and `npm run db:init` against the managed MySQL instance with `DB_SSL=true` if required by your provider.
4. **Custom Domain**:
   - Point your custom temple domain (e.g., `harekrishnatirunelveli.org`) via CNAME/A records on Vercel/Netlify and add the custom domain to `FRONTEND_URL` in backend CORS settings.
