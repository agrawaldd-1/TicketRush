import React from "react";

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
