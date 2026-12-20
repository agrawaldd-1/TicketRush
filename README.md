# TicketRush — Full-Stack Event & Movie Ticket Booking Platform

A full-stack MERN ticketing platform with **Admin** platform governance, **Management** movie/event scheduling, **Socket.IO** real-time 5-minute seat & ticket freezing, **Razorpay** payment integration, **Cloudinary** media uploads, and **Nodemailer** email confirmations.

## Live Deployment
- **Frontend (Vercel):** `https://ticketrush-liart.vercel.app`
- **Backend API (Render):** `https://ticketrush-zie2.onrender.com`
- **Health Check:** `https://ticketrush-zie2.onrender.com/api/health`

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Axios, `socket.io-client`, Lucide Icons
- **Backend:** Node.js, Express 5, MongoDB & Mongoose, Socket.IO, Razorpay SDK, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Media & Notifications:** Cloudinary (movie posters, trailers, cast portraits, event posters), Nodemailer (SMTP)
- **Deployment:** Vercel (Frontend SPA with `vercel.json` rewrites) & Render (Backend Web Service)

## Key Features & Roles

### 1. Admin (`ADMIN`)
- **Dashboard (`/dashboard`):** Overview of currently running movies, scheduled releases, and live events.
- **Revenue & Commission (`/admin/revenue`):** GMV, 10% platform commission, organizer payouts, and category-wise breakdown (`monthly`, `quarterly`, `half-yearly`, `yearly`).
- **Book Theater (`/admin/book-theaters`):** Register theaters with `noOfScreens`, `averageMoviePrice`, `noOfTimeSlots`, `noOfSeatArrangementsPerSection`, `noOfSeats`, `movieTimeSlots`, `reserved3DScreens`, and `ownerEmail`.
- **Platform Management:** Manage users (`/admin/users`), events (`/admin/events`), bookings (`/admin/bookings`), and payments (`/admin/payments`).

### 2. Management (`MANAGEMENT`)
- **Create Movie (`/management/movies`):** Upload movie poster, trailer video, and cast portraits + character names to **Cloudinary**; **Discontinue / Resume** running movies.
- **Book Movie (`/management/book-movies`):**
  - Select from **Currently Running Movies** (`isRunning: true`).
  - Checkbox-based **City** and **Theater** selection (`Select All` or individual) with per-theater editable base prices.
  - **Day-Type Price Multiplier:** Normal Day, Release Date, or Special Day.
  - **2D / 3D Format & Screen Assignment:** Enforces `reserved3DScreens` for 3D movies and prevents same-day screen conflicts.
  - Sends schedule emails via **Nodemailer** to each theater's `ownerEmail`.
- **Event Booking (`/management/events`):** Create Concerts, Standups, Festivals, etc. with `organizerEmail`, `city`, `venue`, Cloudinary poster, ticket price, total tickets, and event date, emailing the organizer automatically.

### 3. User (`USER`)
- **City Selection & Discovery (`/`):** Prompts city on login and filters running movies & events by city; filters out past time slots for today's date.
- **Movie Details & Showtimes (`/movies/:movieId`):** Cast carousel, trailer modal, format selection (`2D` / `3D`), and city-wise theater showtimes.
- **Interactive Seat Map + Socket.IO 5-Minute Freeze (`/book-movie/:scheduleId`):**
  - Section-wise seat layout (`VIP`, `Premium`, `Regular`) with center aisle and screen indicator.
  - Clicking a seat emits `lockSeat` over **Socket.IO**, freezing it for **5 minutes** with a live `MM:SS` countdown while showing it as held/booked to other users; automatically unfreezes if the user leaves without paying.
- **Event Ticket Booking + Socket.IO 5-Minute Freeze (`/book-event/:eventId`):**
  - Live remaining ticket counter synced across connected users via `joinEvent`, `lockEventTickets`, and `unlockEventTickets` with a 5-minute auto-unfreeze timer.
- **Razorpay Checkout & Email Confirmation:**
  - Server-side order creation (`create-order`) and HMAC-SHA256 signature verification (`verify`), releasing Socket.IO locks, broadcasting `seatsBooked` / `eventTicketsBooked`, saving `UserBooking`, and sending an HTML ticket confirmation email via Nodemailer.

## Project Structure

```text
TicketRush/
├── backend/
│   ├── config/          # DB & Cloudinary configuration
│   ├── controllers/     # adminController, authController, managementController, userController, userBookingController
│   ├── middleware/      # authMiddleware (JWT + role guard), uploadMiddleware (Multer)
│   ├── models/          # User, Movie, BookTheater, BookMovie, ManagementEvent, UserBooking, Booking, Payment, etc.
│   ├── routes/          # authRoutes, adminRoutes, managementRoutes, dashboardRoutes, publicRoutes, userRoutes
│   ├── sockets/         # socketIO.js (5-minute seat & event ticket freeze)
│   ├── utils/           # mailer.js, emailTemplates.js, seatPricing.js, showRoomId.js, seedData.js
│   └── server.js        # Express + HTTP server + Socket.IO entry point
└── frontend/
    ├── src/
    │   ├── components/  # Navbar, CityPickerModal, route guards
    │   ├── pages/       # HomePage, MovieDetailsDashboardPage, MovieSeatLayoutPage, EventBookingPage, Admin/Management pages
    │   ├── services/    # Axios API client & auth service
    │   └── utils/       # Currency & date formatters
    └── vercel.json      # SPA fallback rewrites for React Router
```

## API Overview (`/api/v1`)
- **Auth (`/auth`):** `POST /register`, `POST /login`, `GET /profile`, `PATCH /profile`
- **Public (`/public`):** `GET /movies`, `GET /movies/:movieId`, `GET /seat-layout`, `GET /events/:eventId`
- **User Bookings (`/user`, protected):** `POST /movie-booking/create-order`, `POST /movie-booking/verify`, `POST /event-booking/create-order`, `POST /event-booking/verify`, `GET /bookings`
- **Admin (`/admin`, `ADMIN`):** `/stats/revenue`, `/book-theaters`, `/users`, `/events`, `/bookings`, `/payments`
- **Management (`/management`, `MANAGEMENT`):** `/theaters`, `/movies`, `/book-movies`, `/events`
- **Dashboard (`/dashboard`):** `GET /running`

## Quick Start (Local)

```powershell
# 1. Start Backend (from backend/)
cd backend
npm install
node utils/seedTheaters.js   # Seeds theaters across Mumbai, Pune, and Nagpur
npm run dev

# 2. Start Frontend (from frontend/)
cd frontend
npm install
npm run dev
```

> **Windows PowerShell note:** If `npm` is blocked by execution policy, use `npm.cmd` (e.g. `npm.cmd run dev`) or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

## Environment Variables

### Backend (`backend/.env`)
- `PORT`, `MONGO_URI`, `CLIENT_URL`
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`

### Frontend (`frontend/.env` / Vercel Config)
- `VITE_API_URL` (e.g. `https://ticketrush-zie2.onrender.com/api/v1`)

## Seeded Accounts
- **Admin:** `admin@ticketrush.in` / `Admin@12345`
- **Management:** `management@ticketrush.in` / `Management@12345`
- **User:** Register via `/register`
