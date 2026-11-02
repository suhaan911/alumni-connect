import { useId } from "react";

export default function Logo({ size = 34, sub }) {
  const id = "lg" + useId().replace(/:/g, "");
  const stroke = `url(#${id})`;
  return (
    <div className="brand">
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#4f8cff" />
            <stop offset="1" stopColor="#c05cf0" />
          </linearGradient>
        </defs>
        <circle cx="9" cy="13" r="4.5" fill={stroke} />
        <circle cx="24" cy="8" r="4.5" fill={stroke} />
        <circle cx="39" cy="13" r="4.5" fill={stroke} />
        <path d="M5 41 L14 22" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
        <path d="M17 41 L24 27 L31 41" stroke={stroke} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M34 22 L43 41" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
      </svg>
      <div className="brand-text">
        <span className="brand-name">Alumni <b>Connect</b></span>
        {sub && <small>{sub}</small>}
      </div>
    </div>
  );
}