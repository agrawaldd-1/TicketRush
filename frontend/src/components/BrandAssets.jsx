import React from "react";

/**
 * Geometric TR interlocking monogram + TicketRush logo in the warm brown/ochre palette
 */
export function TicketRushLogo({ size = 34, showWordmark = true }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="TicketRush Logo"
      >
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="12"
          fill="#EFE0BB"
          stroke="#C0A891"
          strokeWidth="1.5"
        />
        <path
          d="M11 14H28L25.5 19H19.5L16.5 34H11.5L14.5 19H9L11 14Z"
          fill="#3B271D"
        />
        <path d="M9 22.5H15.5L14.7 26.2H8.2L9 22.5Z" fill="#C7934E" />
        <path
          d="M23.5 19H33.5C37.2 19 39.5 21.1 38.8 24.4C38.2 27.1 36.1 28.6 33.4 29.1L37.4 34H31.8L28.4 29.4H25.7L24.7 34H20.2L23.5 19ZM26.5 25.6H31.3C33.1 25.6 34.1 24.8 34.4 23.6C34.6 22.5 33.8 21.9 32.1 21.9H27.3L26.5 25.6Z"
          fill="#AF734A"
        />
      </svg>
      {showWordmark && (
        <span className="font-display text-xl font-bold leading-none tracking-tight text-tr-brown">
          Ticket<span className="text-tr-ochre">Rush</span>
        </span>
      )}
    </div>
  );
}

/**
 * Curated warm-toned event & movie poster artwork (supports both landscape hero and 2:3 vertical posters)
 */
export function EventArtwork({ artType = "concert", title = "", compact = false, portrait = false }) {
  const palettes = {
    elevate: { bg1: "#3B271D", bg2: "#7A5A44", accent: "#C7934E", glow: "#EFE0BB" },
    eetha: { bg1: "#4B251B", bg2: "#985A34", accent: "#C7934E", glow: "#EFE0BB" },
    avengers: { bg1: "#231B16", bg2: "#4E5A46", accent: "#C7934E", glow: "#EFE0BB" },
    maatrubhumi: { bg1: "#2A1F1A", bg2: "#6F5342", accent: "#AF734A", glow: "#EFE0BB" },
    ramayana: { bg1: "#3B1E12", bg2: "#A55628", accent: "#EFE0BB", glow: "#C7934E" },
    lokparlok: { bg1: "#4B2E1B", bg2: "#AF734A", accent: "#EFE0BB", glow: "#FFFAF1" },
    cinema: { bg1: "#2A1B14", bg2: "#5B3D2E", accent: "#AF734A", glow: "#EFE0BB" },
    concert: { bg1: "#3B271D", bg2: "#8E5734", accent: "#C7934E", glow: "#EFE0BB" },
    theatre: { bg1: "#4B251B", bg2: "#7A5A44", accent: "#EFE0BB", glow: "#C7934E" },
    comedy: { bg1: "#3B271D", bg2: "#AF734A", accent: "#FFFAF1", glow: "#EFE0BB" },
    sports: { bg1: "#2F2018", bg2: "#6F4E37", accent: "#C7934E", glow: "#EFE0BB" },
    jazz: { bg1: "#332219", bg2: "#7C563E", accent: "#C7934E", glow: "#EFE0BB" },
  };

  const p = palettes[artType] || palettes.concert;
  const uid = `art-${artType}-${compact ? "c" : "f"}-${portrait ? "p" : "l"}`;
  const w = portrait ? 400 : 600;
  const h = portrait ? 560 : 340;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="xMidYMid slice"
      className="block h-full w-full"
      aria-label={title}
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p.bg1} />
          <stop offset="58%" stopColor={p.bg2} />
          <stop offset="100%" stopColor={p.accent} />
        </linearGradient>
        <radialGradient id={`${uid}-spot`} cx="55%" cy="32%" r="62%">
          <stop offset="0%" stopColor={p.glow} stopOpacity="0.44" />
          <stop offset="55%" stopColor={p.accent} stopOpacity="0.16" />
          <stop offset="100%" stopColor={p.bg1} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={w} height={h} fill={`url(#${uid}-bg)`} />
      <rect width={w} height={h} fill={`url(#${uid}-spot)`} />

      {/* Ornate vertical poster motifs */}
      {portrait ? (
        <g>
          {/* Decorative poster arch & spotlight */}
          <path
            d={`M38 ${h - 40} V140 C38 66 ${w - 38} 66 ${w - 38} 140 V${h - 40}`}
            fill="none"
            stroke="#EFE0BB"
            strokeOpacity="0.28"
            strokeWidth="2"
          />
          <circle cx={w / 2} cy={h * 0.36} r="105" fill={p.glow} opacity="0.14" />
          <circle
            cx={w / 2}
            cy={h * 0.36}
            r="74"
            stroke={p.accent}
            strokeOpacity="0.45"
            strokeWidth="2"
            fill="none"
          />
          {/* Heroic silhouette composition */}
          {(artType === "eetha" || artType === "ramayana" || artType === "lokparlok") && (
            <g>
              <circle cx={w / 2} cy={h * 0.33} r="32" fill="#EFE0BB" opacity="0.88" />
              <path
                d={`M${w / 2 - 58} ${h * 0.72} C${w / 2 - 50} ${h * 0.48} ${w / 2 - 28} ${h * 0.42} ${w / 2} ${h * 0.42} C${w / 2 + 28} ${h * 0.42} ${w / 2 + 50} ${h * 0.48} ${w / 2 + 58} ${h * 0.72} Z`}
                fill="#24160F"
                opacity="0.88"
              />
              <circle cx={w / 2 - 75} cy={h * 0.46} r="18" fill="#C7934E" opacity="0.6" />
              <circle cx={w / 2 + 75} cy={h * 0.46} r="18" fill="#C7934E" opacity="0.6" />
            </g>
          )}
          {(artType === "avengers" || artType === "maatrubhumi" || artType === "cinema") && (
            <g>
              <polygon
                points={`${w / 2},72 ${w / 2 + 86},210 ${w / 2},348 ${w / 2 - 86},210`}
                fill="none"
                stroke="#EFE0BB"
                strokeOpacity="0.28"
                strokeWidth="2"
              />
              <circle cx={w / 2} cy={h * 0.34} r="34" fill="#EFE0BB" opacity="0.82" />
              <path
                d={`M${w / 2 - 74} ${h * 0.75} C${w / 2 - 64} ${h * 0.49} ${w / 2 - 36} ${h * 0.44} ${w / 2} ${h * 0.44} C${w / 2 + 36} ${h * 0.44} ${w / 2 + 64} ${h * 0.49} ${w / 2 + 74} ${h * 0.75} Z`}
                fill="#1D1410"
                opacity="0.92"
              />
            </g>
          )}
          {artType !== "eetha" &&
            artType !== "ramayana" &&
            artType !== "lokparlok" &&
            artType !== "avengers" &&
            artType !== "maatrubhumi" &&
            artType !== "cinema" && (
              <g>
                <circle cx={w / 2} cy={h * 0.36} r="28" fill="#FFFAF1" opacity="0.85" />
                <path
                  d={`M${w / 2 - 52} ${h * 0.72} C${w / 2 - 44} ${h * 0.49} ${w / 2 - 24} ${h * 0.44} ${w / 2} ${h * 0.44} C${w / 2 + 24} ${h * 0.44} ${w / 2 + 44} ${h * 0.49} ${w / 2 + 52} ${h * 0.72} Z`}
                  fill="#24160F"
                  opacity="0.88"
                />
              </g>
            )}
          {/* Bottom title gradient pad */}
          <rect
            x="0"
            y={h * 0.56}
            width={w}
            height={h * 0.44}
            fill="url(#posterFade)"
            opacity="0.7"
          />
        </g>
      ) : (
        <g opacity="0.92">
          <polygon points="120,0 240,340 60,340" fill="#EFE0BB" opacity="0.08" />
          <polygon points="460,0 560,340 310,340" fill="#FFFAF1" opacity="0.1" />
          <circle cx="430" cy="145" r="95" stroke="#EFE0BB" strokeOpacity="0.22" strokeWidth="1.5" fill="none" />
          <circle cx="430" cy="145" r="65" stroke="#C7934E" strokeOpacity="0.35" strokeWidth="2" fill="none" />
          <circle cx="430" cy="128" r="14" fill="#FFFAF1" opacity="0.88" />
          <path
            d="M412 188C414 158 422 146 430 146C438 146 446 158 448 188L458 265H402L412 188Z"
            fill="#3B271D"
            opacity="0.9"
          />
          <path
            d="M0 305 Q40 278 75 302 T150 296 T225 304 T300 294 T375 302 T450 295 T525 302 T600 295 L600 340 L0 340 Z"
            fill="#24160F"
            opacity="0.82"
          />
        </g>
      )}
    </svg>
  );
}

/**
 * Deterministic scannable-style SVG QR Code matrix for E-Tickets
 */
export function TicketQRCode({ value = "TR-90482", size = 104 }) {
  const gridSize = 15;
  const seed = value.split("").reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 3), 17);

  const isFinder = (r, c) => {
    const inTL = r < 5 && c < 5;
    const inTR = r < 5 && c >= gridSize - 5;
    const inBL = r >= gridSize - 5 && c < 5;
    if (inTL || inTR || inBL) {
      const lr = r >= gridSize - 5 ? r - (gridSize - 5) : r;
      const lc = c >= gridSize - 5 ? c - (gridSize - 5) : c;
      if (lr === 0 || lr === 4 || lc === 0 || lc === 4) return true;
      if (lr === 2 && lc === 2) return true;
      return false;
    }
    return null;
  };

  const cells = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const finder = isFinder(r, c);
      let filled = false;
      if (finder !== null) {
        filled = finder;
      } else {
        const val = (seed * (r + 5) * (c + 7) + r * 31 + c * 17) % 11;
        filled = val < 5;
      }
      if (filled) {
        cells.push(<rect key={`${r}-${c}`} x={c} y={r} width="0.88" height="0.88" rx="0.15" fill="#3B271D" />);
      }
    }
  }

  return (
    <div className="inline-flex rounded-xl border border-tr-tan bg-tr-white p-2">
      <svg width={size} height={size} viewBox={`0 0 ${gridSize} ${gridSize}`} aria-label={`QR Code ${value}`}>
        {cells}
      </svg>
    </div>
  );
}
