"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AFFIRMATIONS,
  BODY_MOVES,
  CATEGORIES,
  dateKey,
  daysAgo,
  seedState,
} from "@/lib/data";
import { store } from "@/lib/store";
import type { StartRecord, TinyAnchorState } from "@/lib/types";

type Screen = "anchor" | "action" | "timer" | "celebrate" | "week";

interface CurrentRun {
  type: "full" | "minimum";
  action: string;
  anchor: string;
}

const RING_C = 2 * Math.PI * 102;
const CONFETTI_COLORS = ["#a85d12", "#c96f2e", "#4f7a5c", "#e8d9b8", "#8a5a3b"];

function AnchorMark({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="5" r="3" />
      <line x1="12" y1="8" x2="12" y2="22" />
      <path d="M5 12H2a10 10 0 0 0 20 0h-3" />
    </svg>
  );
}

function Steps({ current }: { current: number }) {
  const labels = ["1 · Anchor", "2 · Tiny action", "3 · One minute", "4 · Celebrate"];
  return (
    <ol className="steps" aria-hidden="true" style={current === 4 ? { justifyContent: "center" } : undefined}>
      {labels.map((label, i) => (
        <li key={label} className={i + 1 === current ? "on" : i + 1 < current ? "done" : ""}>
          {label}
        </li>
      ))}
    </ol>
  );
}

export default function TinyAnchorApp() {
  const [state, setState] = useState<TinyAnchorState>(() => seedState());
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<Screen>("anchor");
  const [customAnchor, setCustomAnchor] = useState("");
  const [toast, setToast] = useState("");
  const [run, setRun] = useState<CurrentRun | null>(null);
  const [remaining, setRemaining] = useState(60);
  const [paused, setPaused] = useState(false);
  const [affirmation, setAffirmation] = useState("");
  const [bodyMove, setBodyMove] = useState("");
  const [celebrateLeft, setCelebrateLeft] = useState<number | null>(null);
  const [reflect, setReflect] = useState({ tried: "", stuck: "", feeling: "" });
  const [confetti, setConfetti] = useState<
    { left: number; size: number; color: string; duration: number; delay: number }[]
  >([]);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mainCardRef = useRef<HTMLElement | null>(null);
  const pausedRef = useRef(false);
  const remainingRef = useRef(60);

  useEffect(() => {
    setState(store.load());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) store.save(state);
  }, [state, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3200);
  }, []);

  const selectedAnchor = useMemo(
    () => state.anchors.find((a) => a.id === state.selectedAnchorId) ?? state.anchors[0],
    [state.anchors, state.selectedAnchorId]
  );

  const showScreen = useCallback((name: Screen) => {
    setScreen(name);
    requestAnimationFrame(() => {
      mainCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const applySuggestion = useCallback((category: string, index: number) => {
    const list = CATEGORIES[category];
    const s = list[index % list.length];
    setState((prev) => ({ ...prev, category, suggestionIndex: index, action: s.action, minimum: s.minimum }));
  }, []);

  const completeRun = useCallback(() => {
    setRun((current) => {
      if (!current) return current;
      const record: StartRecord = {
        date: dateKey(new Date()),
        anchor: current.anchor,
        action: current.action,
        type: current.type,
        reflection: null,
      };
      setState((prev) => ({
        ...prev,
        records: [...prev.records, record],
        planned: prev.planned + 1,
      }));
      setAffirmation(AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]);
      setBodyMove(BODY_MOVES[Math.floor(Math.random() * BODY_MOVES.length)]);
      setCelebrateLeft(null);
      setReflect({ tried: "", stuck: "", feeling: "" });
      setConfetti(
        Array.from({ length: 42 }, (_, i) => ({
          left: Math.random() * 100,
          size: 6 + Math.random() * 7,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          duration: 1.6 + Math.random() * 1.6,
          delay: Math.random() * 0.5,
        }))
      );
      setTimeout(() => setConfetti([]), 4200);
      setScreen("celebrate");
      return current;
    });
  }, []);

  const startRun = useCallback(
    (type: "full" | "minimum") => {
      const actionText = type === "minimum" ? state.minimum : state.action;
      if (!actionText || !actionText.trim()) {
        showToast("Give your tiny action a few words first.");
        showScreen("action");
        return;
      }
      setRun({ type, action: actionText.trim(), anchor: selectedAnchor.title });
      remainingRef.current = state.timerSeconds;
      setRemaining(state.timerSeconds);
      pausedRef.current = false;
      setPaused(false);
      showScreen("timer");
    },
    [state.action, state.minimum, state.timerSeconds, selectedAnchor, showScreen, showToast]
  );

  // Countdown while the timer screen is active.
  useEffect(() => {
    if (screen !== "timer" || !run) return;
    let last = Date.now();
    const iv = setInterval(() => {
      const now = Date.now();
      if (!pausedRef.current) {
        remainingRef.current -= (now - last) / 1000;
        if (remainingRef.current <= 0) {
          remainingRef.current = 0;
          setRemaining(0);
          clearInterval(iv);
          completeRun();
          return;
        }
        setRemaining(remainingRef.current);
      }
      last = now;
    }, 100);
    return () => clearInterval(iv);
  }, [screen, run, completeRun]);

  const todayDone = state.records.some((r) => r.date === dateKey(new Date()));
  const todayMain = `${selectedAnchor.title}, then ${state.action.charAt(0).toLowerCase()}${state.action.slice(1)}`;

  const weekStats = useMemo(() => {
    const total = state.records.length;
    const rate = state.planned > 0 ? `${Math.round((100 * total) / state.planned)}%` : "–";
    const weekAgo = daysAgo(6);
    const thisWeek = state.records.filter((r) => r.date >= weekAgo).length;
    const byDate: Record<string, number> = {};
    state.records.forEach((r) => {
      byDate[r.date] = (byDate[r.date] || 0) + 1;
    });
    const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const cells = Array.from({ length: 14 }, (_, i) => {
      const n = 13 - i;
      const d = new Date();
      d.setDate(d.getDate() - n);
      const key = dateKey(d);
      return { key, dow: dow[d.getDay()], dom: d.getDate(), count: byDate[key] || 0, isToday: n === 0 };
    });
    const lastReflection = [...state.records].reverse().find((r) => r.reflection) ?? null;
    return { total, rate, thisWeek, cells, lastReflection };
  }, [state.records, state.planned]);

  const addCustomAnchor = () => {
    const v = customAnchor.trim();
    if (!v) {
      showToast("Write your anchor first — “After I…”");
      return;
    }
    const id = `custom-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      anchors: [...prev.anchors, { id, title: v, sub: "Your own anchor" }],
      selectedAnchorId: id,
    }));
    setCustomAnchor("");
    showToast("Anchor added. It is yours now.");
  };

  const saveReflection = () => {
    if (reflect.tried || reflect.stuck || reflect.feeling) {
      setState((prev) => {
        const records = [...prev.records];
        for (let i = records.length - 1; i >= 0; i--) {
          if (records[i].date === dateKey(new Date()) && !records[i].reflection) {
            records[i] = { ...records[i], reflection: { ...reflect } };
            break;
          }
        }
        return { ...prev, records };
      });
      showToast("Saved. Future-you says thanks.");
    }
    setRun(null);
    showScreen("week");
  };

  const startCelebration = () => {
    let left = 3;
    setCelebrateLeft(left);
    const iv = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(iv);
        setCelebrateLeft(0);
      } else {
        setCelebrateLeft(left);
      }
    }, 1000);
  };

  return (
    <div className="wrap">
      <header>
        <a
          className="brand"
          href="#"
          aria-label="Tiny Anchor home"
          onClick={(e) => {
            e.preventDefault();
            showScreen("anchor");
          }}
        >
          <span className="brand-mark">
            <AnchorMark />
          </span>
          <span>
            <span className="brand-name">Tiny Anchor</span>
            <br />
            <span className="brand-sub">One anchored minute at a time</span>
          </span>
        </a>
        <nav aria-label="Main">
          <button
            className="nav-btn"
            aria-current={screen === "week" ? undefined : "page"}
            onClick={() => showScreen("anchor")}
          >
            Start a minute
          </button>
          <button
            className="nav-btn"
            aria-current={screen === "week" ? "page" : undefined}
            onClick={() => showScreen("week")}
          >
            My week
          </button>
        </nav>
      </header>

      <section className="hero">
        <div>
          <h1>
            Attach a new habit to <span className="hl">one you already have</span>
          </h1>
          <p>
            No streaks to break and no alarms to snooze. Pick a moment that already happens every
            day, attach one 60-second action to it, and celebrate before the moment passes.
          </p>
          <div className="hero-actions">
            <button className="btn btn-amber" onClick={() => showScreen("anchor")}>
              Start my minute
            </button>
            <button className="btn btn-ghost" onClick={() => startRun("minimum")}>
              Just the minimum today
            </button>
          </div>
        </div>
        <div className="today-note" aria-label="Today's anchor note">
          <div className="note-anchor" aria-hidden="true">
            <AnchorMark size={18} />
            <span className="rope" />
          </div>
          <div className="t-label">Today&apos;s anchor</div>
          <p className="t-main">{todayMain}</p>
          <p className="t-sub">
            {todayDone
              ? "Already started today. Another minute is welcome, never required."
              : `Minimum version: ${state.minimum} — it fully counts.`}
          </p>
        </div>
      </section>

      <div className="grid">
        <main className="card" ref={mainCardRef}>
          {screen === "anchor" && (
            <section className="screen active" aria-labelledby="anchorTitle">
              <Steps current={1} />
              <h2 id="anchorTitle">Pick your anchor</h2>
              <p className="lede">
                An anchor is something you already do every day. Your new habit rides on it — no
                reminder needed.
              </p>
              <div className="choice-grid" role="group" aria-label="Preset anchors">
                {state.anchors.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className="choice"
                    aria-pressed={a.id === state.selectedAnchorId}
                    onClick={() => setState((prev) => ({ ...prev, selectedAnchorId: a.id }))}
                  >
                    <span className="c-title">{a.title}</span>
                    {a.sub && <span className="c-sub">{a.sub}</span>}
                  </button>
                ))}
              </div>
              <label className="field" htmlFor="customAnchor">
                Or write your own <span className="hint">— e.g. “After I feed the cat”</span>
              </label>
              <div className="inline-form">
                <input
                  type="text"
                  id="customAnchor"
                  placeholder="After I…"
                  maxLength={80}
                  autoComplete="off"
                  value={customAnchor}
                  onChange={(e) => setCustomAnchor(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomAnchor();
                    }
                  }}
                />
                <button className="btn btn-soft" type="button" onClick={addCustomAnchor}>
                  Add anchor
                </button>
              </div>
              <div className="actions">
                <button className="btn btn-navy" onClick={() => showScreen("action")}>
                  Continue
                </button>
                <span className="gentle" aria-live="polite">
                  Anchor: {selectedAnchor.title}
                </span>
              </div>
            </section>
          )}

          {screen === "action" && (
            <section className="screen active" aria-labelledby="actionTitle">
              <Steps current={2} />
              <h2 id="actionTitle">Make it tiny</h2>
              <p className="lede">
                {selectedAnchor.title}, then sixty seconds. So small it feels almost silly. That is
                exactly why it works.
              </p>
              <div className="chip-row" role="group" aria-label="Action category">
                {Object.keys(CATEGORIES).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className="chip"
                    aria-pressed={cat === state.category}
                    onClick={() => applySuggestion(cat, 0)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="suggestion">
                <p className="s-label">Suggested for you</p>
                <p>
                  {state.action} · Minimum: {state.minimum}
                </p>
              </div>
              <label className="field" htmlFor="actionInput">
                Your 60-second action <span className="hint">— edit it, make it yours</span>
              </label>
              <input
                type="text"
                id="actionInput"
                maxLength={120}
                autoComplete="off"
                value={state.action}
                onChange={(e) => setState((prev) => ({ ...prev, action: e.target.value }))}
              />
              <label className="field" htmlFor="minimumInput">
                The minimum version <span className="hint">— for hard days; it still counts</span>
              </label>
              <input
                type="text"
                id="minimumInput"
                maxLength={120}
                autoComplete="off"
                value={state.minimum}
                onChange={(e) => setState((prev) => ({ ...prev, minimum: e.target.value }))}
              />
              <div className="actions">
                <button className="btn btn-navy" onClick={() => startRun("full")}>
                  Start the minute
                </button>
                <button
                  className="btn btn-soft"
                  type="button"
                  onClick={() => applySuggestion(state.category, state.suggestionIndex + 1)}
                >
                  Another idea
                </button>
                <button className="btn btn-quiet" type="button" onClick={() => showScreen("anchor")}>
                  Back
                </button>
              </div>
            </section>
          )}

          {screen === "timer" && run && (
            <section className="screen active" aria-labelledby="timerAction">
              <Steps current={3} />
              <div className="timer-wrap">
                <p className="timer-anchor">{run.anchor}</p>
                <p className="timer-action" id="timerAction">
                  {run.action}
                </p>
                <div className="ring-box" role="timer" aria-label="Countdown">
                  <svg width="224" height="224" viewBox="0 0 230 230" aria-hidden="true">
                    <circle className="ring-bg" cx="115" cy="115" r="102" />
                    <circle
                      className="ring-fg"
                      cx="115"
                      cy="115"
                      r="102"
                      style={{
                        strokeDasharray: RING_C,
                        strokeDashoffset:
                          RING_C * (1 - Math.max(0, Math.min(1, remaining / state.timerSeconds))),
                      }}
                    />
                  </svg>
                  <div className="ring-center">
                    <div className="ring-time">{Math.ceil(remaining)}</div>
                    <div className="ring-label">seconds · just this</div>
                  </div>
                </div>
                <div className="actions timer-actions">
                  <button className="btn btn-amber" onClick={completeRun}>
                    Done, I did it
                  </button>
                  <button
                    className="btn btn-soft"
                    type="button"
                    onClick={() => {
                      pausedRef.current = !pausedRef.current;
                      setPaused(pausedRef.current);
                    }}
                  >
                    {paused ? "Resume" : "Pause"}
                  </button>
                  <button
                    className="btn btn-quiet"
                    type="button"
                    onClick={() => {
                      setRun(null);
                      showToast("No problem. The anchor will be there tomorrow — nothing resets.");
                      showScreen("week");
                    }}
                  >
                    Not now
                  </button>
                </div>
                <p className="gentle">
                  Stopping early is fine. Skipping is fine. Nothing breaks, nothing resets.
                </p>
              </div>
            </section>
          )}

          {screen === "celebrate" && run && (
            <section className="screen active celebrate" aria-labelledby="affirmation">
              <div className="burst" aria-hidden="true">
                {confetti.map((c, i) => (
                  <span
                    key={i}
                    className="confetti"
                    style={{
                      left: `${c.left}%`,
                      width: c.size,
                      height: c.size * 0.55,
                      background: c.color,
                      animationDuration: `${c.duration}s`,
                      animationDelay: `${c.delay}s`,
                    }}
                  />
                ))}
              </div>
              <Steps current={4} />
              <div className="celebrate-badge" aria-hidden="true">
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <p className="affirmation" id="affirmation" aria-live="polite">
                {affirmation}
              </p>
              <p className="gentle">
                {run.anchor}, then: {run.action}
                {run.type === "minimum" ? "  (minimum version — fully counts)" : ""}
              </p>
              <div className="body-move">
                <p>
                  <strong>Seal it with your body, 3 seconds</strong>
                  <br />
                  <span>{bodyMove}</span>
                </p>
                <button
                  className="btn btn-soft"
                  type="button"
                  disabled={celebrateLeft !== null}
                  onClick={startCelebration}
                >
                  {celebrateLeft === null
                    ? "Start 3-second celebration"
                    : celebrateLeft > 0
                      ? `Celebrating… ${celebrateLeft}`
                      : "Celebrated — sealed"}
                </button>
              </div>

              <div className="reflect">
                <h3>Three lines, 30 seconds</h3>
                <p className="lede">Optional. Future-you will thank present-you.</p>
                <label className="field" htmlFor="reflect1">
                  What did I try?
                </label>
                <textarea
                  id="reflect1"
                  rows={1}
                  maxLength={200}
                  placeholder="One honest line…"
                  value={reflect.tried}
                  onChange={(e) => setReflect({ ...reflect, tried: e.target.value })}
                />
                <label className="field" htmlFor="reflect2">
                  Where did it stick — or flow?
                </label>
                <textarea
                  id="reflect2"
                  rows={1}
                  maxLength={200}
                  placeholder="The hard part / the easy part…"
                  value={reflect.stuck}
                  onChange={(e) => setReflect({ ...reflect, stuck: e.target.value })}
                />
                <label className="field" htmlFor="reflect3">
                  One small feeling
                </label>
                <textarea
                  id="reflect3"
                  rows={1}
                  maxLength={200}
                  placeholder="Proud, sleepy, surprised…"
                  value={reflect.feeling}
                  onChange={(e) => setReflect({ ...reflect, feeling: e.target.value })}
                />
                <div className="actions" style={{ justifyContent: "center" }}>
                  <button className="btn btn-navy" onClick={saveReflection}>
                    Save &amp; see my week
                  </button>
                  <button
                    className="btn btn-quiet"
                    type="button"
                    onClick={() => {
                      setRun(null);
                      showScreen("week");
                    }}
                  >
                    Skip for now
                  </button>
                </div>
              </div>
            </section>
          )}

          {screen === "week" && (
            <section className="screen active" aria-labelledby="weekTitle">
              <h2 id="weekTitle">My week, gently</h2>
              <p className="lede">
                Blank days are just blank — not failures. Every amber day is a day you started.
              </p>
              <div className="stat-row">
                <div className="stat">
                  <div className="num">{weekStats.total}</div>
                  <div className="lab">total starts</div>
                </div>
                <div className="stat">
                  <div className="num">{weekStats.rate}</div>
                  <div className="lab">anchor follow-through</div>
                </div>
                <div className="stat">
                  <div className="num">{weekStats.thisWeek}</div>
                  <div className="lab">starts this week</div>
                </div>
              </div>
              <h3>Last 14 days</h3>
              <div className="heat" role="img" aria-label="Heatmap of the last 14 days">
                {weekStats.cells.map((cell) => (
                  <div
                    key={cell.key}
                    className={`heat-cell${cell.count ? " hit" : ""}${cell.isToday ? " today" : ""}`}
                    aria-label={`${cell.key}${cell.count ? `: started ${cell.count} time(s)` : ": blank day, no penalty"}`}
                  >
                    <span className="dow">{cell.dow}</span>
                    <span className="dom">{cell.dom}</span>
                    <span className="mark">
                      {cell.count ? `started${cell.count > 1 ? ` ×${cell.count}` : ""}` : "blank"}
                    </span>
                  </div>
                ))}
              </div>
              <p className="legend">
                <span>
                  <span className="dot dot-hit" />
                  started
                </span>
                <span>
                  <span className="dot dot-blank" />
                  blank day, no penalty
                </span>
                <span>
                  <span className="dot dot-today" />
                  today
                </span>
              </p>
              {weekStats.lastReflection?.reflection && (
                <div style={{ marginTop: 20 }}>
                  <div className="suggestion">
                    <p className="s-label">Latest three lines · {weekStats.lastReflection.date}</p>
                    <p>
                      <strong>Tried:</strong> {weekStats.lastReflection.reflection.tried || "—"}
                      <br />
                      <strong>Stuck / flowed:</strong>{" "}
                      {weekStats.lastReflection.reflection.stuck || "—"}
                      <br />
                      <strong>Felt:</strong> {weekStats.lastReflection.reflection.feeling || "—"}
                    </p>
                  </div>
                </div>
              )}
              <div className="actions">
                <button className="btn btn-amber" onClick={() => showScreen("anchor")}>
                  Start another minute
                </button>
                <button className="btn btn-soft" type="button" onClick={() => startRun("minimum")}>
                  Today: minimum only
                </button>
              </div>
            </section>
          )}
        </main>

        <aside>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3>How Tiny Anchor works</h3>
            <ol className="how">
              <li>
                <span className="n">1</span>
                <p>
                  <span className="h-title">Anchor it.</span> Attach the habit to something you
                  already do — dishes, closing the laptop, putting the phone down.
                </p>
              </li>
              <li>
                <span className="n">2</span>
                <p>
                  <span className="h-title">Shrink it.</span> Sixty seconds, plus a minimum version
                  for hard days. Starting is the whole game.
                </p>
              </li>
              <li>
                <span className="n">3</span>
                <p>
                  <span className="h-title">Celebrate immediately.</span> The celebration is built
                  into the flow, so you never forget the step that makes it stick.
                </p>
              </li>
              <li>
                <span className="n">4</span>
                <p>
                  <span className="h-title">Never reset.</span> Miss a day? The map stays kind. You
                  simply start again at the next anchor.
                </p>
              </li>
            </ol>
          </div>
          <div className="card">
            <h3>Why not another streak app?</h3>
            <p className="lede" style={{ marginBottom: 0 }}>
              Time-based reminders get swiped away, and a broken streak turns one missed day into
              quitting. Tiny Anchor replaces willpower with design: an existing routine as the
              trigger, a minute so small it is hard to refuse, and a celebration you cannot forget.
            </p>
          </div>
        </aside>
      </div>

      <div className="demo-bar" aria-label="Demo controls">
        <p>
          <strong>Demo mode</strong> — no sign-up, sample data included. Switch to a 10-second timer
          to try the full flow quickly.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <span className="seg" role="group" aria-label="Timer length">
            <button
              aria-pressed={state.timerSeconds === 60}
              type="button"
              onClick={() => {
                setState((prev) => ({ ...prev, timerSeconds: 60 }));
                showToast("Timer set to 60 seconds.");
              }}
            >
              60s
            </button>
            <button
              aria-pressed={state.timerSeconds === 10}
              type="button"
              onClick={() => {
                setState((prev) => ({ ...prev, timerSeconds: 10 }));
                showToast("Demo timer: 10 seconds. Try the full flow.");
              }}
            >
              10s demo
            </button>
          </span>
          <button
            className="btn btn-soft"
            type="button"
            onClick={() => {
              setRun(null);
              setState(store.reset());
              showScreen("anchor");
              showToast("Demo data reset. Fresh anchor, fresh minute.");
            }}
          >
            Reset demo data
          </button>
        </div>
      </div>

      <footer>
        Tiny Anchor, a Daily Life Enhancement entry for AWS Amplify Your Ideas. Your data lives in
        your browser; optional account sync on AWS Amplify is on the roadmap.
      </footer>

      <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}
