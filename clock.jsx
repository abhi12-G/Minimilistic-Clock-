import { useState, useEffect, useRef, createContext, useContext } from "react";

// ── THEME SYSTEM ──────────────────────────────────────────────────────────────
const DARK = {
  bg:        "#0c0c0c",
  surface:   "#111111",
  surfaceHi: "#181818",
  border:    "#1c1c1c",
  borderHi:  "#2a2a2a",
  textPri:   "#ececec",
  textSec:   "#5a5a5a",
  textDim:   "#2e2e2e",
  accent:    "#ececec",
  accentBg:  "#ececec",
  accentFg:  "#0c0c0c",
  ring:      "#ececec",
  ringTrack: "#181818",
  clockFace: "#141414",
  handPri:   "#ddd",
  handSec:   "#bbb",
  handMs:    "#666",
  colonBlink:"#0c0c0c",
};

const LIGHT = {
  bg:        "#f5f3ef",
  surface:   "#edeae4",
  surfaceHi: "#e8e4dc",
  border:    "#ddd9d1",
  borderHi:  "#c8c3ba",
  textPri:   "#1a1a1a",
  textSec:   "#9a9690",
  textDim:   "#c8c4bc",
  accent:    "#1a1a1a",
  accentBg:  "#1a1a1a",
  accentFg:  "#f5f3ef",
  ring:      "#1a1a1a",
  ringTrack: "#e8e4dc",
  clockFace: "#e8e4dc",
  handPri:   "#2a2a2a",
  handSec:   "#555",
  handMs:    "#aaa",
  colonBlink:"#f5f3ef",
};

const ThemeCtx = createContext({ t: DARK, isDark: true });
const useTheme = () => useContext(ThemeCtx);

const TABS = ["CLOCK", "STOPWATCH", "TIMER", "FOCUS"];
const pad = (n) => String(Math.floor(n)).padStart(2, "0");

// ── DIGIT DISPLAY ─────────────────────────────────────────────────────────────
function DigitDisplay({ value, label }) {
  const { t } = useTheme();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
      <span style={{
        fontFamily: "'DM Mono', 'Courier New', monospace",
        fontSize: "clamp(52px, 10vw, 88px)",
        fontWeight: 200,
        color: t.textPri,
        letterSpacing: "-3px",
        lineHeight: 1,
        minWidth: "2ch",
        textAlign: "center",
        transition: "color 0.4s",
      }}>{value}</span>
      {label && <span style={{
        fontSize: 8, letterSpacing: 4, color: t.textSec,
        textTransform: "uppercase", transition: "color 0.4s",
      }}>{label}</span>}
    </div>
  );
}

function Colon({ blink }) {
  const { t } = useTheme();
  const [vis, setVis] = useState(true);
  useEffect(() => {
    if (!blink) return;
    const i = setInterval(() => setVis(v => !v), 500);
    return () => clearInterval(i);
  }, [blink]);
  return (
    <span style={{
      fontFamily: "'DM Mono', 'Courier New', monospace",
      fontSize: "clamp(36px, 7vw, 68px)",
      fontWeight: 100,
      color: blink ? (vis ? t.textPri : t.colonBlink) : t.textDim,
      lineHeight: 1, paddingBottom: 10,
      userSelect: "none", transition: "color 0.08s",
    }}>:</span>
  );
}

// ── CLOCK ─────────────────────────────────────────────────────────────────────
function ClockView() {
  const { t } = useTheme();
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const dateStr = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Local";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 2 }}>
        <DigitDisplay value={pad(h12)} label="HR" />
        <Colon blink={true} />
        <DigitDisplay value={pad(m)} label="MIN" />
        <Colon blink={false} />
        <DigitDisplay value={pad(s)} label="SEC" />
        <span style={{
          fontFamily: "'DM Mono', monospace", fontSize: 13,
          color: t.textSec, marginLeft: 8, marginBottom: 18,
          letterSpacing: 2, transition: "color 0.4s",
        }}>{ampm}</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 11, color: t.textSec, letterSpacing: 3, transition: "color 0.4s" }}>{dateStr}</span>
        <span style={{ fontSize: 9, color: t.textDim, letterSpacing: 5, transition: "color 0.4s" }}>{tz}</span>
      </div>

      <AnalogClock h={h} m={m} s={s} />
    </div>
  );
}

function AnalogClock({ h, m, s }) {
  const { t } = useTheme();
  const size = 148, cx = 74, cy = 74, r = 62;
  const handEnd = (deg, len) => {
    const rad = (deg - 90) * (Math.PI / 180);
    return { x: cx + len * Math.cos(rad), y: cy + len * Math.sin(rad) };
  };
  const sDeg = s * 6, mDeg = m * 6 + s * 0.1, hDeg = (h % 12) * 30 + m * 0.5;
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const a = (i * 6 - 90) * (Math.PI / 180);
    const isMaj = i % 5 === 0;
    const inner = isMaj ? r - 10 : r - 5;
    return { x1: cx + r * Math.cos(a), y1: cy + r * Math.sin(a), x2: cx + inner * Math.cos(a), y2: cy + inner * Math.sin(a), maj: isMaj };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: "visible" }}>
      <circle cx={cx} cy={cy} r={r} fill={t.clockFace} stroke={t.border} strokeWidth="1" style={{ transition: "fill 0.4s, stroke 0.4s" }} />
      {ticks.map((tk, i) => (
        <line key={i} x1={tk.x1} y1={tk.y1} x2={tk.x2} y2={tk.y2}
          stroke={tk.maj ? t.borderHi : t.border} strokeWidth={tk.maj ? 1.5 : 0.8}
          style={{ transition: "stroke 0.4s" }} />
      ))}
      <line x1={cx} y1={cy} x2={handEnd(hDeg, r * 0.50).x} y2={handEnd(hDeg, r * 0.50).y}
        stroke={t.handPri} strokeWidth={2.5} strokeLinecap="round" style={{ transition: "stroke 0.4s" }} />
      <line x1={cx} y1={cy} x2={handEnd(mDeg, r * 0.70).x} y2={handEnd(mDeg, r * 0.70).y}
        stroke={t.handSec} strokeWidth={1.5} strokeLinecap="round" style={{ transition: "stroke 0.4s" }} />
      <line x1={cx} y1={cy} x2={handEnd(sDeg, r * 0.80).x} y2={handEnd(sDeg, r * 0.80).y}
        stroke={t.handMs} strokeWidth={0.8} strokeLinecap="round" style={{ transition: "stroke 0.4s" }} />
      <circle cx={cx} cy={cy} r={2.5} fill={t.textSec} style={{ transition: "fill 0.4s" }} />
    </svg>
  );
}

// ── STOPWATCH ─────────────────────────────────────────────────────────────────
function StopwatchView() {
  const { t } = useTheme();
  const [ms, setMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]);
  const ref = useRef(null);
  const startRef = useRef(0);

  useEffect(() => {
    if (running) {
      startRef.current = Date.now() - ms;
      ref.current = setInterval(() => setMs(Date.now() - startRef.current), 16);
    } else clearInterval(ref.current);
    return () => clearInterval(ref.current);
  }, [running]);

  const totalS = ms / 1000;
  const hh = Math.floor(totalS / 3600);
  const mm = Math.floor((totalS % 3600) / 60);
  const ss = Math.floor(totalS % 60);
  const cs = Math.floor((ms % 1000) / 10);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 2 }}>
        {hh > 0 && <><DigitDisplay value={pad(hh)} label="HR" /><Colon blink={false} /></>}
        <DigitDisplay value={pad(mm)} label="MIN" />
        <Colon blink={false} />
        <DigitDisplay value={pad(ss)} label="SEC" />
        <span style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: "clamp(24px, 4vw, 38px)",
          fontWeight: 200, color: t.textDim,
          marginBottom: 13, letterSpacing: "-1px",
          transition: "color 0.4s",
        }}>.{pad(cs)}</span>
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <Btn onClick={() => setRunning(r => !r)} accent>{running ? "PAUSE" : "START"}</Btn>
        <Btn onClick={running ? () => setLaps(l => [...l, ms]) : () => { setRunning(false); setMs(0); setLaps([]); }} ghost>
          {running ? "LAP" : "RESET"}
        </Btn>
      </div>

      {laps.length > 0 && (
        <div style={{
          width: "100%", maxWidth: 340, maxHeight: 180,
          overflowY: "auto", borderTop: `1px solid ${t.border}`,
        }}>
          {[...laps].reverse().map((l, i) => {
            const li = laps.length - i - 1;
            const tv = l / 1000, prev = li > 0 ? laps[li - 1] / 1000 : 0, diff = tv - prev;
            const isBest = laps.length > 1 && Math.min(...laps.slice(1).map((x, j) => (x - laps[j]) / 1000)) === diff;
            const isWorst = laps.length > 1 && Math.max(...laps.slice(1).map((x, j) => (x - laps[j]) / 1000)) === diff;
            return (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "9px 0", borderBottom: `1px solid ${t.border}`,
                fontFamily: "'DM Mono', monospace", fontSize: 12,
                color: isBest ? t.textPri : isWorst ? t.textSec : t.textSec,
              }}>
                <span style={{ color: t.textDim, fontSize: 10, letterSpacing: 2 }}>LAP {laps.length - i}</span>
                <span style={{ color: isBest ? t.textPri : isWorst ? t.textDim : t.textSec }}>
                  {pad(Math.floor(diff / 60))}:{pad(Math.floor(diff % 60))}.{pad(Math.floor((diff % 1) * 100))}
                </span>
                <span style={{ color: t.textDim }}>
                  {pad(Math.floor(tv / 60))}:{pad(Math.floor(tv % 60))}.{pad(Math.floor((tv % 1) * 100))}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── TIMER ─────────────────────────────────────────────────────────────────────
function TimerView() {
  const { t } = useTheme();
  const [totalMs, setTotalMs] = useState(5 * 60 * 1000);
  const [remaining, setRemaining] = useState(5 * 60 * 1000);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [editing, setEditing] = useState(false);
  const [eH, setEH] = useState(0), [eM, setEM] = useState(5), [eS, setES] = useState(0);
  const ref = useRef(null);
  const startRef = useRef(0);
  const remainAtPause = useRef(5 * 60 * 1000);

  useEffect(() => {
    if (running) {
      startRef.current = Date.now();
      ref.current = setInterval(() => {
        const left = remainAtPause.current - (Date.now() - startRef.current);
        if (left <= 0) {
          clearInterval(ref.current);
          setRemaining(0); setRunning(false); setDone(true);
        } else setRemaining(left);
      }, 80);
    } else {
      clearInterval(ref.current);
      remainAtPause.current = remaining;
    }
    return () => clearInterval(ref.current);
  }, [running]);

  const applyEdit = () => {
    const ms = ((eH * 3600) + (eM * 60) + eS) * 1000;
    if (ms > 0) { setTotalMs(ms); setRemaining(ms); remainAtPause.current = ms; setDone(false); setRunning(false); }
    setEditing(false);
  };
  const reset = () => { clearInterval(ref.current); setRunning(false); setRemaining(totalMs); remainAtPause.current = totalMs; setDone(false); };
  const pct = totalMs > 0 ? remaining / totalMs : 1;
  const C = 2 * Math.PI * 58;
  const rs = remaining / 1000;
  const rh = Math.floor(rs / 3600), rm = Math.floor((rs % 3600) / 60), rss = Math.floor(rs % 60);

  if (editing) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <span style={{ fontSize: 9, letterSpacing: 5, color: t.textSec }}>SET TIMER</span>
      <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
        {[["H", eH, setEH, 23], ["M", eM, setEM, 59], ["S", eS, setES, 59]].map(([lbl, val, set, max]) => (
          <div key={lbl} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <button onClick={() => set(v => Math.min(max, v + 1))} style={{ ...arrowBtnBase, color: t.textSec }}><ChevUp /></button>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 44, fontWeight: 200, color: t.textPri, minWidth: "2ch", textAlign: "center", transition: "color 0.4s" }}>{pad(val)}</span>
            <button onClick={() => set(v => Math.max(0, v - 1))} style={{ ...arrowBtnBase, color: t.textSec }}><ChevDown /></button>
            <span style={{ fontSize: 8, letterSpacing: 4, color: t.textDim }}>{lbl}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <Btn onClick={applyEdit} accent>CONFIRM</Btn>
        <Btn onClick={() => setEditing(false)} ghost>CANCEL</Btn>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div style={{ position: "relative", width: 168, height: 168 }}>
        <svg width={168} height={168} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={84} cy={84} r={58} fill={t.surface} stroke={t.border} strokeWidth={1} style={{ transition: "fill 0.4s, stroke 0.4s" }} />
          <circle cx={84} cy={84} r={58} fill="none" stroke={t.ringTrack} strokeWidth={4} />
          <circle cx={84} cy={84} r={58} fill="none" stroke={done ? t.textDim : t.ring}
            strokeWidth={2} strokeDasharray={C} strokeDashoffset={C * (1 - pct)}
            strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.08s linear, stroke 0.4s" }} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3 }}>
          {done ? (
            <span style={{ fontSize: 11, letterSpacing: 4, color: t.textDim }}>DONE</span>
          ) : (
            <div style={{ display: "flex", alignItems: "baseline", gap: 1 }}>
              {rh > 0 && <><span style={{ fontFamily: "'DM Mono', monospace", fontSize: 26, fontWeight: 200, color: t.textPri, transition: "color 0.4s" }}>{pad(rh)}</span><span style={{ color: t.textDim, fontSize: 18 }}>:</span></>}
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 32, fontWeight: 200, color: t.textPri, transition: "color 0.4s" }}>{pad(rm)}</span>
              <span style={{ color: t.textDim, fontSize: 20, marginBottom: 2 }}>:</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 32, fontWeight: 200, color: t.textPri, transition: "color 0.4s" }}>{pad(rss)}</span>
            </div>
          )}
        </div>
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <Btn onClick={() => { setDone(false); setRunning(r => !r); }} accent disabled={done}>{running ? "PAUSE" : "START"}</Btn>
        <Btn onClick={reset} ghost>RESET</Btn>
        <Btn onClick={() => { reset(); setEditing(true); }} ghost>EDIT</Btn>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {[1, 5, 10, 15, 25, 30].map(mins => (
          <button key={mins} onClick={() => {
            const ms = mins * 60 * 1000;
            setTotalMs(ms); setRemaining(ms); remainAtPause.current = ms;
            setEM(mins); setEH(0); setES(0); setDone(false); setRunning(false);
          }} style={{
            background: "none", border: `1px solid ${t.border}`, color: t.textSec,
            padding: "5px 11px", borderRadius: 2, cursor: "pointer",
            fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 2,
            transition: "all 0.3s",
          }}>{mins}m</button>
        ))}
      </div>
    </div>
  );
}

// ── FOCUS ─────────────────────────────────────────────────────────────────────
const FOCUS_PRESETS = [
  { label: "POMODORO", work: 25, rest: 5, sessions: 4 },
  { label: "DEEP WORK", work: 50, rest: 10, sessions: 2 },
  { label: "SPRINT", work: 15, rest: 3, sessions: 6 },
];

function FocusView() {
  const { t } = useTheme();
  const [preset, setPreset] = useState(0);
  const [phase, setPhase] = useState("work");
  const [session, setSession] = useState(1);
  const [remaining, setRemaining] = useState(FOCUS_PRESETS[0].work * 60 * 1000);
  const [running, setRunning] = useState(false);
  const ref = useRef(null);
  const startRef = useRef(0);
  const pausedAt = useRef(FOCUS_PRESETS[0].work * 60 * 1000);

  const cfg = FOCUS_PRESETS[preset];

  function doReset(p) {
    clearInterval(ref.current);
    const c = FOCUS_PRESETS[p];
    setRunning(false); setPhase("work"); setSession(1);
    const ms = c.work * 60 * 1000;
    setRemaining(ms); pausedAt.current = ms;
  }

  useEffect(() => { doReset(preset); }, [preset]);

  useEffect(() => {
    if (running) {
      startRef.current = Date.now();
      ref.current = setInterval(() => {
        const left = pausedAt.current - (Date.now() - startRef.current);
        setRemaining(Math.max(0, left));
        if (left <= 0) {
          clearInterval(ref.current);
          setPhase(ph => {
            if (ph === "work") {
              setSession(s => {
                if (s >= cfg.sessions) {
                  setRunning(false);
                  return s;
                }
                const ms = cfg.rest * 60 * 1000;
                pausedAt.current = ms; setRemaining(ms);
                return s;
              });
              return session >= cfg.sessions ? "idle" : "rest";
            } else {
              setSession(s => s + 1);
              const ms = cfg.work * 60 * 1000;
              pausedAt.current = ms; setRemaining(ms);
              return "work";
            }
          });
        }
      }, 100);
    } else {
      clearInterval(ref.current);
      pausedAt.current = remaining;
    }
    return () => clearInterval(ref.current);
  }, [running]);

  const totalMs = (phase === "work" ? cfg.work : cfg.rest) * 60 * 1000;
  const pct = totalMs > 0 ? remaining / totalMs : 1;
  const C = 2 * Math.PI * 66;
  const rs = remaining / 1000;
  const rm = Math.floor(rs / 60), rss = Math.floor(rs % 60);
  const isDone = phase === "idle";
  const isRest = phase === "rest";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      {/* Presets */}
      <div style={{ display: "flex", gap: 6 }}>
        {FOCUS_PRESETS.map((p, i) => (
          <button key={i} onClick={() => setPreset(i)} style={{
            background: preset === i ? t.surfaceHi : "none",
            border: `1px solid ${preset === i ? t.borderHi : t.border}`,
            color: preset === i ? t.textPri : t.textDim,
            padding: "5px 10px", borderRadius: 2, cursor: "pointer",
            fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 2,
            transition: "all 0.3s",
          }}>{p.label}</button>
        ))}
      </div>

      {/* Ring */}
      <div style={{ position: "relative", width: 192, height: 192 }}>
        <svg width={192} height={192} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={96} cy={96} r={66} fill={t.surface} stroke={t.border} strokeWidth={1} style={{ transition: "fill 0.4s, stroke 0.4s" }} />
          <circle cx={96} cy={96} r={66} fill="none" stroke={t.ringTrack} strokeWidth={4} />
          <circle cx={96} cy={96} r={66} fill="none"
            stroke={isDone ? t.textDim : isRest ? t.borderHi : t.ring}
            strokeWidth={2} strokeDasharray={C} strokeDashoffset={C * (1 - pct)}
            strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.1s linear, stroke 0.4s" }} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5 }}>
          <span style={{ fontSize: 8, letterSpacing: 5, color: isDone ? t.textDim : isRest ? t.textSec : t.textSec, transition: "color 0.4s" }}>
            {isDone ? "ALL DONE" : isRest ? "BREAK" : "FOCUS"}
          </span>
          {!isDone ? (
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 38, fontWeight: 200, color: t.textPri, letterSpacing: "-1px", transition: "color 0.4s" }}>
              {pad(rm)}:{pad(rss)}
            </span>
          ) : (
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 28, color: t.textSec, transition: "color 0.4s" }}>
              {cfg.sessions}/{cfg.sessions}
            </span>
          )}
          <span style={{ fontSize: 8, letterSpacing: 4, color: t.textDim, transition: "color 0.4s" }}>
            {!isDone && `SESSION ${session}`}
          </span>
        </div>
      </div>

      {/* Dots */}
      <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
        {Array.from({ length: cfg.sessions }, (_, i) => (
          <div key={i} style={{
            width: 5, height: 5, borderRadius: "50%",
            background: i < session ? (isDone ? t.textPri : t.textSec) : t.border,
            border: `1px solid ${i === session - 1 && !isDone ? t.textSec : t.border}`,
            transition: "all 0.4s",
          }} />
        ))}
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <Btn onClick={() => setRunning(r => !r)} accent disabled={isDone}>{running ? "PAUSE" : "START"}</Btn>
        <Btn onClick={() => doReset(preset)} ghost>RESET</Btn>
      </div>

      {/* Stats row */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
        gap: 0, width: "100%", maxWidth: 300,
        marginTop: 4, borderTop: `1px solid ${t.border}`,
        paddingTop: 20, transition: "border-color 0.4s",
      }}>
        {[["WORK", cfg.work + "m"], ["BREAK", cfg.rest + "m"], ["ROUNDS", cfg.sessions + "×"]].map(([k, v], i) => (
          <div key={k} style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
            borderLeft: i > 0 ? `1px solid ${t.border}` : "none",
            transition: "border-color 0.4s",
          }}>
            <span style={{ fontSize: 8, letterSpacing: 4, color: t.textDim, transition: "color 0.4s" }}>{k}</span>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 20, fontWeight: 200, color: t.textSec, transition: "color 0.4s" }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SHARED UI ─────────────────────────────────────────────────────────────────
const arrowBtnBase = {
  background: "none", border: "none", cursor: "pointer",
  padding: 4, display: "flex", alignItems: "center", justifyContent: "center",
};
const ChevUp = () => <svg width={16} height={16} viewBox="0 0 16 16" fill="none"><polyline points="3,11 8,6 13,11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const ChevDown = () => <svg width={16} height={16} viewBox="0 0 16 16" fill="none"><polyline points="3,5 8,10 13,5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;

function Btn({ children, onClick, accent, ghost, disabled }) {
  const { t } = useTheme();
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background: accent ? t.accentBg : "none",
      border: `1px solid ${accent ? t.accentBg : t.border}`,
      color: accent ? t.accentFg : t.textSec,
      padding: "9px 20px", borderRadius: 2, cursor: disabled ? "default" : "pointer",
      fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 3, fontWeight: 500,
      transition: "all 0.4s", opacity: disabled ? 0.25 : 1,
    }}>{children}</button>
  );
}

// ── THEME TOGGLE ──────────────────────────────────────────────────────────────
function ThemeToggle({ isDark, toggle }) {
  const { t } = useTheme();
  return (
    <button onClick={toggle} style={{
      position: "fixed", top: 20, right: 20,
      background: "none", border: `1px solid ${t.border}`,
      color: t.textSec, borderRadius: 2,
      padding: "6px 12px", cursor: "pointer",
      fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 3,
      display: "flex", alignItems: "center", gap: 6,
      transition: "all 0.4s",
    }}>
      {isDark ? (
        <><SunIcon color={t.textSec} /> LIGHT</>
      ) : (
        <><MoonIcon color={t.textSec} /> DARK</>
      )}
    </button>
  );
}

const SunIcon = ({ color }) => (
  <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="4" />
    <line x1="12" y1="2" x2="12" y2="4" /><line x1="12" y1="20" x2="12" y2="22" />
    <line x1="2" y1="12" x2="4" y2="12" /><line x1="20" y1="12" x2="22" y2="12" />
    <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" /><line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
    <line x1="4.93" y1="19.07" x2="6.34" y2="17.66" /><line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />
  </svg>
);
const MoonIcon = ({ color }) => (
  <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

// ── APP ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("CLOCK");
  const [isDark, setIsDark] = useState(true);
  const t = isDark ? DARK : LIGHT;

  return (
    <ThemeCtx.Provider value={{ t, isDark }}>
      <div style={{
        minHeight: "100vh",
        background: t.bg,
        color: t.textPri,
        fontFamily: "'DM Mono', 'Courier New', monospace",
        display: "flex", flexDirection: "column", alignItems: "center",
        padding: "44px 24px 60px",
        transition: "background 0.4s, color 0.4s",
      }}>
        <ThemeToggle isDark={isDark} toggle={() => setIsDark(d => !d)} />

        {/* Wordmark */}
        <div style={{ marginBottom: 52, display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 18, height: 1, background: t.border, transition: "background 0.4s" }} />
          <span style={{ fontSize: 9, letterSpacing: 6, color: t.textDim, transition: "color 0.4s" }}>CHRONOS</span>
          <div style={{ width: 18, height: 1, background: t.border, transition: "background 0.4s" }} />
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex", gap: 0, marginBottom: 56,
          borderBottom: `1px solid ${t.border}`,
          transition: "border-color 0.4s",
        }}>
          {TABS.map(tb => (
            <button key={tb} onClick={() => setTab(tb)} style={{
              background: "none", border: "none", outline: "none",
              color: tab === tb ? t.textPri : t.textDim,
              fontSize: 9, letterSpacing: 4, padding: "8px 16px",
              cursor: "pointer", position: "relative",
              transition: "color 0.3s",
            }}>
              {tb}
              {tab === tb && (
                <div style={{
                  position: "absolute", bottom: -1, left: "15%", right: "15%",
                  height: 1, background: t.textSec,
                  transition: "background 0.4s",
                }} />
              )}
            </button>
          ))}
        </div>

        {/* View */}
        <div style={{ width: "100%", maxWidth: 440, display: "flex", justifyContent: "center" }}>
          {tab === "CLOCK"     && <ClockView />}
          {tab === "STOPWATCH" && <StopwatchView />}
          {tab === "TIMER"     && <TimerView />}
          {tab === "FOCUS"     && <FocusView />}
        </div>
      </div>
    </ThemeCtx.Provider>
  );
}
