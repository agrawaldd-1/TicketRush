# TicketRush — Full-Stack Event & Movie Ticket Booking Platform

A full-stack MERN + Redis + BullMQ + Socket.IO ticketing platform designed for concurrent seat locking, section-based live event passes, idempotent Razorpay payment verification & webhooks, QR/PDF e-tickets, and Organizer/Admin analytics.

## Key Capabilities
- **Authentication & RBAC**: Register, login, JWT access + refresh tokens (`httpOnly` cookies & Bearer), bcryptjs hashing, forgot/reset password, and `USER` / `ORGANIZER` / `ADMIN` role guards.
- **Movies vs Live Events**:
  - **Movies (`SEATED`)**: Multi-theater & multi-showtime pricing with an interactive auditorium seat map.
  - **Live Events (`STANDING`)**: Venue & session selector with zone/section pass selection (VIP Lounge, Fan Pit, Gold Deck, Silver Lawn).
- **Concurrency & Seat Locking**: Atomic `ShowSeat` locking (`(showId, seatId)` unique index), Redis fast lock keys with TTL, BullMQ delayed expiry jobs + 60-second sweeper, and late-payment reconciliation.
- **Payments & Digital Tickets**: Razorpay order creation, HMAC signature verification, duplicate-safe webhook processing (`webhookEventIds`), QR code generation, and downloadable PDFKit passes.
- **Real-Time & Dashboards**: Socket.IO `show:inventory-updated` rooms, Organizer box-office analytics, and Admin governance (user roles, event approval queue, payment monitoring).

## Dedicated Frontend Routes
- `/` — Explore Movies & Live Events
- `/events/:eventId` — Theater/Venue & Showtime Picker + Seat/Section Selection
- `/checkout` — Countdown Lock Timer, Promo Codes (`RUSH15`, `BROWN10`), & Payment
- `/my-tickets` — Digital Wallet, QR Preview & PDF Download
- `/dashboard` — Organizer Analytics & Admin Governance
- `/login` & `/register` — Account Authentication & Password Reset

## Quick Start (Local)
```powershell
# 1. Seed MongoDB and start Backend
cd backend
npm install
npm run seed
npm run dev

# 2. Start Frontend
cd frontend
npm install
npm run dev
```

## Run Tests & Verification
```powershell
cd backend
npm test

cd ../frontend
npm run lint
npm run build
```

## Seeded Demo Accounts
- **Customer**: `aarav@ticketrush.in` / `Password@123`
- **Organizer**: `organizer@ticketrush.in` / `Password@123`
- **Admin**: `admin@ticketrush.in` / `Password@123`
