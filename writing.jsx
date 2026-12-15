/* global React, SiteNav, SiteFooter, PageHead, Arrow, mountApp, reducedMotion */
const { useState: wUseState, useMemo: wUseMemo, useEffect: wUseEffect } = React;

const prettyTag = (t) => t === "all" ? "All" : t.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

/* A post's cover floats beside the cursor while you hover its row
   (mouse only). It trails the pointer a little, eased per frame. */
function useCoverPreview() {
  const [src, setSrc] = wUseState(null);
  const enabled = typeof window !== "undefined" && window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reducedMotion();
  return wUseMemo(() => ({
    src, enabled,
    show: (s) => { if (enabled && s) setSrc(s); },
    hide: () => setSrc(null),
  }), [src, enabled]);
}

function CoverPreview({ api }) {
  const ref = React.useRef(null);
  const [shown, setShown] = wUseState(null);
  wUseEffect(() => { if (api.src) setShown(api.src); }, [api.src]);
  wUseEffect(() => {
    if (!api.enabled) return;
    let x = 0, y = 0, cx = 0, cy = 0, frame = 0, primed = false;
    const move = (e) => { x = e.clientX; y = e.clientY; if (!primed) { cx = x; cy = y; primed = true; } };
    const tick = () => {
      cx += (x - cx) * 0.16;
      cy += (y - cy) * 0.16;
      if (ref.current) ref.current.style.transform = `translate3d(${cx + 28}px, ${cy - 90}px, 0)`;
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    frame = requestAnimationFrame(tick);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(frame); };
  }, [api.enabled]);
  if (!api.enabled) return null;
  return (
    <div ref={ref} className={"cover-preview" + (api.src ? " is-on" : "")} aria-hidden="true">
      {shown && <img src={shown} alt="" />}
    </div>
  );
}

function WritingApp() {
  const preview = useCoverPreview();
  const [posts, setPosts] = wUseState([]);
  const [loading, setLoading] = wUseState(true);

  wUseEffect(() => {
    fetch('https://api.rss2json.com/v1/api.json?rss_url=https://medium.feruzurazaliev.com/feed')
      .then(r => r.json())
      .then(data => {
        if (data.status === 'ok' && data.items) {
          const mapped = data.items.map(item => {
            const snippet = (item.description || '').match(/medium-feed-snippet">(.*?)<\/p>/)?.[1] || '';
            const cats = item.categories || [];
            const tag = cats.find(c => ['data-engineering','python','machine-learning','databricks','data-science'].includes(c))
                     || cats[0] || 'engineering';
            const d = new Date(item.pubDate);
            const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            // Estimate read time at ~220 wpm from the (HTML-stripped) content length.
            const plain = (item.content || item.description || '').replace(/<[^>]+>/g, ' ');
            const words = plain.trim().split(/\s+/).filter(Boolean).length;
            // The feed sometimes carries only an excerpt; don't estimate from that.
            const read  = words >= 400 ? Math.round(words / 220) + ' min read' : '';
            // The feed's thumbnail field is empty; use the post's first image,
            // asked from Medium's CDN at 600px wide.
            const firstImg = ((item.content || '').match(/<img[^>]+src="([^"]+)"/) || [])[1] || '';
            const thumb = (item.thumbnail || firstImg).replace(/\/max\/\d+\//, '/max/600/');
            return { date, title: item.title, sum: snippet, tag, href: item.link, thumb, read };
          });
          setPosts(mapped);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const [filter, setFilter] = wUseState("all");
  const tags = wUseMemo(
    () => ["all", ...Array.from(new Set(posts.map(p => p.tag)))],
    [posts]
  );
  const visible = wUseMemo(
    () => filter === "all" ? posts : posts.filter(p => p.tag === filter),
    [filter, posts]
  );

  return (
    <>
      <SiteNav active="writing" />

      <main className="container">
        <PageHead
          title="Writing"
          lead="Data engineering, mostly. The long pieces live on Medium; this is the index."
        >
          <div className="filters wr-filters" aria-label="Filter by topic">
            {tags.map(tag => (
              <button key={tag} type="button"
                      className={"chip" + (filter === tag ? " is-on" : "")}
                      aria-pressed={filter === tag}
                      onClick={() => setFilter(tag)}>
                {prettyTag(tag)}{tag === "all" && posts.length ? ` ${posts.length}` : ""}
              </button>
            ))}
          </div>
        </PageHead>

        <section aria-label="Posts">
          <CoverPreview api={preview} />
          <ol className="wr-list">
            {loading && Array.from({ length: 4 }).map((_, i) => (
              <li key={i} className="wr-row is-skeleton" aria-hidden="true">
                <span className="wr-date"><span className="sk" /></span>
                <span className="wr-main"><span className="sk sk-title" /><span className="sk" /></span>
              </li>
            ))}
            {visible.map((p) => (
              <li key={p.href}>
                <a className="wr-row" href={p.href} target="_blank" rel="noreferrer"
                   onMouseEnter={() => preview.show(p.thumb)} onMouseLeave={preview.hide}>
                  <span className="wr-date num">{p.date}</span>
                  <span className="wr-main">
                    <span className="wr-title">{p.title}</span>
                    {p.sum && <span className="wr-sum">{p.sum}</span>}
                    <span className="wr-meta">{[p.read, prettyTag(p.tag)].filter(Boolean).join(", ")}</span>
                  </span>
                  <Arrow dir="out" />
                </a>
              </li>
            ))}
          </ol>
          {!loading && visible.length === 0 && (
            <p className="wr-empty">
              {posts.length === 0
                ? <>Medium didn't answer just now. Refresh, or read everything at <a href="https://medium.feruzurazaliev.com" target="_blank" rel="noreferrer">medium.feruzurazaliev.com</a>.</>
                : `Nothing under "${prettyTag(filter)}" yet.`}
            </p>
          )}
        </section>

        <section className="wr-callouts">
          <div className="wr-letter">
            <h2>One letter a month</h2>
            <p>What I read, what I built, what I'd rebuild. Short, low-pressure, never sold. Unsubscribe with one click.</p>
            <a className="btn btn-primary" href="https://medium.feruzurazaliev.com/subscribe" target="_blank" rel="noreferrer">
              Subscribe on Medium <Arrow dir="out" size={14} />
            </a>
          </div>
          <div className="wr-next">
            <h2>In the drafts</h2>
            <ul>
              <li className="is-active"><span className="live-dot" aria-hidden="true" /><span>A long one on Spark partitioning</span></li>
              <li><span>Tasting notes from the Kakheti 2023 vintage</span></li>
              <li><span>A re-read of <em>Skin in the Game</em></span></li>
              <li><span>A short list of unfashionable opinions</span></li>
            </ul>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

mountApp(<WritingApp />);
