import React from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";

export default function DashboardGuard({ currentUser, children }) {
  if (!currentUser) {
    return (
      <div className="mx-auto max-w-[540px] px-4 py-12 text-center">
        <div className="rounded-[22px] border border-tr-tan bg-tr-moonrise p-8 shadow-tr-card">
          <Lock size={28} className="mx-auto mb-3 text-tr-ochre" />
          <h1 className="font-display mb-2 text-2xl font-bold text-tr-brown">
            Sign In Required
          </h1>
          <p className="mb-5 text-sm text-tr-espresso">
            Please sign in with an <strong>ADMIN</strong> or{" "}
            <strong>MANAGEMENT</strong> account to access the Dashboard.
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

  if (!["ADMIN", "MANAGEMENT"].includes(currentUser.role)) {
    return (
      <div className="mx-auto max-w-[540px] px-4 py-12 text-center">
        <div className="rounded-[22px] border border-tr-tan bg-tr-moonrise p-8 shadow-tr-card">
          <Lock size={28} className="mx-auto mb-3 text-tr-ochre" />
          <h1 className="font-display mb-2 text-2xl font-bold text-tr-brown">
            Access Restricted
          </h1>
          <p className="mb-5 text-sm text-tr-espresso">
            Only <strong>ADMIN</strong> and <strong>MANAGEMENT</strong>{" "}
            accounts can access this Dashboard.
          </p>
          <Link
            to="/"
            className="rounded-xl bg-tr-chestnut px-5 py-2.5 text-sm font-bold text-tr-white no-underline hover:bg-tr-ochre"
          >
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
