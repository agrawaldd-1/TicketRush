import React, { useEffect, useState } from "react";
import { CheckSquare, CheckCircle2 } from "lucide-react";
import Navbar from "./components/Navbar";
import LandingPage from "./components/LandingPage";
import SeatSelectionPage from "./components/SeatSelectionPage";
import CheckoutPage from "./components/CheckoutPage";
import MyTicketsPage from "./components/MyTicketsPage";
import DashboardPage from "./components/DashboardPage";
import ChecklistDrawer from "./components/ChecklistDrawer";
import { TicketRushLogo } from "./components/BrandAssets";
import {
  EVENTS,
  INITIAL_TICKETS,
  INITIAL_RECENT_BOOKINGS,
  generateVenueSections,
} from "./data/mockData";

export function App() {
  const [activeScreen, setActiveScreen] = useState("landing");
  const [events, setEvents] = useState(EVENTS);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedCity, setSelectedCity] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [savedEventIds, setSavedEventIds] = useState(["mov-eetha", "evt-elevate-fest"]);

  // Multi-venue & showtime booking state
  const [bookingEvent, setBookingEvent] = useState(EVENTS[0]);
  const [selectedVenueId, setSelectedVenueId] = useState(EVENTS[0].venues[0].venueId);
  const [selectedShowId, setSelectedShowId] = useState(EVENTS[0].venues[0].shows[0].id);
  const [heldContext, setHeldContext] = useState(null); // { event, venue, show }
  const [heldItems, setHeldItems] = useState([]); // movie SEAT items or live-event SECTION items
  const [holdSecondsLeft, setHoldSecondsLeft] = useState(600);

  // Tickets & Dashboard state
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [recentBookings, setRecentBookings] = useState(INITIAL_RECENT_BOOKINGS);

  // Checklist Drawer & Toast
  const [showChecklist, setShowChecklist] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const totalHeldCount = heldItems.reduce((sum, i) => sum + (i.quantity || 1), 0);

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3200);
  };

  useEffect(() => {
    if (heldItems.length === 0) return undefined;
    const timer = setInterval(() => {
      setHoldSecondsLeft((prev) => {
        if (prev <= 1) {
          setHeldItems([]);
          setHeldContext(null);
          notify("Hold timer expired. Inventory was released.");
          return 600;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [heldItems.length]);

  const handleToggleSave = (eventId) => {
    setSavedEventIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  };

  const handleOpenBookEvent = (event) => {
    const firstVenue = event.venues[0];
    const firstShow = firstVenue?.shows?.[0];
    setBookingEvent(event);
    if (firstVenue) setSelectedVenueId(firstVenue.venueId);
    if (firstShow) setSelectedShowId(firstShow.id);

    if (heldContext && heldContext.event.id !== event.id) {
      setHeldItems([]);
      setHeldContext(null);
    }
    setActiveScreen("seats");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectVenueShow = (venueId, showId) => {
    setSelectedVenueId(venueId);
    setSelectedShowId(showId);
    if (heldContext && heldContext.show.id !== showId) {
      setHeldItems([]);
      setHeldContext(null);
    }
  };

  // Movie: toggle individual seat
  const handleToggleSeat = (seat, show, venue, event) => {
    setHeldItems((prev) => {
      const exists = prev.some((s) => s.id === seat.id);
      const next = exists
        ? prev.filter((s) => s.id !== seat.id)
        : [
            ...prev,
            {
              id: seat.id,
              kind: "SEAT",
              seatLabel: seat.seatLabel,
              tierName: seat.tierName,
              price: seat.price,
              quantity: 1,
            },
          ];
      if (next.length > 0) {
        setHeldContext({ event, venue, show });
        if (prev.length === 0) setHoldSecondsLeft(600);
      } else {
        setHeldContext(null);
      }
      return next;
    });
  };

  // Live Event: update section pass quantity
  const handleUpdateSectionQty = (section, delta, show, venue, event) => {
    setHeldItems((prev) => {
      const existing = prev.find((i) => i.id === section.id);
      const currentQty = existing?.quantity || 0;
      const nextQty = Math.max(0, Math.min(section.remaining, currentQty + delta));

      let next;
      if (nextQty === 0) {
        next = prev.filter((i) => i.id !== section.id);
      } else if (existing) {
        next = prev.map((i) => (i.id === section.id ? { ...i, quantity: nextQty } : i));
      } else {
        next = [
          ...prev,
          {
            id: section.id,
            kind: "SECTION",
            sectionName: section.sectionName,
            tierName: section.sectionName,
            price: section.price,
            quantity: nextQty,
          },
        ];
      }

      if (next.length > 0) {
        setHeldContext({ event, venue, show });
        if (prev.length === 0) setHoldSecondsLeft(600);
      } else {
        setHeldContext(null);
      }
      return next;
    });
  };

  const handleReleaseHold = () => {
    setHeldItems([]);
    setHeldContext(null);
    setHoldSecondsLeft(600);
    notify("Temporary hold released.");
  };

  const handleQuickHoldSample = () => {
    const sampleEvent = events.find((e) => e.id === "evt-elevate-fest") || events[0];
    const sampleVenue = sampleEvent.venues[0];
    const sampleShow = sampleVenue.shows[0];
    const sections = generateVenueSections(sampleShow, sampleEvent.category);
    const chosen = sections[1] || sections[0];
    setBookingEvent(sampleEvent);
    setSelectedVenueId(sampleVenue.venueId);
    setSelectedShowId(sampleShow.id);
    setHeldContext({ event: sampleEvent, venue: sampleVenue, show: sampleShow });
    setHeldItems([
      {
        id: chosen.id,
        kind: "SECTION",
        sectionName: chosen.sectionName,
        tierName: chosen.sectionName,
        price: chosen.price,
        quantity: 2,
      },
    ]);
    setHoldSecondsLeft(600);
    notify(`Locked 2 × ${chosen.sectionName} passes at ${sampleVenue.venueName}`);
  };

  const handleConfirmPayment = ({ attendeeName, totalAmount }) => {
    if (!heldContext || heldItems.length === 0) return;

    const codeNum = Math.floor(10000 + Math.random() * 89999);
    const newBookingCode = `BK-${codeNum}`;
    const newTicketCode = `TR-${codeNum}-${heldContext.event.category.slice(0, 3)}`;
    const venueName = heldContext.venue?.venueName || "Partner Venue";

    const newTicket = {
      id: `tkt-${Date.now()}`,
      ticketCode: newTicketCode,
      bookingCode: newBookingCode,
      eventId: heldContext.event.id,
      eventTitle: heldContext.event.title,
      category: heldContext.event.category,
      artType: heldContext.event.artType,
      venue: venueName,
      city: heldContext.event.city,
      dateLabel: heldContext.show.dateLabel,
      time: heldContext.show.time,
      screen: heldContext.show.screen,
      seats: heldItems.map((item) =>
        item.kind === "SECTION"
          ? {
              label: `${item.sectionName} • Section Pass × ${item.quantity}`,
              tierName: item.sectionName,
              quantity: item.quantity,
              price: item.price * item.quantity,
            }
          : {
              seatLabel: item.seatLabel,
              tierName: item.tierName,
              price: item.price,
            }
      ),
      totalAmount,
      status: "ACTIVE",
      gate: "Gate 2 • Priority Entry",
      bookedAt: "Just now",
    };

    const summaryText = heldItems
      .map((i) =>
        i.kind === "SECTION" ? `${i.sectionName} × ${i.quantity}` : i.seatLabel
      )
      .join(", ");

    const newBookingRow = {
      bookingCode: newBookingCode,
      customer: attendeeName || "Aarav Mehta",
      eventTitle: `${heldContext.event.title} • ${venueName}`,
      seats: summaryText,
      amount: totalAmount,
      status: "CONFIRMED",
      timeAgo: "Just now",
    };

    setTickets((prev) => [newTicket, ...prev]);
    setRecentBookings((prev) => [newBookingRow, ...prev]);
    setHeldItems([]);
    setHeldContext(null);
    setHoldSecondsLeft(600);
    setActiveScreen("tickets");
    window.scrollTo({ top: 0, behavior: "smooth" });
    notify(`Booking ${newBookingCode} confirmed! E-Ticket added to My Tickets.`);
  };

  const handleCancelTicket = (ticketId) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: "CANCELLED" } : t))
    );
    notify("Ticket cancelled and refund initiated.");
  };

  const handleCreateEvent = ({ title, category, city, venue, priceFrom }) => {
    const artByCat = {
      CONCERT: "concert",
      MOVIE: "cinema",
      COMEDY: "comedy",
      SPORTS: "sports",
      THEATRE: "theatre",
    };
    const badgeByCat = {
      CONCERT: "Live Concert",
      MOVIE: "Now Showing",
      COMEDY: "Comedy Special",
      SPORTS: "Matchday",
      THEATRE: "Theater Play",
    };

    const newEv = {
      id: `evt-${Date.now()}`,
      title,
      category,
      badge: badgeByCat[category] || "Featured",
      metricType: "likes",
      metricPrimary: "New Launch",
      metricSecondary: "Just Published",
      genres: ["Curated", "Live"],
      language: ["English", "Hindi"],
      durationMinutes: 120,
      formats: ["Live", "VIP"],
      city,
      artType: artByCat[category] || "concert",
      description: `Newly published live experience at ${venue}, ${city}.`,
      venues: [
        {
          venueId: `ven-${Date.now()}`,
          venueName: venue,
          area: city,
          amenities: ["M-Ticket", "Priority Entry"],
          shows: [
            {
              id: `show-${Date.now()}`,
              dateLabel: "This Weekend",
              time: "19:30",
              format: "Live",
              screen: "Main Arena",
              occupancyStatus: "AVAILABLE",
              tierPrices: [
                { tierName: "VIP Lounge", finalPrice: priceFrom * 2 },
                { tierName: "Fan Pit", finalPrice: Math.round(priceFrom * 1.5) },
                { tierName: "Gold Section", finalPrice: Math.round(priceFrom * 1.2) },
                { tierName: "Silver Lawn", finalPrice: priceFrom },
              ],
            },
          ],
        },
      ],
    };

    setEvents((prev) => [newEv, ...prev]);
    notify(`"${title}" is now live on TicketRush Explore!`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-tr-white text-tr-brown">
      <Navbar
        activeScreen={activeScreen}
        onNavigate={(screen) => {
          setActiveScreen(screen);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCity={selectedCity}
        onCityChange={setSelectedCity}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        heldSeatsCount={totalHeldCount}
        holdSecondsLeft={holdSecondsLeft}
        onToggleChecklist={() => setShowChecklist((v) => !v)}
        showChecklist={showChecklist}
      />

      <main className="flex-1 pt-6 pb-16">
        {activeScreen === "landing" && (
          <LandingPage
            events={events}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedCity={selectedCity}
            searchQuery={searchQuery}
            savedEventIds={savedEventIds}
            onToggleSave={handleToggleSave}
            onBookEvent={handleOpenBookEvent}
          />
        )}

        {activeScreen === "seats" && (
          <SeatSelectionPage
            event={bookingEvent}
            selectedVenueId={selectedVenueId}
            selectedShowId={selectedShowId}
            onSelectVenueShow={handleSelectVenueShow}
            heldItems={heldItems}
            onToggleSeat={handleToggleSeat}
            onUpdateSectionQty={handleUpdateSectionQty}
            holdSecondsLeft={holdSecondsLeft}
            onProceedCheckout={() => {
              setActiveScreen("checkout");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onBack={() => setActiveScreen("landing")}
          />
        )}

        {activeScreen === "checkout" && (
          <CheckoutPage
            heldContext={heldContext}
            heldItems={heldItems}
            holdSecondsLeft={holdSecondsLeft}
            onReleaseHold={handleReleaseHold}
            onConfirmPayment={handleConfirmPayment}
            onBackToSeats={() => setActiveScreen("seats")}
            onExplore={() => setActiveScreen("landing")}
            onQuickHoldSample={handleQuickHoldSample}
          />
        )}

        {activeScreen === "tickets" && (
          <MyTicketsPage
            tickets={tickets}
            heldItems={heldItems}
            heldContext={heldContext}
            holdSecondsLeft={holdSecondsLeft}
            onCancelTicket={handleCancelTicket}
            onResumeCheckout={() => setActiveScreen("checkout")}
            onExplore={() => setActiveScreen("landing")}
          />
        )}

        {activeScreen === "dashboard" && (
          <DashboardPage
            events={events}
            recentBookings={recentBookings}
            tickets={tickets}
            heldSeats={heldItems}
            onCreateEvent={handleCreateEvent}
          />
        )}
      </main>

      {/* Right Floating Checklist & Hold Expiries Drawer */}
      <ChecklistDrawer
        isOpen={showChecklist}
        onClose={() => setShowChecklist(false)}
        activeScreen={activeScreen}
        heldItems={heldItems}
        heldContext={heldContext}
        holdSecondsLeft={holdSecondsLeft}
        ticketsCount={tickets.length}
        onResumeCheckout={() => {
          setShowChecklist(false);
          setActiveScreen("checkout");
        }}
        onReleaseHold={handleReleaseHold}
      />

      {!showChecklist && (
        <button
          type="button"
          className="fixed right-6 bottom-6 z-[45] inline-flex items-center gap-2.5 rounded-full border border-tr-sand bg-tr-brown px-4 py-3 text-xs font-bold text-tr-white shadow-tr-warm transition hover:-translate-y-0.5"
          onClick={() => setShowChecklist(true)}
        >
          <CheckSquare size={16} className="text-tr-sand" />
          <span>Checklist &amp; Expiries</span>
        </button>
      )}

      {toastMsg && (
        <div
          className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2.5 rounded-2xl border border-tr-sand bg-tr-brown px-5 py-3 text-sm font-semibold text-tr-white shadow-tr-warm"
          role="status"
        >
          <CheckCircle2 size={17} className="text-tr-sand" />
          <span>{toastMsg}</span>
        </div>
      )}

      <footer className="mt-auto border-t border-tr-tan bg-tr-moonrise py-6 text-xs text-tr-espresso sm:text-sm">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <TicketRushLogo size={28} showWordmark />
          <div className="flex flex-wrap gap-4 font-semibold">
            <button
              type="button"
              onClick={() => setActiveScreen("landing")}
              className="border-0 bg-transparent p-0 text-inherit hover:text-tr-brown"
            >
              Explore Events
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen("tickets")}
              className="border-0 bg-transparent p-0 text-inherit hover:text-tr-brown"
            >
              My Tickets
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen("checkout")}
              className="border-0 bg-transparent p-0 text-inherit hover:text-tr-brown"
            >
              Checkout
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen("dashboard")}
              className="border-0 bg-transparent p-0 text-inherit hover:text-tr-brown"
            >
              Analytics Dashboard
            </button>
          </div>
          <span>© 2026 TicketRush • Aesthetic White &amp; Warm Brown Edition</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
