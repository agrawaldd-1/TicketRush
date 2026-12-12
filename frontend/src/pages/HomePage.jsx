import React from "react";
import { Link } from "react-router-dom";
import { User, LogIn, UserPlus, ArrowRight, Server } from "lucide-react";

export default function HomePage({ currentUser, backendOnline }) {
  const isAdmin = currentUser?.role === "ADMIN";

  const accountCards = currentUser
    ? [
        {
          to: "/profile",
          title: "My Profile",
          desc: "View your account details, active role, and update your profile name.",
          icon: <User size={20} className="text-tr-ochre" />,
          badge: "/profile",
        },
      ]
    : [
        {
          to: "/login",
          title: "Sign In",
          desc: "Log in with your email & password to receive your JWT Bearer token.",
          icon: <LogIn size={20} className="text-tr-ochre" />,
          badge: "/login",
        },
        {
          to: "/register",
          title: "Create Account",
          desc: "Register a User account on TicketRush.",
          icon: <UserPlus size={20} className="text-tr-ochre" />,
          badge: "/register",
        },
      ];

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-10 px-4 pt-6 sm:px-6">
      {/* Hero Overview */}
      <section className="rounded-3xl border border-tr-tan bg-tr-moonrise p-7 shadow-tr-warm sm:p-10">
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <span className="rounded-full bg-tr-ochre px-3 py-1 text-xs font-bold text-tr-white">
            TicketRush Platform
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              backendOnline
                ? "bg-tr-white text-tr-brown"
                : "border border-tr-sand bg-tr-sand/20 text-tr-amber-ink"
            }`}
          >
            <Server size={12} />
            {backendOnline ? "Backend Connected (/api/v1)" : "Backend Offline"}
          </span>
        </div>

        <h1 className="font-display mb-3 text-3xl font-bold text-tr-brown sm:text-4xl">
          {currentUser ? `Welcome back, ${currentUser.name}` : "Welcome to TicketRush"}
        </h1>
        <p className="mb-6 max-w-2xl text-sm leading-relaxed text-tr-espresso">
          {currentUser
            ? `Signed in as ${currentUser.role}. Every screen has its own dedicated URL connected to the Express + MongoDB backend.`
            : "Sign in or create a User account to explore TicketRush."}
        </p>

        <div className="flex flex-wrap gap-3">
          {!currentUser ? (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-tr-chestnut px-5 py-3 text-sm font-bold text-tr-white no-underline shadow-sm transition hover:bg-tr-ochre"
              >
                Sign In <ArrowRight size={16} />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-tr-tan bg-tr-white px-5 py-3 text-sm font-bold text-tr-brown no-underline transition hover:border-tr-ochre"
              >
                Create Account
              </Link>
            </>
          ) : isAdmin ? (
            <Link
              to="/admin/revenue"
              className="inline-flex items-center gap-2 rounded-xl bg-tr-chestnut px-5 py-3 text-sm font-bold text-tr-white no-underline shadow-sm transition hover:bg-tr-ochre"
            >
              Open Admin Revenue Console <ArrowRight size={16} />
            </Link>
          ) : (
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 rounded-xl bg-tr-chestnut px-5 py-3 text-sm font-bold text-tr-white no-underline shadow-sm transition hover:bg-tr-ochre"
            >
              Open My Profile <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </section>

      {/* Account Routes */}
      <section>
        <h2 className="font-display mb-4 text-2xl font-bold text-tr-brown">
          Account &amp; Authentication
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {accountCards.map((card) => (
            <Link
              key={card.to}
              to={card.to}
              className="group flex flex-col justify-between rounded-[20px] border border-tr-tan bg-tr-surface p-5 no-underline shadow-tr-card transition hover:-translate-y-1 hover:border-tr-ochre hover:shadow-tr-warm"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <div className="grid h-10 w-10 place-items-center rounded-xl border border-tr-tan bg-tr-moonrise">
                    {card.icon}
                  </div>
                  <span className="font-mono rounded-full bg-tr-moonrise px-2.5 py-0.5 text-[11px] font-semibold text-tr-brown">
                    {card.badge}
                  </span>
                </div>
                <h3 className="mb-1.5 text-lg font-bold text-tr-brown group-hover:text-tr-ochre">
                  {card.title}
                </h3>
                <p className="text-xs leading-relaxed text-tr-espresso">{card.desc}</p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-tr-ochre">
                Open Page <ArrowRight size={13} />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
