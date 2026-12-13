const EYES = {
  happy: <><path d="M38 52q5-6 10 0" /><path d="M72 52q5-6 10 0" /></>,
  idle: <><circle cx="43" cy="52" r="4.5" fill="#1d1b2e" stroke="none" /><circle cx="77" cy="52" r="4.5" fill="#1d1b2e" stroke="none" /><circle cx="44.5" cy="50.5" r="1.4" fill="#fff" stroke="none" /><circle cx="78.5" cy="50.5" r="1.4" fill="#fff" stroke="none" /></>,
  thinking: <><circle cx="45" cy="50" r="4.5" fill="#1d1b2e" stroke="none" /><circle cx="79" cy="50" r="4.5" fill="#1d1b2e" stroke="none" /><path d="M36 41l12-3" /></>,
  sad: <><circle cx="43" cy="54" r="4" fill="#1d1b2e" stroke="none" /><circle cx="77" cy="54" r="4" fill="#1d1b2e" stroke="none" /><path d="M36 45l10 3" /><path d="M84 45l-10 3" /></>,
  party: <><path d="M37 50l6 4 6-4" /><path d="M71 50l6 4 6-4" /></>,
};
const MOUTH = {
  happy: <path d="M52 70q8 8 16 0" />, idle: <path d="M54 71q6 4 12 0" />, thinking: <path d="M55 72h10" />,
  sad: <path d="M53 74q7-6 14 0" />, party: <path d="M51 68q9 12 18 0z" fill="#ff7a8a" />,
};

export default function Mascot({ mood = "idle", size = 40, className = "", bounce = false }) {
  return (
    <svg viewBox="0 0 120 112" width={size} height={size * 0.93} className={`${bounce ? "mascot-bounce" : ""} ${className}`} role="img" aria-label={`Sika the fox, ${mood}`} data-testid={`mascot-${mood}`}>
      <path d="M14 8l30 26-26 16z" fill="#ff8a3d" /><path d="M20 17l16 15-14 8z" fill="#ffd2b0" />
      <path d="M106 8L76 34l26 16z" fill="#ff8a3d" /><path d="M100 17L84 32l14 8z" fill="#ffd2b0" />
      <path d="M60 24c-27 0-46 17-46 40 0 22 20 40 46 40s46-18 46-40c0-23-19-40-46-40z" fill="#ff8a3d" />
      <path d="M60 58c-12 0-30 6-34 18 6 16 20 26 34 26s28-10 34-26c-4-12-22-18-34-18z" fill="#fff4ea" />
      <ellipse cx="60" cy="63" rx="6" ry="4.5" fill="#1d1b2e" />
      <circle cx="32" cy="66" r="5" fill="#ff7a8a" opacity=".45" /><circle cx="88" cy="66" r="5" fill="#ff7a8a" opacity=".45" />
      <g fill="none" stroke="#1d1b2e" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">{EYES[mood]}{MOUTH[mood]}</g>
      {mood === "party" && <g><circle cx="10" cy="40" r="3" fill="#ffd166" /><circle cx="112" cy="34" r="3" fill="#7c8cff" /><path d="M6 60l6 2M110 60l6-2" stroke="#4ade80" strokeWidth="3" strokeLinecap="round" /></g>}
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

const LINES = {
  en: { idle: "Ready when you are. Pick something to build!", pass: "All tests pass – brilliant work!", some: (p, t) => `${p}/${t} tests passing. Keep going, you're close!`, none: "Nothing passes yet – start with the first requirement.", thinking: "Hmm, let me look at your code…", streak: (n) => n ? `${n}-day streak! Let's keep it alive.` : "Start a streak today – one small exercise is enough." },
  nl: { idle: "Klaar wanneer jij het bent. Kies iets om te bouwen!", pass: "Alle tests slagen – top gedaan!", some: (p, t) => `${p}/${t} tests geslaagd. Ga zo door, je bent dichtbij!`, none: "Nog niets slaagt – begin bij de eerste eis.", thinking: "Even kijken naar je code…", streak: (n) => n ? `${n} dagen op rij! Houd hem vast.` : "Begin vandaag een reeks – één kleine oefening is genoeg." },
};
export const say = (lang) => LINES[lang] || LINES.en;
