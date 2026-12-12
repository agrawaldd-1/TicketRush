import React, { useEffect, useState } from "react";
import {
  BadgeCheck,
  Loader2,
  Search,
  ShieldAlert,
  UserCheck,
  Users,
} from "lucide-react";
import {
  getAllUsers,
  updateUserRole,
  updateUserVerification,
} from "../services/adminService.js";

const ROLES = ["ALL", "USER", "MANAGEMENT", "ORGANIZER", "ADMIN"];
const ASSIGNABLE_ROLES = ["USER", "MANAGEMENT", "ORGANIZER", "ADMIN"];

export default function AdminUsersPage() {
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [verifiedFilter, setVerifiedFilter] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [users, setUsers] = useState([]);
  const [roleCounts, setRoleCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    let active = true;
    const params = {};
    if (roleFilter !== "ALL") params.role = roleFilter;
    if (verifiedFilter !== "ALL") params.isVerified = verifiedFilter;
    if (appliedSearch.trim()) params.search = appliedSearch.trim();

    getAllUsers(params)
      .then((res) => {
        if (!active) return;
        setUsers(res.users || []);
        setRoleCounts(res.roleCounts || {});
        setError("");
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Failed to load users.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [roleFilter, verifiedFilter, appliedSearch]);

  const handleSearch = (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setAppliedSearch(searchInput);
  };

  const handleRoleTab = (nextRole) => {
    if (nextRole === roleFilter) return;
    setLoading(true);
    setError("");
    setRoleFilter(nextRole);
  };

  const handleVerifiedChange = (e) => {
    setLoading(true);
    setError("");
    setVerifiedFilter(e.target.value);
  };

  const handleToggleVerify = async (user) => {
    setBusyId(user._id);
    setError("");
    setNotice("");
    try {
      const res = await updateUserVerification(user._id, {
        isVerified: !user.isVerified,
      });
      setUsers((prev) =>
        prev.map((item) => (item._id === user._id ? res.user : item))
      );
      setNotice(res.message || "Verification status updated.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update verification.");
    } finally {
      setBusyId("");
    }
  };

  const handleRoleUpdate = async (user, nextRole) => {
    if (nextRole === user.role) return;
    setBusyId(user._id);
    setError("");
    setNotice("");
    try {
      const res = await updateUserRole(user._id, { role: nextRole });
      setUsers((prev) =>
        prev.map((item) => (item._id === user._id ? res.user : item))
      );
      setNotice(res.message || "User role updated.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to change role.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/55 p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#AF734A]/15 px-3 py-1 text-xs font-semibold tracking-wide text-[#AF734A] uppercase">
          <Users className="h-3.5 w-3.5" />
          Users &amp; Organizers Directory
        </span>
        <h1 className="mt-2 font-serif text-2xl font-bold text-[#3B271D] sm:text-3xl">
          Manage Users, Management &amp; Organizers
        </h1>
        <p className="mt-1 text-sm text-[#7A5A44]">
          Verify organizer and management accounts, inspect role distribution, and manage platform permissions.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {ASSIGNABLE_ROLES.map((r) => (
            <span
              key={r}
              className="rounded-xl border border-[#C0A891]/60 bg-[#FFFAF1] px-3 py-1.5 text-xs font-semibold text-[#3B271D]"
            >
              {r}: <span className="font-mono text-[#AF734A]">{roleCounts[r] || 0}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] p-4">
        <div className="flex flex-wrap gap-2">
          {ROLES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleRoleTab(r)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                roleFilter === r
                  ? "bg-[#3B271D] text-[#FFFAF1]"
                  : "bg-[#EFE0BB]/60 text-[#3B271D] hover:bg-[#EFE0BB]"
              }`}
            >
              {r === "ALL" ? "All Roles" : r}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7A5A44]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full rounded-xl border border-[#C0A891] bg-[#FFFAF1] py-2 pr-3 pl-10 text-sm text-[#3B271D] placeholder:text-[#C0A891] focus:border-[#AF734A] focus:outline-none"
            />
          </div>

          <select
            value={verifiedFilter}
            onChange={handleVerifiedChange}
            className="rounded-xl border border-[#C0A891] bg-[#FFFAF1] px-3 py-2 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
          >
            <option value="ALL">All Verification States</option>
            <option value="true">Verified Only</option>
            <option value="false">Pending Verification</option>
          </select>

          <button
            type="submit"
            className="rounded-xl bg-[#7A5A44] px-5 py-2 text-sm font-semibold text-[#FFFAF1] transition hover:bg-[#AF734A]"
          >
            Search
          </button>
        </form>
      </div>

      {notice && (
        <div className="rounded-xl border border-[#AF734A]/50 bg-[#EFE0BB]/60 px-4 py-3 text-sm font-medium text-[#3B271D]">
          {notice}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#C7934E] bg-[#C7934E]/15 px-4 py-3 text-sm font-medium text-[#3B271D]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1]">
          <div className="flex items-center gap-2 text-sm font-medium text-[#7A5A44]">
            <Loader2 className="h-5 w-5 animate-spin text-[#AF734A]" />
            Loading accounts...
          </div>
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#3B271D]">No matching users found.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#C0A891]/50 bg-[#EFE0BB]/35 text-xs font-semibold tracking-wider text-[#7A5A44] uppercase">
                  <th className="px-5 py-3.5">Account</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Verification</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C0A891]/40">
                {users.map((user) => {
                  const isBusy = busyId === user._id;
                  return (
                    <tr key={user._id} className="hover:bg-[#EFE0BB]/20">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#3B271D]">{user.name}</p>
                        <p className="text-xs text-[#7A5A44]">{user.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <select
                          aria-label={`Role for ${user.name}`}
                          disabled={isBusy}
                          value={user.role}
                          onChange={(e) => handleRoleUpdate(user, e.target.value)}
                          className="rounded-lg border border-[#C0A891] bg-[#FFFAF1] px-2.5 py-1.5 text-xs font-semibold text-[#3B271D] focus:border-[#AF734A] focus:outline-none disabled:opacity-60"
                        >
                          {ASSIGNABLE_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        {user.isVerified ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#3B271D] px-2.5 py-1 text-xs font-semibold text-[#FFFAF1]">
                            <BadgeCheck className="h-3.5 w-3.5 text-[#EFE0BB]" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#C7934E]/20 px-2.5 py-1 text-xs font-semibold text-[#3B271D]">
                            <ShieldAlert className="h-3.5 w-3.5 text-[#C7934E]" />
                            Unverified
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-[#7A5A44]">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString("en-IN")
                          : "—"}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleVerify(user)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
                            user.isVerified
                              ? "border border-[#C0A891] bg-[#FFFAF1] text-[#7A5A44] hover:bg-[#EFE0BB]/60"
                              : "bg-[#7A5A44] text-[#FFFAF1] hover:bg-[#AF734A]"
                          }`}
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <UserCheck className="h-3.5 w-3.5" />
                          )}
                          {user.isVerified ? "Revoke" : "Verify"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
