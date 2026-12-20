import React from "react";
import { MapPin, X } from "lucide-react";

export default function CityPickerModal({
  isOpen,
  cities = [],
  selectedCity,
  onSelectCity,
  onClose,
  allowClose = false,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#C0A891] bg-[#FFFAF1] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#C0A891]/50 bg-[#EFE0BB]/50 px-5 py-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-[#AF734A]" />
            <div>
              <h2 className="font-serif text-lg font-bold text-[#3B271D]">
                Select Your City
              </h2>
              <p className="text-xs text-[#7A5A44]">
                See movies & events happening near you
              </p>
            </div>
          </div>
          {allowClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-[#7A5A44] hover:bg-[#EFE0BB]"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="p-5 space-y-3">
          {cities.length === 0 ? (
            <p className="text-center text-xs text-[#7A5A44]">
              Loading available cities...
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {cities.map((c) => {
                const active = selectedCity === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onSelectCity(c)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-bold capitalize transition ${
                      active
                        ? "border-[#7A5A44] bg-[#7A5A44] text-[#FFFAF1]"
                        : "border-[#C0A891] bg-white text-[#3B271D] hover:border-[#AF734A] hover:bg-[#EFE0BB]/40"
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    {c}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
