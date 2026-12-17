import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase.js";
import "../styles/SpmWorkshop.css";
import "../styles/ChristmasWorkshop.css";

const EVENT_NAME = "Christmas Day Fun Activities";
const PAST_DATES = ["Saturday, 12 December 2026", "Sunday, 13 December 2026"]; // workshops done
const OPEN_DATE = "Sunday, 20 December 2026";
const OPEN_TIME = "4:00 p.m. - 7:00 p.m.";
const OPEN_LOCATION = "25A, Susuran Menglembu, PUSAT PERDAGANGAN MENGLEMBU, 31450 Menglembu, Perak";

const WHATSAPP_NUMBER = "60122451679"; // RJ Arts Academy WhatsApp (country code + number, no + or leading 0)

const ART_PRICE = 59;
const SUBJECT_PRICE = 40; // per subject when not taking the package
const PACKAGE_PRICE = 149; // all 5 subjects (normal price RM200)
const SUBJECTS = [
  { name: "Bahasa Melayu (BM)", icon: "📖" },
  { name: "English (BI)", icon: "🇬🇧" },
  { name: "Mathematics", icon: "➗" },
  { name: "Science", icon: "🔬" },
  { name: "Tamil", icon: "அ" },
];

const ACADEMIC_SESSIONS = [
  { name: "Morning", time: "10:30 a.m. - 11:30 a.m." },
  { name: "Afternoon", time: "12:00 p.m. - 1:00 p.m." },
  { name: "Evening", time: "2:00 p.m. - 3:00 p.m." },
];
const ACADEMIC_LOCATIONS = [
  { name: "Klebang", address: "7a, Lengkok Klebang Putra, 31200 Chemor, Perak" },
  { name: "Slim River", address: "ASTROLOGY 98 SDN BHD, Slim River, Perak" },
];

// Slim River: one weekday evening class per subject, 7:00 - 8:00 p.m.
const WEEKDAY_TIME = "7:00 p.m. - 8:00 p.m.";
const WEEKDAY_BY_SUBJECT = {
  "Bahasa Melayu (BM)": "Monday",
  "Mathematics": "Tuesday",
  "English (BI)": "Wednesday",
  "Science": "Thursday",
  "Tamil": "Friday",
};

const STATES = [
  "Johor", "Kedah", "Kelantan", "Melaka", "Negeri Sembilan", "Pahang",
  "Perak", "Perlis", "Pulau Pinang", "Sabah", "Sarawak", "Selangor",
  "Terengganu", "Kuala Lumpur", "Labuan", "Putrajaya",
];

const initialForm = {
  studentName: "",
  parentName: "",
  age: "",
  schoolName: "",
  email: "",
  city: "",
  state: "Perak",
  whatsapp: "",
  date: OPEN_DATE,
  timeSlot: OPEN_TIME,
};

// Purely decorative, hidden from screen readers
function Lights() {
  return (
    <div className="xmas-lights" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => <span key={i} />)}
    </div>
  );
}

function Snow() {
  return (
    <div className="xmas-snow" aria-hidden="true">
      {Array.from({ length: 30 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            fontSize: `${12 + (i % 4) * 4}px`,
            animationDuration: `${8 + (i % 6) * 2}s`,
            animationDelay: `-${(i * 1.7) % 14}s`,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
}

function ChristmasWorkshopRegistration() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [wantArt, setWantArt] = useState(true);
  const [wantAcademic, setWantAcademic] = useState(false);
  const [academicMode, setAcademicMode] = useState("package"); // "package" | "single"
  const [subjects, setSubjects] = useState([]);
  const [academicSession, setAcademicSession] = useState("");
  const [academicLocation, setAcademicLocation] = useState("");

  const toggleSubject = (name) => {
    setSubjects((list) => (list.includes(name) ? list.filter((s) => s !== name) : [...list, name]));
    setErrors((er) => ({ ...er, subjects: "", programme: "" }));
  };

  const academicCost = !wantAcademic
    ? 0
    : academicMode === "package"
      ? PACKAGE_PRICE
      : subjects.length * SUBJECT_PRICE;
  const total = (wantArt ? ART_PRICE : 0) + academicCost;
  const allFiveSingles = wantAcademic && academicMode === "single" && subjects.length === SUBJECTS.length;

  const chosenSubjects = !wantAcademic
    ? []
    : academicMode === "package"
      ? SUBJECTS.map((x) => x.name)
      : SUBJECTS.map((x) => x.name).filter((n) => subjects.includes(n));
  const isSlimRiver = academicLocation.startsWith("Slim River");
  const isKlebang = academicLocation.startsWith("Klebang");
  const sessionText = !wantAcademic
    ? null
    : isSlimRiver
      ? `${chosenSubjects.map((n) => `${WEEKDAY_BY_SUBJECT[n]} ${n}`).join(", ")} (${WEEKDAY_TIME})`
      : `Every Sunday, ${academicSession}`;

  const programmeText = [
    wantArt && "Art Workshop",
    wantAcademic && (academicMode === "package" ? "Academic Package (5 subjects)" : "Academic Subjects"),
  ].filter(Boolean).join(" + ");
  const subjectText = !wantAcademic
    ? "-"
    : academicMode === "package"
      ? SUBJECTS.map((s) => s.name).join(", ")
      : subjects.join(", ");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
  };

  const validate = () => {
    const er = {};
    if (!form.studentName.trim()) er.studentName = "Please enter the child's name.";
    if (!form.parentName.trim()) er.parentName = "Please enter the parent's name.";
    const age = Number(form.age);
    if (!form.age) er.age = "Please enter the age.";
    else if (!Number.isInteger(age) || age < 4 || age > 18) er.age = "Age must be between 4 and 18.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = "Please enter a valid email.";
    if (!form.city.trim()) er.city = "Please enter your city.";
    if (!form.state) er.state = "Please select your state.";
    if (!/^\+?[0-9\s-]{9,15}$/.test(form.whatsapp.trim()))
      er.whatsapp = "Please enter a valid WhatsApp number (e.g. 0123456789).";
    if (!wantArt && !wantAcademic) er.programme = "Please choose at least one programme.";
    if (wantAcademic && isKlebang && !academicSession) er.academicSession = "Please choose a Sunday session for the academic classes.";
    if (wantAcademic && !academicLocation) er.academicLocation = "Please choose a location for the academic classes.";
    if (wantAcademic && academicMode === "single" && subjects.length === 0)
      er.subjects = "Please choose at least one subject.";
    return er;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    const er = validate();
    setErrors(er);
    const firstError = Object.keys(er)[0];
    if (firstError) {
      // Jump to the first field that needs fixing
      const input = e.target.querySelector(`[name="${firstError}"]`);
      input?.scrollIntoView({ behavior: "smooth", block: "center" });
      input?.focus({ preventScroll: true });
      return;
    }

    setSubmitting(true);
    try {
      // No .select() here on purpose: visitors only have INSERT permission (RLS).
      const { error } = await supabase.from("spm_workshop_registrations").insert({
        event: EVENT_NAME,
        student_name: form.studentName.trim(),
        parent_name: form.parentName.trim(),
        age: Number(form.age),
        school_name: form.schoolName.trim() || "-",
        email: form.email.trim(),
        city: form.city.trim(),
        state: form.state,
        whatsapp: form.whatsapp.trim(),
        location: wantArt ? OPEN_LOCATION : "-",
        time_slot: wantArt ? form.timeSlot : "-",
        programmes: programmeText,
        academic_option: wantAcademic ? academicMode : null,
        subjects: subjectText,
        total_amount: total,
        academic_session: sessionText,
        academic_location: wantAcademic ? academicLocation : null,
      });

      if (error) throw error;

      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Workshop registration error:", err);
      setSubmitError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, props = {}, full = false) => (
    <div className={`form-field ${full ? "full" : ""}`}>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} value={form[name]} onChange={handleChange} {...props} />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );

  const choices = (name, legend, options, icon) => (
    <fieldset className="time-fieldset">
      <legend>{legend}</legend>
      <div className={`time-options ${name === "date" ? "location-options" : ""}`}>
        {options.map((option) => (
          <label key={option} className={`time-option ${form[name] === option ? "selected" : ""}`}>
            <input
              type="radio"
              name={name}
              value={option}
              checked={form[name] === option}
              onChange={handleChange}
            />
            <span className="time-icon">{icon}</span>
            <span className="time-label">{option}</span>
          </label>
        ))}
      </div>
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </fieldset>
  );

  const waMessage =
    `Hello RJ Arts Academy! I just registered for ${EVENT_NAME}.\n\n` +
    `*Child:* ${form.studentName}\n` +
    `*Parent:* ${form.parentName}\n` +
    `*Programme:* ${programmeText}\n` +
    (wantArt ? `*Art workshop:* ${form.date}, ${form.timeSlot}\n` : "") +
    (wantAcademic ? `*Academic:* ${isSlimRiver ? "" : subjectText + ", "}${sessionText} (${academicLocation})\n` : "") +
    `*Total:* RM${total}\n\n` +
    `Please send me the payment details. Thank you!`;
  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMessage)}`;

  if (submitted) {
    return (
      <main className="workshop-page christmas">
      <Snow />
        <div className="workshop-card workshop-success">
          <Lights />
          <div className="success-icon">✓</div>
          <h2>Registration Received!</h2>
          <p>
            Thank you! <strong>{form.studentName}</strong> is registered for{" "}
            <strong>{programmeText}</strong>. Total: <strong>RM{total}</strong>.
          </p>
          {wantArt && (
            <p>
              Art workshop: <strong>{form.date}</strong>, <strong>{form.timeSlot}</strong>, at{" "}
              <strong>{OPEN_LOCATION}</strong>.
            </p>
          )}
          {wantAcademic && (
            <p>
              Academic:{" "}
              {/* Slim River's sessionText already lists each subject with its weekday */}
              {!isSlimRiver && <><strong>{subjectText}</strong>, </>}
              <strong>{sessionText}</strong>, at <strong>{academicLocation}</strong>.
            </p>
          )}
          <p>
            A confirmation email has been sent to <strong>{form.email}</strong>
            {" "}(please check your spam folder too).
          </p>
          <p>Tap the button below to message us on WhatsApp and confirm payment.</p>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="workshop-btn"
            style={{ background: "#25D366", color: "#fff", marginBottom: 12 }}
          >
            💬 Confirm payment on WhatsApp
          </a>
          <Link to="/" className="workshop-btn">Back to Home</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="workshop-page christmas">
      <Snow />
      <div className="workshop-card">
        <Lights />
        <Link to="/" className="workshop-back">← Back to Home</Link>

        <div className="workshop-header">
          <span className="workshop-badge">🎄 Christmas Special</span>
          <h1>{EVENT_NAME}</h1>
          <div className="xmas-row" aria-hidden="true">🎅 🎄 🎁 ⛄ 🦌 🔔</div>
          <p>Drawing, painting and craft activities for ages 4 to 18. All art materials provided.</p>
          <p className="event-info">
            📅 {OPEN_DATE} · <s>RM99</s> <strong>RM59</strong> · 📜 Certificate included
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            {field("studentName", "Child's Name", { type: "text", placeholder: "Full name" }, true)}
            {field("parentName", "Parent's Name", { type: "text", placeholder: "Full name", autoComplete: "name" }, true)}
            {field("age", "Child's Age", { type: "number", min: 4, max: 18, placeholder: "e.g. 8" })}
            {field("schoolName", "School Name (optional)", { type: "text", placeholder: "School or kindergarten" })}
            {field("email", "Email", { type: "email", placeholder: "you@example.com", autoComplete: "email" }, true)}
            {field("city", "City", { type: "text", placeholder: "City" })}

            <div className="form-field">
              <label htmlFor="state">State</label>
              <select id="state" name="state" value={form.state} onChange={handleChange}>
                <option value="">Select state</option>
                {STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {errors.state && <span className="field-error">{errors.state}</span>}
            </div>

            {field("whatsapp", "Parent's WhatsApp Number", { type: "tel", placeholder: "e.g. 0123456789", autoComplete: "tel" }, true)}
          </div>

          <fieldset className="time-fieldset" name="programme">
            <legend>What would you like to join?</legend>

            <label className={`pick ${wantArt ? "on" : ""}`}>
              <input
                type="checkbox"
                checked={wantArt}
                onChange={(e) => { setWantArt(e.target.checked); setErrors((er) => ({ ...er, programme: "" })); }}
              />
              <span className="pick-text">
                <strong>🎨 Christmas Art Workshop</strong>
                <small>20 December · all materials and certificate included</small>
              </span>
              <span className="pick-price">RM{ART_PRICE}</span>
            </label>

            <label className={`pick ${wantAcademic ? "on" : ""}`}>
              <input
                type="checkbox"
                checked={wantAcademic}
                onChange={(e) => { setWantAcademic(e.target.checked); setErrors((er) => ({ ...er, programme: "", subjects: "" })); }}
              />
              <span className="pick-text">
                <strong>📚 Academic Subjects</strong>
                <small>BM, English, Mathematics, Science, Tamil</small>
              </span>
              <span className="pick-price">from RM{SUBJECT_PRICE}</span>
            </label>
            {errors.programme && <span className="field-error">{errors.programme}</span>}

            {wantAcademic && (
              <div className="academic-box">
                <label className={`pick ${academicMode === "package" ? "on" : ""}`}>
                  <input
                    type="radio"
                    name="academicMode"
                    checked={academicMode === "package"}
                    onChange={() => { setAcademicMode("package"); setErrors((er) => ({ ...er, subjects: "" })); }}
                  />
                  <span className="pick-text">
                    <strong>🎁 Christmas Package: all 5 subjects</strong>
                    <small>Normal price <s>RM200</s> · save RM51 (25.5% off)</small>
                  </span>
                  <span className="pick-price">RM{PACKAGE_PRICE}</span>
                </label>

                <label className={`pick ${academicMode === "single" ? "on" : ""}`}>
                  <input
                    type="radio"
                    name="academicMode"
                    checked={academicMode === "single"}
                    onChange={() => setAcademicMode("single")}
                  />
                  <span className="pick-text">
                    <strong>✏️ Choose subjects one by one</strong>
                    <small>RM{SUBJECT_PRICE} for each subject</small>
                  </span>
                  <span className="pick-price">RM{SUBJECT_PRICE} each</span>
                </label>

                {academicMode === "single" && (
                  <div className="subject-grid" name="subjects">
                    {SUBJECTS.map((s) => (
                      <label key={s.name} className={`pick small ${subjects.includes(s.name) ? "on" : ""}`}>
                        <input
                          type="checkbox"
                          checked={subjects.includes(s.name)}
                          onChange={() => toggleSubject(s.name)}
                        />
                        <span className="pick-text">
                          <strong>{s.icon} {s.name}</strong>
                        </span>
                        <span className="pick-price">RM{SUBJECT_PRICE}</span>
                      </label>
                    ))}
                  </div>
                )}
                {errors.subjects && <span className="field-error">{errors.subjects}</span>}
                {allFiveSingles && (
                  <p className="package-tip">
                    All 5 subjects cost RM{subjects.length * SUBJECT_PRICE} one by one.{" "}
                    <button type="button" onClick={() => setAcademicMode("package")}>
                      Switch to the package for RM{PACKAGE_PRICE}
                    </button>
                  </p>
                )}

                <p className="academic-label">📍 Choose a location:</p>
                {ACADEMIC_LOCATIONS.map((l) => {
                  const value = `${l.name}: ${l.address}`;
                  return (
                    <label key={l.name} className={`pick small ${academicLocation === value ? "on" : ""}`}>
                      <input
                        type="radio"
                        name="academicLocation"
                        checked={academicLocation === value}
                        onChange={() => { setAcademicLocation(value); setErrors((er) => ({ ...er, academicLocation: "", academicSession: "" })); }}
                      />
                      <span className="pick-text">
                        <strong>{l.name === "Klebang" ? "Klebang (Ipoh)" : l.name}</strong>
                        <small>{l.address}</small>
                      </span>
                    </label>
                  );
                })}
                {errors.academicLocation && <span className="field-error">{errors.academicLocation}</span>}

                {isKlebang && (
                  <>
                    <p className="academic-label">📅 Klebang classes are every Sunday. Choose a session:</p>
                    {ACADEMIC_SESSIONS.map((x) => {
                      const value = `${x.name} (${x.time})`;
                      return (
                        <label key={x.name} className={`pick small ${academicSession === value ? "on" : ""}`}>
                          <input
                            type="radio"
                            name="academicSession"
                            checked={academicSession === value}
                            onChange={() => { setAcademicSession(value); setErrors((er) => ({ ...er, academicSession: "" })); }}
                          />
                          <span className="pick-text"><strong>🕒 {x.name}</strong></span>
                          <span className="pick-price">{x.time}</span>
                        </label>
                      );
                    })}
                    {errors.academicSession && <span className="field-error">{errors.academicSession}</span>}
                  </>
                )}

                {isSlimRiver && (
                  <div className="package-tip">
                    <strong>📅 Slim River classes are on weekday evenings, {WEEKDAY_TIME}:</strong>
                    {chosenSubjects.length === 0 ? (
                      <div>Choose your subjects above to see the days.</div>
                    ) : (
                      chosenSubjects.map((n) => (
                        <div key={n}>{WEEKDAY_BY_SUBJECT[n]}: {n}</div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </fieldset>

          <div className="price-summary">
            {wantArt && <div><span>🎨 Art Workshop</span><span>RM{ART_PRICE}</span></div>}
            {wantAcademic && academicMode === "package" && (
              <div><span>🎁 Academic Package (5 subjects)</span><span>RM{PACKAGE_PRICE}</span></div>
            )}
            {wantAcademic && academicMode === "single" && subjects.length > 0 && (
              <div>
                <span>✏️ {subjects.length} subject{subjects.length > 1 ? "s" : ""} × RM{SUBJECT_PRICE}</span>
                <span>RM{academicCost}</span>
              </div>
            )}
            <div className="price-total"><span>Total</span><span>RM{total}</span></div>
          </div>

          {wantArt && (<>
          <fieldset className="time-fieldset">
            <legend>Workshop Dates</legend>
            <div className="time-options location-options">
              {PAST_DATES.map((d) => (
                <div key={d} className="time-option done">
                  <span className="time-icon">✅</span>
                  <span className="time-label">{d} · Workshop done</span>
                </div>
              ))}
              <div className="time-option selected">
                <span className="time-icon">📅</span>
                <span className="time-label">{OPEN_DATE} · Open for registration</span>
              </div>
            </div>
          </fieldset>
          <p className="event-info">🕒 {OPEN_TIME}</p>
          <p className="event-info">📍 {OPEN_LOCATION}</p>
          </>)}

          {Object.values(errors).some(Boolean) && (
            <div className="submit-error">
              Please check: {Object.values(errors).filter(Boolean).join(" ")}
            </div>
          )}
          {submitError && <div className="submit-error">{submitError}</div>}

          <button type="submit" className="workshop-btn submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Register Now"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default ChristmasWorkshopRegistration;