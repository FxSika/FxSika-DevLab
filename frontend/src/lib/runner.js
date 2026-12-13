import { bundle, newToken } from "./bundler";

const TIMEOUT = 4000;

function runOne(files, assets, test) {
  return new Promise((resolve) => {
    const token = newToken();
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "allow-scripts allow-forms");
    iframe.setAttribute("aria-hidden", "true");
    const w = test.width || 1280;
    iframe.style.cssText = `position:fixed;left:-20000px;top:0;width:${w}px;height:800px;border:0;visibility:hidden;pointer-events:none`;
    let done = false;
    const finish = (r) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      window.removeEventListener("message", onMsg);
      iframe.remove();
      resolve(r);
    };
    const onMsg = (e) => {
      if (e.source !== iframe.contentWindow || !e.data || e.data.__fx !== token) return;
      if (e.data.type === "ready") iframe.contentWindow.postMessage({ __fx: token, type: "run", id: test.id, steps: test.steps }, "*");
      if (e.data.type === "result") finish(e.data);
    };
    const timer = setTimeout(() => finish({ status: "unable", message: "Timed out after 4s – the page did not finish loading or a test step hung (possible infinite loop)." }), TIMEOUT);
    window.addEventListener("message", onMsg);
    iframe.srcdoc = bundle(files, assets, { mode: "test", token });
    document.body.appendChild(iframe);
  });
}

export async function runTests(files, assets, tests, { concurrency = 4 } = {}) {
  const out = new Array(tests.length);
  let i = 0;
  const worker = async () => {
    while (i < tests.length) {
      const idx = i++;
      const t = tests[idx];
      const r = await runOne(files, assets, t);
      out[idx] = { id: t.id, name: t.name, req: t.req, file: t.file, fn: t.fn, hidden: !!t.hidden, mandatory: t.mandatory !== false, hint: t.hint,
        status: r.status, message: r.message, expected: r.expected, actual: r.actual };
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, tests.length) }, worker));
  return out;
}

export function summarize(tests, requirements = []) {
  const passed = tests.filter((t) => t.status === "passed").length;
  const reqStatus = {};
  for (const r of requirements) {
    const ts = tests.filter((t) => t.req === r.id);
    if (!ts.length) reqStatus[r.id] = "unable";
    else if (ts.every((t) => t.status === "passed")) reqStatus[r.id] = "passed";
    else if (ts.every((t) => t.status === "not_implemented")) reqStatus[r.id] = "not_implemented";
    else if (ts.some((t) => t.status === "passed")) reqStatus[r.id] = "partial";
    else if (ts.some((t) => t.status === "unable")) reqStatus[r.id] = "unable";
    else reqStatus[r.id] = "failed";
  }
  const mandatoryOk = tests.filter((t) => t.mandatory).every((t) => t.status === "passed");
  return { total: tests.length, passed, failed: tests.length - passed, reqStatus, mandatoryOk };
}

const KNOWN_OPS = ["click", "input", "wait", "number", "text", "exists", "attr", "style", "sameRow", "leftOf", "centered", "differs", "rule", "global", "call", "callsDiffer", "console", "noErrors", "page", "loaded", "key", "storage"];

export function validateTestDefs(tests) {
  const problems = [];
  const ids = new Set();
  if (!Array.isArray(tests) || !tests.length) return ["No tests defined"];
  for (const t of tests) {
    if (!t.id || ids.has(t.id)) problems.push(`Test id missing or duplicate: ${t.id}`);
    ids.add(t.id);
    if (!Array.isArray(t.steps) || !t.steps.length) problems.push(`Test ${t.id} has no steps`);
    else for (const s of t.steps) if (!KNOWN_OPS.includes(s.op)) problems.push(`Test ${t.id} uses unknown op '${s.op}'`);
  }
  return problems;
}
