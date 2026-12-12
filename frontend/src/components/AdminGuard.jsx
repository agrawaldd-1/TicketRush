import React from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";

export default function AdminGuard({ currentUser, children }) {
  if (!currentUser) {
    return (
      <div className="mx-auto max-w-[540px] px-4 py-12 text-center">
        <div className="rounded-[22px] border border-tr-tan bg-tr-moonrise p-8 shadow-tr-card">
          <Lock size={28} className="mx-auto mb-3 text-tr-ochre" />
          <h1 className="font-display mb-2 text-2xl font-bold text-tr-brown">
            Sign In Required
          </h1>
          <p className="mb-5 text-sm text-tr-espresso">
            Please sign in with an <strong>ADMIN</strong> account to access this Admin Console page.
          </p>
          <Link
            to="/login"
            className="inline-block rounded-xl bg-tr-chestnut px-5 py-2.5 text-sm font-bold text-tr-white no-underline hover:bg-tr-ochre"
          >
            Go to Login (/login)
          </Link>
        </div>
      </div>
    );
  }

  if (currentUser.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-[540px] px-4 py-12 text-center">
        <div className="rounded-[22px] border border-tr-tan bg-tr-moonrise p-8 shadow-tr-card">
          <Lock size={28} className="mx-auto mb-3 text-tr-ochre" />
          <h1 className="font-display mb-2 text-2xl font-bold text-tr-brown">
            Admin Role Required
          </h1>
          <p className="mb-5 text-sm text-tr-espresso">
            You are signed in as <strong>{currentUser.role}</strong>. Only{" "}
            <strong>ADMIN</strong> accounts can access Revenue Stats, Theater Registration, and
            City Analytics.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              to="/profile"
              className="rounded-xl bg-tr-chestnut px-5 py-2.5 text-sm font-bold text-tr-white no-underline hover:bg-tr-ochre"
            >
              View Profile
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-tr-tan bg-tr-white px-5 py-2.5 text-sm font-semibold text-tr-brown no-underline hover:border-tr-ochre"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
