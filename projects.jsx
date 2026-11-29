/* global React, SiteNav, SiteFooter, PageHead, SectionHead, Arrow, mountApp, reducedMotion */
const { useState: pUseState, useEffect: pUseEffect } = React;

/* ─────────────────────────────────────────────────────────────────
   Data. Facts come from each project's own README and live site.
   ───────────────────────────────────────────────────────────────── */
const PRODUCTS = [
  {
    id: "askedpro",
    name: "AskedPro",
    status: "Live",
    icon: "images/projects/askedpro-icon.webp",
    line: "Finds out whether ChatGPT, Gemini and Perplexity name a local business when customers ask who to hire, then fixes the listings that decide it.",
    facts: ["20 questions per town, each asked three times", "0–100 score with a competitor leaderboard", "Public pages on which sites the answers cite"],
    stack: "Python, Cloudflare Workers, D1, Stripe",
    links: [{ label: "askedpro.com", href: "https://askedpro.com" }],
    visual: "askedpro",
    size: "wide",
    tint: "#2ee59d",
  },
  {
    id: "inkrelay",
    name: "InkRelay",
    status: "In development",
    icon: "images/projects/inkrelay-icon.webp",
    line: "Reads the handwriting on your e-ink tablet and files every notebook into the notes and calendar apps you already use.",
    facts: ["Viwoods, Supernote, reMarkable, Boox, Kindle Scribe", "Obsidian, Apple Notes, Notion, Google Docs and 10 more", "Recognized on the Mac, nothing uploaded"],
    stack: "Swift, SwiftUI, Apple Vision",
    links: [],
    visual: "inkrelay",
    size: "wide",
    tint: "#86c2ad",
  },
  {
    id: "scrobblekit",
    name: "ScrobbleKit",
    status: "Open source",
    icon: "images/projects/scrobblekit-icon.webp",
    line: "Sends every song you play in Apple Music to Last.fm and ListenBrainz, from the Mac menu bar and an iPhone companion.",
    facts: ["Catches iPhone, iPad and CarPlay plays", "MusicBrainz matching, separate retries per service", "Siri, Shortcuts and a weekly recap"],
    stack: "Swift, SwiftUI, SwiftData",
    links: [
      { label: "GitHub", href: "https://github.com/urazalievf/scrobblekit" },
      { label: "Download for Mac", href: "https://github.com/urazalievf/scrobblekit/releases/latest" },
    ],
    visual: "scrobble",
    size: "half",
    tint: "#e63680",
  },
  {
    id: "calderwyn",
    name: "Calderwyn",
    status: "Live on Etsy",
    icon: "images/projects/calderwyn-icon.webp",
    line: "A shop of printable party games: bingo, trivia, charades, murder mysteries and escape rooms, delivered as instant PDFs.",
    facts: ["64 listings for holidays, showers and office parties", "One generator builds every PDF, photo, pin and video", "$2.99 to $19.99"],
    stack: "Python, Pillow, pikepdf",
    links: [
      { label: "Etsy shop", href: "https://www.etsy.com/shop/Calderwyn" },
      { label: "Pinterest", href: "https://www.pinterest.com/calderwyn/" },
    ],
    visual: "calderwyn",
    size: "half",
    tint: "#c9a24b",
  },
  {
    id: "cardputer",
    name: "CardputerOS",
    status: "Open source",
    icon: null,
    mark: "C",
    line: "A small app OS for the M5Stack Cardputer pocket computer: notes, voice memos with transcription, chat, translate and tasks, synced to Obsidian.",
    facts: ["13 apps on an ESP32-S3 with 8 MB of flash", "7 themes, every color editable", "201-check self-test on the device"],
    stack: "C++, ESP-IDF, PlatformIO",
    links: [{ label: "GitHub", href: "https://github.com/urazalievf/cardputer" }],
    visual: "cardputer",
    size: "half",
    tint: "#ff7a45",
  },
  {
    id: "168",
    name: "168",
    status: "In development",
    icon: null,
    mark: "168",
    line: "Plan where the 168 hours of your week should go, see where they went, and pick one to three changes every Sunday.",
    facts: ["iPhone and Mac", "Handles the 167- and 169-hour daylight-saving weeks", "Rings per life area, Fitness-style"],
    stack: "Swift, SwiftUI, SwiftData",
    links: [],
    visual: "week",
    size: "half",
    tint: "#5ac8fa",
  },
];

const PIPELINES = [
  {
    id: "wiki",
    name: "Wikipedia Edit Stream",
    line: "A real-time pipeline over Wikimedia's live edit feed, about 50 edits a second. It cleans each edit, computes one-minute stats per wiki and catches edit wars as they happen.",
    facts: ["Edit wars (A→B→A reverts in 10 minutes) found with MATCH_RECOGNIZE", "Exactly-once: idempotent producer, checkpoints, transactional sink", "Recovered a 35-minute backlog at 2,187 events a second"],
    stack: ["Kafka", "Flink SQL", "PyFlink", "Python"],
    href: "https://github.com/urazalievf/wiki-edit-stream",
    diagram: "wiki",
  },
  {
    id: "rewards",
    name: "Card Rewards Data Pipeline",
    line: "A batch pipeline that turns raw card transactions into monthly marts answering one question: did this card's rewards beat its annual fee?",
    facts: ["Bronze, silver and gold layers orchestrated by Airflow", "Card terms kept as SCD Type 2 history, joined as of each day", "Data-quality checks as YAML; failing rows quarantined"],
    stack: ["PySpark", "Spark SQL", "Airflow", "Docker"],
    href: "https://github.com/urazalievf/rewards-data-pipeline",
    diagram: "medallion",
  },
];

// Logos from Simple Icons (CC0), stored in images/tools in brand colors.
const TOOLS = [
  ["Swift", "swift"], ["React", "react"], ["TypeScript", "typescript"], ["Python", "python"],
  ["Apache Spark", "apachespark"], ["Kafka", "apachekafka"], ["Flink", "apacheflink"], ["Airflow", "apacheairflow"],
  ["SQL", "sql"], ["Snowflake", "snowflake"], ["BigQuery", "googlebigquery"], ["Databricks", "databricks"],
  ["Docker", "docker"], ["Firebase", "firebase"], ["Cloudflare", "cloudflare"], ["Stripe", "stripe"],
  ["C++", "cplusplus"], ["ESP32", "espressif"],
].map(([name, icon]) => ({ name, icon: `images/tools/${icon}.svg` }));

/* ─────────────────────────────────────────────────────────────────
   Visuals. Products with real imagery show it; the rest get a drawing.
   ───────────────────────────────────────────────────────────────── */
function Tilt({ children, className = "" }) {
  const onMove = (e) => {
    if (reducedMotion()) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
    el.style.setProperty("--ry", (x * 8).toFixed(2) + "deg");
  };
  const onLeave = (e) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };
  return <div className={"tilt " + className} onPointerMove={onMove} onPointerLeave={onLeave}>{children}</div>;
}

function ScrobbleVisual() {
  const [track, setTrack] = pUseState(null);
  pUseEffect(() => {
    fetch("https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=urazaliev_f&api_key=f0bfcc59305e8b9c3fe9793bf524fb86&limit=1&format=json")
      .then(r => r.json())
      .then(d => {
        const t = d?.recenttracks?.track?.[0];
        if (!t) return;
        const img = (t.image || []).find(i => i.size === "extralarge")?.["#text"] || "";
        setTrack({ title: t.name, artist: t.artist?.["#text"] || "", img, now: t["@attr"]?.nowplaying === "true" });
      }).catch(() => {});
  }, []);
  const t = track || { title: "Hey There Mr. Brooks", artist: "Asking Alexandria", img: "", now: false };
  return (
    <div className="v-scrobble" aria-hidden="true">
      <div className="np">
        <div className="np-art" style={t.img ? { backgroundImage: `url(${t.img})` } : undefined} />
        <div className="np-text">
          <span className="np-label">{t.now ? "Playing now" : "Last played"}</span>
          <span className="np-title">{t.title}</span>
          <span className="np-artist">{t.artist}</span>
        </div>
        <span className="eq"><i /><i /><i /></span>
      </div>
      <div className="np-targets">
        <span className="np-target lastfm"><span className="np-dot" /> Last.fm</span>
        <span className="np-beam" />
        <span className="np-target lb"><span className="np-dot" /> ListenBrainz</span>
      </div>
    </div>
  );
}

const CARDPUTER_APPS = ["Notes", "Voice", "Ask", "Code", "Translate", "Tasks", "Calc", "Timer", "Weather", "IR", "Share", "Files", "Settings"];
function CardputerVisual() {
  return (
    <div className="v-cardputer" aria-hidden="true">
      <div className="cp-body">
        <div className="cp-screen">
          <div className="cp-bar"><span>CardputerOS</span><span className="num">12:04</span></div>
          <div className="cp-grid">
            {CARDPUTER_APPS.slice(0, 12).map((a, i) => (
              <span key={a} className={"cp-app" + (i === 0 ? " is-on" : "")}>{a}</span>
            ))}
          </div>
        </div>
        <div className="cp-keys">
          {Array.from({ length: 56 }).map((_, i) => <i key={i} />)}
        </div>
      </div>
    </div>
  );
}

// One ring per life area, sized by hours in a sample week.
const WEEK = [
  { area: "Sleep", h: 56, c: "#7d7aff" },
  { area: "Work", h: 45, c: "#ff9f0a" },
  { area: "People", h: 20, c: "#ff375f" },
  { area: "Fitness", h: 6, c: "#9be931" },
  { area: "Learning", h: 8, c: "#5ac8fa" },
  { area: "Everything else", h: 33, c: "#3a3a4f" },
];
function WeekVisual() {
  const R = 64, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="v-week" aria-hidden="true">
      <svg viewBox="0 0 180 180" width="180" height="180">
        <circle cx="90" cy="90" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="18" />
        {WEEK.map((w) => {
          const len = (w.h / 168) * C;
          const el = (
            <circle key={w.area} className="wk-seg" cx="90" cy="90" r={R} fill="none" stroke={w.c} strokeWidth="18"
                    strokeDasharray={`${Math.max(0, len - 2)} ${C}`} strokeDashoffset={-acc}
                    transform="rotate(-90 90 90)" strokeLinecap="butt" />
          );
          acc += len;
          return el;
        })}
        <text x="90" y="86" textAnchor="middle" className="wk-n">168</text>
        <text x="90" y="106" textAnchor="middle" className="wk-l">hours a week</text>
      </svg>
      <ul className="wk-legend">
        {WEEK.slice(0, 5).map(w => (
          <li key={w.area}><span style={{ background: w.c }} />{w.area}<b className="num">{w.h}h</b></li>
        ))}
      </ul>
    </div>
  );
}

function ProductVisual({ p }) {
  switch (p.visual) {
    case "askedpro":
      return <Tilt className="v-shot v-shot--light"><img src="images/projects/askedpro-report.webp" alt="" loading="lazy" decoding="async" /></Tilt>;
    case "inkrelay":
      return <Tilt className="v-shot"><img src="images/projects/inkrelay-hero.webp" alt="" loading="lazy" decoding="async" /></Tilt>;
    case "scrobble":
      return <ScrobbleVisual />;
    case "calderwyn":
      return (
        <div className="v-fan" aria-hidden="true">
          {[1, 2, 3].map(i => <img key={i} src={`images/projects/calderwyn-${i}.webp`} alt="" loading="lazy" decoding="async" />)}
        </div>
      );
    case "cardputer":
      return <CardputerVisual />;
    case "week":
      return <WeekVisual />;
    default:
      return null;
  }
}

/* ─────────────────────────────────────────────────────────────────
   Pipeline diagrams: nodes joined by paths, with records flowing.
   ───────────────────────────────────────────────────────────────── */
function Flow({ d, dur = 2.4, n = 3, color = "#a684ff" }) {
  const still = reducedMotion();
  return (
    <g>
      <path d={d} className="pl-path" />
      {!still && Array.from({ length: n }).map((_, i) => (
        <circle key={i} r="2.6" fill={color} className="pl-dot">
          <animateMotion dur={dur + "s"} repeatCount="indefinite" begin={(-i * dur / n) + "s"} path={d} />
        </circle>
      ))}
    </g>
  );
}
function Node({ x, y, w = 96, h = 40, label, sub, tone = "" }) {
  return (
    <g className={"pl-node " + tone}>
      <rect x={x} y={y} width={w} height={h} rx="9" />
      <text x={x + w / 2} y={y + (sub ? 17 : 24)} textAnchor="middle" className="pl-t">{label}</text>
      {sub && <text x={x + w / 2} y={y + 31} textAnchor="middle" className="pl-s">{sub}</text>}
    </g>
  );
}

function WikiDiagram() {
  return (
    <svg className="pl" viewBox="0 0 560 220" role="img" aria-label="Wikimedia events flow through Kafka into Flink SQL, which writes stats, edit-war alerts and a dead-letter queue">
      <Flow d="M108 110 H160" />
      <Flow d="M256 110 H300" dur={2} />
      <Flow d="M396 110 C420 110 420 42 446 42" dur={2.6} color="#ffb454" />
      <Flow d="M396 110 H446" dur={2.2} color="#ffb454" />
      <Flow d="M396 110 C420 110 420 178 446 178" dur={3} n={1} color="#ff7a85" />
      <Node x={12} y={90} label="Wikimedia" sub="~50 edits/s" />
      <Node x={160} y={90} label="Kafka" sub="KRaft broker" tone="is-accent" />
      <Node x={300} y={90} label="Flink SQL" sub="event time" tone="is-accent" />
      <Node x={446} y={22} w={104} label="Per-wiki stats" sub="1-min windows" />
      <Node x={446} y={90} w={104} label="Edit wars" sub="MATCH_RECOGNIZE" />
      <Node x={446} y={158} w={104} label="Dead letters" sub="bad records" tone="is-warn" />
    </svg>
  );
}
function MedallionDiagram() {
  return (
    <svg className="pl" viewBox="0 0 560 220" role="img" aria-label="Raw transactions move through bronze, silver and gold layers into rewards marts, orchestrated by Airflow">
      <path d="M150 52 H470" className="pl-path pl-path--dash" />
      <Node x={226} y={14} w={108} h={36} label="Airflow DAG" tone="is-accent" />
      <Flow d="M104 140 H128" dur={1.6} n={2} />
      <Flow d="M224 140 H248" dur={1.6} n={2} />
      <Flow d="M344 140 H368" dur={1.6} n={2} />
      <Flow d="M464 140 H476" dur={1.2} n={1} color="#ffb454" />
      <Node x={8} y={120} label="Raw" sub="transactions" />
      <Node x={128} y={120} label="Bronze" sub="as landed" tone="is-bronze" />
      <Node x={248} y={120} label="Silver" sub="SCD2 + DQ" tone="is-silver" />
      <Node x={368} y={120} label="Gold" sub="monthly marts" tone="is-gold" />
      <Node x={476} y={120} w={76} label="ROI" sub="vs fee" tone="is-accent" />
      <text x="280" y="200" textAnchor="middle" className="pl-s">failing rows go to quarantine, not to gold</text>
    </svg>
  );
}


/* DataCamp: rebuilt from archived copies of the retired portfolio. */
const DC_PROJECTS = [
  { title: "Exploring London's Travel Network", what: "Twelve years of Transport for London journeys: the busiest modes, the cable car's best months, the Underground's quiet spells.", tools: ["Snowflake", "BigQuery", "Redshift", "Databricks"], date: "Jul 2024", glyph: "tube" },
  { title: "Analyzing Electric Vehicle Charging Habits", what: "Shared charging-station data, read to help apartment managers plan around how tenants actually charge.", tools: ["SQL", "BigQuery", "Redshift", "Databricks"], date: "Jul 2024", glyph: "bolt" },
  { title: "Analyzing Motorcycle Part Sales", what: "Net revenue by product line, month and warehouse for a parts wholesaler, in one query.", tools: ["SQL"], date: "Feb 2025", glyph: "bars" },
  { title: "Analyzing Students' Mental Health", what: "Whether length of stay and social connection track with depression scores among international students.", tools: ["SQL"], date: "Jul 2024", glyph: "scatter" },
  { title: "Conducting a Market Analysis", what: "Search interest in home gyms, workouts and fitness apps, charted to find a product niche.", tools: ["Python", "pandas"], date: "Feb 2025", glyph: "line" },
  { title: "Extracting TV Data Insights", what: "Super Bowl outcomes set against how many people were watching.", tools: ["Python", "pandas"], date: "Feb 2025", glyph: "screen" },
  { title: "When Was the Golden Age of Video Games?", what: "Critic scores, user scores and sales for the top 400 games since 1977, to find the best years.", tools: ["SQL"], date: "Feb 2023", glyph: "pixels" },
];
const DC_TRACKS = [
  { name: "Associate Data Engineer in SQL", kind: "Career track", date: "Jul 2024", hash: "62abf6699d8ab8d76662f052b1e254dfb8feee0b" },
  { name: "Microsoft Azure Fundamentals (AZ-900)", kind: "Skill track", date: "Aug 2024", hash: "1f845ef4f77fde81fb9456a8673db156c9f28fcc" },
  { name: "SQL Fundamentals", kind: "Skill track", date: "Jul 2024", hash: "eeb5128715089ac888062d069f4f485ad89329b8" },
  { name: "Understanding Data Topics", kind: "Skill track", date: "Apr 2023", hash: "1fec096da68cbabf1b146c1536d799d6c72a35af" },
  { name: "SQL Server for Database Administrators", kind: "Skill track", date: "Mar 2023", hash: "c8e6719b76ed8605cb255b05ed1af1da0af55677" },
  { name: "SQL Server Developer", kind: "Career track", date: "Mar 2023", hash: "de7994c3ce5aa86d18d746b842ebf5c3d0c63e5a" },
  { name: "SQL Server Fundamentals", kind: "Skill track", date: "Mar 2023", hash: "caa507133280de80cbb2cee4b50f3b20ff51d2b5" },
  { name: "SQL for Business Analysts", kind: "Skill track", date: "Mar 2023", hash: "6f786bda678de9ac2f99a0888f141c76c90ae9fc" },
  { name: "Associate Data Analyst in SQL", kind: "Career track", date: "Jan 2023", hash: "d9a8e9b392b6c42c44b0d4337bb50b770be7b8f1" },
];
const CERTS = [
  { name: "Databricks Fundamentals", issuer: "Databricks", date: "Jun 2025" },
  { name: "Databricks Generative AI Fundamentals", issuer: "Databricks", date: "Jun 2025" },
  { name: "Azure Data Fundamentals (DP-900)", issuer: "Microsoft", date: "Aug 2024" },
  { name: "Data Literacy", issuer: "DataCamp", date: "Aug 2024", href: "https://www.datacamp.com/skill-verification/DL0039993868445" },
  { name: "AI Fundamentals", issuer: "DataCamp", date: "Aug 2024", href: "https://www.datacamp.com/skill-verification/AIF0029651220807" },
];

/* Small drawings, one per guided project. Shapes only, no data. */
function Glyph({ kind }) {
  const common = { viewBox: "0 0 120 72", width: 120, height: 72, "aria-hidden": true, className: "glyph" };
  switch (kind) {
    case "tube":
      return (
        <svg {...common}>
          <path d="M6 20 H50 L70 40 H114" stroke="#e1251b" />
          <path d="M6 52 H40 L60 32 H114" stroke="#0098d4" />
          <path d="M30 6 V66" stroke="#ffd329" />
          {[[30, 20], [62, 32], [30, 52], [86, 40], [86, 32]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" className="g-stop" />)}
        </svg>
      );
    case "bolt":
      return (
        <svg {...common}>
          {[10, 22, 30, 44, 52, 38, 26, 16, 34, 48].map((h, i) => <rect key={i} x={8 + i * 10} y={66 - h} width="6" height={h} rx="2" className="g-bar" />)}
          <path d="M66 8 L54 34 H64 L58 56 L76 26 H66 Z" className="g-hi" />
        </svg>
      );
    case "bars":
      return (
        <svg {...common}>
          {[[18, 30, 12], [26, 22, 16], [34, 28, 10], [24, 36, 14]].map((st, i) => {
            let y = 66;
            return st.map((h, j) => { y -= h; return <rect key={i + "-" + j} x={14 + i * 26} y={y} width="18" height={h - 2} rx="2" className={"g-stack g-stack-" + j} />; });
          })}
        </svg>
      );
    case "scatter":
      return (
        <svg {...common}>
          {[[14, 50], [22, 44], [30, 46], [38, 36], [46, 40], [54, 30], [62, 34], [70, 24], [78, 28], [86, 18], [94, 22], [102, 12], [26, 56], [58, 48], [90, 40]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.2" className={i > 11 ? "g-dot g-dot-2" : "g-dot"} />)}
        </svg>
      );
    case "line":
      return (
        <svg {...common}>
          <path d="M6 54 C20 50 26 40 38 42 S58 22 70 28 S92 10 114 14" className="g-line" />
          <path d="M6 60 C24 58 36 52 50 54 S82 44 114 40" className="g-line g-line-2" />
        </svg>
      );
    case "screen":
      return (
        <svg {...common}>
          <rect x="22" y="6" width="76" height="48" rx="6" className="g-frame" />
          <path d="M30 44 L44 32 L54 38 L70 20 L90 30" className="g-line" />
          <path d="M48 64 H72 M60 54 V64" className="g-frame-line" />
        </svg>
      );
    case "pixels":
      return (
        <svg {...common}>
          {[3, 5, 4, 7, 9, 8, 6, 5, 4, 3].map((h, i) => Array.from({ length: h }).map((_, j) => (
            <rect key={i + "-" + j} x={10 + i * 10} y={62 - j * 6} width="8" height="5" rx="1" className={j === h - 1 ? "g-pix g-pix-top" : "g-pix"} />
          )))}
        </svg>
      );
    default: return null;
  }
}

function DataCampRecord() {
  return (
    <div className="dc">
      <SectionHead
        title="The DataCamp record"
        sub="DataCamp retired its portfolios in 2026. This is what mine held: guided projects, run across four warehouses, plus the tracks and certifications behind them. Certificate links still resolve on DataCamp."
      />
      <div className="dc-projects reveal-stagger">
        {DC_PROJECTS.map(p => (
          <article key={p.title} className="dc-project surface spot reveal">
            <Glyph kind={p.glyph} />
            <h4>{p.title}</h4>
            <p>{p.what}</p>
            <div className="dc-foot">
              <span className="chips">{p.tools.map(t => <span key={t} className="tag">{t}</span>)}</span>
              <span className="meta num">{p.date}</span>
            </div>
          </article>
        ))}
      </div>

      <div className="dc-lists">
        <div className="dc-list surface reveal">
          <h4>Tracks completed</h4>
          <ol className="timeline">
            {DC_TRACKS.map(t => (
              <li key={t.hash}>
                <span className="meta num">{t.date}</span>
                <a href={`https://www.datacamp.com/statement-of-accomplishment/track/${t.hash}`} target="_blank" rel="noreferrer">
                  {t.name} <Arrow dir="out" size={12} />
                </a>
                <span className={"kind" + (t.kind === "Career track" ? " is-career" : "")}>{t.kind}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="dc-list surface reveal">
          <h4>Certifications</h4>
          <ul className="certs">
            {CERTS.map(c => (
              <li key={c.name}>
                <span className="cert-seal" aria-hidden="true">{c.issuer.slice(0, 1)}</span>
                <span className="cert-text">
                  {c.href
                    ? <a href={c.href} target="_blank" rel="noreferrer">{c.name} <Arrow dir="out" size={12} /></a>
                    : <span className="cert-name">{c.name}</span>}
                  <span className="meta">{c.issuer}, {c.date}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Page
   ───────────────────────────────────────────────────────────────── */
function StatusPill({ status }) {
  const tone = /live|open/i.test(status) ? "is-live" : "is-dev";
  return <span className={"pill " + tone}><span className="pill-dot" />{status}</span>;
}

function ProjectLinks({ links }) {
  if (!links.length) return <span className="meta">Not public yet</span>;
  return (
    <span className="proj-links">
      {links.map(l => (
        <a key={l.href} className="proj-link" href={l.href} target="_blank" rel="noreferrer">
          {l.label} <Arrow dir="out" size={13} />
        </a>
      ))}
    </span>
  );
}

function ProjectsApp() {
  return (
    <>
      <SiteNav active="projects" />

      <main className="container">
        <PageHead
          title="Projects"
          lead="Things I've built outside the day job: apps, a shop, an operating system for a pocket computer, and the data pipelines I build to keep my hands sharp."
        />

        {/* Featured: Cards Vault */}
        <section>
          <article className="feature surface spot reveal" style={{ "--tint": "#e6b656" }}>
            <div className="feature-copy">
              <div className="proj-head">
                <img className="proj-icon" src="images/projects/cardsvault-icon.webp" alt="" width="56" height="56" />
                <div>
                  <h2>Cards Vault</h2>
                  <StatusPill status="Live" />
                </div>
              </div>
              <p className="feature-line">
                A wallet for the credit cards you already hold. It tells you whether each annual fee pays for
                itself, which card to use at a store, and which credits are about to expire. No bank login.
              </p>
              <ul className="facts">
                <li>126 cards from 20 US issuers in the catalog</li>
                <li>Keep, downgrade or cancel verdict before every fee</li>
                <li>15 free tools, from an annual-fee calculator to a 5/24 counter</li>
                <li>Web app and iPhone app, plus a connector for AI assistants</li>
              </ul>
              <p className="stack">React, TypeScript, Firebase, Stripe, Capacitor</p>
              <div className="feature-actions">
                <a className="btn btn-primary" href="https://cardsvault.app" target="_blank" rel="noreferrer">
                  Open cardsvault.app <Arrow dir="out" size={14} />
                </a>
                <a className="btn btn-secondary" href="https://cardsvault.app/tools" target="_blank" rel="noreferrer">Free tools</a>
              </div>
            </div>
            <Tilt className="feature-visual">
              <img src="images/projects/cardsvault-hero.webp" alt="Cards Vault showing $2,056 in credits still claimable across a stack of cards" loading="lazy" decoding="async" />
            </Tilt>
          </article>
        </section>

        <section>
          <SectionHead title="Apps and products" />
          <div className="bento reveal-stagger">
            {PRODUCTS.map(p => (
              <article key={p.id} className={"proj surface spot reveal proj--" + p.size} style={{ "--tint": p.tint }}>
                <div className="proj-visual"><ProductVisual p={p} /></div>
                <div className="proj-body">
                  <div className="proj-head">
                    {p.icon
                      ? <img className="proj-icon" src={p.icon} alt="" width="44" height="44" loading="lazy" />
                      : <span className={"proj-icon proj-icon--mark" + ((p.mark || "").length > 1 ? " is-long" : "")} aria-hidden="true">{p.mark || p.name.slice(0, 1)}</span>}
                    <div>
                      <h3>{p.name}</h3>
                      <StatusPill status={p.status} />
                    </div>
                  </div>
                  <p>{p.line}</p>
                  <ul className="facts">
                    {p.facts.map(f => <li key={f}>{f}</li>)}
                  </ul>
                  <div className="proj-foot">
                    <span className="stack">{p.stack}</span>
                    <ProjectLinks links={p.links} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section>
          <SectionHead
            title="Data engineering"
            sub="My day job is data engineering. These are open-source projects I build end to end, from ingestion to tests."
          />
          <div className="pipelines">
            {PIPELINES.map(pl => (
              <article key={pl.id} className="pipeline surface spot reveal">
                <div className="pipeline-diagram">
                  {pl.diagram === "wiki" ? <WikiDiagram /> : <MedallionDiagram />}
                </div>
                <div className="pipeline-body">
                  <h3>{pl.name}</h3>
                  <p>{pl.line}</p>
                  <ul className="facts">
                    {pl.facts.map(f => <li key={f}>{f}</li>)}
                  </ul>
                  <div className="proj-foot">
                    <span className="chips">{pl.stack.map(s => <span key={s} className="tag">{s}</span>)}</span>
                    <a className="proj-link" href={pl.href} target="_blank" rel="noreferrer">GitHub <Arrow dir="out" size={13} /></a>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <DataCampRecord />
        </section>

        <section aria-label="Tools I use">
          <div className="marquee" aria-hidden="true">
            <div className="marquee-track">
              {[...TOOLS, ...TOOLS].map((t, i) => (
                <span key={i} className="tool">
                  <img src={t.icon} alt="" width="28" height="28" loading="lazy" decoding="async" />
                  {t.name}
                </span>
              ))}
            </div>
          </div>
          <p className="visually-hidden">Tools I use: {TOOLS.map(t => t.name).join(", ")}.</p>
        </section>

        <section>
          <a className="support surface spot reveal" href="pay.html">
            <div>
              <h2>Back the open-source apps</h2>
              <p>ScrobbleKit and CardputerOS are free. GitHub Sponsors and Patreon keep them going; Patreon members get the ScrobbleKit iPhone beta early.</p>
            </div>
            <span className="door-go">Payments <Arrow /></span>
          </a>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

mountApp(<ProjectsApp />);
