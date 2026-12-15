/* global React, ReactDOM */
const { useState, useEffect, useRef } = React;

/* ─────────────────────────────────────────────────────────────────
   mountApp — renders a page synchronously so the first painted frame
   already has content (no blank flash, and cross-page view
   transitions capture the real page instead of an empty one).
   ───────────────────────────────────────────────────────────────── */
function mountApp(element) {
  const el = document.getElementById("root");
  const root = ReactDOM.createRoot(el);
  ReactDOM.flushSync(() => root.render(element));
  installSpotlight();
  installReveal(el);
}

const reducedMotion = () =>
  !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const finePointer = () =>
  !!(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);

/* ─────────────────────────────────────────────────────────────────
   Spotlight — any element with .spot gets a soft light that follows
   the cursor across it (and lights its border). One listener for the
   whole page; it only writes two custom properties on the hovered card.
   ───────────────────────────────────────────────────────────────── */
function installSpotlight() {
  if (!finePointer()) return;
  const still = reducedMotion();
  let frame = 0, last = null, tilted = null;
  const untilt = () => {
    if (!tilted) return;
    tilted.style.setProperty("--rx", "0deg");
    tilted.style.setProperty("--ry", "0deg");
    tilted = null;
  };
  document.addEventListener("pointermove", (e) => {
    last = e;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const t = last.target;
      const card = t.closest && t.closest(".spot");
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (last.clientX - r.left) + "px");
        card.style.setProperty("--my", (last.clientY - r.top) + "px");
      }
      // .tilt-card leans toward the cursor, a few degrees at most.
      const tc = !still && t.closest && t.closest(".tilt-card");
      if (tc !== tilted) untilt();
      if (tc) {
        const r = tc.getBoundingClientRect();
        const x = (last.clientX - r.left) / r.width - 0.5;
        const y = (last.clientY - r.top) / r.height - 0.5;
        tc.style.setProperty("--rx", (-y * 5).toFixed(2) + "deg");
        tc.style.setProperty("--ry", (x * 6).toFixed(2) + "deg");
        tilted = tc;
      }
    });
  }, { passive: true });
  document.addEventListener("pointerleave", untilt);
}

/* ─────────────────────────────────────────────────────────────────
   Reveal — .reveal elements rise into place the first time they
   scroll into view. Elements added later (live data) are picked up too.
   ───────────────────────────────────────────────────────────────── */
function installReveal(root) {
  const all = () => root.querySelectorAll(".reveal:not(.is-in)");
  if (reducedMotion() || !("IntersectionObserver" in window)) {
    all().forEach(n => n.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  const scan = () => all().forEach(n => io.observe(n));
  scan();
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
}

/* ─────────────────────────────────────────────────────────────────
   SplitText — letters blur and rise into place, one after another.
   ───────────────────────────────────────────────────────────────── */
function SplitText({ text, delay = 0, step = 28, className = "" }) {
  let i = 0;
  return (
    <span className={"split " + className} aria-label={text}>
      {text.split(" ").map((word, wi, words) => (
        <React.Fragment key={wi}>
          <span className="split-word" aria-hidden="true">
            {Array.from(word).map((ch) => {
              const d = delay + (i++) * step;
              return <span key={i} className="split-ch" style={{ animationDelay: d + "ms" }}>{ch}</span>;
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FlipWords — cycles through words; each one blurs up into place.
   ───────────────────────────────────────────────────────────────── */
function FlipWords({ words, every = 2600, className = "" }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reducedMotion() || words.length < 2) return;
    const t = setInterval(() => { if (!document.hidden) setI(n => (n + 1) % words.length); }, every);
    return () => clearInterval(t);
  }, [words.length, every]);
  const w = words[i];
  return (
    <span className={"flip " + className} aria-live="off">
      <span key={i} className="flip-word">
        {w.href ? <a href={w.href}>{w.text}</a> : w.text}
      </span>
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Ticker — a number that counts up when it first comes into view.
   Tabular figures, so nothing shifts while it runs.
   ───────────────────────────────────────────────────────────────── */
function Ticker({ value, duration = 1400 }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(() => (reducedMotion() ? value : 0));
  const started = useRef(false);
  useEffect(() => {
    if (value == null) return;
    if (reducedMotion() || !("IntersectionObserver" in window)) { setShown(value); return; }
    const run = () => {
      const from = started.current ? shown : 0;
      started.current = true;
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 4);
        setShown(Math.round(from + (value - from) * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (started.current) { run(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); run(); } }, { threshold: 0.4 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [value]);
  return <span ref={ref} className="num">{value == null ? "–" : (shown ?? 0).toLocaleString("en-US")}</span>;
}

/* ─────────────────────────────────────────────────────────────────
   SplineScene — a Spline 3D scene, loaded only when it nears the
   viewport, stopped when it leaves. Pinned to the 1.x runtime, which
   renders with WebGL everywhere (2.x needs WebGPU for these scenes).
   ───────────────────────────────────────────────────────────────── */
const SPLINE_RUNTIME = "https://cdn.jsdelivr.net/npm/@splinetool/runtime@1.12.98/+esm";
function SplineScene({ scene, className = "" }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const appRef = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (reducedMotion()) return;
    const wrap = wrapRef.current;
    let cancelled = false;
    let loading = false;
    const io = new IntersectionObserver(([e]) => {
      const app = appRef.current;
      if (e.isIntersecting) {
        if (app) { try { app.play(); } catch (_) {} return; }
        if (loading) return;
        loading = true;
        import(SPLINE_RUNTIME).then((mod) => {
          if (cancelled) return;
          const a = new mod.Application(canvasRef.current);
          appRef.current = a;
          return a.load(scene).then(() => { if (!cancelled) setReady(true); });
        }).catch(() => {});
      } else if (app) {
        try { app.stop(); } catch (_) {}
      }
    }, { rootMargin: "300px 0px" });
    io.observe(wrap);
    return () => {
      cancelled = true;
      io.disconnect();
      const app = appRef.current;
      if (app && app.dispose) { try { app.dispose(); } catch (_) {} }
    };
  }, [scene]);
  return (
    <div ref={wrapRef} className={"spline " + (ready ? "is-ready " : "") + className} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}


/* ─────────────────────────────────────────────────────────────────
   Icons — drawn, not typed, so they never fall back to another font.
   ───────────────────────────────────────────────────────────────── */
function Arrow({ dir = "right", size = 16 }) {
  const paths = {
    right: "M3.5 8h9M8.5 4l4 4-4 4",
    out:   "M5 11l6-6M6 5h5v5",
    down:  "M8 3.5v9M4 8.5l4 4 4-4",
    left:  "M12.5 8h-9M7.5 4l-4 4 4 4",
  };
  return (
    <svg className={"arrow" + (dir === "out" ? " arrow--out" : "")} width={size} height={size}
         viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[dir]} />
    </svg>
  );
}

/* A thin ornamental strip of eight-point stars (see .tile-band in site.css). */
function TileBand({ className = "" }) {
  return <div className={"tile-band " + className} aria-hidden="true" />;
}

/* ─────────────────────────────────────────────────────────────────
   Chicago time + weather, shared by the home hero and the footer.
   ───────────────────────────────────────────────────────────────── */
const HOME_COORDS = { lat: 41.88, lon: -87.63 };

const WEATHER_CACHE = {};
async function fetchWeather(lat, lon) {
  const key = lat.toFixed(2) + "," + lon.toFixed(2);
  if (WEATHER_CACHE[key]) return WEATHER_CACHE[key];
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=fahrenheit`;
  WEATHER_CACHE[key] = fetch(url)
    .then(r => r.json())
    .then(d => {
      const cw = d.current_weather;
      if (!cw) return null;
      const wc = cw.weathercode;
      const label = wc === 0 ? "clear" : wc <= 3 ? "partly cloudy" : wc <= 9 ? "foggy"
        : wc <= 19 ? "drizzle" : wc <= 29 ? "rain" : wc <= 39 ? "snow"
        : wc <= 49 ? "foggy" : wc <= 59 ? "drizzle" : wc <= 69 ? "rain"
        : wc <= 79 ? "snow" : wc <= 84 ? "showers" : wc <= 94 ? "thunderstorms" : "storms";
      return { temp: Math.round(cw.temperature), label };
    })
    .catch(() => null);
  return WEATHER_CACHE[key];
}

function formatClock(date, timeZone = "America/Chicago") {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone });
}

function useClock(intervalMs = 30_000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

function useChicagoWeather() {
  const [w, setW] = useState(null);
  useEffect(() => {
    let live = true;
    fetchWeather(HOME_COORDS.lat, HOME_COORDS.lon).then(v => { if (live) setW(v); });
    return () => { live = false; };
  }, []);
  return w;
}

/* ─────────────────────────────────────────────────────────────────
   SiteNav — sticky bar. Collapses to a drawer below 860px.
   ───────────────────────────────────────────────────────────────── */
const NAV_LINKS = [
  { id: "home",     label: "Home",      href: "index.html" },
  { id: "projects", label: "Projects",  href: "projects.html" },
  { id: "writing",  label: "Writing",   href: "writing.html" },
  { id: "rewards",  label: "Referrals", href: "rewards.html" },
];
const SUBSCRIBE_URL = "https://medium.feruzurazaliev.com/subscribe";

function SiteNav({ active = "home" }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  // An open drawer must not survive a resize into the desktop layout.
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(min-width: 861px)");
    const onChange = (e) => { if (e.matches) setOpen(false); };
    mq.addEventListener ? mq.addEventListener("change", onChange) : mq.addListener(onChange);
    return () => {
      mq.removeEventListener ? mq.removeEventListener("change", onChange) : mq.removeListener(onChange);
    };
  }, []);

  // The highlight slides to whichever link the cursor is on and settles
  // back on the current page when the cursor leaves.
  const linksRef = useRef(null);
  const [glow, setGlow] = useState(null);
  // The first placement happens without a transition; after that the
  // highlight slides between links.
  const [glowLive, setGlowLive] = useState(false);
  useEffect(() => {
    if (!glow || glowLive) return;
    let b = 0;
    const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setGlowLive(true)); });
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); };
  }, [glow, glowLive]);
  const placeGlow = (el) => {
    if (!el) { setGlow(null); return; }
    setGlow({ x: el.offsetLeft, w: el.offsetWidth });
  };
  const restGlow = () => {
    const el = linksRef.current && linksRef.current.querySelector(".nav-link.is-active");
    placeGlow(el);
  };
  useEffect(() => {
    restGlow();
    // Fonts can change link widths after first paint.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(restGlow);
    window.addEventListener("resize", restGlow);
    return () => window.removeEventListener("resize", restGlow);
  }, [active]);

  // The pill firms up once the page scrolls under it.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; setScrolled(window.scrollY > 24); });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  return (
    <nav className={"nav" + (open ? " is-open" : "") + (scrolled ? " is-scrolled" : "")} aria-label="Main">
      <div className="nav-inner">
        <a className="nav-brand" href="index.html">
          <span className="mark" aria-hidden="true">FU</span>
          <span>Feruz Urazaliev</span>
        </a>
        <div className="nav-links" id="primary-nav" ref={linksRef} onMouseLeave={restGlow}>
          <span className={"nav-glow" + (glow ? " is-on" : "") + (glowLive ? "" : " is-instant")} aria-hidden="true"
                style={glow ? { "--x": glow.x + "px", "--w": glow.w + "px" } : undefined} />
          {NAV_LINKS.map(l => (
            <a key={l.id} href={l.href}
               className={"nav-link" + (active === l.id ? " is-active" : "")}
               aria-current={active === l.id ? "page" : undefined}
               onMouseEnter={(e) => placeGlow(e.currentTarget)}
               onFocus={(e) => placeGlow(e.currentTarget)}>
              {l.label}
            </a>
          ))}
        </div>
        <a className="nav-cta btn btn-secondary btn-sm" href={SUBSCRIBE_URL} target="_blank" rel="noreferrer">
          Subscribe
        </a>
        <button
          type="button"
          className={"nav-burger" + (open ? " is-active" : "")}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(o => !o)}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
      </div>

      <div id="mobile-menu" className="nav-drawer" role="dialog" aria-modal="true"
           aria-label="Site navigation" hidden={!open}>
        <div className="nav-drawer-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />
        <div className="nav-drawer-panel">
          <ul className="nav-drawer-links">
            {NAV_LINKS.map(l => (
              <li key={l.id}>
                <a href={l.href}
                   className={"nav-drawer-link" + (active === l.id ? " is-active" : "")}
                   aria-current={active === l.id ? "page" : undefined}
                   onClick={() => setOpen(false)}>
                  <span className="lbl">{l.label}</span>
                  <Arrow />
                </a>
              </li>
            ))}
          </ul>
          <a className="nav-drawer-cta btn btn-primary" href={SUBSCRIBE_URL}
             target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
            Subscribe to the letter
          </a>
        </div>
      </div>
    </nav>
  );
}

/* ─────────────────────────────────────────────────────────────────
   SiteFooter
   ───────────────────────────────────────────────────────────────── */
const FOOT_COLS = [
  { title: "Site", links: [
    { label: "Home", href: "index.html" },
    { label: "Projects", href: "projects.html" },
    { label: "Writing", href: "writing.html" },
    { label: "Referrals", href: "rewards.html" },
  ]},
  { title: "Elsewhere", links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/urazalievf/" },
    { label: "X", href: "https://www.x.com/urazaliev_f" },
    { label: "GitHub", href: "https://github.com/urazalievf" },
    { label: "Medium", href: "https://medium.feruzurazaliev.com" },
  ]},
  { title: "Off-grid", links: [
    { label: "Goodreads", href: "https://www.goodreads.com/urazaliev_f" },
    { label: "Last.fm", href: "https://www.last.fm/user/urazaliev_f" },
    { label: "Vivino", href: "https://www.vivino.com/users/urazaliev_f" },
    { label: "Untappd", href: "https://untappd.com/user/urazaliev_f" },
  ]},
  { title: "Contact", links: [
    { label: "Email", href: "mailto:contacts@feruzurazaliev.com" },
    { label: "Payments", href: "pay.html" },
  ]},
];

function SiteFooter() {
  const now = useClock();
  const weather = useChicagoWeather();
  return (
    <footer className="site-foot">
      <TileBand />
      <div className="foot-stage" aria-hidden="true">
        <SplineScene scene="https://prod.spline.design/Lqu1KhxLD6g3YGtG/scene.splinecode" className="foot-spline" />
      </div>
      <div className="container">
        <div className="foot-top">
          <div className="foot-sign">
            <h2>Feruz Urazaliev</h2>
            <p>Data engineer. Write to <a href="mailto:contacts@feruzurazaliev.com">contacts@feruzurazaliev.com</a>.</p>
          </div>
          {FOOT_COLS.map(col => (
            <div key={col.title} className="foot-col">
              <h3>{col.title}</h3>
              <ul>
                {col.links.map(l => {
                  const external = /^https?:/.test(l.href);
                  return (
                    <li key={l.label}>
                      <a href={l.href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>{l.label}</a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="foot-meta">
          <span>© {now.getFullYear()} Feruz Urazaliev. Footer scene made in Spline.</span>
          <span className="here">
            <span className="live-dot" aria-hidden="true" />
            <span className="num">
              {formatClock(now)} CT{weather ? `, ${weather.temp}°F ${weather.label}` : ""}
            </span>
          </span>
        </div>
      </div>
      <div className="foot-mark reveal" aria-hidden="true">Feruz Urazaliev</div>
    </footer>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Page building blocks
   ───────────────────────────────────────────────────────────────── */
function PageHead({ crumb, title, lead, children, art }) {
  const text = (
    <>
      {crumb && (
        <a className="crumb" href={crumb.href}><Arrow dir="left" size={14} /> {crumb.label}</a>
      )}
      <h1>{title}</h1>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </>
  );
  if (!art) return <header className="page-head settle">{text}</header>;
  /* With art: the text keeps its measure on the left, the picture sits
     to its right (and drops away on small screens). */
  return (
    <header className="page-head page-head--art settle">
      <div className="page-head-text">{text}</div>
      <div className="page-head-art" aria-hidden="true">{art}</div>
    </header>
  );
}

function SectionHead({ title, sub, aside, asideHref, id }) {
  const external = asideHref && /^https?:/.test(asideHref);
  return (
    <div className="sec-head">
      <h2 id={id}>{title}</h2>
      {aside && (asideHref
        ? <a className="sec-aside" href={asideHref} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
            {aside} <Arrow dir={external ? "out" : "right"} size={14} />
          </a>
        : <span className="sec-aside">{aside}</span>)}
      {sub && <p className="sec-sub">{sub}</p>}
    </div>
  );
}

/* Copy-to-clipboard code chip. Sits above an offer's stretched link. */
function CopyCode({ code }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = () => {
    const done = () => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(done).catch(() => {});
    }
  };
  return (
    <button type="button" className={"copy-code" + (copied ? " is-copied" : "")} onClick={copy}
            aria-label={`Copy code ${code}`}>
      <span className="copy-code-value num">{code}</span>
      <span className="copy-code-state" aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

/* A hand of real card images, fanned from a pivot below the middle card.
   The middle card sits on top; the spread widens on hover (site CSS). */
function CardFan({ cards, className = "" }) {
  const mid = (cards.length - 1) / 2;
  return (
    <div className={"card-fan " + className} style={{ "--n": cards.length }}>
      {cards.map((src, i) => (
        <img key={src} src={src} alt="" loading="lazy" decoding="async"
             style={{ "--i": i - mid, zIndex: cards.length - Math.abs(Math.round(i - mid)) }} />
      ))}
    </div>
  );
}

/* A small wall of brand tiles (images/logos are pre-cropped squares). */
function LogoWall({ logos, className = "" }) {
  return (
    <ul className={"logo-wall " + className}>
      {logos.map(src => <li key={src}><img src={src} alt="" loading="lazy" decoding="async" /></li>)}
    </ul>
  );
}

/* Punches the ticket's two notches where the stub meets the body. The stub
   sits to the right on wide screens and under the body on narrow ones, so
   the row measures where it ended up instead of guessing in CSS. */
function useTicketNotches(rowRef, stubRef) {
  useEffect(() => {
    const row = rowRef.current, stub = stubRef.current;
    if (!row || !stub || typeof ResizeObserver === "undefined") return;
    const place = () => {
      const below = stub.offsetTop > 8;
      row.dataset.stub = below ? "bottom" : "right";
      /* +1 for the row's border: offsets start inside it, masks outside. */
      row.style.setProperty("--perf", ((below ? stub.offsetTop : stub.offsetLeft) + 1) + "px");
    };
    const ro = new ResizeObserver(place);
    ro.observe(row);
    return () => ro.disconnect();
  }, []);
}

/* One referral, built like a ticket: the body says what it is, the
   perforated stub holds the offer (or the code) and the button. The whole
   row opens the link; the copy button sits above that link. */
function OfferRow({ media = "logo", image, mark, brand, name, desc, perks = [],
                    figureLabel, figure, figureNote, href, cta = "Open", code, stubNote, layout = "row" }) {
  const [imgFailed, setImgFailed] = useState(false);
  const rowRef = useRef(null);
  const stubRef = useRef(null);
  useTicketNotches(rowRef, stubRef);
  return (
    <article ref={rowRef} className={"offer spot reveal offer--" + media + " offer--" + layout}>
      <div className="offer-media" aria-hidden="true">
        {image && !imgFailed
          ? <img src={image} alt="" loading="lazy" decoding="async" onError={() => setImgFailed(true)} />
          : <span className="offer-mark">{mark || (brand || "?").slice(0, 1)}</span>}
      </div>
      <div className="offer-body">
        <p className="offer-brand">{brand}</p>
        <h3 className="offer-name">
          <a className="offer-link" href={href} target="_blank" rel="noreferrer">{name}</a>
        </h3>
        {desc && <p className="offer-desc">{desc}</p>}
        {perks.length > 0 && (
          <ul className="offer-perks">
            {perks.map((p, i) => <li key={i}>{p}</li>)}
          </ul>
        )}
      </div>
      <div ref={stubRef} className="offer-side">
        {figure && (
          <div className="offer-figure">
            {figureLabel && <span className="offer-figure-label">{figureLabel}</span>}
            <span className="offer-amt num">{figure}</span>
            {figureNote && <span className="offer-figure-note">{figureNote}</span>}
          </div>
        )}
        {code && (
          <div className="offer-code">
            <span className="offer-figure-label">Code</span>
            <CopyCode code={code} />
          </div>
        )}
        {!figure && !code && stubNote && <span className="offer-stub-note">{stubNote}</span>}
        <span className="offer-cta btn btn-primary btn-sm" aria-hidden="true">
          {cta} <Arrow dir="out" size={14} />
        </span>
      </div>
    </article>
  );
}

Object.assign(window, {
  mountApp, Arrow, TileBand, SplitText, FlipWords, Ticker, SplineScene, reducedMotion, HOME_COORDS, fetchWeather, formatClock, useClock, useChicagoWeather,
  SiteNav, SiteFooter, PageHead, SectionHead, CopyCode, OfferRow, CardFan, LogoWall,
});
