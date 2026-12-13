import * as acorn from "acorn";
import * as walk from "acorn-walk";

const LOOPS = ["ForStatement", "WhileStatement", "DoWhileStatement", "ForInStatement", "ForOfStatement"];

export function loopProtect(code) {
  let ast;
  try {
    ast = acorn.parse(code, { ecmaVersion: "latest", sourceType: "script", allowReturnOutsideFunction: true });
  } catch {
    return code;
  }
  const ins = [];
  walk.full(ast, (n) => {
    if (!LOOPS.includes(n.type)) return;
    if (n.body.type === "BlockStatement") ins.push([n.body.start + 1, "__fxLP();"]);
    else { ins.push([n.body.start, "{__fxLP();"]); ins.push([n.body.end, "}"]); }
  });
  ins.sort((a, b) => b[0] - a[0]);
  let out = code;
  for (const [pos, txt] of ins) out = out.slice(0, pos) + txt + out.slice(pos);
  return out;
}

export function syntaxCheck(files) {
  const out = [];
  for (const [path, content] of Object.entries(files)) {
    if (!path.endsWith(".js") || typeof content !== "string") continue;
    try {
      acorn.parse(content, { ecmaVersion: "latest", sourceType: "script", allowReturnOutsideFunction: true });
    } catch (e) {
      out.push({ file: path, line: e.loc?.line, col: (e.loc?.column ?? 0) + 1, message: "SyntaxError: " + e.message.replace(/\s*\(\d+:\d+\)$/, ""), kind: "syntax" });
    }
  }
  return out;
}

const MEMBER_FEATURES = {
  addEventListener: "js:addeventlistener", querySelector: "js:queryselector", querySelectorAll: "js:queryselectorall",
  classList: "js:classlist", createElement: "js:createelement", innerHTML: "js:innerhtml-and-security", push: "js:push",
  pop: "js:pop", map: "js:map", filter: "js:filter", forEach: "js:foreach", reduce: "js:reduce", random: "js:math-random",
  floor: "js:math-floor", localStorage: "js:localstorage", setInterval: "js:setinterval", setTimeout: "js:settimeout",
};

export function detectConcepts(files) {
  const found = new Set();
  for (const [path, code] of Object.entries(files)) {
    if (!path.endsWith(".js") || typeof code !== "string") continue;
    let ast;
    try { ast = acorn.parse(code, { ecmaVersion: "latest", sourceType: "script" }); } catch { continue; }
    walk.full(ast, (n) => {
      if (n.type === "IfStatement") { found.add("js:if"); if (n.alternate) found.add(n.alternate.type === "IfStatement" ? "js:else-if" : "js:else"); }
      if (n.type === "ConditionalExpression") found.add("js:ternary-operators");
      if (n.type === "SwitchStatement") found.add("js:switch-statements");
      if (n.type === "ForStatement") found.add("js:for-loops");
      if (n.type === "WhileStatement" || n.type === "DoWhileStatement") found.add("js:while-loops");
      if (n.type === "ForOfStatement") found.add("js:for-of");
      if (n.type === "ForInStatement") found.add("js:for-in");
      if (n.type === "ArrayExpression") found.add("js:creating-arrays");
      if (n.type === "ObjectExpression") found.add("js:creating-objects");
      if (n.type === "ArrowFunctionExpression") found.add("js:arrow-functions");
      if (/Function/.test(n.type) && n.params?.length) found.add("js:parameters");
      if (n.type === "ReturnStatement" && n.argument) found.add("js:return-values");
      if (n.type === "TemplateLiteral") found.add("js:template-literals");
      if (n.type === "LogicalExpression") found.add(n.operator === "&&" ? "js:logical-and" : "js:logical-or");
      if (n.type === "BinaryExpression" && ["===", "!==", "==", "!=", "<", ">", "<=", ">="].includes(n.operator)) found.add("js:comparison-operators");
      if (n.type === "AwaitExpression" || n.async) found.add("js:async-and-await");
      if (n.type === "ClassDeclaration") found.add("js:classes-and-constructors");
      const name = n.type === "MemberExpression" ? n.property?.name : n.type === "Identifier" ? n.name : null;
      if (name && MEMBER_FEATURES[name]) found.add(MEMBER_FEATURES[name]);
      if (n.type === "Identifier" && n.name === "fetch") found.add("js:fetch-api");
    });
  }
  return [...found];
}

export function hashFiles(files) {
  const s = JSON.stringify(Object.keys(files).sort().map((k) => [k, files[k]]));
  let h1 = 0x811c9dc5, h2 = 0x1000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2246822519);
  }
  return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
}
