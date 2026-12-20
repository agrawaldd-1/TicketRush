import React, { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import api from "./services/api.js";
import { getProfile } from "./services/authService.js";
import Navbar from "./components/Navbar.jsx";
import CityPickerModal from "./components/CityPickerModal.jsx";
import AdminGuard from "./components/AdminGuard.jsx";
import ManagementGuard from "./components/ManagementGuard.jsx";
import DashboardGuard from "./components/DashboardGuard.jsx";
import RunningDashboardPage from "./pages/RunningDashboardPage.jsx";
import MovieDetailsDashboardPage from "./pages/MovieDetailsDashboardPage.jsx";
import MovieSeatLayoutPage from "./pages/MovieSeatLayoutPage.jsx";
import EventBookingPage from "./pages/EventBookingPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import AdminRevenuePage from "./pages/AdminRevenuePage.jsx";
import AdminBookTheaterPage from "./pages/AdminBookTheaterPage.jsx";
import AdminUsersPage from "./pages/AdminUsersPage.jsx";
import AdminEventsPage from "./pages/AdminEventsPage.jsx";
import AdminBookingsPage from "./pages/AdminBookingsPage.jsx";
import AdminPaymentsPage from "./pages/AdminPaymentsPage.jsx";
import ManagementBookMoviePage from "./pages/ManagementBookMoviePage.jsx";
import ManagementEventsPage from "./pages/ManagementEventsPage.jsx";
import ManagementCreateMoviePage from "./pages/ManagementCreateMoviePage.jsx";

export function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(() =>
    Boolean(localStorage.getItem("token"))
  );
  const [backendOnline, setBackendOnline] = useState(null);
  const [selectedCity, setSelectedCity] = useState(
    () => localStorage.getItem("ticketrush_city") || ""
  );
  const [availableCities, setAvailableCities] = useState([]);
  const [showCityModal, setShowCityModal] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get("/public/movies")
      .then((res) => {
        if (active && Array.isArray(res.data?.cities)) {
          setAvailableCities(res.data.cities);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (
      !authChecking &&
      !selectedCity &&
      currentUser?.role !== "ADMIN" &&
      currentUser?.role !== "MANAGEMENT"
    ) {
      setShowCityModal(true);
    }
  }, [authChecking, selectedCity, currentUser]);

  const handleSelectCity = (city) => {
    const normalized = String(city || "").trim().toLowerCase();
    localStorage.setItem("ticketrush_city", normalized);
    setSelectedCity(normalized);
    setShowCityModal(false);
  };

  const handleAuthChange = (user) => {
    setCurrentUser(user);
    if (user?.role === "USER") {
      setShowCityModal(true);
    }
  };

  useEffect(() => {
    let active = true;

    api
      .get("/health", { baseURL: "/api" })
      .then(() => {
        if (active) setBackendOnline(true);
      })
      .catch(() => {
        if (active) setBackendOnline(false);
      });

    const token = localStorage.getItem("token");
    if (token) {
      getProfile(token)
        .then((res) => {
          if (!active) return;
          setCurrentUser(res.user || null);
          setAuthChecking(false);
        })
        .catch(() => {
          if (!active) return;
          localStorage.removeItem("token");
          setCurrentUser(null);
          setAuthChecking(false);
        });
    }

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setCurrentUser(null);
  };

  return (
    <div className="min-h-screen bg-[#FFFAF1] text-[#3B271D]">
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        selectedCity={selectedCity}
        onOpenCityModal={() => setShowCityModal(true)}
      />

      <CityPickerModal
        isOpen={
          showCityModal &&
          currentUser?.role !== "ADMIN" &&
          currentUser?.role !== "MANAGEMENT"
        }
        cities={availableCities}
        selectedCity={selectedCity}
        onSelectCity={handleSelectCity}
        onClose={() => setShowCityModal(false)}
        allowClose={Boolean(selectedCity)}
      />

      <main className="pb-12">
        {authChecking ? (
          <div className="flex min-h-[60vh] items-center justify-center">
            <div className="flex items-center gap-2.5 text-sm font-medium text-[#7A5A44]">
              <Loader2 className="h-5 w-5 animate-spin text-[#AF734A]" />
              Restoring session...
            </div>
          </div>
        ) : (
          <Routes>
            <Route
              path="/"
              element={
                currentUser?.role === "ADMIN" ||
                currentUser?.role === "MANAGEMENT" ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <HomePage
                    currentUser={currentUser}
                    backendOnline={backendOnline}
                    selectedCity={selectedCity}
                    onOpenCityModal={() => setShowCityModal(true)}
                  />
                )
              }
            />
            <Route
              path="/movies/:movieId"
              element={
                currentUser?.role === "ADMIN" ||
                currentUser?.role === "MANAGEMENT" ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <MovieDetailsDashboardPage
                    selectedCity={selectedCity}
                    onOpenCityModal={() => setShowCityModal(true)}
                  />
                )
              }
            />
            <Route
              path="/book-movie/:scheduleId"
              element={
                currentUser?.role === "ADMIN" ||
                currentUser?.role === "MANAGEMENT" ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <MovieSeatLayoutPage currentUser={currentUser} />
                )
              }
            />
            <Route
              path="/book-event/:eventId"
              element={
                currentUser?.role === "ADMIN" ||
                currentUser?.role === "MANAGEMENT" ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <EventBookingPage currentUser={currentUser} />
                )
              }
            />
            <Route
              path="/dashboard"
              element={
                <DashboardGuard currentUser={currentUser}>
                  <RunningDashboardPage />
                </DashboardGuard>
              }
            />
            <Route
              path="/login"
              element={<LoginPage onAuthChange={handleAuthChange} />}
            />
            <Route
              path="/register"
              element={<RegisterPage onAuthChange={handleAuthChange} />}
            />
            <Route
              path="/profile"
              element={
                <ProfilePage
                  currentUser={currentUser}
                  onAuthChange={setCurrentUser}
                  onLogout={handleLogout}
                />
              }
            />
            <Route
              path="/admin/revenue"
              element={
                <AdminGuard currentUser={currentUser}>
                  <AdminRevenuePage />
                </AdminGuard>
              }
            />
            <Route
              path="/admin/book-theaters"
              element={
                <AdminGuard currentUser={currentUser}>
                  <AdminBookTheaterPage />
                </AdminGuard>
              }
            />
            <Route
              path="/admin/users"
              element={
                <AdminGuard currentUser={currentUser}>
                  <AdminUsersPage />
                </AdminGuard>
              }
            />
            <Route
              path="/admin/events"
              element={
                <AdminGuard currentUser={currentUser}>
                  <AdminEventsPage />
                </AdminGuard>
              }
            />
            <Route
              path="/admin/bookings"
              element={
                <AdminGuard currentUser={currentUser}>
                  <AdminBookingsPage />
                </AdminGuard>
              }
            />
            <Route
              path="/admin/payments"
              element={
                <AdminGuard currentUser={currentUser}>
                  <AdminPaymentsPage />
                </AdminGuard>
              }
            />
            <Route
              path="/management/book-movies"
              element={
                <ManagementGuard currentUser={currentUser}>
                  <ManagementBookMoviePage />
                </ManagementGuard>
              }
            />
            <Route
              path="/management/events"
              element={
                <ManagementGuard currentUser={currentUser}>
                  <ManagementEventsPage />
                </ManagementGuard>
              }
            />
            <Route
              path="/management/movies"
              element={
                <ManagementGuard currentUser={currentUser}>
                  <ManagementCreateMoviePage />
                </ManagementGuard>
              }
            />
            <Route
              path="*"
              element={
                <div className="mx-auto mt-16 max-w-md rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/50 p-8 text-center">
                  <p className="font-mono text-sm font-bold text-[#AF734A]">
                    404
                  </p>
                  <h1 className="mt-2 font-serif text-2xl font-bold text-[#3B271D]">
                    Page Not Found
                  </h1>
                  <p className="mt-2 text-sm text-[#7A5A44]">
                    This URL does not match any TicketRush screen.
                  </p>
                  <Link
                    to="/"
                    className="mt-5 inline-block rounded-xl bg-[#7A5A44] px-5 py-2.5 text-sm font-semibold text-[#FFFAF1] transition hover:bg-[#AF734A]"
                  >
                    Back to Home
                  </Link>
                </div>
              }
            />
          </Routes>
        )}
      </main>
    </div>
  );
}

export default App;
