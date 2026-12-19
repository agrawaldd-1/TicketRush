import React, { useEffect, useState } from "react";
import {
  Clapperboard,
  Film,
  ImagePlus,
  Loader2,
  Plus,
  PlusCircle,
  Trash2,
  Upload,
  Users,
  Video,
} from "lucide-react";
import {
  createMovie,
  deleteMovie,
  getMovies,
  toggleMovieStatus,
} from "../services/managementService.js";

const INITIAL_FORM = {
  title: "",
  description: "",
  language: "Hindi",
  genre: "Action, Drama",
  durationMinutes: "145",
  releaseDate: "",
  trailerUrl: "",
};

export default function ManagementCreateMoviePage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [posterFile, setPosterFile] = useState(null);
  const [trailerFile, setTrailerFile] = useState(null);
  const [castList, setCastList] = useState([
    { actorName: "", characterName: "", imageFile: null, previewUrl: "" },
  ]);

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    getMovies()
      .then((res) => {
        if (!active) return;
        setMovies(res.movies || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const addCastMember = () => {
    setCastList((prev) => [
      ...prev,
      { actorName: "", characterName: "", imageFile: null, previewUrl: "" },
    ]);
  };

  const updateCastField = (idx, key, val) => {
    setCastList((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [key]: val } : item))
    );
  };

  const handleCastImage = (idx, file) => {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setCastList((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, imageFile: file, previewUrl } : item
      )
    );
  };

  const removeCastMember = (idx) => {
    setCastList((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!trailerFile && !form.trailerUrl.trim()) {
      setMsg({
        type: "error",
        text: "Please upload a trailer video or provide a trailer URL.",
      });
      return;
    }

    const missingCastImg = castList.some((c) => !c.imageFile);
    if (missingCastImg) {
      setMsg({
        type: "error",
        text: "Please upload an image for every cast member.",
      });
      return;
    }

    setSubmitting(true);
    setMsg({ type: "", text: "" });
    try {
      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("description", form.description.trim());
      fd.append("language", form.language);
      fd.append("genre", form.genre);
      fd.append("durationMinutes", form.durationMinutes);
      if (form.releaseDate) fd.append("releaseDate", form.releaseDate);
      if (form.trailerUrl.trim()) fd.append("trailerUrl", form.trailerUrl.trim());
      if (posterFile) fd.append("poster", posterFile);
      if (trailerFile) fd.append("trailer", trailerFile);

      const castMeta = castList.map((c) => ({
        actorName: c.actorName.trim(),
        characterName: c.characterName.trim(),
        hasFile: Boolean(c.imageFile),
      }));
      fd.append("cast", JSON.stringify(castMeta));
      for (const c of castList) {
        if (c.imageFile) fd.append("castImages", c.imageFile);
      }

      const res = await createMovie(fd);
      setMsg({
        type: "success",
        text: res.message || "Movie created and uploaded to Cloudinary!",
      });
      setForm(INITIAL_FORM);
      setPosterFile(null);
      setTrailerFile(null);
      setCastList([
        { actorName: "", characterName: "", imageFile: null, previewUrl: "" },
      ]);
      setReloadTick((t) => t + 1);
    } catch (err) {
      setMsg({
        type: "error",
        text: err?.response?.data?.message || "Failed to create movie",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#AF734A]">
          Management — Create Movie (Cloudinary)
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#3B271D]">
          Create Movie, Trailer & Cast
        </h1>
        <p className="mt-1 text-sm text-[#7A5A44]">
          Upload movie poster, trailer video, and cast member portraits with
          their character names directly to Cloudinary.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-[#C0A891]/70 bg-[#FFFAF1] p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-[#AF734A]" />
            <h2 className="font-serif text-xl font-bold text-[#3B271D]">
              New Movie Details
            </h2>
          </div>

          {msg.text && (
            <div
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold ${
                msg.type === "success"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {msg.text}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-[#3B271D]">
              Movie Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Dhurandhar"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#3B271D]">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Short movie synopsis..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Language
              </label>
              <input
                type="text"
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Genre
              </label>
              <input
                type="text"
                value={form.genre}
                onChange={(e) => setForm({ ...form, genre: e.target.value })}
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Duration (mins)
              </label>
              <input
                type="number"
                min="15"
                value={form.durationMinutes}
                onChange={(e) =>
                  setForm({ ...form, durationMinutes: e.target.value })
                }
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Release Date
              </label>
              <input
                type="date"
                value={form.releaseDate}
                onChange={(e) =>
                  setForm({ ...form, releaseDate: e.target.value })
                }
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Poster Upload */}
          <div className="rounded-xl border border-[#C0A891]/70 bg-white p-3 space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#3B271D]">
              <ImagePlus className="h-4 w-4 text-[#AF734A]" /> Movie Poster
              (Cloudinary)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPosterFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-[#7A5A44]"
            />
          </div>

          {/* Trailer Upload */}
          <div className="rounded-xl border border-[#C0A891]/70 bg-white p-3 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#3B271D]">
              <Video className="h-4 w-4 text-[#AF734A]" /> Movie Trailer Video
              (Cloudinary) *
            </label>
            <input
              type="file"
              accept="video/*"
              onChange={(e) => setTrailerFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-[#7A5A44]"
            />
            <input
              type="url"
              placeholder="Or paste Trailer Video URL (optional)"
              value={form.trailerUrl}
              onChange={(e) => setForm({ ...form, trailerUrl: e.target.value })}
              className="w-full rounded-lg border border-[#C0A891]/60 bg-[#FFFAF1] px-3 py-1.5 text-xs"
            />
          </div>

          {/* Cast & Characters */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#3B271D]">
                <Users className="h-4 w-4 text-[#AF734A]" /> Cast & Characters *
              </label>
              <button
                type="button"
                onClick={addCastMember}
                className="inline-flex items-center gap-1 rounded-lg bg-[#EFE0BB] px-2.5 py-1 text-xs font-bold text-[#3B271D]"
              >
                <Plus className="h-3.5 w-3.5" /> Add Cast
              </button>
            </div>

            {castList.map((member, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#C0A891]/70 bg-white p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#7A5A44]">
                    Cast #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCastMember(idx)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Actor Name *"
                    value={member.actorName}
                    onChange={(e) =>
                      updateCastField(idx, "actorName", e.target.value)
                    }
                    className="rounded-lg border border-[#C0A891] px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Character Name *"
                    value={member.characterName}
                    onChange={(e) =>
                      updateCastField(idx, "characterName", e.target.value)
                    }
                    className="rounded-lg border border-[#C0A891] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="flex items-center gap-3">
                  {member.previewUrl && (
                    <img
                      src={member.previewUrl}
                      alt="Cast preview"
                      className="h-10 w-10 rounded-full object-cover border border-[#C0A891]"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={(e) =>
                      handleCastImage(idx, e.target.files?.[0] || null)
                    }
                    className="w-full text-xs text-[#7A5A44]"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7A5A44] px-4 py-2.5 text-sm font-bold text-[#FFFAF1] hover:bg-[#AF734A] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Uploading to
                Cloudinary...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" /> Create Movie
              </>
            )}
          </button>
        </form>

        {/* Right: Created Movies with Trailer Player & Cast */}
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-serif text-xl font-bold text-[#3B271D]">
            Created Movies ({movies.length})
          </h2>

          {loading ? (
            <div className="flex justify-center py-12 text-sm text-[#7A5A44]">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading...
            </div>
          ) : movies.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C0A891] p-10 text-center text-sm text-[#7A5A44]">
              No movies created yet. Upload a trailer and cast on the left!
            </div>
          ) : (
            movies.map((m) => (
              <div
                key={m._id}
                className="rounded-2xl border border-[#C0A891]/70 bg-white p-5 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {m.posterUrl && (
                      <img
                        src={m.posterUrl}
                        alt={m.title}
                        className="h-16 w-12 rounded-lg object-cover border border-[#C0A891]"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-lg font-bold text-[#3B271D]">
                          {m.title}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            m.isRunning !== false
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {m.isRunning !== false ? "RUNNING" : "DISCONTINUED"}
                        </span>
                      </div>
                      <p className="text-xs text-[#7A5A44]">
                        {(m.language || []).join(", ")} ·{" "}
                        {(m.genre || []).join(", ")} · {m.durationMinutes} mins
                      </p>
                      {m.description && (
                        <p className="mt-1 text-xs text-[#7A5A44]">
                          {m.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleMovieStatus(m._id, {
                          isRunning: m.isRunning === false,
                        });
                        setReloadTick((t) => t + 1);
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                        m.isRunning !== false
                          ? "border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                          : "border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                      }`}
                    >
                      {m.isRunning !== false ? "Discontinue" : "Resume"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteMovie(m._id);
                        setReloadTick((t) => t + 1);
                      }}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Trailer Video Player */}
                {m.trailerUrl && (
                  <div className="overflow-hidden rounded-xl border border-[#C0A891]/60 bg-black">
                    <video
                      src={m.trailerUrl}
                      controls
                      preload="metadata"
                      className="max-h-64 w-full"
                    />
                  </div>
                )}

                {/* Cast & Characters */}
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#3B271D]">
                    <Clapperboard className="h-3.5 w-3.5 text-[#AF734A]" /> Cast
                    & Characters
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {(m.cast || []).map((c, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 rounded-xl border border-[#C0A891]/50 bg-[#FFFAF1] p-2"
                      >
                        <img
                          src={c.imageUrl}
                          alt={c.actorName}
                          className="h-11 w-11 rounded-full object-cover border border-[#C0A891]"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#3B271D]">
                            {c.actorName}
                          </p>
                          <p className="truncate text-[11px] text-[#7A5A44]">
                            as {c.characterName}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
