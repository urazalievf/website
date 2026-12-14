/* global React, SiteNav, SiteFooter, mountApp, Arrow, SectionHead, SplitText, FlipWords, reducedMotion, LISTEN_SOURCE, useClock, useChicagoWeather, formatClock, LiveCounters, WireGlobe, GoodreadsQuote, Bookshelf, GitHubContributions, ListeningCarousel, ChessDossier, ChessBoard, WineCard, BeerCard */
const { useEffect: hUseEffect, useState: hUseState } = React;

/* ── Brand glyphs for the profiles list ─────────────────────────────── */
const ProfileIcon = ({ name }) => {
  const common = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "currentColor", stroke: "none" };
  switch (name) {
    case "LinkedIn":
      return <svg {...common}><path d="M4.98 3.5C4.98 4.88 3.87 6 2.49 6S0 4.88 0 3.5 1.11 1 2.49 1s2.49 1.12 2.49 2.5zM.22 8h4.53V23H.22V8zM7.5 8h4.34v2.05h.06c.6-1.13 2.07-2.32 4.27-2.32 4.57 0 5.42 3 5.42 6.92V23h-4.52v-6.5c0-1.55-.03-3.55-2.16-3.55-2.16 0-2.49 1.69-2.49 3.43V23H7.5V8z"/></svg>;
    case "X":
      return <svg {...common}><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.255 2.25H8.08l4.713 6.231L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/></svg>;
    case "GitHub":
      return <svg {...common}><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.27-.01-1-.02-1.96-3.2.69-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.62 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.55C20.22 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z"/></svg>;
    case "Medium":
      return <svg {...common}><path d="M2.846 6.887a.84.84 0 0 0-.272-.71L.55 3.733V3.37h6.272l4.847 10.633L15.929 3.37H21.91v.363l-1.732 1.66a.51.51 0 0 0-.193.486v12.21a.51.51 0 0 0 .193.487l1.69 1.66v.362h-8.498v-.362l1.752-1.7c.172-.172.172-.222.172-.487V8.265L9.72 20.564h-.659L3.39 8.265v8.243a1.15 1.15 0 0 0 .314.954l2.28 2.768v.363H.045v-.363l2.28-2.768a1.11 1.11 0 0 0 .293-.954V6.887z"/></svg>;
    case "Goodreads":
      return <svg {...common}><path d="M11.43 21.825c-3.246 0-5.39-1.708-5.567-4.402h2.46c.236 1.488 1.673 2.276 3.472 2.246 2.376-.034 3.652-1.4 3.652-4.612v-1.342h-.043c-.795 1.518-2.357 2.474-4.255 2.474C6.703 16.19 4.327 13.36 4.327 9.583c0-3.853 2.354-6.69 6.91-6.69 1.917 0 3.59.97 4.302 2.486h.043V3.241h2.346v11.654c0 4.595-2.78 6.93-6.498 6.93zm.063-7.78c2.836 0 4.604-2.187 4.604-4.566 0-2.84-1.62-4.71-4.604-4.71-2.985 0-4.604 1.86-4.604 4.71 0 2.38 1.768 4.566 4.604 4.566z"/></svg>;
    case "Last.fm":
      return <svg {...common}><path d="M10.584 17.21l-.88-2.392s-1.43 1.594-3.573 1.594c-1.897 0-3.244-1.649-3.244-4.288 0-3.382 1.704-4.591 3.381-4.591 2.42 0 3.189 1.567 3.849 3.574l.88 2.749c.88 2.667 2.529 4.81 7.285 4.81 3.409 0 5.718-1.044 5.718-3.793 0-2.227-1.265-3.381-3.629-3.93l-1.759-.412c-1.21-.275-1.567-.77-1.567-1.595 0-.934.742-1.484 1.952-1.484 1.32 0 2.034.495 2.144 1.677l2.749-.33c-.22-2.474-1.924-3.492-4.756-3.492-2.502 0-4.948.935-4.948 3.93 0 1.87.907 3.05 3.189 3.6l1.869.44c1.402.331 1.869.907 1.869 1.704 0 1.018-.99 1.43-2.859 1.43-2.777 0-3.93-1.456-4.59-3.464l-.907-2.749c-1.155-3.574-2.997-4.893-6.653-4.893C2.227 5.295 0 7.66 0 11.694c0 3.876 1.98 5.965 5.526 5.965 2.86 0 4.234-1.347 5.058-2.45z"/></svg>;
    default: return null;
  }
};

const SOCIALS = [
  { name: "LinkedIn",  cls: "s-linkedin",  href: "https://www.linkedin.com/in/urazalievf/" },
  { name: "X",         cls: "s-x",         href: "https://www.x.com/urazaliev_f" },
  { name: "GitHub",    cls: "s-github",    href: "https://github.com/urazalievf" },
  { name: "Medium",    cls: "s-medium",    href: "https://medium.feruzurazaliev.com" },
  { name: "Goodreads", cls: "s-goodreads", href: "https://www.goodreads.com/urazaliev_f" },
  { name: "Last.fm",   cls: "s-lastfm",    href: "https://www.last.fm/user/urazaliev_f" },
];

/* The original socials strip: brand-colored marks in one glass card.
   On a mouse the mark under the cursor grows a little (its neighbors
   barely), and its name appears above it. */
function SocialDock() {
  const ref = React.useRef(null);
  hUseEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches)) return;
    const items = Array.from(el.querySelectorAll(".social-tile"));
    let centers = [], frame = 0, x = null;
    // Scaling is anchored at each mark's bottom center, so its horizontal
    // center doesn't move while it grows.
    const measure = () => {
      centers = items.map(it => { const r = it.getBoundingClientRect(); return r.left + r.width / 2; });
    };
    const apply = () => {
      frame = 0;
      items.forEach((it, i) => {
        const d = x == null ? Infinity : Math.abs(x - centers[i]);
        const t = Math.max(0, 1 - d / 70);
        it.style.setProperty("--s", (1 + 0.2 * t).toFixed(3));
      });
    };
    const move = (e) => { if (!centers.length) measure(); x = e.clientX; if (!frame) frame = requestAnimationFrame(apply); };
    const leave = () => { x = null; centers = []; if (!frame) frame = requestAnimationFrame(apply); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); cancelAnimationFrame(frame); };
  }, []);
  return (
    <div className="socials-card surface">
      <div className="socials" ref={ref}>
        {SOCIALS.map(s => (
          <a key={s.name} className={"social-tile " + s.cls} href={s.href} target="_blank" rel="noreferrer" aria-label={s.name}>
            <ProfileIcon name={s.name} />
            <span className="social-tip" aria-hidden="true">{s.name}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

/* Latest Medium post for the Writing door. */
function useLatestPost() {
  const [post, setPost] = hUseState(null);
  hUseEffect(() => {
    fetch("https://api.rss2json.com/v1/api.json?rss_url=https://medium.feruzurazaliev.com/feed")
      .then(r => r.json())
      .then(d => { const it = d?.items?.[0]; if (it) setPost({ title: it.title, href: it.link, date: it.pubDate }); })
      .catch(() => {});
  }, []);
  return post;
}

const BUILDING = [
  { text: "Cards Vault", href: "projects.html" },
  { text: "AskedPro", href: "projects.html" },
  { text: "InkRelay", href: "projects.html" },
  { text: "ScrobbleKit", href: "projects.html" },
  { text: "168", href: "projects.html" },
];

const FAN = ["images/cards/amex-platinum.webp", "images/cards/chase-sapphire-reserve.webp", "images/cards/venture-x.webp"];
const APP_ICONS = ["cardsvault", "askedpro", "inkrelay", "scrobblekit"];

function Doors() {
  const post = useLatestPost();
  return (
    <div className="doors reveal-stagger">
      <a className="door door--projects surface spot reveal tilt-card" href="projects.html">
        <div className="door-body">
          <h3>Projects</h3>
          <p>Cards Vault, AskedPro, InkRelay, ScrobbleKit, a pocket-computer OS and the pipelines behind the day job.</p>
        </div>
        <div className="door-icons" aria-hidden="true">
          {APP_ICONS.map((n, i) => <img key={n} src={`images/projects/${n}-icon.webp`} alt="" style={{ "--i": i }} loading="lazy" />)}
        </div>
        <span className="door-go">See the work <Arrow /></span>
      </a>

      <a className="door door--writing surface spot reveal tilt-card" href="writing.html">
        <div className="door-body">
          <h3>Writing</h3>
          {post
            ? <p className="door-post"><span className="meta">Latest</span>{post.title}</p>
            : <p>Engineering notes and the occasional essay, published on Medium.</p>}
        </div>
        <span className="door-go">Read <Arrow /></span>
      </a>

      <a className="door door--rewards surface spot reveal tilt-card" href="rewards.html">
        <div className="door-body">
          <h3>Referrals</h3>
          <p>Cards I carry, accounts I use, codes I share.</p>
        </div>
        <div className="door-fan" aria-hidden="true">
          {FAN.map((src, i) => <img key={src} src={src} alt="" style={{ "--i": i }} loading="lazy" />)}
        </div>
        <span className="door-go">15 cards, 4 accounts, 13 codes <Arrow /></span>
      </a>

      <a className="door door--pay surface reveal" href="pay.html">
        <div className="meteors" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => <span key={i} style={{ "--i": i }} />)}
        </div>
        <div className="door-body">
          <h3>Payments</h3>
          <p>Settle a bill by card, or back the open-source apps. Stripe, GitHub Sponsors and Patreon, in one place.</p>
        </div>
        <span className="door-pay-marks" aria-hidden="true">
          <img src="images/tools/stripe.svg" alt="" width="22" height="22" />
          <img src="images/tools/githubsponsors.svg" alt="" width="22" height="22" />
          <img src="images/tools/patreon.svg" alt="" width="22" height="22" />
        </span>
        <span className="door-go">Open payments <Arrow /></span>
      </a>
    </div>
  );
}

// Globe size follows the viewport in buckets, so the WebGL scene isn't
// rebuilt on every resize tick and never overflows a phone column.
function pickGlobeSize() {
  const w = window.innerWidth;
  if (w < 420) return 300;
  if (w < 560) return 340;
  if (w < 980) return 400;
  if (w < 1180) return 440;
  return 500;
}

function HomeApp() {
  const [globeSize, setGlobeSize] = hUseState(pickGlobeSize);
  hUseEffect(() => {
    let frame = null;
    const onResize = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        setGlobeSize(prev => { const next = pickGlobeSize(); return next === prev ? prev : next; });
      });
    };
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("resize", onResize); if (frame) cancelAnimationFrame(frame); };
  }, []);

  const now = useClock();
  const weather = useChicagoWeather();

  return (
    <>
      <SiteNav active="home" />

      <main className="container">
        <section className="hero">
          <div className="hero-sweep" aria-hidden="true" />
          <div className="hero-copy">
            <h1 className="hero-name"><SplitText text="Feruz Urazaliev" delay={120} /></h1>
            <div className="settle hero-rest">
              <p className="lead hero-lead">Building data things. Metalcore on repeat. Occasionally losing at chess.</p>
              <ul className="hero-now" aria-label="Right now">
                <li><NowIcon kind="book" /><span>Reading <em>Antifragile</em> for the third time</span></li>
                <li><NowIcon kind="pen" /><span>Drafting a small note on Spark partitioning</span></li>
                <li><NowIcon kind="build" /><span>Building <FlipWords words={BUILDING} /></span></li>
              </ul>
              <div className="hero-actions">
                <a className="btn btn-primary" href="projects.html">See my work <Arrow /></a>
                <a className="btn btn-secondary" href="#profiles">Profiles <Arrow dir="down" /></a>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <WireGlobe key={globeSize} size={globeSize}
                       clock={`${formatClock(now)} CT${weather ? `, ${weather.temp}°F` : ""}`} />
          </div>
        </section>

        <section className="stats-section" aria-label="In numbers">
          <LiveCounters />
        </section>

        <section id="profiles" className="reveal">
          <SectionHead title="Find me online" />
          <SocialDock />
        </section>

        <section>
          <Doors />
        </section>

        <section className="clock">
          <SectionHead title="Off the clock" sub="What I'm reading, playing and pouring, pulled live where the services allow it." />
          <div className="clock-grid">
            <Tile area="books" label="On the nightstand" source="Goodreads" href="https://www.goodreads.com/urazaliev_f">
              <Bookshelf />
            </Tile>
            <Tile area="quote" label="Underlined" source="Goodreads" href="https://www.goodreads.com/urazaliev_f">
              <GoodreadsQuote user="urazaliev_f" />
            </Tile>
            <Tile area="chess" label="Chess" source="Chess.com" href="https://www.chess.com/member/betepcebep">
              <div className="chess-stack">
                <ChessDossier />
                <ChessBoard />
              </div>
            </Tile>
            <Tile area="listen" label="On repeat" source={LISTEN_SOURCE.name} href={LISTEN_SOURCE.href}>
              <ListeningCarousel />
            </Tile>
            <Tile area="wine" label="Last bottle" source="Vivino" href="https://www.vivino.com/users/urazaliev_f">
              <WineCard />
            </Tile>
            <Tile area="beer" label="Last beer" source="Untappd" href="https://untappd.com/user/urazaliev_f">
              <BeerCard />
            </Tile>
            <Tile area="gh" label="Commits" source="GitHub" href="https://github.com/urazalievf">
              <GitHubContributions user="urazalievf" />
            </Tile>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

/* A tile in the Off the clock grid: a small caption above its content. */
function Tile({ area, label, source, href, children }) {
  return (
    <div className={"tile tile--" + area + " reveal"}>
      <div className="tile-cap">
        <span className="tile-label">{label}</span>
        {href && (
          <a className="tile-src" href={href} target="_blank" rel="noreferrer">
            {source} <Arrow dir="out" size={12} />
          </a>
        )}
      </div>
      {children}
    </div>
  );
}

function NowIcon({ kind }) {
  const paths = {
    book: "M3 3.5h4.5A1.5 1.5 0 0 1 9 5v8.5a1.5 1.5 0 0 0-1.5-1.5H3zM15 3.5h-4.5A1.5 1.5 0 0 0 9 5v8.5a1.5 1.5 0 0 1 1.5-1.5H15z",
    pen: "M11.5 3.5l3 3L7 14l-3.5.5L4 11zM10 5l3 3",
    build: "M6.5 5L3 9l3.5 4M11.5 5L15 9l-3.5 4M10 3.5l-2 11",
  };
  return (
    <svg className="now-ico" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor"
         strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[kind]} />
    </svg>
  );
}

mountApp(<HomeApp />);
