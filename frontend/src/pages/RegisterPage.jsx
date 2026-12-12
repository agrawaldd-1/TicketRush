import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, ArrowLeft } from "lucide-react";
import { registerUser } from "../services/authService.js";

export default function RegisterPage({ onAuthChange }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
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
      const res = await registerUser({ name, email, password });
      onAuthChange(res.user);
      navigate("/profile");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Registration failed");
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
          POST /api/v1/auth/register
        </span>
        <h1 className="font-display mb-1 text-2xl font-bold text-tr-brown">
          Create TicketRush Account
        </h1>
        <p className="mb-5 text-xs text-tr-espresso">
          Public sign-up creates a <strong className="text-tr-brown">USER</strong> account. Admin &amp; Organizer accounts are seeded on the backend.
        </p>

        <form onSubmit={handleSubmit} className="grid gap-3.5">
          <div>
            <label htmlFor="reg-name" className="mb-1 block text-xs font-bold text-tr-brown">
              Full Name
            </label>
            <input
              id="reg-name"
              className={inputClass}
              placeholder="e.g. Darshan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="mb-1 block text-xs font-bold text-tr-brown">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              className={inputClass}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="mb-1 block text-xs font-bold text-tr-brown">
              Password (min 6 chars)
            </label>
            <input
              id="reg-password"
              type="password"
              minLength={6}
              className={inputClass}
              placeholder="Min 6 characters"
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
            <UserPlus size={16} />
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-tr-espresso">
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-tr-ochre hover:text-tr-brown">
            Sign in (/login)
          </Link>
        </p>
      </div>
    </div>
  );
}
