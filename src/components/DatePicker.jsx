import { useEffect, useRef, useState } from "preact/hooks";

// ponytail: tiny dependency-free calendar popover. Syncs the picked YYYY-MM-DD
// into a hidden input (inputId) so the plain form POST keeps working. Replace
// with a lib if timezones / range selection ever matter.
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const pad = (n) => String(n).padStart(2, "0");
const toISO = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISO = (s) => {
  const [y, m, d] = String(s || "")
    .split("-")
    .map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1);
};
const sameDay = (a, b) => a && b && toISO(a) === toISO(b);

export default function DatePicker({ inputId, value }) {
  const initial = value ? parseISO(value) : new Date();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(
    () => new Date(initial.getFullYear(), initial.getMonth(), 1),
  );
  const [selected, setSelected] = useState(value || "");
  const rootRef = useRef(null);

  useEffect(() => {
    const el = document.getElementById(inputId);
    if (el) el.value = selected;
  }, [selected, inputId]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) =>
      rootRef.current && !rootRef.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const year = view.getFullYear();
  const month = view.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const display = selected ? parseISO(selected) : null;
  const fmt = display
    ? display.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Pick a date";

  return (
    <div class="dp" ref={rootRef}>
      <button
        type="button"
        class="dp-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <svg
          class="dp-ico"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="17" rx="2" />
          <path d="M3 9h18M8 2v4M16 2v4" />
        </svg>
        <span class="dp-label">{fmt}</span>
        <span class="dp-caret" aria-hidden="true">
          ▾
        </span>
      </button>

      {open && (
        <div class="dp-pop" role="dialog" aria-label="Choose date">
          <div class="dp-head">
            <button
              type="button"
              class="dp-nav"
              onClick={() => setView(new Date(year, month - 1, 1))}
              aria-label="Previous month"
            >
              ‹
            </button>
            <span class="dp-month">
              {MONTHS[month]} {year}
            </span>
            <button
              type="button"
              class="dp-nav"
              onClick={() => setView(new Date(year, month + 1, 1))}
              aria-label="Next month"
            >
              ›
            </button>
          </div>
          <div class="dp-grid dp-week">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div class="dp-grid dp-days">
            {cells.map((d, i) => (
              <button
                key={i}
                type="button"
                disabled={!d}
                class={
                  "dp-day" +
                  (d && sameDay(d, display) ? " is-sel" : "") +
                  (d && sameDay(d, new Date()) ? " is-today" : "")
                }
                onClick={() => d && (setSelected(toISO(d)), setOpen(false))}
              >
                {d ? d.getDate() : ""}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
