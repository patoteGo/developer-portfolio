import { useEffect, useState } from "preact/hooks";

// Admin sidebar island. Owns its state (collapsed + width), persists both to
// localStorage, and drives the page grid via the --sb-w CSS var on <html>.
// Rendered with client:only="preact" because all state is client-side
// (localStorage), so there is no SSR/hydration mismatch to worry about.

const KEY_W = "pg.admin.sbWidth";
const KEY_C = "pg.admin.sbCollapsed";
const MIN = 200;
const MAX = 480;
const DEFAULT = 248;
const RAIL = 64; // collapsed icon-rail width

function readWidth() {
  const w = parseInt(localStorage.getItem(KEY_W) || "", 10);
  return w && w >= MIN ? w : DEFAULT;
}
function readCollapsed() {
  return localStorage.getItem(KEY_C) === "1";
}

// Lucide-style line icons, 24-grid, currentColor.
function Svg({ children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function NavIcon({ name }) {
  switch (name) {
    case "dashboard":
      return (
        <Svg>
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </Svg>
      );
    case "posts":
      return (
        <Svg>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="9" y1="13" x2="15" y2="13" />
          <line x1="9" y1="17" x2="13" y2="17" />
        </Svg>
      );
    case "categories":
      return (
        <Svg>
          <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z" />
        </Svg>
      );
    case "media":
      return (
        <Svg>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
        </Svg>
      );
    default:
      return null;
  }
}

export default function Sidebar({ active, nav }) {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [width, setWidth] = useState(readWidth);
  const [dragging, setDragging] = useState(false);

  // Drive the page grid: width var + dragging flag (disables the transition).
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--sb-w", (collapsed ? RAIL : width) + "px");
    root.classList.toggle("sb-dragging", dragging);
  }, [collapsed, width, dragging]);

  // Persist (skip width writes while dragging / collapsed to avoid thrash).
  useEffect(() => {
    try {
      localStorage.setItem(KEY_C, collapsed ? "1" : "0");
    } catch (e) {}
  }, [collapsed]);
  useEffect(() => {
    if (!dragging && !collapsed) {
      try {
        localStorage.setItem(KEY_W, String(width));
      } catch (e) {}
    }
  }, [width, dragging, collapsed]);

  function startResize(e) {
    if (collapsed) return;
    e.preventDefault();
    setDragging(true);
    const aside = e.currentTarget.parentElement;
    const onMove = (ev) => {
      const left = aside.getBoundingClientRect().left;
      setWidth(Math.max(MIN, Math.min(MAX, ev.clientX - left)));
    };
    const onUp = () => {
      setDragging(false);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }

  function onKey(e) {
    if (collapsed) return;
    let next;
    if (e.key === "ArrowLeft") next = Math.max(MIN, width - 16);
    else if (e.key === "ArrowRight") next = Math.min(MAX, width + 16);
    else return;
    e.preventDefault();
    setWidth(next);
  }

  return (
    <aside class={"sidebar" + (collapsed ? " is-collapsed" : "")}>
      <div class="sb-head">
        <a class="sb-brand" href="/admin" title="Dashboard">
          <span class="sb-mark">P</span>
          <span class="sb-word">Portfolio</span>
        </a>
        <button
          class="sb-toggle"
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label="Toggle sidebar"
          aria-expanded={!collapsed}
        >
          <Svg>
            <polyline points="15 18 9 12 15 6" />
          </Svg>
        </button>
      </div>

      <nav class="sb-nav">
        <p class="sb-section">Menu</p>
        {nav.map((item) => (
          <a
            class={"sb-item" + (active === item.key ? " active" : "")}
            href={item.href}
            title={item.label}
          >
            <NavIcon name={item.icon} />
            <span class="sb-label">{item.label}</span>
          </a>
        ))}
      </nav>

      <div class="sb-foot">
        <a class="sb-new" href="/admin/post/new" title="New post">
          <Svg>
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </Svg>
          <span class="sb-label">New post</span>
        </a>
        <form method="POST" action="/api/logout">
          <button class="sb-logout" type="submit" title="Log out">
            <Svg>
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </Svg>
            <span class="sb-label">Log out</span>
          </button>
        </form>
      </div>

      <div
        class={"sb-resizer" + (dragging ? " active" : "")}
        onMouseDown={startResize}
        onKeyDown={onKey}
        onDblClick={() => !collapsed && setWidth(DEFAULT)}
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        tabIndex="0"
      />
    </aside>
  );
}
