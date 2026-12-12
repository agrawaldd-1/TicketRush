import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { User, CheckCircle2, LogOut, Lock } from "lucide-react";
import { getProfile, updateProfile } from "../services/authService.js";

export default function ProfilePage({ currentUser, onAuthChange, onLogout }) {
  const [name, setName] = useState(currentUser?.name || "");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token")) return undefined;
    let active = true;
    getProfile()
      .then((res) => {
        if (active && res?.user) {
          onAuthChange(res.user);
          setName(res.user.name || "");
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [onAuthChange]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-[520px] px-4 py-12 text-center">
        <div className="rounded-[22px] border border-tr-tan bg-tr-moonrise p-8 shadow-tr-card">
          <Lock size={28} className="mx-auto mb-3 text-tr-ochre" />
          <h1 className="font-display mb-2 text-2xl font-bold text-tr-brown">
            Sign In to View Profile
          </h1>
          <p className="mb-5 text-sm text-tr-espresso">
            Your Bearer token session is required to load `/api/v1/auth/profile`.
          </p>
          <Link
            to="/login"
            className="inline-block rounded-xl bg-tr-chestnut px-5 py-2.5 text-sm font-bold text-tr-white no-underline hover:bg-tr-ochre"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    setLoading(true);
    try {
      const res = await updateProfile({ name });
      if (res?.user) {
        onAuthChange(res.user);
      }
      setStatusMsg(res.message || "Profile updated");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[760px] px-4 sm:px-6">
      <div className="rounded-[22px] border border-tr-tan bg-tr-moonrise p-6 shadow-tr-card sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-tr-chestnut to-tr-ochre text-lg font-bold text-tr-white">
              {(currentUser.name || "U").slice(0, 2).toUpperCase()}
            </div>
            <div>
              <span className="rounded-full bg-tr-ochre px-2.5 py-0.5 text-[11px] font-bold text-tr-white">
                {currentUser.role}
              </span>
              <h1 className="font-display mt-1 mb-0 text-2xl font-bold text-tr-brown">
                {currentUser.name}
              </h1>
              <div className="text-xs text-tr-espresso">{currentUser.email}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-tr-sand bg-tr-white px-4 py-2 text-xs font-bold text-tr-amber-ink transition hover:bg-tr-ivory-soft"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>

        <form onSubmit={handleSave} className="rounded-2xl border border-tr-tan bg-tr-white p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-tr-brown">
            <User size={16} className="text-tr-ochre" />
            Update Profile (`PATCH /api/v1/auth/profile`)
          </div>

          <div className="mb-3">
            <label htmlFor="prof-name" className="mb-1 block text-xs font-bold text-tr-brown">
              Display Name
            </label>
            <input
              id="prof-name"
              className="w-full rounded-xl border border-tr-tan bg-tr-white px-3.5 py-2.5 text-sm text-tr-brown outline-none focus:border-tr-ochre"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="mb-4 text-xs text-tr-espresso">
            User ID: <span className="font-mono font-semibold">{currentUser.id}</span>
          </div>

          {statusMsg && (
            <div className="mb-3 flex items-center gap-1.5 rounded-xl border border-tr-ochre bg-tr-ivory-soft px-3 py-2 text-xs font-semibold text-tr-brown">
              <CheckCircle2 size={14} className="text-tr-ochre" />
              {statusMsg}
            </div>
          )}

          {error && (
            <div className="mb-3 rounded-xl border border-tr-sand bg-tr-sand/20 px-3 py-2 text-xs font-semibold text-tr-amber-ink">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-tr-chestnut px-5 py-2.5 text-sm font-bold text-tr-white transition hover:bg-tr-ochre disabled:bg-tr-tan"
          >
            {loading ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}
