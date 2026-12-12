import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn, ArrowLeft } from "lucide-react";
import { loginUser } from "../services/authService.js";

export default function LoginPage({ onAuthChange }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const inputClass =
    "w-full rounded-xl border border-tr-tan bg-tr-white px-3.5 py-2.5 text-sm text-tr-brown outline-none transition focus:border-tr-ochre focus:ring-2 focus:ring-tr-ochre/20";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await loginUser({ email, password });
      onAuthChange(res.user);
      if (res.user?.role === "ADMIN") {
        navigate("/admin/revenue");
      } else {
        navigate("/profile");
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6">
      <div className="mb-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-tr-tan bg-tr-moonrise px-4 py-2 text-sm font-semibold text-tr-brown no-underline transition hover:border-tr-ochre"
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </div>

      <div className="mx-auto max-w-[460px] rounded-[22px] border border-tr-tan bg-tr-moonrise p-6 shadow-tr-card sm:p-7">
        <span className="mb-2 inline-block rounded-full bg-tr-ochre px-2.5 py-1 text-xs font-bold text-tr-white">
          POST /api/v1/auth/login
        </span>
        <h1 className="font-display mb-1 text-2xl font-bold text-tr-brown">
          Sign In to TicketRush
        </h1>
        <p className="mb-5 text-xs text-tr-espresso">
          Authenticate using email &amp; password and receive a Bearer JWT token.
        </p>

        <form onSubmit={handleSubmit} className="grid gap-3.5">
          <div>
            <label htmlFor="login-email" className="mb-1 block text-xs font-bold text-tr-brown">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              className={inputClass}
              placeholder="admin@ticketrush.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1 block text-xs font-bold text-tr-brown">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className={inputClass}
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="rounded-xl border border-tr-sand bg-tr-sand/20 px-3 py-2 text-xs font-semibold text-tr-amber-ink">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-tr-chestnut px-4 py-3 text-sm font-bold text-tr-white shadow-sm transition hover:bg-tr-ochre disabled:bg-tr-tan"
          >
            <LogIn size={16} />
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-tr-espresso">
          New to TicketRush?{" "}
          <Link to="/register" className="font-bold text-tr-ochre hover:text-tr-brown">
            Create an account (/register)
          </Link>
        </p>
      </div>
    </div>
  );
}
