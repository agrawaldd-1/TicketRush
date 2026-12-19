# TicketRush — Full-Stack Event & Movie Ticket Booking Platform

A full-stack MERN ticketing platform with **Admin** platform governance, **Management** movie/event operations, **Cloudinary** media uploads (posters, trailers, cast portraits), **Nodemailer** email notifications, and **User** ticketing.

## Roles & Capabilities

### 1. Admin (`ADMIN`)
- **Dashboard (`/dashboard`)**: View all currently running movies (poster grid), scheduled movie releases, and booked live events.
- **Revenue & Commission (`/admin/revenue`)**: View GMV, 10% platform commission, organizer payouts, and category-wise breakdown (`monthly`, `quarterly`, `half-yearly`, `yearly`).
- **Book Theater (`/admin/book-theaters`)**: Register/book theaters with `noOfScreens`, `averageMoviePrice`, `noOfTimeSlots`, `noOfSeatArrangementsPerSection`, `noOfSeats`, `movieTimeSlots`, `reserved3DScreens`, and `ownerEmail`.
- **Users, Events, Bookings & Payments**: Manage user verification/roles (`/admin/users`), events (`/admin/events`), bookings (`/admin/bookings`), and payments (`/admin/payments`).

### 2. Management (`MANAGEMENT`)
- **Dashboard (`/dashboard`)**: Shared live overview of all currently running movies, scheduled releases, and events.
- **Create Movie (`/management/movies`)**: Upload movie poster, trailer video, and cast portraits + character names to **Cloudinary**; **Discontinue / Resume** running movies.
- **Book Movie (`/management/book-movies`)**:
  - Select from **Currently Running Movies** (`isRunning: true`).
  - Checkbox-based **City** and **Theater** selection (`Select All` or individual uncheck) with per-theater editable base prices.
  - **Day-Type Price Alter**: Normal Day, Release Date, or Special Day (e.g. 15th August).
  - **2D / 3D Format & Auto-Screen Assignment**: Automatically assigns screens and `movieTimeSlots` from each registered theater, enforcing `reserved3DScreens` for 3D movies and same-day availability checks.
  - Sends confirmation email via **Nodemailer** to each selected theater's `ownerEmail`.
- **Event Booking (`/management/events`)**: Book Concerts, Standups, Festivals, etc. with `organizerEmail`, `city`, `venue`, Cloudinary poster, ticket price, total tickets, and event date, with automatic **Nodemailer** confirmation to the organizer.

### 3. User (`USER`)
- Public registration at `/register` (restricted to `USER` role) and login at `/login`.

## Quick Start (Local)

```powershell
# 1. Start Backend (from backend/)
cd backend
npm install
node utils/seedTheaters.js   # Seeds 122 theaters across Mumbai, Pune, and Nagpur
npm run dev

# 2. Start Frontend (from frontend/)
cd frontend
npm install
npm run dev
```

> **Windows PowerShell note:** If `npm` is blocked by execution policy, use `npm.cmd` (e.g. `npm.cmd run dev`) or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

## Environment Variables (`backend/.env`)
- `PORT`, `MONGO_URI`, `CLIENT_URL`
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`

## Verification
```powershell
cd frontend
npm.cmd run build
```

## Seeded Accounts
- **Admin:** `admin@ticketrush.in` / `Admin@12345`
- **Management:** `management@ticketrush.in` / `Management@12345`
- **User:** Register via `/register`
