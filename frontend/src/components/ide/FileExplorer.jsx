import { useRef, useState } from "react";
import { FilePlus2, FolderPlus, Upload, FileArchive, ChevronRight, ChevronDown, FileCode2, FileImage, FileText, Folder, Pencil, Trash2, Download } from "lucide-react";

const icon = (p) => (/\.(png|jpe?g|gif|webp|svg|ico|avif)$/i.test(p) ? FileImage : /\.(html|css|js|json)$/i.test(p) ? FileCode2 : FileText);

function buildTree(paths) {
  const root = { dirs: {}, files: [] };
  for (const p of paths) {
    const parts = p.split("/");
    let node = root;
    for (let i = 0; i < parts.length - 1; i++) node = node.dirs[parts[i]] ||= { dirs: {}, files: [] };
    if (parts[parts.length - 1] !== ".keep") node.files.push(p);
  }
  return root;
}

function NameInput({ initial, onDone }) {
  const [v, setV] = useState(initial);
  const commit = () => onDone(v.trim());
  return (
    <input autoFocus value={v} onChange={(e) => setV(e.target.value)} onBlur={commit} data-testid="explorer-name-input"
      onKeyDown={(e) => { if (e.key === "Enter") commit(); if (e.key === "Escape") onDone(null); }}
      className="w-full h-6 px-1.5 text-[12px] mono bg-background border border-primary rounded outline-none" />
  );
}

function Row({ depth, children, active, onClick, actions, testid }) {
  return (
    <div onClick={onClick} data-testid={testid} style={{ paddingLeft: 8 + depth * 12 }}
      className={`group flex items-center gap-1.5 h-[24px] pr-1 cursor-pointer text-[12.5px] ${active ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}>
      {children}
      <span className="ml-auto flex md:hidden md:group-hover:flex items-center gap-1 md:gap-0">{actions}</span>
    </div>
  );
}

export default function FileExplorer({ files, assets, active, onOpen, onCreate, onRename, onDelete, onDownload, onUpload, onImport }) {
  const [collapsed, setCollapsed] = useState({});
  const [editing, setEditing] = useState(null);
  const upRef = useRef();
  const zipRef = useRef();
  const tree = buildTree([...Object.keys(files), ...Object.keys(assets)]);

  const act = (p, isDir) => (
    <>
      <button className="p-0.5 hover:text-foreground" title="Rename" data-testid={`rename-${p}`} onClick={(e) => { e.stopPropagation(); setEditing({ mode: "rename", path: p, isDir }); }}><Pencil size={12} /></button>
      {!isDir && <button className="p-0.5 hover:text-foreground" title="Download" onClick={(e) => { e.stopPropagation(); onDownload(p); }}><Download size={12} /></button>}
      <button className="p-0.5 hover:text-destructive" title="Delete" data-testid={`delete-${p}`} onClick={(e) => { e.stopPropagation(); if (window.confirm(`Delete ${p}?`)) onDelete(p, isDir); }}><Trash2 size={12} /></button>
    </>
  );

  const finish = (name) => {
    const ed = editing;
    setEditing(null);
    if (!name) return;
    if (ed.mode === "rename") {
      const parent = ed.path.split("/").slice(0, -1).join("/");
      onRename(ed.path, (parent ? parent + "/" : "") + name, ed.isDir);
    } else onCreate((ed.base ? ed.base + "/" : "") + name, ed.mode === "new-folder");
  };

  const render = (node, base, depth) => (
    <>
      {editing && editing.mode !== "rename" && editing.base === base && <div style={{ paddingLeft: 8 + depth * 12 }} className="pr-2 py-0.5"><NameInput initial="" onDone={finish} /></div>}
      {Object.keys(node.dirs).sort().map((d) => {
        const path = base ? `${base}/${d}` : d;
        const open = !collapsed[path];
        return (
          <div key={path}>
            {editing?.mode === "rename" && editing.path === path ? <div style={{ paddingLeft: 8 + depth * 12 }} className="pr-2"><NameInput initial={d} onDone={finish} /></div> : (
              <Row depth={depth} testid={`folder-${path}`} onClick={() => setCollapsed((c) => ({ ...c, [path]: open }))} actions={<>
                <button className="p-0.5 hover:text-foreground" title="New file here" onClick={(e) => { e.stopPropagation(); setEditing({ mode: "new-file", base: path }); }}><FilePlus2 size={12} /></button>{act(path, true)}</>}>
                {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}<Folder size={13} className="text-primary/80" /><span>{d}</span>
              </Row>
            )}
            {open && render(node.dirs[d], path, depth + 1)}
          </div>
        );
      })}
      {node.files.sort().map((p) => {
        const Icon = icon(p);
        const name = p.split("/").pop();
        if (editing?.mode === "rename" && editing.path === p) return <div key={p} style={{ paddingLeft: 8 + depth * 12 }} className="pr-2"><NameInput initial={name} onDone={finish} /></div>;
        return (
          <Row key={p} depth={depth} active={active === p} onClick={() => onOpen(p)} actions={act(p, false)} testid={`file-${p}`}>
            <span className="w-3" /><Icon size={13} /><span className="truncate mono text-[12px]">{name}</span>
          </Row>
        );
      })}
    </>
  );

  return (
    <div className="h-full flex flex-col" data-testid="file-explorer">
      <div className="panel-head">
        <span>Explorer</span>
        <div className="ml-auto flex">
          <button className="tbtn h-6 px-1" title="New file" data-testid="new-file-btn" onClick={() => setEditing({ mode: "new-file", base: "" })}><FilePlus2 size={14} /></button>
          <button className="tbtn h-6 px-1" title="New folder" data-testid="new-folder-btn" onClick={() => setEditing({ mode: "new-folder", base: "" })}><FolderPlus size={14} /></button>
          <button className="tbtn h-6 px-1" title="Upload images / fonts / assets" data-testid="upload-asset-btn" onClick={() => upRef.current.click()}><Upload size={14} /></button>
          <button className="tbtn h-6 px-1" title="Import project (.zip)" data-testid="import-zip-btn" onClick={() => zipRef.current.click()}><FileArchive size={14} /></button>
        </div>
        <input ref={upRef} type="file" multiple hidden data-testid="upload-asset-input" onChange={(e) => { onUpload([...e.target.files]); e.target.value = ""; }} />
        <input ref={zipRef} type="file" accept=".zip" hidden data-testid="import-zip-input" onChange={(e) => { e.target.files[0] && onImport(e.target.files[0]); e.target.value = ""; }} />
      </div>
      <div className="flex-1 overflow-auto py-1">{render(tree, "", 0)}</div>
    </div>
  );
}
