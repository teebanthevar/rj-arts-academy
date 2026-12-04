import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase.js";
import "../styles/SpmWorkshop.css";
import "../styles/ChristmasWorkshop.css";

const EVENT_NAME = "Christmas Day Fun Activities";
const SAT = "Saturday, 12 December 2026";
const SUN = "Sunday, 13 December 2026";
const DATES = [SAT, SUN];

// Each date has one fixed location
const LOCATION_BY_DATE = {
  [SAT]: "ASTROLOGY 98 SDN BHD, Slim River, Perak",
  [SUN]: "7a, Lengkok Klebang Putra, 31200 Chemor, Perak",
};

const TIME_SLOTS = ["10:30 a.m. - 12:30 p.m.", "1:00 p.m. - 3:00 p.m."];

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
  date: "",
  timeSlot: "",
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
    if (!form.date) er.date = "Please choose a date.";
    if (!form.timeSlot) er.timeSlot = "Please choose a time slot.";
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
        location: LOCATION_BY_DATE[form.date],
        time_slot: form.timeSlot,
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

  if (submitted) {
    return (
      <main className="workshop-page christmas">
      <Snow />
        <div className="workshop-card workshop-success">
          <Lights />
          <div className="success-icon">✓</div>
          <h2>Registration Received!</h2>
          <p>
            Thank you! <strong>{form.studentName}</strong> is registered for {EVENT_NAME} on{" "}
            <strong>{form.date}</strong>, <strong>{form.timeSlot}</strong>, at{" "}
            <strong>{LOCATION_BY_DATE[form.date]}</strong>. We'll contact you on WhatsApp soon.
          </p>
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
            📅 12 &amp; 13 December 2026 · <s>RM90</s> <strong>RM59</strong> · 📜 Certificate included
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

          {choices("date", "Choose Date", DATES, "📅")}
          {form.date && (
            <p className="event-info">📍 Location: {LOCATION_BY_DATE[form.date]}</p>
          )}
          {choices("timeSlot", "Choose Time", TIME_SLOTS, "🕒")}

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