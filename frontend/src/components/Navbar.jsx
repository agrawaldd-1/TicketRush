import React from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Home,
  LayoutDashboard,
  IndianRupee,
  Clapperboard,
  Users,
  Film,
  Ticket,
  CreditCard,
  Mic2,
  Video,
  MapPin,
  ChevronDown,
  User,
  LogIn,
  UserPlus,
  LogOut,
} from "lucide-react";
import { TicketRushLogo } from "./BrandMark";

export default function Navbar({
  currentUser,
  onLogout,
  selectedCity,
  onOpenCityModal,
}) {
  const isAdmin = currentUser?.role === "ADMIN";
  const isManagement = currentUser?.role === "MANAGEMENT";

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold no-underline transition whitespace-nowrap ${
      isActive
        ? "bg-tr-brown text-tr-white"
        : "text-tr-espresso hover:bg-tr-moonrise/70 hover:text-tr-brown"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-tr-tan/45 bg-tr-white/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-[70px] max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <Link
          to={isAdmin || isManagement ? "/dashboard" : "/"}
          className="no-underline"
        >
          <TicketRushLogo size={34} showWordmark />
        </Link>

        {/* Dedicated Page Links */}
        <nav
          className="flex flex-wrap items-center gap-1 rounded-xl border border-tr-tan bg-tr-moonrise p-1"
          aria-label="Primary Navigation"
        >
          {!isAdmin && !isManagement && (
            <NavLink to="/" end className={navLinkClass}>
              <Home size={14} />
              Home
            </NavLink>
          )}

          {(isAdmin || isManagement) && (
            <NavLink to="/dashboard" className={navLinkClass}>
              <LayoutDashboard size={14} />
              Dashboard
            </NavLink>
          )}

          {isAdmin && (
            <>
              <NavLink to="/admin/revenue" className={navLinkClass}>
                <IndianRupee size={14} />
                Revenue
              </NavLink>
              <NavLink to="/admin/book-theaters" className={navLinkClass}>
                <Clapperboard size={14} />
                Book Theater
              </NavLink>
              <NavLink to="/admin/users" className={navLinkClass}>
                <Users size={14} />
                Users
              </NavLink>
              <NavLink to="/admin/events" className={navLinkClass}>
                <Film size={14} />
                Events
              </NavLink>
              <NavLink to="/admin/bookings" className={navLinkClass}>
                <Ticket size={14} />
                Bookings
              </NavLink>
              <NavLink to="/admin/payments" className={navLinkClass}>
                <CreditCard size={14} />
                Payments
              </NavLink>
            </>
          )}

          {isManagement && (
            <>
              <NavLink to="/management/movies" className={navLinkClass}>
                <Video size={14} />
                Create Movie
              </NavLink>
              <NavLink to="/management/book-movies" className={navLinkClass}>
                <Film size={14} />
                Book Movie
              </NavLink>
              <NavLink to="/management/events" className={navLinkClass}>
                <Mic2 size={14} />
                Event Booking
              </NavLink>
            </>
          )}

          {currentUser && (
            <NavLink to="/profile" className={navLinkClass}>
              <User size={14} />
              Profile
            </NavLink>
          )}
        </nav>

        {/* Auth Actions */}
        <div className="flex items-center gap-2">
          {!isAdmin && !isManagement && (
            <button
              type="button"
              onClick={onOpenCityModal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-tr-tan bg-tr-moonrise px-3 py-2 text-xs font-bold capitalize text-tr-brown transition hover:border-tr-ochre"
            >
              <MapPin size={13} className="text-tr-ochre" />
              <span>{selectedCity || "Select City"}</span>
              <ChevronDown size={13} />
            </button>
          )}
          {currentUser ? (
            <>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-tr-tan bg-tr-moonrise py-1 pl-1 pr-3 text-xs font-semibold text-tr-brown no-underline transition hover:border-tr-ochre"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-tr-chestnut to-tr-ochre text-[11px] font-bold text-tr-white">
                  {(currentUser.name || "U").slice(0, 2).toUpperCase()}
                </span>
                <span>{currentUser.name}</span>
                <span className="rounded-full bg-tr-ochre px-2 py-0.5 text-[10px] font-bold text-tr-white">
                  {currentUser.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 rounded-xl border border-tr-tan bg-tr-white px-3 py-2 text-xs font-bold text-tr-brown transition hover:border-tr-ochre"
              >
                <LogOut size={13} />
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-tr-tan bg-tr-moonrise px-3.5 py-2 text-xs font-bold text-tr-brown no-underline transition hover:border-tr-ochre"
              >
                <LogIn size={14} />
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-tr-chestnut px-3.5 py-2 text-xs font-bold text-tr-white no-underline transition hover:bg-tr-ochre"
              >
                <UserPlus size={14} />
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
