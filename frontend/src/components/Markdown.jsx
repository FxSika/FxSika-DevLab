const inline = (s) =>
  s.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((p, i) => {
    if (p.startsWith("`") && p.endsWith("`") && p.length > 1) return <code key={i}>{p.slice(1, -1)}</code>;
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
    return p;
  });

export default function Markdown({ text = "", className = "" }) {
  const blocks = [];
  const lines = text.replace(/\r/g, "").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith("```")) {
      const code = [];
      while (++i < lines.length && !lines[i].startsWith("```")) code.push(lines[i]);
      blocks.push(<pre key={i}><code>{code.join("\n")}</code></pre>);
    } else if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      const ordered = /^\s*\d+\./.test(l);
      const items = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ""));
      i--;
      const Tag = ordered ? "ol" : "ul";
      blocks.push(<Tag key={i}>{items.map((it, k) => <li key={k}>{inline(it)}</li>)}</Tag>);
    } else if (/^#{1,4}\s/.test(l)) {
      blocks.push(<h4 key={i}>{inline(l.replace(/^#+\s/, ""))}</h4>);
    } else if (l.trim()) {
      blocks.push(<p key={i}>{inline(l)}</p>);
    }
  }
  return <div className={`md ${className}`}>{blocks}</div>;
}
