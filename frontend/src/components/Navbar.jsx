import React from "react";
import {
  Search,
  MapPin,
  ChevronDown,
  Ticket,
  BarChart3,
  Compass,
  ShoppingBag,
  Clock,
  CheckSquare,
} from "lucide-react";
import { TicketRushLogo } from "./BrandAssets";
import { CITIES, NAV_CATEGORIES } from "../data/mockData";

export default function Navbar({
  activeScreen,
  onNavigate,
  searchQuery,
  onSearchChange,
  selectedCity,
  onCityChange,
  selectedCategory,
  onCategoryChange,
  heldSeatsCount,
  holdSecondsLeft,
  onToggleChecklist,
  showChecklist,
}) {
  const mins = String(Math.floor(holdSecondsLeft / 60)).padStart(2, "0");
  const secs = String(holdSecondsLeft % 60).padStart(2, "0");

  const screenTabs = [
    { id: "landing", label: "Explore", icon: <Compass size={14} /> },
    { id: "tickets", label: "My Tickets", icon: <Ticket size={14} /> },
    { id: "checkout", label: "Checkout", icon: <ShoppingBag size={14} /> },
    { id: "dashboard", label: "Dashboard", icon: <BarChart3 size={14} /> },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-tr-tan/45 bg-tr-white/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-[72px] max-w-[1340px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 md:flex-nowrap md:gap-4 md:px-6">
        {/* Left: Brand */}
        <button
          type="button"
          className="inline-flex shrink-0 items-center border-0 bg-transparent p-0"
          onClick={() => onNavigate("landing")}
          title="TicketRush Home"
        >
          <TicketRushLogo size={36} showWordmark />
        </button>

        {/* Search & City Picker */}
        <div className="order-3 flex w-full max-w-full flex-1 items-center gap-2 md:order-none md:max-w-[420px]">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-tr-tan bg-tr-moonrise px-3 py-2 transition focus-within:border-tr-ochre focus-within:ring-2 focus-within:ring-tr-ochre/20">
            <Search size={16} className="shrink-0 text-tr-chestnut" />
            <input
              type="text"
              className="w-full border-0 bg-transparent text-sm text-tr-brown outline-none placeholder:text-tr-espresso/75"
              placeholder="Search movies, concerts, venues..."
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activeScreen !== "landing") onNavigate("landing");
              }}
            />
          </div>

          <div
            className="relative inline-flex items-center gap-1.5 rounded-xl border border-tr-tan bg-tr-moonrise px-3 py-2 text-xs font-semibold text-tr-brown sm:text-sm"
            title="Filter city"
          >
            <MapPin size={15} className="shrink-0 text-tr-ochre" />
            <select
              className="cursor-pointer appearance-none border-0 bg-transparent pr-4 font-semibold text-tr-brown outline-none"
              value={selectedCity}
              onChange={(e) => onCityChange(e.target.value)}
              aria-label="Select City"
            >
              <option value="ALL">All Cities</option>
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-2.5 text-tr-chestnut"
            />
          </div>
        </div>

        {/* Category Links */}
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Event Categories">
          {NAV_CATEGORIES.filter((c) => c.id !== "ALL").map((cat) => {
            const isActive = selectedCategory === cat.id && activeScreen === "landing";
            return (
              <button
                key={cat.id}
                type="button"
                className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-semibold transition ${
                  isActive
                    ? "bg-tr-ochre text-tr-white"
                    : "bg-transparent text-tr-espresso hover:bg-tr-moonrise/60 hover:text-tr-brown"
                }`}
                onClick={() => {
                  onCategoryChange(selectedCategory === cat.id ? "ALL" : cat.id);
                  onNavigate("landing");
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Workflow Screens + Hold Timer + Profile */}
        <div className="flex shrink-0 items-center gap-2.5">
          {heldSeatsCount > 0 ? (
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-tr-sand bg-tr-sand/20 px-3 py-1.5 text-xs font-bold text-tr-brown transition hover:-translate-y-0.5 hover:bg-tr-sand/30"
              onClick={() => onNavigate("checkout")}
              title="Resume Checkout before seat hold expires"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-tr-sand" />
              <Clock size={14} className="text-tr-amber-ink" />
              <span>
                {heldSeatsCount} Held • {mins}:{secs}
              </span>
            </button>
          ) : (
            <button
              type="button"
              className={`inline-flex items-center gap-1.5 rounded-full border border-tr-sand px-3 py-1.5 text-xs font-bold text-tr-brown transition hover:-translate-y-0.5 ${
                showChecklist ? "bg-tr-sand/30" : "bg-tr-sand/15 hover:bg-tr-sand/25"
              }`}
              onClick={onToggleChecklist}
              title="Booking Checklist & Live Expiries"
            >
              <CheckSquare size={14} className="text-tr-amber-ink" />
              <span>Checklist</span>
            </button>
          )}

          <div
            className="hidden items-center gap-0.5 rounded-xl border border-tr-tan bg-tr-moonrise p-1 md:inline-flex"
            role="tablist"
            aria-label="Screens"
          >
            {screenTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeScreen === tab.id
                    ? "bg-tr-brown text-tr-white"
                    : "bg-transparent text-tr-espresso hover:text-tr-brown"
                }`}
                onClick={() => onNavigate(tab.id)}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-tr-tan bg-tr-moonrise py-1 pl-1 pr-2.5 text-xs font-semibold text-tr-brown transition hover:border-tr-ochre"
            onClick={() => onNavigate("tickets")}
            title="Aarav Mehta — View My Tickets"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-tr-chestnut to-tr-ochre text-[11px] font-bold text-tr-white">
              AM
            </span>
            <span>Aarav</span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet secondary screen bar */}
      <div className="flex gap-2 overflow-x-auto border-t border-tr-tan/40 bg-tr-white px-4 py-2 xl:hidden">
        {screenTabs.map((tab) => (
          <button
            key={`mob-${tab.id}`}
            type="button"
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition md:hidden ${
              activeScreen === tab.id
                ? "border-tr-ochre bg-tr-ochre text-tr-white"
                : "border-tr-tan bg-tr-white text-tr-espresso"
            }`}
            onClick={() => onNavigate(tab.id)}
          >
            {tab.label}
          </button>
        ))}
        {NAV_CATEGORIES.filter((c) => c.id !== "ALL").map((cat) => {
          const isActive = selectedCategory === cat.id && activeScreen === "landing";
          return (
            <button
              key={`mob-cat-${cat.id}`}
              type="button"
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                isActive
                  ? "border-tr-ochre bg-tr-ochre text-tr-white"
                  : "border-tr-tan bg-tr-moonrise/50 text-tr-espresso"
              }`}
              onClick={() => {
                onCategoryChange(selectedCategory === cat.id ? "ALL" : cat.id);
                onNavigate("landing");
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
