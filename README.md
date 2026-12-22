# EIEV — The Digital Home of Equestrian Sports

Full-stack web application built with a **React + TypeScript (Vite)** frontend (`client/`) and a **Laravel 13 + Sanctum** REST API backend (`server/`).

It provides a public portal for live/on-demand EIEV.TV videos, published news, and an interactive equestrian event calendar, alongside a role-protected superadmin CMS for managing news, videos, and events.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [1. Backend Setup (`server/`)](#1-backend-setup-server)
  - [2. Frontend Setup (`client/`)](#2-frontend-setup-client)
- [Environment Variables](#environment-variables)
- [Default Seeded Accounts](#default-seeded-accounts)
- [Authentication Flow](#authentication-flow)
- [API Endpoints](#api-endpoints)
- [Frontend Routes](#frontend-routes)
- [Database Schema](#database-schema)
- [Common Scripts](#common-scripts)
- [Notes & Troubleshooting](#notes--troubleshooting)

---

## Tech Stack

### Frontend (`client/`)
- **React 19** & **TypeScript**
- **Vite 8** (dev server & bundler, `@` alias mapped to `src/`)
- **React Router DOM 7** (lazy-loaded routes with guest/public/protected guards)
- **Tailwind CSS 4** (`@tailwindcss/vite`) & **shadcn / Base UI** components
- **TanStack React Query 5** (server-state fetching & caching)
- **Zustand 5** (authentication state store)
- **Axios** (configured with Sanctum credentials & XSRF token handling)
- **React Toastify**, **Lucide React**, **React Icons**

### Backend (`server/`)
- **PHP ^8.3** & **Laravel ^13.17**
- **Laravel Sanctum ^4.0** (stateful SPA cookie-based authentication)
- **MySQL** (default in `.env.example`; SQLite file also present in `database/database.sqlite`)
- **Public Storage Disk** (`storage/app/public`, symlinked to `public/storage`)

---

## Project Structure

```text
.
├── client/                     # React + TypeScript + Vite frontend
│   ├── src/
│   │   ├── adminPage/          # Admin CMS pages (Dashboard, News, TV, Events)
│   │   ├── assets/             # Logos, channel icons, partner images
│   │   ├── components/
│   │   │   ├── nav/            # Header & Footer
│   │   │   └── ui/             # Reusable UI (admin-layout, button, event-calendar)
│   │   ├── lib/                # Axios instances (api.ts), date & class helpers
│   │   ├── pages/              # Public pages & Admin Login
│   │   ├── route/Route.tsx     # Router configuration & lazy imports
│   │   ├── store/AuthStore.tsx # Zustand auth store
│   │   ├── App.tsx             # Route guards & layouts
│   │   └── main.tsx            # App entry, QueryClientProvider, ToastContainer
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── server/                     # Laravel API backend
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/ # Auth, News, Eiev, Event controllers
│   │   │   └── Middleware/      # SuperAdminMiddleware
│   │   └── Models/              # User, News, Eievs, Event, Country
│   ├── config/                  # CORS, Sanctum, database, auth, etc.
│   ├── database/
│   │   ├── migrations/          # Users, sessions, tokens, news, eievs, countries, events
│   │   └── seeders/             # DatabaseSeeder, CountrySeeder
│   ├── routes/api.php           # API route definitions
│   ├── .env.example
│   └── composer.json
└── README.md
```

---

## Features

### Public Portal
- **Home (`/`)**: Channel feeds, EIEV.TV video showcase, and interactive equestrian **Event Calendar** with filters by season, sport, tab (`UPCOMING`, `PASSED`, `RIDERS CLIPS`), and country.
- **EIEV.TV (`/eiev-tv`)**: Paginated published video library supporting uploaded files (`mp4`, `webm`, `mov`), YouTube embeds, and external video URLs.
- **News (`/news`)**: Paginated published news articles with cover images.

### Admin Portal (`superadmin` only)
- **News Management (`/admin/news`)**: Full CRUD with image upload (`jpg`, `jpeg`, `png`, `webp`, max 5 MB), auto-generated slugs, and `draft` / `published` status.
- **EIEV.TV Management (`/admin/tv`)**: Full CRUD supporting local video uploads (max 500 MB), YouTube URLs, or external URLs, plus thumbnail file upload or thumbnail URL, duration, and status.
- **Event Management (`/admin/events`)**: Full CRUD with search and filtering by sport, tab, publish status, and country, plus unique round & slug generation.

---

## Prerequisites

- **PHP >= 8.3** with required Laravel extensions
- **Composer**
- **Node.js >= 20** (recommended for Vite 8) & **npm**
- **MySQL** (or SQLite if you prefer local file storage)

---

## Getting Started

Run the backend and frontend in two separate terminals.

### 1. Backend Setup (`server/`)

```bash
cd server
composer install
cp .env.example .env
php artisan key:generate
```

Configure your database credentials in `server/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_database_name
DB_USERNAME=root
DB_PASSWORD=
```

*(Alternatively, set `DB_CONNECTION=sqlite` to use `server/database/database.sqlite`.)*

Run migrations, seed data, create the storage symlink, and start the API server:

```bash
php artisan migrate
php artisan db:seed
php artisan db:seed --class=CountrySeeder
php artisan storage:link
php artisan serve
```

> **Important:** `DatabaseSeeder` only creates the sample users and does **not** invoke `CountrySeeder`. Run `php artisan db:seed --class=CountrySeeder` so the `/api/countries` dropdown is populated for events.

The backend runs at `http://localhost:8000` by default.

### 2. Frontend Setup (`client/`)

```bash
cd client
npm install
cp .env.example .env
```

Update `client/.env`:

```env
VITE_BACKEND_URL=http://localhost:8000/api/
VITE_BACKEND_ROOT_URL=http://localhost:8000/
```

> **Important:** Keep the trailing slash (`/`) on both URLs. Media URLs are constructed directly as `${VITE_BACKEND_ROOT_URL}storage/${path}`.

Start the Vite dev server:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## Environment Variables

### Backend (`server/.env`)

| Variable | Default / Example | Description |
|---|---|---|
| `APP_URL` | `http://localhost:8000` | Laravel application base URL |
| `DB_CONNECTION` | `mysql` | Database driver (`mysql` or `sqlite`) |
| `SESSION_DRIVER` | `database` | Session storage driver used by Sanctum |
| `SANCTUM_STATEFUL_DOMAINS` | `localhost:5173,127.0.0.1:5173` | Frontend origins allowed for SPA cookie auth |

### Frontend (`client/.env`)

| Variable | Example | Description |
|---|---|---|
| `VITE_BACKEND_URL` | `http://localhost:8000/api/` | Base URL for API requests (`api` Axios instance) |
| `VITE_BACKEND_ROOT_URL` | `http://localhost:8000/` | Root backend URL for `/sanctum/csrf-cookie` and `/storage/*` media |

---

## Default Seeded Accounts

Created by `server/database/seeders/DatabaseSeeder.php`:

| Role | Email | Password | Portal Access |
|---|---|---|---|
| `superadmin` | `admin@gmail.com` | `password` | Allowed (`/admin-login` → `/admin/*`) |
| `client` | `test@gmail.com` | `password` | Denied on admin portal (`403 Forbidden`) |

---

## Authentication Flow

Authentication uses **Laravel Sanctum stateful SPA cookies** (not Bearer tokens):

1. Frontend calls `GET /sanctum/csrf-cookie` using the `sanctum` Axios instance (`withCredentials: true`, `withXSRFToken: true`).
2. Frontend submits `POST /api/admin-login` with `{ email, password }`.
3. Backend verifies credentials and checks `role === 'superadmin'`, then regenerates the session cookie.
4. On app load, `useAuthStore.fetchUser()` calls `GET /api/login-user` to restore the active session.
5. All admin mutation routes are guarded by `['auth:sanctum', 'superadmin']` middleware.
6. Logout calls `POST /api/logout`, invalidating the session and regenerating the CSRF token.

---

## API Endpoints

Base URL: `http://localhost:8000/api`

### Authentication
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/login-user` | `auth:sanctum` | Get currently authenticated user |
| `POST` | `/admin-login` | Public | Login (`superadmin` role required) |
| `POST` | `/logout` | Public | Logout and invalidate session |

### News
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/news` | Public | Paginated list of `published` news (10/page) |
| `GET` | `/all-news` | `superadmin` | Paginated list of all news (draft & published) |
| `POST` | `/news` | `superadmin` | Create news item (`multipart/form-data` with `image`) |
| `POST` | `/news/{id}` | `superadmin` | Update news item (uses `POST` for file upload support) |
| `DELETE` | `/news/{id}` | `superadmin` | Delete news item and stored image |

### EIEV.TV (Videos)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/eiev` | Public | Paginated list of `published` videos (10/page) |
| `GET` | `/all-eiev` | `superadmin` | Paginated list of all videos |
| `POST` | `/eiev` | `superadmin` | Create video (`source_type`: `upload`, `youtube`, or `url`) |
| `POST` | `/eiev/{id}` | `superadmin` | Update video (uses `POST` for file upload support) |
| `DELETE` | `/eiev/{id}` | `superadmin` | Delete video record and local uploaded files |

### Events & Countries
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/countries` | Public | List of countries (`id`, `iso2`, `iso3`, `name`) |
| `GET` | `/event` | Public | Published events with tab counts. Query params: `season`, `sport`, `tab`, `country_id` |
| `GET` | `/all-event` | `superadmin` | All events with filters. Query params: `sport`, `tab`, `publish_status`, `country_id`, `search` |
| `POST` | `/event` | `superadmin` | Create event |
| `POST` | `/event/{id}` | `superadmin` | Update event |
| `DELETE` | `/event/{id}` | `superadmin` | Delete event |

---

## Frontend Routes

### Public Routes
| Path | Component | Status |
|---|---|---|
| `/` | `Home` | Implemented |
| `/eiev-tv` | `EievTv` | Implemented |
| `/news` | `News` | Implemented |
| `/endurance` | `Endurance` | Placeholder |
| `/jumping` | `Jumping` | Placeholder |
| `/flat-racing` | `FlatRacing` | Placeholder |
| `/camel-racing` | `CamelRacing` | Placeholder |
| `/equinfc` | `EquinFc` | Placeholder |
| `/equin-c` | `Equinc` | Placeholder |
| `/contact` | `Contact` | Placeholder |
| `*` | `NotFound` | Implemented |

### Guest & Admin Routes
| Path | Component | Access | Status |
|---|---|---|---|
| `/admin-login` | `Login` | Guest only (redirects to `/admin/dashboard` if logged in) | Implemented |
| `/admin/dashboard` | `AdminDashboard` | Authenticated (`superadmin`) | Placeholder |
| `/admin/news` | `AdminNews` | Authenticated (`superadmin`) | Implemented |
| `/admin/tv` | `AdminTv` | Authenticated (`superadmin`) | Implemented |
| `/admin/events` | `AdminEvent` | Authenticated (`superadmin`) | Implemented |

> Note: When authenticated as an admin, `PublicRoute` redirects public routes to `/admin/dashboard`. Log out to view the public site again.

---

## Database Schema

Custom application tables defined in `server/database/migrations/`:

- **`users`**: `id`, `name`, `email` (unique), `role` (`superadmin` | `client`), `password`, timestamps.
- **`news`**: `id`, `user_id` (FK → `users`), `title` (unique), `slug`, `desc`, `image`, `status` (`draft` | `published`), timestamps.
- **`eievs`**: `id`, `user_id` (FK → `users`), `title` (unique), `slug`, `source_type` (`upload` | `youtube` | `url`), `video`, `thumbnail`, `duration`, `status` (`draft` | `published`), timestamps.
- **`countries`**: `id`, `iso2` (unique), `name`, `status`, `phone_code`, `iso3`, `region`, `subregion`, timestamps.
- **`events`**: `id`, `user_id` (FK → `users`), `country_id` (FK → `countries`), `round` (unique), `race`, `slug` (unique), `sport` (`ENDURANCE` | `JUMPING` | `FLAT RACING` | `CAMEL RACING`), `tab` (`UPCOMING` | `PASSED` | `RIDERS CLIPS`), `start_date`, `end_date`, `category`, `status` (`NEXT RACE` | `UPCOMING` | `COMPLETED`), `season` (default `2026/27`), `publish_status` (`draft` | `published`), timestamps.

Framework tables: `sessions`, `password_reset_tokens`, `personal_access_tokens`, `cache`, `jobs`.

---

## Common Scripts

### Frontend (`client/`)
```bash
npm run dev      # Start Vite dev server
npm run build    # Type-check with tsc and build for production
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

### Backend (`server/`)
```bash
php artisan serve                        # Start local API server (http://localhost:8000)
php artisan migrate:fresh --seed         # Reset database and run DatabaseSeeder
php artisan db:seed --class=CountrySeeder # Seed countries table
php artisan storage:link                 # Link storage/app/public to public/storage
composer test                            # Clear config cache and run PHPUnit tests
```

---

## Notes & Troubleshooting

- **CORS / 419 CSRF Errors**: Ensure you open the frontend via `http://localhost:5173` (matches `allowed_origins` in `server/config/cors.php` and `SANCTUM_STATEFUL_DOMAINS` in `server/.env`), not a different host or port.
- **Broken Images or Uploaded Videos**: Run `php artisan storage:link` in `server/` and verify `VITE_BACKEND_ROOT_URL` ends with a trailing `/` (e.g., `http://localhost:8000/`).
- **Large Video Uploads**: `EievController` allows video files up to 500 MB (`max:512000` KB). Make sure PHP's `upload_max_filesize` and `post_max_size` in `php.ini` are increased accordingly when uploading large files locally.
- **Empty Countries Dropdown**: Run `php artisan db:seed --class=CountrySeeder` in `server/`.
- **Admin Login Returns 403**: Only users with `role = 'superadmin'` (`admin@gmail.com` / `password`) can sign in at `/admin-login`.
