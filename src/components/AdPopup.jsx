import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import poster from "../assets/images/christmas-poster.jpg";
import "../styles/AdPopup.css";

const SEEN_KEY = "xmasPopupSeen";
// The popup stops showing after the last session (13 Dec, 3 p.m. Malaysia time)
const ENDS_AT = new Date("2026-12-13T15:00:00+08:00");

// Browser storage can be blocked, so wrap it
const wasSeen = () => {
  try { return sessionStorage.getItem(SEEN_KEY) === "1"; } catch { return false; }
};
const markSeen = () => {
  try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* ignore */ }
};

function AdPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (new Date() > ENDS_AT || wasSeen()) return;
    const timer = setTimeout(() => setOpen(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const close = () => {
    markSeen();
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => e.key === "Escape" && close();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="ad-overlay" onClick={close}>
      <div
        className="ad-box"
        role="dialog"
        aria-modal="true"
        aria-label="Christmas Art Workshop"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="ad-close" onClick={close} aria-label="Close">×</button>
        <Link to="/christmas-art-workshop" onClick={close}>
          <img
            className="ad-poster"
            src={poster}
            alt="Christmas Art Workshop, 12 and 13 December 2026, Perak, ages 4 to 18, RM59"
          />
        </Link>
        <Link to="/christmas-art-workshop" className="ad-apply" onClick={close}>
          🎄 Apply Now
        </Link>
      </div>
    </div>,
    document.body
  );
}

export default AdPopup;