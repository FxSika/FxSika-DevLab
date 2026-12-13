import { useEffect, useId } from "react";

const INK = "#2a1f3d";
const Eye = ({ x, up = 0 }) => (
  <g className="mascot-blink">
    <ellipse cx={x} cy={60 - up} rx="8" ry="9.5" fill={INK} />
    <circle cx={x + 3} cy={56 - up} r="3.2" fill="#fff" />
    <circle cx={x - 3} cy={64 - up} r="1.5" fill="#fff" opacity=".85" />
  </g>
);
const Star = ({ x }) => <path d={`M${x} 50l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.6-6.2 3.6 1.4-7-5.2-4.8 7-.8z`} fill="#ffd166" stroke={INK} strokeWidth="2" strokeLinejoin="round" />;

const EYES = {
  idle: <><Eye x={43} /><Eye x={77} /></>,
  happy: <g fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round"><path d="M35 62q8-9 16 0" /><path d="M69 62q8-9 16 0" /></g>,
  thinking: <><Eye x={45} up={3} /><Eye x={79} up={3} /><path d="M70 44l14-3" stroke={INK} strokeWidth="3" strokeLinecap="round" /></>,
  sad: <><Eye x={43} /><Eye x={77} /><g stroke={INK} strokeWidth="3" strokeLinecap="round"><path d="M33 47l11 4" /><path d="M87 47l-11 4" /></g><path d="M34 70q-3 5 0 7q3-2 0-7z" fill="#7cc8ff" /></>,
  party: <><Star x={43} /><Star x={77} /></>,
};
const MOUTH = {
  idle: <path d="M54 79q3 3.5 6 0q3 3.5 6 0" fill="none" />,
  happy: <path d="M52 78q8 10 16 0z" fill="#ff7a8a" />,
  thinking: <path d="M56 81q4-2 8 0" fill="none" />,
  sad: <path d="M54 83q6-5 12 0" fill="none" />,
  party: <path d="M51 77q9 13 18 0z" fill="#ff7a8a" />,
};

export default function Mascot({ mood = "idle", size = 40, className = "", bounce = false }) {
  const u = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 120 112" width={size} height={size * 0.93} className={`mascot ${bounce ? "mascot-bounce" : ""} ${className}`} role="img" aria-label={`Sika the fox, ${mood}`} data-testid={`mascot-${mood}`} overflow="visible">
      <defs>
        <linearGradient id={`f${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb054" /><stop offset="1" stopColor="#ff7432" /></linearGradient>
      </defs>
      <g className="mascot-tail">
        <path d="M86 94c22 2 32-16 24-34-1 14-12 24-26 22z" fill={`url(#f${u})`} />
        <path d="M110 60c5 6 5 14 1 20-5-4-6-12-1-20z" fill="#fff6ec" />
      </g>
      <g className="mascot-ear-l">
        <path d="M22 50C14 30 16 12 24 6c12 6 24 18 28 30z" fill={`url(#f${u})`} />
        <path d="M27 40c-4-11-3-21 0-25 6 5 12 12 15 19z" fill="#ffc9a8" />
        <path d="M24 6c-4 3-6 9-6 15 3-5 8-8 12-10-2-3-4-5-6-5z" fill="#5a2e1d" />
      </g>
      <g className="mascot-ear-r">
        <path d="M98 50c8-20 6-38-2-44-12 6-24 18-28 30z" fill={`url(#f${u})`} />
        <path d="M93 40c4-11 3-21 0-25-6 5-12 12-15 19z" fill="#ffc9a8" />
        <path d="M96 6c4 3 6 9 6 15-3-5-8-8-12-10 2-3 4-5 6-5z" fill="#5a2e1d" />
      </g>
      <path d="M60 26c28 0 47 16 47 38 0 4-1 8-3 11l7 4-9 1c-8 12-24 20-42 20s-34-8-42-20l-9-1 7-4c-2-3-3-7-3-11 0-22 19-38 47-38z" fill={`url(#f${u})`} />
      <path d="M60 30c-4 7-4 16 0 24 4-8 4-17 0-24z" fill="#fff6ec" opacity=".9" />
      <path d="M60 58c-14 0-27 6-36 14-2 7 2 14 10 19 8 6 17 9 26 9s18-3 26-9c8-5 12-12 10-19-9-8-22-14-36-14z" fill="#fff6ec" />
      <ellipse cx="30" cy="75" rx="6.5" ry="3.8" fill="#ff8fa3" opacity=".6" />
      <ellipse cx="90" cy="75" rx="6.5" ry="3.8" fill="#ff8fa3" opacity=".6" />
      {EYES[mood]}
      <path d="M54.5 70q5.5-2.5 11 0q-1.5 5-5.5 6.5q-4-1.5-5.5-6.5z" fill={INK} />
      <ellipse cx="58.5" cy="70.6" rx="1.8" ry="1" fill="#fff" opacity=".7" />
      <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">{MOUTH[mood]}</g>
      <path d="M40 97q20 10 40 0l-3 8q-17 8-34 0z" fill="#7c8cff" />
      <circle cx="60" cy="104" r="2.4" fill="#ffd166" />
      {mood === "thinking" && <g fill="#c9c3e6"><circle cx="102" cy="26" r="3" /><circle cx="110" cy="15" r="4.5" /></g>}
      {mood === "party" && (
        <g>
          <path d="M60 0l13 27H47z" fill="#7c8cff" /><path d="M53.5 13.5h13M50 21h20" stroke="#ffd166" strokeWidth="3" />
          <circle cx="60" cy="0" r="3.5" fill="#ff7a8a" />
          <circle cx="8" cy="38" r="3" fill="#ffd166" /><circle cx="114" cy="40" r="3" fill="#4ade80" />
          <path d="M4 58l7 2M109 56l7-3" stroke="#ff7a8a" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export function Bubble({ mood, children, size = 44, testid = "mascot-bubble" }) {
  return (
    <div className="flex items-end gap-2 fade-in" data-testid={testid}>
      <Mascot mood={mood} size={size} bounce={mood === "party"} />
      <div className="relative rounded-xl rounded-bl-sm border bg-card px-3 py-2 text-[12.5px] leading-snug shadow-sm">{children}</div>
    </div>
  );
}

export function PackCertificate({ name, size = 46, testid = "pack-certificate" }) {
  return (
    <div className="inline-flex items-center gap-2 pop-in" title={`Pack completed: ${name}`} data-testid={testid}>
      <span className="cert-medal grid place-items-center rounded-full" style={{ width: size, height: size }}>
        <Mascot mood="party" size={size * 0.72} />
      </span>
      <span className="leading-tight">
        <span className="block text-[10px] uppercase tracking-wider font-bold text-amber-400">Pack master</span>
        <span className="block text-[12px] font-semibold">{name}</span>
      </span>
    </div>
  );
}

const COLORS = ["#ff7a8a", "#ffd166", "#7c8cff", "#4ade80", "#ffb054", "#7cc8ff"];
const PIECES = Array.from({ length: 70 }, (_, i) => ({ left: (i * 37) % 100, delay: ((i * 53) % 100) / 60, dur: 2.4 + ((i * 29) % 100) / 60, color: COLORS[i % COLORS.length], size: 6 + (i % 4) * 2, round: i % 3 === 0, drift: ((i * 17) % 60) - 30 }));

export function Celebration({ name, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 9000); const k = (e) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); return () => { clearTimeout(t); window.removeEventListener("keydown", k); }; }, [onClose]);
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/50 backdrop-blur-sm fade-in" onClick={onClose} role="dialog" aria-label="Topic pack completed" data-testid="pack-celebration">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {PIECES.map((p, i) => <span key={i} className="confetti" style={{ left: `${p.left}%`, width: p.size, height: p.round ? p.size : p.size * 1.6, background: p.color, borderRadius: p.round ? "50%" : 2, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, "--drift": `${p.drift}vw` }} />)}
      </div>
      <div className="relative text-center px-8 py-7 rounded-2xl border bg-card shadow-2xl max-w-sm mx-4 celebrate-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-center -mt-16 mb-2"><span className="cert-medal grid place-items-center rounded-full w-32 h-32"><Mascot mood="party" size={100} bounce /></span></div>
        <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-amber-400">Pack master</p>
        <h2 className="font-display text-2xl mt-1">You finished all 5 levels!</h2>
        <p className="text-muted-foreground text-[13px] mt-2">From guided steps to a professional brief: <b className="text-foreground">{name}</b> is now a certified topic. Sika is proud of you!</p>
        <button className="mt-5 h-9 px-5 rounded-full bg-primary text-primary-foreground font-semibold hover:scale-105 transition-transform" onClick={onClose} data-testid="celebration-close-btn">Hooray!</button>
      </div>
    </div>
  );
}

const LINES = {
  en: { idle: "Ready when you are. Pick something to build!", pass: "All tests pass – brilliant work!", some: (p, t) => `${p}/${t} tests passing. Keep going, you're close!`, none: "Nothing passes yet – start with the first requirement.", thinking: "Hmm, let me look at your code…", streak: (n) => n ? `${n}-day streak! Let's keep it alive.` : "Start a streak today – one small exercise is enough." },
  nl: { idle: "Klaar wanneer jij het bent. Kies iets om te bouwen!", pass: "Alle tests slagen – top gedaan!", some: (p, t) => `${p}/${t} tests geslaagd. Ga zo door, je bent dichtbij!`, none: "Nog niets slaagt – begin bij de eerste eis.", thinking: "Even kijken naar je code…", streak: (n) => n ? `${n} dagen op rij! Houd hem vast.` : "Begin vandaag een reeks – één kleine oefening is genoeg." },
};
export const say = (lang) => LINES[lang] || LINES.en;
