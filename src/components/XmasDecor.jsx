import { useState } from "react";
import "../styles/XmasDecor.css";

// Decorations switch off by themselves after Christmas
const ENDS_AT = new Date("2026-12-26T00:00:00+08:00");

const ICONS = {
  tree: (
    <>
      <path d="M32 10 20 27h6L15 41h7L11 53h42L42 41h7L38 27h6Z" fill="#22c55e" stroke="#14532d" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="28" y="53" width="8" height="7" rx="1.5" fill="#92400e" />
      <path d="m32 2 2.4 5 5.4.7-4 3.7 1 5.3-4.8-2.6-4.8 2.6 1-5.3-4-3.7 5.4-.7Z" fill="#fde047" />
      <circle cx="27" cy="34" r="3" fill="#ef4444" />
      <circle cx="38" cy="45" r="3" fill="#60a5fa" />
      <circle cx="24" cy="47" r="3" fill="#fde047" />
    </>
  ),
  gift: (
    <>
      <rect x="11" y="28" width="42" height="30" rx="4" fill="#dc2626" />
      <rect x="7" y="19" width="50" height="12" rx="3" fill="#ef4444" />
      <rect x="28" y="19" width="8" height="39" fill="#fcd34d" />
      <path d="M32 19C24 3 10 9 18 18Zm0 0C40 3 54 9 46 18Z" fill="#fde68a" stroke="#d97706" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  snowman: (
    <>
      <circle cx="32" cy="45" r="16" fill="#fff" stroke="#bfdbfe" strokeWidth="1.5" />
      <circle cx="32" cy="22" r="11" fill="#fff" stroke="#bfdbfe" strokeWidth="1.5" />
      <path d="M22 14h20M25 14V3h14v11" fill="#1f2937" stroke="#1f2937" strokeWidth="3" strokeLinejoin="round" />
      <rect x="21" y="30" width="22" height="6" rx="3" fill="#dc2626" />
      <circle cx="28" cy="20" r="1.8" fill="#111827" />
      <circle cx="36" cy="20" r="1.8" fill="#111827" />
      <path d="m32 23 11 3-11 2Z" fill="#f97316" />
      <circle cx="32" cy="43" r="2" fill="#111827" />
      <circle cx="32" cy="51" r="2" fill="#111827" />
    </>
  ),
  bell: (
    <>
      <path d="M32 8c-12 0-16 10-16 22 0 10-5 14-7 17h46c-2-3-7-7-7-17 0-12-4-22-16-22Z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="32" cy="54" r="6" fill="#b45309" />
      <path d="M24 20c-2 5-2 12-3 18" fill="none" stroke="#fef3c7" strokeWidth="4" strokeLinecap="round" />
      <path d="M32 10c-8-9-19-4-12 2Zm0 0c8-9 19-4 12 2Z" fill="#dc2626" />
    </>
  ),
};

const REACTIONS = { tree: "✨", gift: "🎉", snowman: "❄️", bell: "🎵" };

function FestiveIcon({ name, label }) {
  const [clicks, setClicks] = useState(0);

  return (
    <button
      type="button"
      className="xmas-icon"
      aria-label={label}
      onClick={() => setClicks((c) => c + 1)}
    >
      {/* The key restarts the animation on every click */}
      <span key={clicks} className={`xmas-icon-face ${clicks ? `react-${name}` : ""}`}>
        <svg viewBox="0 0 64 64" aria-hidden="true">{ICONS[name]}</svg>
      </span>
      {clicks > 0 && (
        <span key={`burst-${clicks}`} className="xmas-burst" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} style={{ "--x": `${(i - 2.5) * 22}px`, "--y": `${-60 - (i % 3) * 20}px` }}>
              {REACTIONS[name]}
            </i>
          ))}
        </span>
      )}
    </button>
  );
}

function XmasDecor() {
  if (new Date() >= ENDS_AT) return null;

  return (
    <div className="hero-xmas">
      <div className="hero-xmas-lights" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => <span key={i} />)}
      </div>

      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="hero-xmas-flake"
          style={{
            left: `${(i * 37) % 100}%`,
            fontSize: `${12 + (i % 4) * 4}px`,
            animationDuration: `${9 + (i % 6) * 2}s`,
            animationDelay: `-${(i * 1.7) % 15}s`,
          }}
        >
          ❄
        </span>
      ))}

      <div className="hero-xmas-corner left">
        <FestiveIcon name="tree" label="Christmas tree" />
        <FestiveIcon name="gift" label="Gift" />
      </div>
      <div className="hero-xmas-corner right">
        <FestiveIcon name="snowman" label="Snowman" />
        <FestiveIcon name="bell" label="Bell" />
      </div>
    </div>
  );
}

export default XmasDecor;