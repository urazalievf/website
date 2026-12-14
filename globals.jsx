/* global React, Arrow, formatClock, Ticker */
const { useState: gUseState, useEffect: gUseEffect, useRef: gUseRef } = React;

/* ─────────────────────────────────────────────────────────────────
   Shared helpers
   ───────────────────────────────────────────────────────────────── */
function relativeTime(unixSeconds) {
  if (!unixSeconds) return "";
  const diff = Math.floor(Date.now() / 1000) - Number(unixSeconds);
  if (diff < 60)        return "just now";
  if (diff < 60 * 60)   return Math.floor(diff / 60) + "m ago";
  if (diff < 60 * 60 * 24) return Math.floor(diff / 3600) + "h ago";
  const days = Math.floor(diff / 86400);
  if (days === 1) return "yesterday";
  if (days < 7)   return days + "d ago";
  return new Date(Number(unixSeconds) * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Pause work (polling, WebGL) while an element is off screen.
function useInView(ref, rootMargin = "200px") {
  const [inView, setInView] = gUseState(false);
  gUseEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ─────────────────────────────────────────────────────────────────
   ListeningCarousel — Last.fm recent tracks and top charts.
   ───────────────────────────────────────────────────────────────── */
const LASTFM_API_KEY = "f0bfcc59305e8b9c3fe9793bf524fb86";  // public read-only key
const LASTFM_USER    = "urazaliev_f";
const LASTFM_REFRESH_MS = 60_000;

const LISTEN_VIEWS = [
  { id: "recent",  label: "Recent",      method: "user.getrecenttracks", limit: 10 },
  { id: "artists", label: "Top artists", method: "user.gettopartists",   limit: 10 },
  { id: "albums",  label: "Top albums",  method: "user.gettopalbums",    limit: 10 },
  { id: "tracks",  label: "Top tracks",  method: "user.gettoptracks",    limit: 10 },
];
const LISTEN_PERIODS = [
  { id: "7day",    label: "7 days" },
  { id: "1month",  label: "Month" },
  { id: "3month",  label: "3 months" },
  { id: "12month", label: "Year" },
  { id: "overall", label: "All time" },
];

function LastfmListening() {
  const [view, setView]       = gUseState("recent");
  const [period, setPeriod]   = gUseState("1month");
  const [items, setItems]     = gUseState([]);
  const [loading, setLoading] = gUseState(true);
  const [failed, setFailed]   = gUseState(false);
  const wrapRef = gUseRef(null);
  const inView = useInView(wrapRef);

  gUseEffect(() => {
    if (!LASTFM_API_KEY) { setLoading(false); return; }
    const v = LISTEN_VIEWS.find(x => x.id === view);
    if (!v) return;
    let cancelled = false;
    setLoading(true);

    const pickImg = (arr) => {
      if (!Array.isArray(arr)) return "";
      for (const sz of ["extralarge", "large", "medium", "small"]) {
        const m = arr.find(im => im.size === sz);
        if (m && m["#text"]) return m["#text"];
      }
      return "";
    };

    async function pull() {
      try {
        const params = [
          `method=${v.method}`,
          `user=${encodeURIComponent(LASTFM_USER)}`,
          `api_key=${LASTFM_API_KEY}`,
          `limit=${v.limit}`,
          `format=json`,
        ];
        if (view !== "recent") params.push(`period=${period}`);
        const r = await fetch(`https://ws.audioscrobbler.com/2.0/?${params.join("&")}`);
        if (!r.ok) throw new Error("lastfm " + r.status);
        const data = await r.json();

        let raw = [];
        if (view === "recent")  raw = data?.recenttracks?.track || [];
        if (view === "artists") raw = data?.topartists?.artist  || [];
        if (view === "albums")  raw = data?.topalbums?.album    || [];
        if (view === "tracks")  raw = data?.toptracks?.track    || [];
        if (cancelled) return;

        const fallbackUrl = `https://www.last.fm/user/${LASTFM_USER}`;
        const mapped = raw.map((t, i) => {
          if (view === "recent") {
            const nowPlaying = t["@attr"]?.nowplaying === "true";
            return {
              id: (t.url || t.name) + "-" + i,
              title: t.name || "Untitled",
              subtitle: t.artist?.["#text"] || t.artist?.name || "",
              cover: pickImg(t.image),
              now: nowPlaying,
              trailing: nowPlaying ? "Playing now" : relativeTime(t.date?.uts),
              url: t.url || fallbackUrl,
              rank: null,
            };
          }
          return {
            id: (t.url || t.name) + "-" + i,
            title: t.name || "Untitled",
            subtitle: view === "artists" ? "" : (t.artist?.name || t.artist?.["#text"] || ""),
            cover: pickImg(t.image),
            now: false,
            trailing: `${Number(t.playcount || 0).toLocaleString()} plays`,
            url: t.url || fallbackUrl,
            rank: i + 1,
          };
        });

        // Last.fm artwork is often blank; fill the gaps from iTunes.
        const needArt = mapped.filter(m => !m.cover);
        if (needArt.length) {
          const found = await Promise.all(needArt.map(async (m) => {
            try {
              const q = encodeURIComponent(view === "artists" ? m.title : `${m.subtitle} ${m.title}`);
              const ent = view === "artists" ? "musicArtist" : view === "albums" ? "album" : "song";
              const r2 = await fetch(`https://itunes.apple.com/search?term=${q}&entity=${ent}&limit=1`);
              if (!r2.ok) return [m.id, ""];
              const d2 = await r2.json();
              const art = d2?.results?.[0]?.artworkUrl100;
              return [m.id, art ? art.replace("100x100bb", "200x200bb") : ""];
            } catch { return [m.id, ""]; }
          }));
          const lookup = Object.fromEntries(found);
          mapped.forEach(m => { if (lookup[m.id]) m.cover = lookup[m.id]; });
        }

        if (!cancelled) { setItems(mapped); setFailed(false); setLoading(false); }
      } catch (err) {
        if (!cancelled) { setFailed(true); setLoading(false); }
      }
    }

    pull();
    // Only the recent list changes minute to minute, and only poll while visible.
    const id = view === "recent" && inView ? setInterval(pull, LASTFM_REFRESH_MS) : null;
    return () => { cancelled = true; if (id) clearInterval(id); };
  }, [view, period, inView]);

  const isTop = view !== "recent";
  if (failed && items.length === 0) return <ListenFallback />;

  return (
    <div className="listen panel" ref={wrapRef}>
      <div className="listen-controls">
        <div className="segmented" role="tablist" aria-label="Listening view">
          {LISTEN_VIEWS.map(v => (
            <button key={v.id} type="button" role="tab" aria-selected={view === v.id}
                    className={"segmented-btn" + (view === v.id ? " is-on" : "")}
                    onClick={() => setView(v.id)}>
              {v.label}
            </button>
          ))}
        </div>
        {isTop && (
          <div className="listen-periods" aria-label="Time range">
            {LISTEN_PERIODS.map(p => (
              <button key={p.id} type="button"
                      className={"chip" + (period === p.id ? " is-on" : "")}
                      aria-pressed={period === p.id}
                      onClick={() => setPeriod(p.id)}>
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={"listen-list" + (loading && items.length ? " is-loading" : "")}>
        {loading && items.length === 0 && Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="listen-row is-skeleton" aria-hidden="true">
            <span className="lr-rank" />
            <span className="lr-cover" />
            <span className="lr-text"><span className="sk sk-1" /><span className="sk sk-2" /></span>
          </div>
        ))}
        {!loading && items.length === 0 && !failed && (
          <p className="listen-empty">Nothing in this range yet. Pick a longer one.</p>
        )}
        {items.map(l => (
          <a key={l.id} className={"listen-row" + (l.now ? " is-now" : "")}
             href={l.url} target="_blank" rel="noreferrer">
            <span className="lr-rank num">
              {l.rank != null ? l.rank : l.now ? <span className="eq" aria-label="Playing now"><i /><i /><i /></span> : null}
            </span>
            <span className="lr-cover" aria-hidden="true">
              {l.cover
                ? <img src={l.cover} alt="" loading="lazy" decoding="async"
                       onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
                : <span className="lr-fallback">{(l.title || "?").trim().slice(0, 1).toUpperCase()}</span>}
            </span>
            <span className="lr-text">
              <span className="lr-title">{l.title}</span>
              {l.subtitle && <span className="lr-sub">{l.subtitle}</span>}
            </span>
            <span className={"lr-trailing num" + (l.now ? " is-now" : "")}>{l.trailing}</span>
          </a>
        ))}
      </div>
    </div>
  );
}


/* ListenBrainz (open API, no key). ScrobbleKit sends every Apple Music
   play there. Set the username to switch the tile over. */
const LB_USER = "";
const LISTEN_SOURCE = LB_USER
  ? { name: "ListenBrainz", href: `https://listenbrainz.org/user/${LB_USER}/` }
  : { name: "Last.fm", href: `https://www.last.fm/user/${LASTFM_USER}` };

function ListenFallback() {
  return (
    <div className="listen listen--fallback panel">
      <span className="wave" aria-hidden="true">
        {Array.from({ length: 36 }).map((_, i) => <i key={i} style={{ "--i": i }} />)}
      </span>
      <p>Every song I play in Apple Music is logged by ScrobbleKit. The full history lives on {LISTEN_SOURCE.name}.</p>
      <a className="btn btn-secondary btn-sm" href={LISTEN_SOURCE.href} target="_blank" rel="noreferrer">
        Open {LISTEN_SOURCE.name} <Arrow dir="out" size={14} />
      </a>
    </div>
  );
}

function ListenBrainzListens() {
  const [items, setItems] = gUseState(null);
  gUseEffect(() => {
    let live = true;
    fetch(`https://api.listenbrainz.org/1/user/${encodeURIComponent(LB_USER)}/listens?count=10`)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error("lb " + r.status))))
      .then(d => {
        const rows = (d?.payload?.listens || []).map((l, i) => {
          const tm = l.track_metadata || {};
          const m = tm.mbid_mapping || {};
          return {
            id: (l.listened_at || i) + "-" + i,
            title: tm.track_name || "Untitled",
            subtitle: tm.artist_name || "",
            cover: m.caa_release_mbid && m.caa_id ? `https://coverartarchive.org/release/${m.caa_release_mbid}/${m.caa_id}-250.jpg` : "",
            trailing: relativeTime(l.listened_at),
            url: m.recording_mbid ? `https://musicbrainz.org/recording/${m.recording_mbid}` : LISTEN_SOURCE.href,
          };
        });
        if (live) setItems(rows);
      })
      .catch(() => { if (live) setItems([]); });
    return () => { live = false; };
  }, []);
  if (items && items.length === 0) return <ListenFallback />;
  return (
    <div className="listen panel">
      <div className="listen-list">
        {(items || []).map(l => (
          <a key={l.id} className="listen-row" href={l.url} target="_blank" rel="noreferrer">
            <span className="lr-rank num" />
            <span className="lr-cover" aria-hidden="true">
              {l.cover
                ? <img src={l.cover} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
                : <span className="lr-fallback">{l.title.slice(0, 1).toUpperCase()}</span>}
            </span>
            <span className="lr-text">
              <span className="lr-title">{l.title}</span>
              {l.subtitle && <span className="lr-sub">{l.subtitle}</span>}
            </span>
            <span className="lr-trailing num">{l.trailing}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

function ListeningCarousel() {
  return LB_USER ? <ListenBrainzListens /> : <LastfmListening />;
}

/* ─────────────────────────────────────────────────────────────────
   ChessBoard — a small playable board against a two-ply engine.
   No castling or en passant; pawns promote to queens.
   ───────────────────────────────────────────────────────────────── */
// One filled glyph per piece, colored by side, with the text-style
// selector so phones don't swap in emoji pawns.
const PIECE_GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const PIECE_NAME  = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };
const INITIAL = [
  ["r","n","b","q","k","b","n","r"],
  ["p","p","p","p","p","p","p","p"],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["P","P","P","P","P","P","P","P"],
  ["R","N","B","Q","K","B","N","R"],
];
function isWhite(p) { return p && p === p.toUpperCase() && p !== ""; }
function isBlack(p) { return p && p === p.toLowerCase() && p !== ""; }

function pieceMoves(board, r, c) {
  const p = board[r][c]; if (!p) return [];
  const moves = [];
  const me = isWhite(p) ? "w" : "b";
  const enemy = me === "w" ? "b" : "w";
  const isMine = (q) => (me === "w" ? isWhite(q) : isBlack(q));
  const isEnemy = (q) => q && (me === "w" ? isBlack(q) : isWhite(q));
  const inB = (rr, cc) => rr >= 0 && rr < 8 && cc >= 0 && cc < 8;

  const slide = (dr, dc) => {
    let rr = r + dr, cc = c + dc;
    while (inB(rr, cc)) {
      if (!board[rr][cc]) moves.push([rr, cc]);
      else { if (isEnemy(board[rr][cc])) moves.push([rr, cc]); break; }
      rr += dr; cc += dc;
    }
  };
  const step = (dr, dc) => {
    const rr = r + dr, cc = c + dc;
    if (inB(rr, cc) && !isMine(board[rr][cc])) moves.push([rr, cc]);
  };

  const t = p.toLowerCase();
  if (t === "p") {
    const dir = me === "w" ? -1 : 1;
    const startRow = me === "w" ? 6 : 1;
    if (inB(r+dir, c) && !board[r+dir][c]) {
      moves.push([r+dir, c]);
      if (r === startRow && !board[r+2*dir][c]) moves.push([r+2*dir, c]);
    }
    for (const dc of [-1, 1]) {
      const rr = r+dir, cc = c+dc;
      if (inB(rr, cc) && isEnemy(board[rr][cc])) moves.push([rr, cc]);
    }
  } else if (t === "n") {
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) step(dr, dc);
  } else if (t === "b") {
    for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) slide(dr, dc);
  } else if (t === "r") {
    for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) slide(dr, dc);
  } else if (t === "q") {
    for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]) slide(dr, dc);
  } else if (t === "k") {
    for (const dr of [-1,0,1]) for (const dc of [-1,0,1]) if (dr || dc) step(dr, dc);
  }
  return moves;
}
function squareName(r, c) {
  return "abcdefgh"[c] + (8 - r);
}

const PIECE_VALUE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

function evalBoard(board) {
  let s = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      s += (isWhite(p) ? 1 : -1) * PIECE_VALUE[p.toLowerCase()];
    }
  }
  return s;
}

function applyMove(board, m) {
  const next = board.map(row => row.slice());
  let piece = next[m.from[0]][m.from[1]];
  next[m.from[0]][m.from[1]] = "";
  if (piece === "P" && m.to[0] === 0) piece = "Q";
  else if (piece === "p" && m.to[0] === 7) piece = "q";
  next[m.to[0]][m.to[1]] = piece;
  return next;
}

function allMoves(board, side) {
  const out = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      if ((side === "w") !== isWhite(p)) continue;
      for (const [tr, tc] of pieceMoves(board, r, c)) {
        out.push({ from: [r, c], to: [tr, tc] });
      }
    }
  }
  return out;
}

function searchBest(board, side, depth, alpha, beta) {
  if (depth === 0) return [evalBoard(board), null];
  const moves = allMoves(board, side);
  if (!moves.length) return [side === "w" ? -1e6 : 1e6, null];
  for (let i = moves.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [moves[i], moves[j]] = [moves[j], moves[i]];
  }
  let best = null;
  if (side === "w") {
    let value = -Infinity;
    for (const m of moves) {
      const [v] = searchBest(applyMove(board, m), "b", depth - 1, alpha, beta);
      if (v > value) { value = v; best = m; }
      if (value > alpha) alpha = value;
      if (alpha >= beta) break;
    }
    return [value, best];
  }
  let value = Infinity;
  for (const m of moves) {
    const [v] = searchBest(applyMove(board, m), "w", depth - 1, alpha, beta);
    if (v < value) { value = v; best = m; }
    if (value < beta) beta = value;
    if (alpha >= beta) break;
  }
  return [value, best];
}

function ChessBoard() {
  const [board, setBoard] = gUseState(INITIAL.map(row => row.slice()));
  const [sel, setSel]     = gUseState(null);   // [r,c]
  const [legal, setLegal] = gUseState([]);
  const [turn, setTurn]   = gUseState("w");
  const [moves, setMoves] = gUseState([]);
  const [thinking, setThinking] = gUseState(false);
  const [history, setHistory]   = gUseState([]); // snapshots before each white move
  const [last, setLast]   = gUseState(null);     // { from, to } of the latest move

  gUseEffect(() => {
    if (turn !== "b" || thinking) return;
    setThinking(true);
    const handle = setTimeout(() => {
      const [, m] = searchBest(board, "b", 2, -Infinity, Infinity);
      if (m) {
        const captured = board[m.to[0]][m.to[1]];
        const note = `${squareName(m.from[0], m.from[1])}${captured ? "x" : "-"}${squareName(m.to[0], m.to[1])}`;
        setBoard(applyMove(board, m));
        setMoves(ms => [...ms, { ply: ms.length + 1, t: "b", n: note }]);
        setLast(m);
        setTurn("w");
      }
      setThinking(false);
    }, 280);
    return () => clearTimeout(handle);
  }, [turn]);

  const click = (r, c) => {
    if (thinking || turn !== "w") return;
    const p = board[r][c];
    if (sel) {
      if (sel[0] === r && sel[1] === c) { setSel(null); setLegal([]); return; }
      if (legal.some(([rr, cc]) => rr === r && cc === c)) {
        const captured = board[r][c];
        const note = `${squareName(sel[0], sel[1])}${captured ? "x" : "-"}${squareName(r, c)}`;
        setHistory(h => [...h, { board, moves, last }]);
        setBoard(applyMove(board, { from: sel, to: [r, c] }));
        setMoves(m => [...m, { ply: m.length + 1, t: "w", n: note }]);
        setLast({ from: sel, to: [r, c] });
        setSel(null);
        setLegal([]);
        setTurn("b");
        return;
      }
    }
    if (p && isWhite(p)) {
      setSel([r, c]);
      setLegal(pieceMoves(board, r, c));
    } else {
      setSel(null); setLegal([]);
    }
  };

  const reset = () => {
    setBoard(INITIAL.map(row => row.slice()));
    setSel(null); setLegal([]); setTurn("w"); setMoves([]); setThinking(false);
    setHistory([]); setLast(null);
  };

  const takeBack = () => {
    if (thinking || history.length === 0) return;
    const prev = history[history.length - 1];
    setBoard(prev.board);
    setMoves(prev.moves);
    setLast(prev.last);
    setHistory(h => h.slice(0, -1));
    setTurn("w");
    setSel(null);
    setLegal([]);
  };

  // Pair plies into numbered full moves: 1. e2-e4 e7-e5
  const rows = [];
  for (let i = 0; i < moves.length; i += 2) rows.push([moves[i], moves[i + 1]]);
  const isLast = (r, c) => last && ((last.from[0] === r && last.from[1] === c) || (last.to[0] === r && last.to[1] === c));

  return (
    <div className="chess panel">
      <div className="chess-board" role="group" aria-label="Chess board, you play white">
        {board.map((row, r) =>
          row.map((p, c) => {
            const isSel = sel && sel[0] === r && sel[1] === c;
            const tgt   = legal.some(([rr, cc]) => rr === r && cc === c);
            const cls = [
              "chess-cell",
              (r + c) % 2 === 0 ? "light" : "dark",
              isSel ? "is-selected" : "",
              isLast(r, c) ? "is-last" : "",
              tgt ? (p ? "is-capture" : "is-target") : "",
            ].join(" ");
            const label = squareName(r, c) + (p ? `, ${isWhite(p) ? "white" : "black"} ${PIECE_NAME[p.toLowerCase()]}` : "");
            return (
              <button key={r + "-" + c} type="button" className={cls} onClick={() => click(r, c)}
                      aria-label={label} tabIndex={isWhite(p) || tgt ? 0 : -1}>
                {p && (
                  <span className={"piece " + (isWhite(p) ? "white" : "black")} aria-hidden="true">
                    {PIECE_GLYPH[p.toLowerCase()] + "︎"}
                  </span>
                )}
                {c === 0 && <span className="coord coord-rank" aria-hidden="true">{8 - r}</span>}
                {r === 7 && <span className="coord coord-file" aria-hidden="true">{"abcdefgh"[c]}</span>}
              </button>
            );
          })
        )}
      </div>

      <div className="chess-side">
        <div className="chess-status">
          <span className={"live-dot" + (thinking ? "" : " is-off")} aria-hidden="true" />
          <span aria-live="polite">
            {thinking ? "Engine is thinking" : turn === "w" ? "Your move. You play white." : "Engine to move"}
          </span>
        </div>
        <ol className="chess-moves num" aria-label="Moves">
          {rows.length === 0
            ? <li className="chess-moves-empty">Pick a white piece, then a highlighted square.</li>
            : rows.map(([w, b], i) => (
                <li key={i}>
                  <span className="mv-n">{i + 1}.</span>
                  <span>{w ? w.n : ""}</span>
                  <span>{b ? b.n : ""}</span>
                </li>
              ))}
        </ol>
        <div className="chess-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={takeBack}
                  disabled={thinking || history.length === 0}>Take back</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={reset}
                  disabled={moves.length === 0}>New game</button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Chess.com — official public API, callable from the browser.
   One shared request set for the stats strip and the dossier.
   ───────────────────────────────────────────────────────────────── */
const CHESS_USER = "betepcebep";   // Chess.com username
let chessPromise = null;
function loadChess() {
  if (chessPromise) return chessPromise;
  const base = `https://api.chess.com/pub/player/${CHESS_USER}`;
  const json = (u) => fetch(u).then(r => (r.ok ? r.json() : null)).catch(() => null);
  chessPromise = Promise.all([json(base), json(`${base}/stats`), json(`${base}/games/archives`)])
    .then(async ([profile, stats, arch]) => {
      if (!profile) return null;   // unknown username: show nothing rather than dashes
      let lastGame = null;
      const urls = arch?.archives || [];
      if (urls.length) {
        const month = await json(urls[urls.length - 1]);
        const g = month?.games?.[month.games.length - 1];
        if (g) {
          const meWhite = g.white?.username?.toLowerCase() === CHESS_USER.toLowerCase();
          const mine = meWhite ? g.white : g.black;
          const opp = meWhite ? g.black : g.white;
          const draws = new Set(["agreed", "stalemate", "repetition", "insufficient", "50move", "timevsinsufficient"]);
          lastGame = {
            result: mine?.result === "win" ? "Won" : draws.has(mine?.result) ? "Drew" : "Lost",
            opponent: opp?.username || "someone",
            url: g.url, timeClass: g.time_class || "", endTime: g.end_time || null,
          };
        }
      }
      return {
        url: profile.url || `https://www.chess.com/member/${CHESS_USER}`,
        joined: profile.joined || null,
        lastOnline: profile.last_online || null,
        rapid: stats?.chess_rapid?.last?.rating ?? null,
        blitz: stats?.chess_blitz?.last?.rating ?? null,
        bullet: stats?.chess_bullet?.last?.rating ?? null,
        puzzles: stats?.tactics?.highest?.rating ?? null,
        lastGame,
      };
    });
  return chessPromise;
}
function useChess() {
  const [d, setD] = gUseState(null);
  gUseEffect(() => { let live = true; loadChess().then(v => { if (live) setD(v); }); return () => { live = false; }; }, []);
  return d;
}

function ChessDossier() {
  const d = useChess();
  if (!d) return null;   // loading, or the username isn't on Chess.com
  const online = d.lastOnline && Date.now() / 1000 - d.lastOnline < 600;
  const stats = [
    { key: "rapid", lbl: "Rapid", v: d.rapid },
    { key: "blitz", lbl: "Blitz", v: d.blitz },
    { key: "bullet", lbl: "Bullet", v: d.bullet },
    { key: "puzzles", lbl: "Puzzles, best", v: d.puzzles },
  ];
  const lg = d.lastGame;
  return (
    <div className="dossier panel spot">
      <div className="dossier-head">
        <span className="dossier-who">
          <span className={"live-dot" + (online ? "" : " is-off")} aria-hidden="true" />
          <a className="link" href={d.url} target="_blank" rel="noreferrer">{CHESS_USER}</a>
          <span className="meta">
            {online ? "online now" : d.lastOnline ? `last online ${relativeTime(d.lastOnline)}` : "on Chess.com"}
            {d.joined ? `, playing since ${new Date(d.joined * 1000).getFullYear()}` : ""}
          </span>
        </span>
        {lg && (
          <a className="dossier-last" href={lg.url || d.url} target="_blank" rel="noreferrer">
            <span className={"result result--" + lg.result.toLowerCase()}>{lg.result}</span>
            <span>vs {lg.opponent}</span>
            <span className="meta">{[lg.timeClass, relativeTime(lg.endTime)].filter(Boolean).join(", ")}</span>
            <Arrow dir="out" size={14} />
          </a>
        )}
      </div>
      <dl className="dossier-stats">
        {stats.map(s => (
          <div key={s.key} className="dossier-stat">
            <dt>{s.lbl}</dt>
            <dd><Ticker value={s.v} /></dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Goodreads — read from data/live.json, which the deploy builds from
   Goodreads' official shelf widget every 6 hours (scripts/fetch-live.mjs).
   Browsers can't load that widget themselves: Chrome blocks it.
   ───────────────────────────────────────────────────────────────── */
const GR_PROFILE = "https://www.goodreads.com/urazaliev_f";
const shortTitle = (t) => t.split(":")[0].trim();
let grPromise = null;
function loadGoodreads() {
  if (!grPromise) {
    grPromise = fetch("data/live.json")
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        const g = d && d.goodreads;
        if (!g || !g.ok) return null;
        const fix = (b) => ({ ...b, title: shortTitle(b.title) });
        return { reading: (g.reading || []).map(fix), read: (g.read || []).map(fix), readCount: g.readCount || null };
      })
      .catch(() => null);
  }
  return grPromise;
}
function useGoodreads() {
  const [d, setD] = gUseState(null);
  gUseEffect(() => { let live = true; loadGoodreads().then(v => { if (live) setD(v); }); return () => { live = false; }; }, []);
  return d;
}

/* ─────────────────────────────────────────────────────────────────
   Stars — fractional rating, drawn.
   ───────────────────────────────────────────────────────────────── */
function Stars({ value = 0, size = 16 }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  const star = "M8 1.5l1.9 4 4.4.5-3.3 3 .9 4.3L8 11.1l-3.9 2.2.9-4.3-3.3-3 4.4-.5z";
  const row = (cls) => (
    <span className={cls}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 16 16" aria-hidden="true"><path d={star} /></svg>
      ))}
    </span>
  );
  return (
    <span className="stars" role="img" aria-label={`${value} out of 5`}>
      {row("stars-base")}
      <span className="stars-fill" style={{ width: pct + "%" }}>{row("stars-top")}</span>
    </span>
  );
}

const fmtDay = (iso) => iso ? new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";
function useJson(url) {
  const [d, setD] = gUseState(null);
  gUseEffect(() => { fetch(url).then(r => r.json()).then(setD).catch(() => {}); }, [url]);
  return d;
}

/* ─────────────────────────────────────────────────────────────────
   Last pour — latest Vivino rating and Untappd check-ins.
   ───────────────────────────────────────────────────────────────── */
function WineCard() {
  const w = useJson("wine.json");
  if (!w) return <div className="pour panel is-loading" aria-hidden="true" />;
  const title = [w.winery, w.name, w.vintage].filter(Boolean).join(" ");
  return (
    <a className="pour pour--wine panel spot" href={w.href} target="_blank" rel="noreferrer">
      <div className="pour-label">
        {w.image ? <img src={w.image} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.display = "none"; }} /> : null}
      </div>
      <div className="pour-body">
        <p className="pour-src"><span className="pour-badge pour-badge--vivino" aria-hidden="true" />Vivino</p>
        <h3>{title}</h3>
        <p className="pour-where">{[w.region, w.country].filter(Boolean).join(", ")}</p>
        <div className="pour-rating"><span className="num">{w.rating.toFixed(1)}</span><Stars value={w.rating} /></div>
        {w.notes && <p className="pour-note">{w.notes}</p>}
        <p className="meta">{[w.where, fmtDay(w.date)].filter(Boolean).join(", ")}</p>
      </div>
      {w.stats?.ratings && <span className="pour-count"><Ticker value={w.stats.ratings} /> wines rated</span>}
    </a>
  );
}

function BeerCard() {
  const b = useJson("beer.json");
  if (!b) return <div className="pour panel is-loading" aria-hidden="true" />;
  const [latest, ...rest] = b.checkins || [];
  if (!latest) return null;
  return (
    <a className="pour pour--beer panel spot" href={b.href} target="_blank" rel="noreferrer">
      <div className="pour-glass" aria-hidden="true"><span className="foam" /><span className="bubbles"><i /><i /><i /><i /></span></div>
      <div className="pour-body">
        <p className="pour-src"><span className="pour-badge pour-badge--untappd" aria-hidden="true" />Untappd</p>
        <h3>{latest.beer}</h3>
        <p className="pour-where">{latest.brewery}, {latest.serving.toLowerCase()}</p>
        <div className="pour-rating"><span className="num">{latest.rating.toFixed(1)}</span><Stars value={latest.rating} /></div>
        <p className="meta">{[latest.venue, fmtDay(latest.date)].filter(Boolean).join(", ")}</p>
        {rest.length > 0 && (
          <ul className="pour-more">
            {rest.map((c, i) => <li key={i}><span>{c.beer}</span><span className="meta">{c.brewery}</span><span className="num">{c.rating.toFixed(1)}</span></li>)}
          </ul>
        )}
      </div>
      {b.stats?.checkins && <span className="pour-count"><Ticker value={b.stats.checkins} /> check-ins</span>}
    </a>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Bookshelf — what's on the nightstand, live from Goodreads.
   ───────────────────────────────────────────────────────────────── */
const SHELF_SEED = [
  { title: "Data Engineering with Apache Spark, Delta Lake, and Lakehouse", author: "Manoj Kukreja", cover: "", href: GR_PROFILE },
  { title: "Hands-On Healthcare Data", author: "Andrew Nguyen", cover: "", href: GR_PROFILE },
  { title: "The Art and Business of Online Writing", author: "Nicolas Cole", cover: "", href: GR_PROFILE },
  { title: "Incerto", author: "Nassim Nicholas Taleb", cover: "", href: GR_PROFILE },
];
function Bookshelf() {
  const gr = useGoodreads();
  const books = (gr && gr.reading.length ? gr.reading : SHELF_SEED).slice(0, 4);
  const lastRead = gr && gr.read.find(b => b.rating > 0);
  return (
    <div className="shelf panel spot">
      <p className="meta">Currently reading</p>
      <ul className="shelf-books" style={{ "--n": books.length }}>
        {books.map((b, i) => (
          <li key={b.title} style={{ "--i": i }}>
            <a className="book" href={b.href} target="_blank" rel="noreferrer" title={`${b.title}, ${b.author}`}>
              <span className="book-inner">
                <span className={"book-cover" + (b.cover ? " has-img" : "")}
                      style={b.cover ? { backgroundImage: `url(${b.cover})` } : undefined}>
                  {!b.cover && <span className="book-title">{b.title}</span>}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="shelf-board" aria-hidden="true" />
      <div className="shelf-caption">
        <p className="shelf-title">{books[0].title}</p>
        <p className="meta">{books[0].author}{books.length > 1 ? `, and ${books.length - 1} more on the go` : ""}</p>
      </div>
      {lastRead && (
        <p className="shelf-last">
          Last finished: <a className="link" href={lastRead.href} target="_blank" rel="noreferrer">{lastRead.title}</a>
          <Stars value={lastRead.rating} size={13} />
        </p>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   LiveCounters — four numbers from public sources.
   ───────────────────────────────────────────────────────────────── */
function LiveCounters() {
  const chess = useChess();
  const gr = useGoodreads();
  const [scrobbles, setScrobbles] = gUseState(undefined);
  const [gh, setGh] = gUseState(undefined);
  const [settled, setSettled] = gUseState(false);

  gUseEffect(() => {
    const t = setTimeout(() => setSettled(true), 2500);
    fetch(`https://ws.audioscrobbler.com/2.0/?method=user.getinfo&user=${LASTFM_USER}&api_key=${LASTFM_API_KEY}&format=json`)
      .then(r => r.json())
      .then(d => { const n = parseInt(d?.user?.playcount, 10); setScrobbles(n || null); })
      .catch(() => setScrobbles(null));
    fetch("https://github-contributions-api.jogruber.de/v4/urazalievf?y=last").then(r => r.json())
      .then(d => setGh(d?.total?.lastYear ?? null)).catch(() => setGh(null));
    return () => clearTimeout(t);
  }, []);

  // In order of preference; the strip shows the first four with a value.
  const candidates = [
    { key: "medium", n: 2400, lbl: "Followers on Medium", href: "https://medium.feruzurazaliev.com" },
    { key: "chess", n: chess ? (chess.rapid || chess.blitz) : (chess === null && settled ? null : undefined),
      lbl: "Rapid rating on Chess.com", href: `https://www.chess.com/member/${CHESS_USER}` },
    { key: "books", n: gr ? gr.readCount : (settled ? null : undefined), lbl: "Books read, per Goodreads", href: GR_PROFILE },
    { key: "scrobbles", n: scrobbles, lbl: "Tracks scrobbled on Last.fm", href: `https://www.last.fm/user/${LASTFM_USER}` },
    { key: "github", n: gh, lbl: "Contributions on GitHub this year", href: "https://github.com/urazalievf" },
    { key: "wines", n: 17, lbl: "Wines rated on Vivino", href: "https://www.vivino.com/users/urazaliev_f" },
    { key: "beers", n: 39, lbl: "Check-ins on Untappd", href: "https://untappd.com/user/urazaliev_f" },
  ];
  const waiting = candidates.some(c => c.n === undefined) && !settled;
  const shown = candidates.filter(c => c.n != null).slice(0, 4);

  return (
    <dl className={"stats reveal" + (waiting ? " is-waiting" : "")}>
      {(waiting ? candidates.slice(0, 4) : shown).map(c => (
        <div key={c.key} className="stat">
          <dt>{c.lbl}</dt>
          <dd><a href={c.href} target="_blank" rel="noreferrer"><Ticker value={waiting ? null : c.n} /></a></dd>
        </div>
      ))}
    </dl>
  );
}

/* ─────────────────────────────────────────────────────────────────
   WireGlobe — dotted Earth with the line from Khiva to Chicago.
   globe.gl (~1.8 MB) is fetched after the page has painted, then the
   globe fades in. Rendering pauses whenever the globe is off screen.
   ───────────────────────────────────────────────────────────────── */
const GLOBE_SRC = "https://cdn.jsdelivr.net/npm/globe.gl@2.45.1/dist/globe.gl.min.js";
const PLACES = [
  { name: "Khiva",   lat: 41.378, lng: 60.364 },
  { name: "Chicago", lat: 41.878, lng: -87.630 },
];
let globeLibPromise = null;
function loadGlobeLib() {
  if (window.Globe) return Promise.resolve(window.Globe);
  if (!globeLibPromise) {
    globeLibPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = GLOBE_SRC;
      s.async = true;
      s.onload = () => (window.Globe ? resolve(window.Globe) : reject(new Error("globe.gl missing")));
      s.onerror = () => { globeLibPromise = null; reject(new Error("globe.gl failed to load")); };
      document.head.appendChild(s);
    });
  }
  return globeLibPromise;
}

function WireGlobe({ size = 420, clock }) {
  const wrapRef  = gUseRef(null);
  const mountRef = gUseRef(null);
  const globeRef = gUseRef(null);
  const pinsRef = gUseRef(null);
  const [ready, setReady] = gUseState(false);
  const [failed, setFailed] = gUseState(false);
  const [locState, setLocState] = gUseState("idle");
  const [visitor, setVisitor] = gUseState(null);
  const inView = useInView(wrapRef, "0px");

  gUseEffect(() => {
    let cancelled = false;
    let globe = null;
    const el = mountRef.current;
    if (!el) return;

    const start = () => loadGlobeLib().then(Globe => {
      if (cancelled) return;
      globe = Globe({ animateIn: false, rendererConfig: { antialias: true, alpha: true, powerPreference: "low-power" } })(el);
      globe
        .width(size).height(size)
        .backgroundColor("rgba(0,0,0,0)")
        .showGlobe(true)
        .globeImageUrl(null)
        .showAtmosphere(true)
        .atmosphereColor("#4cc3b3")
        .atmosphereAltitude(0.13)
        .pointOfView({ lat: 52, lng: -14, altitude: 1.9 }, 0);

      const mat = globe.globeMaterial && globe.globeMaterial();
      if (mat && mat.color) { mat.color.set("#10141b"); }

      // Land: ~11,000 evenly spaced dots sampled from real country outlines
      // (Natural Earth 1:110m), drawn as one particle cloud: one draw call.
      fetch("land_dots.json").then(r => r.json()).then(dots => {
        if (cancelled) return;
        globe
          .particlesData([dots])
          .particleLat(p => p[0])
          .particleLng(p => p[1])
          .particleAltitude(0.004)
          .particlesSize(Math.max(1.6, size / 230))
          .particlesSizeAttenuation(false)
          .particlesColor(() => "rgba(196, 204, 214, 0.78)");
        setReady(true);
      }).catch(() => setReady(true));

      // Khiva to Chicago: two pins and the line between them.
      const [a, b] = PLACES;
      globe
        .arcsData([{ startLat: a.lat, startLng: a.lng, endLat: b.lat, endLng: b.lng }])
        .arcColor(() => ["rgba(76,195,179,0.12)", "rgba(125,216,203,1)"])
        .arcAltitudeAutoScale(0.42)
        .arcStroke(0.6)
        .arcDashLength(0.5)
        .arcDashGap(0.12)
        .arcDashInitialGap(1)
        .arcDashAnimateTime(prefersReducedMotion() ? 0 : 4200);
      const pins = (list) => globe
        .pointsData(list)
        .pointLat("lat").pointLng("lng")
        .pointColor((d) => d.color || "#7dd8cb")
        .pointAltitude(0.012)
        .pointRadius(0.62)
        .pointResolution(16);
      pins(PLACES);
      pinsRef.current = pins;

      const controls = globe.controls && globe.controls();
      if (controls) {
        controls.autoRotate = !prefersReducedMotion();
        controls.autoRotateSpeed = 0.35;
        controls.enableZoom = false;
        controls.enablePan = false;
      }
      globeRef.current = globe;
    }).catch(() => { if (!cancelled) setFailed(true); });

    // Let the page paint and settle before pulling 1.8 MB of WebGL.
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(start, { timeout: 1200 })
      : setTimeout(start, 300);

    return () => {
      cancelled = true;
      if (window.cancelIdleCallback && typeof idle === "number") window.cancelIdleCallback(idle);
      clearTimeout(idle);
      if (globe) {
        try { globe.pauseAnimation(); } catch (e) {}
        try { globe._destructor && globe._destructor(); } catch (e) {}
      }
      if (el) el.replaceChildren();
      globeRef.current = null;
    };
  }, [size]);

  // No frames while nobody can see it.
  gUseEffect(() => {
    const g = globeRef.current;
    if (!g || !ready) return;
    try { inView ? g.resumeAnimation() : g.pauseAnimation(); } catch (e) {}
  }, [inView, ready]);

  const locate = () => {
    if (!navigator.geolocation) { setLocState("denied"); return; }
    setLocState("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setLocState("located");
        const g = globeRef.current;
        if (g) {
          const controls = g.controls && g.controls();
          if (controls) controls.autoRotate = false;
          g.pointOfView({ lat, lng, altitude: 1.9 }, prefersReducedMotion() ? 0 : 1200);
          if (pinsRef.current) pinsRef.current([...PLACES, { name: "You", lat, lng, color: "#ffb454" }]);
        }
        fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`)
          .then(r => r.json())
          .then(data => {
            const addr = data.address || {};
            const city = addr.city || addr.town || addr.village || addr.county || "";
            const stateCode = addr["ISO3166-2-lvl4"] ? addr["ISO3166-2-lvl4"].split("-")[1] : "";
            const region = addr.country_code === "us" ? stateCode : (addr.country || "");
            setVisitor([city, region].filter(Boolean).join(", ") || "your spot");
          })
          .catch(() => setVisitor("your spot"));
      },
      () => setLocState("denied"),
      { timeout: 10000 }
    );
  };

  const locLabel = {
    idle: "Locate me",
    locating: "Locating",
    located: visitor || "Located",
    denied: "Location off",
  }[locState];

  return (
    <figure className={"globe" + (ready ? " is-ready" : "") + (failed ? " is-failed" : "")} ref={wrapRef}>
      <div className="globe-stage" style={{ width: size, height: size }}>
        <div ref={mountRef} className="globe-mount" style={{ width: size, height: size }} />
        <figcaption className="globe-hud">
          <button type="button" className="globe-locate" onClick={locate}
                  disabled={locState === "locating" || locState === "located"}>
            <span className={"live-dot" + (locState === "located" ? "" : " is-off")} aria-hidden="true" />
            {locLabel}
          </button>
          {clock && <span className="globe-utc num">{clock}</span>}
        </figcaption>
      </div>
    </figure>
  );
}

/* ─────────────────────────────────────────────────────────────────
   GoodreadsQuote — a liked quote, one at a time.
   ───────────────────────────────────────────────────────────────── */
const TALEB_QUOTES = [
  "The three most harmful addictions are heroin, carbohydrates, and a monthly salary.",
  "Missing a train is only painful if you run after it! Likewise, not matching the idea of success others expect from you is only painful if that's what you are seeking.",
  "Charm is the ability to insult people without offending them; nerdiness the reverse.",
  "Half of the people lie with their lips; the other half with their tears.",
  "What I learned on my own I still remember.",
  "You may never know what type of person someone is unless they are given opportunities to violate moral or ethical codes.",
  "Remember that you are a Black Swan.",
  "The difference between technology and slavery is that slaves are fully aware that they are not free.",
];

function GoodreadsQuote({ user = "urazaliev_f" }) {
  const [idx, setIdx] = gUseState(() => Math.floor(Math.random() * TALEB_QUOTES.length));
  const next = () => setIdx(i => (i + 1) % TALEB_QUOTES.length);
  return (
    <figure className="quote">
      <blockquote key={idx} className="quote-text">
        <p>{TALEB_QUOTES[idx]}</p>
      </blockquote>
      <figcaption className="quote-foot">
        <span className="quote-attrib">Nassim Nicholas Taleb</span>
        <span className="quote-actions">
          <span className="meta num">{idx + 1} of {TALEB_QUOTES.length}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={next}>Next quote</button>
        </span>
      </figcaption>
    </figure>
  );
}

/* ─────────────────────────────────────────────────────────────────
   GitHubContributions — last year of daily contributions.
   ───────────────────────────────────────────────────────────────── */
function GitHubContributions({ user = "urazalievf" }) {
  const [data, setData] = gUseState(null);
  const [failed, setFailed] = gUseState(false);

  gUseEffect(() => {
    const ctrl = new AbortController();
    fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("bad response"))))
      .then((d) => { if (d && Array.isArray(d.contributions)) setData(d); else setFailed(true); })
      .catch((e) => { if (e?.name !== "AbortError") setFailed(true); });
    return () => ctrl.abort();
  }, [user]);

  if (failed) return null;

  const days = data?.contributions ?? [];
  let weeks = [];
  if (days.length) {
    const lead = new Date(days[0].date + "T00:00:00Z").getUTCDay();
    const padded = [...Array.from({ length: lead }, () => null), ...days];
    for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));
  }
  while (weeks.length < 53) weeks.push([]);
  weeks = weeks.slice(-53);

  let lastMonth = -1;
  let lastLabelAt = -10;
  const monthLabels = weeks.map((week, wi) => {
    const firstDay = week.find(Boolean);
    if (!firstDay) return "";
    const d = new Date(firstDay.date + "T00:00:00Z");
    const m = d.getUTCMonth();
    if (m === lastMonth) return "";
    lastMonth = m;
    if (wi - lastLabelAt < 3) return "";
    lastLabelAt = wi;
    return d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  });

  const total = data?.total?.lastYear ?? days.reduce((a, d) => a + (d?.count || 0), 0);
  const loading = !data;

  return (
    <div className="gh panel">
      <p className="gh-total">
        {loading ? "Loading contributions" : <><span className="num">{total.toLocaleString("en-US")}</span> contributions in the last year</>}
      </p>
      <div className="gh-scroll">
        <div className="gh-grid-wrap">
          <div className="gh-months" aria-hidden="true">
            {monthLabels.map((m, i) => <span key={i}>{m}</span>)}
          </div>
          <div className={"gh-grid" + (loading ? " is-loading" : "")} role="img"
               aria-label={loading ? "Loading GitHub contributions" : `${total} GitHub contributions in the last year`}>
            {weeks.flatMap((week, wi) =>
              Array.from({ length: 7 }).map((_, di) => {
                const day = week[di];
                const key = `${wi}-${di}`;
                if (!day) return <span key={key} className="gh-cell is-empty" />;
                return (
                  <span key={key} className="gh-cell" data-level={day.level}
                        title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`} />
                );
              })
            )}
          </div>
        </div>
      </div>
      <div className="gh-legend meta" aria-hidden="true">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((l) => <span key={l} className="gh-cell" data-level={l} />)}
        <span>More</span>
      </div>
    </div>
  );
}

Object.assign(window, {
  LISTEN_SOURCE, ListeningCarousel, ChessBoard, ChessDossier, WineCard, BeerCard, Bookshelf,
  LiveCounters, WireGlobe, GoodreadsQuote, GitHubContributions,
});
