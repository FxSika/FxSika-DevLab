import { api, runJob } from "./api";
import { runTests, validateTestDefs } from "./runner";
import { detectConcepts } from "./analysis";

const passed = (t) => t.status === "passed";
export const MAX_REPAIRS = 2;
export const CHECKS = [["tests_valid", "Test definitions are valid"], ["renders", "Reference renders without errors"], ["reference_all_pass", "Reference solution passes all its tests"], ["starter_fails", "Starter code does not already solve it"], ["broken_fails", "Deliberately broken version fails tests"], ["concepts_ok", "Solution only uses allowed concepts"], ["assets_ok", "Required files/assets exist"]];

export async function validate(d, allowed) {
  const r = {};
  const defs = validateTestDefs(d.tests);
  r.tests_valid = !defs.length;
  r.test_problems = defs;
  const ref = await runTests(d.solution_files, {}, [...d.tests, { id: "__render", steps: [{ op: "exists", sel: "body *" }, { op: "noErrors" }] }]);
  r.renders = passed(ref.find((t) => t.id === "__render"));
  r.reference_all_pass = ref.filter((t) => t.id !== "__render").every(passed) && r.renders;
  r.reference_failures = ref.filter((t) => !passed(t)).map(({ id, name, message, expected, actual }) => ({ id, name, message, expected, actual }));
  const starter = await runTests(d.starter_files, {}, d.tests);
  const same = Object.keys(d.solution_files).filter((p) => /\.(js|html|css)$/.test(p)).every((p) => (d.starter_files[p] || "").trim() === (d.solution_files[p] || "").trim());
  r.starter_fails = starter.some((t) => !passed(t)) && !same;
  const broken = await runTests(d.broken_files || d.starter_files, {}, d.tests);
  r.broken_fails = broken.some((t) => !passed(t));
  r.concepts_used = detectConcepts(d.solution_files);
  r.concepts_outside = r.concepts_used.filter((c) => !allowed.includes(c));
  r.concepts_ok = !r.concepts_outside.length;
  const html = Object.entries(d.solution_files).filter(([p]) => p.endsWith(".html")).map(([, c]) => c).join("\n");
  r.missing_assets = [...html.matchAll(/(?:src|href)=["'](?!https?:|data:|mailto:|tel:|#)([^"']+)["']/g)].map((m) => m[1].replace(/^\.\//, "")).filter((p) => !(p in d.solution_files));
  r.assets_ok = !r.missing_assets.length;
  r.ok = r.tests_valid && r.reference_all_pass && r.starter_fails && r.broken_fails && r.concepts_ok && r.assets_ok;
  return r;
}

// Full pipeline: generate → validate → repair (max 2) → publish. Returns { draft, report, published }.
export async function generateValidated(params, say) {
  say("Generating assignment with AI (this can take 1–3 minutes)…");
  let d = await runJob("/ai/generate", params);
  say(`Draft “${d.title}” received with ${d.tests.length} tests. Validating in the sandbox…`);
  let r = await validate(d, d.allowed_concepts);
  for (let i = 0; i < MAX_REPAIRS && !r.ok; i++) {
    say(`Validation failed (${CHECKS.filter(([k]) => !r[k]).map(([, l]) => l).join("; ")}). Asking AI to repair (${i + 1}/${MAX_REPAIRS})…`, "st-warn");
    d = await runJob(`/drafts/${d.id}/repair`, { report: r });
    r = await validate(d, d.allowed_concepts);
  }
  if (!r.ok) {
    say("Could not produce a valid assignment – it was NOT published. Try again or adjust the request.", "st-failed");
    return { draft: d, report: r, published: false };
  }
  say("All validation checks passed. Publishing to your library…", "st-passed");
  await api.post(`/drafts/${d.id}/publish`, { report: r });
  say(`Published “${d.title}”.`, "st-passed");
  return { draft: d, report: r, published: true };
}
