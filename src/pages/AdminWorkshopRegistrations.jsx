import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import "../styles/AdminWorkshopRegistrations.css";

const XMAS = "Christmas Day Fun Activities";
const SPM = "SPM Arts Workshop";

// Christmas date follows the venue
const dateOf = (r) => {
  if (eventOf(r) !== XMAS || !r.location || r.location === "-") return "";
  if (r.location.includes("Menglembu")) return "20 Dec 2026";
  return r.location.includes("Slim River") ? "12 Dec 2026" : "13 Dec 2026";
};

// Rows without an event name are old SPM sign-ups
const eventOf = (r) => r.event || SPM;
const unique = (list) => [...new Set(list.filter(Boolean))].sort();

// 0123456789 -> 60123456789 for wa.me links
const toWhatsAppLink = (num) => {
  let digits = String(num || "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "6" + digits;
  return `https://wa.me/${digits}`;
};

const formatDate = (iso) =>
  new Date(iso).toLocaleString("en-MY", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function AdminWorkshopRegistrations() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [slotFilter, setSlotFilter] = useState("all");
  const [eventFilter, setEventFilter] = useState(XMAS);
  const [venueFilter, setVenueFilter] = useState("all");

  const fetchRows = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("spm_workshop_registrations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setError("Could not load registrations. Check the admin read policy in Supabase.");
    } else {
      setRows(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRows();
  }, []);

  const eventRows = useMemo(
    () => rows.filter((r) => eventFilter === "all" || eventOf(r) === eventFilter),
    [rows, eventFilter]
  );
  const events = unique([XMAS, SPM, ...rows.map(eventOf)]);
  const slots = unique(eventRows.map((r) => r.time_slot)).filter((v) => v !== "-");
  const venues = unique(eventRows.map((r) => r.location)).filter((v) => v !== "-");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return eventRows.filter((r) => {
      const matchSlot = slotFilter === "all" || r.time_slot === slotFilter;
      const matchVenue = venueFilter === "all" || r.location === venueFilter;
      const matchSearch =
        !q ||
        [r.student_name, r.parent_name, r.school_name, r.email, r.city, r.state, r.whatsapp, r.location]
          .join(" ")
          .toLowerCase()
          .includes(q);
      return matchSlot && matchVenue && matchSearch;
    });
  }, [eventRows, search, slotFilter, venueFilter]);

  const changeEvent = (value) => {
    setEventFilter(value);
    setSlotFilter("all");
    setVenueFilter("all");
  };

  // Head count for each venue + time combination
  const sessionCount = (venue, slot) =>
    eventRows.filter((r) => r.location === venue && r.time_slot === slot).length;

  const exportCsv = () => {
    const headers = [
      "Event", "Child Name", "Parent Name", "Age", "School", "Email", "City",
      "State", "WhatsApp", "Event Date", "Venue", "Time Slot", "Programme", "Subjects", "Total (RM)", "Registered At",
    ];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = filtered.map((r) =>
      [
        eventOf(r), r.student_name, r.parent_name, r.age, r.school_name, r.email, r.city,
        r.state, r.whatsapp, dateOf(r), r.location, r.time_slot, r.programmes, r.subjects, r.total_amount, formatDate(r.created_at),
      ].map(esc).join(",")
    );
    const csv = [headers.map(esc).join(","), ...lines].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "workshop-registrations.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="wr-page">
      <div className="wr-header">
        <div>
          <h1>Workshop Registrations</h1>
          <p>View everyone who registered through the website.</p>
        </div>
        <div className="wr-actions">
          <button className="wr-btn ghost" onClick={fetchRows}>↻ Refresh</button>
          <button className="wr-btn" onClick={exportCsv} disabled={!filtered.length}>
            ⬇ Export CSV
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="wr-stats">
        <div className="wr-stat total">
          <span className="wr-stat-num">{eventRows.length}</span>
          <span className="wr-stat-label">Total Registrations</span>
        </div>
        {venues.flatMap((venue) =>
          slots.map((slot) => (
            <div className="wr-stat" key={`${venue}-${slot}`}>
              <span className="wr-stat-num">{sessionCount(venue, slot)}</span>
              <span className="wr-stat-label">📍 {venue}<br />🕒 {slot}</span>
            </div>
          ))
        )}
      </div>

      {/* Filters */}
      <div className="wr-filters">
        <input
          type="text"
          placeholder="Search child, parent, school, email, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={eventFilter} onChange={(e) => changeEvent(e.target.value)}>
          <option value="all">All events</option>
          {events.map((ev) => (
            <option key={ev} value={ev}>{ev}</option>
          ))}
        </select>
        <select value={venueFilter} onChange={(e) => setVenueFilter(e.target.value)}>
          <option value="all">All venues</option>
          {venues.map((v) => (
            <option key={v} value={v}>{v}</option>
          ))}
        </select>
        <select value={slotFilter} onChange={(e) => setSlotFilter(e.target.value)}>
          <option value="all">All time slots</option>
          {slots.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {error && <div className="wr-error">{error}</div>}

      {/* Table (becomes stacked cards on mobile) */}
      <div className="wr-table-wrap">
        {loading ? (
          <div className="wr-empty">Loading registrations...</div>
        ) : filtered.length === 0 ? (
          <div className="wr-empty">No registrations found.</div>
        ) : (
          <table className="wr-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Child</th>
                <th>Parent</th>
                <th>Age</th>
                <th>School</th>
                <th>Email</th>
                <th>From</th>
                <th>WhatsApp</th>
                <th>Event Date</th>
                <th>Venue</th>
                <th>Time Slot</th>
                <th>Event</th>
                <th>Programme</th>
                <th>Subjects</th>
                <th>Total (RM)</th>
                <th>Registered</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id}>
                  <td data-label="#">{i + 1}</td>
                  <td data-label="Child" className="wr-name">{r.student_name}</td>
                  <td data-label="Parent">{r.parent_name || "-"}</td>
                  <td data-label="Age">{r.age}</td>
                  <td data-label="School">{r.school_name}</td>
                  <td data-label="Email">
                    <a href={`mailto:${r.email}`}>{r.email}</a>
                  </td>
                  <td data-label="From">{r.city}, {r.state}</td>
                  <td data-label="WhatsApp">
                    <a
                      className="wr-wa"
                      href={toWhatsAppLink(r.whatsapp)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      💬 {r.whatsapp}
                    </a>
                  </td>
                  <td data-label="Event Date">{dateOf(r) || "-"}</td>
                  <td data-label="Venue">{r.location || "-"}</td>
                  <td data-label="Time Slot"><span className="wr-slot">{r.time_slot}</span></td>
                  <td data-label="Event">{eventOf(r)}</td>
                  <td data-label="Programme">{r.programmes || "-"}</td>
                  <td data-label="Subjects">{r.subjects || "-"}</td>
                  <td data-label="Total (RM)">{r.total_amount ?? "-"}</td>
                  <td data-label="Registered" className="wr-date">{formatDate(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminWorkshopRegistrations;