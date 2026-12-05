# Shruti Kshirsagar — Full-Stack Developer Portfolio

A responsive, full-stack developer portfolio built with **Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion** on the frontend and **Node.js + Express.js + TypeScript + Prisma + MySQL** on the backend, preserving the interactive 3D Three.js WebGL Night Flower Valley hero experience on `/`.

## Architecture & Folder Structure

```text
c:\Shruti's Porfolio/
├── public/
│   ├── engine/chunks/        # Optional compiled valley engine chunks
│   ├── valley/               # Optional valley assets
│   ├── projects/             # Project card SVG illustrations
│   ├── resume/               # ShrutiKshirsagar_Resume.pdf
│   ├── images/               # General image assets
│   └── icons/                # Icon assets
├── src/                      # Next.js Frontend
│   ├── app/
│   │   ├── page.tsx          # Home route (preserved 3D valley Hero UI)
│   │   ├── about/page.tsx    # Positioning, summary, resume download, experience & education
│   │   ├── journey/page.tsx  # Experience timeline, grouped skills & certifications
│   │   ├── projects/         # Selected Work listing + [slug] case study detail pages
│   │   ├── contact/page.tsx  # Validated contact form + direct channels
│   │   └── admin/            # Protected Admin login & CRUD dashboard
│   ├── components/           # Hero/Valley components + Portfolio & Admin UI components
│   ├── data/                 # Verified resume fallback dataset
│   ├── lib/                  # Three.js Night Flower Valley engine & Web Audio soundscape
│   ├── services/api.ts       # Typed REST API client
│   └── types/index.ts        # Shared TypeScript interfaces
└── backend/                  # Express + Prisma + MySQL REST API
    ├── prisma/
    │   ├── schema.prisma     # MySQL models (Admin, Project, Technology, Experience, Skill, ContactMessage)
    │   └── seed.ts           # Seeds verified resume data & initial hashed admin user
    ├── src/
    │   ├── config/           # Environment & Prisma client setup
    │   ├── controllers/      # Route request/response handlers
    │   ├── middleware/       # JWT + HttpOnly cookie auth, Zod validation, rate limiting, errors
    │   ├── routes/           # Public & Admin REST endpoints
    │   ├── services/         # Prisma data access & business logic
    │   ├── validators/       # Zod schemas
    │   ├── app.ts            # Express app factory
    │   └── server.ts         # HTTP server entry point
    └── tests/api.test.mjs    # Automated API route & validation tests
```

## Setup & Running Locally

### 1. Backend (Express + Prisma + MySQL)

1. Ensure MySQL 8 is running and create a database named `shruti_portfolio`:
   ```sql
   CREATE DATABASE shruti_portfolio;
   ```
2. Copy `backend/.env.example` to `backend/.env` and fill in your MySQL credentials, `JWT_SECRET`, and initial admin credentials:
   ```bash
   cd backend
   copy .env.example .env
   ```
3. Install dependencies, push/migrate schema, and seed resume data:
   ```bash
   npm install
   npx prisma generate
   npx prisma migrate dev --name init
   npm run prisma:seed
   npm run dev
   ```
   The API listens on `http://localhost:5000` by default.

### 2. Frontend (Next.js)

1. Optionally copy `.env.example` to `.env.local` in the project root to customize `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_LINKEDIN_URL`, or `NEXT_PUBLIC_GITHUB_URL`.
2. Start the frontend development server:
   ```bash
   npm install
   npm run dev
   ```
   Open `http://localhost:3000`.

## API Endpoints

- `GET /api/health` — Health check
- `GET /api/projects` — List published projects
- `GET /api/projects/:id` — Get project by ID or slug
- `GET /api/experience` — List experience entries
- `GET /api/skills` — List categorized skills
- `POST /api/contact` — Submit validated contact message (rate-limited + honeypot)
- `POST /api/auth/login` — Admin login (rate-limited, sets HttpOnly cookie + returns JWT)
- `POST /api/auth/logout` — Admin logout
- `GET /api/auth/me` — Verify active admin session
- `GET /api/admin/stats` — Admin overview metrics (protected)
- `GET /api/admin/projects` — All projects including drafts (protected)
- `POST/PUT/DELETE /api/projects|experience|skills` — Admin CRUD (protected)
- `GET/PATCH/DELETE /api/admin/messages` — Manage contact messages (protected)
