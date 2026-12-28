// Draws in Adobe Illustrator, checks the drawing, repairs what it can and remembers faults. No packages needed: Node, Illustrator, and FFmpeg for the close-ups.
// node ai.mjs doctor                                   is everything there and does Illustrator answer
// node ai.mjs new <folder> --name="Name" [--size=2000x2000] [--kind=character]      starts a drawing: drawing.jsx with an example of every tool
// node ai.mjs draw <folder>                            draws it, repairs, checks. Its document stays open; other documents are never touched
// node ai.mjs look <folder> [x0,y0,x1,y1] [--ref]      picture of the board or a close-up (check/look.png); --ref puts the reference on the left (for your eyes)
// node ai.mjs patch <folder> <script.jsx>              changes one part of the open drawing and leaves everything else, also after changes by hand. In the script: var g = part_("Name") finds a group or layer, clear(g) empties it, then draw into g
// node ai.mjs poses <folder> [poses.json]              a character in eight poses (check/poses.png): shows gaps at the joints
// node ai.mjs faces <folder> [--area=x0,y0,x1,y1]  (only this window of the face, larger)
//                                                     every mouth and every lid of a character (check/faces.png)
// node ai.mjs grid <folder> <picture> [x0,y0,x1,y1] [--step=20]  close-up of a reference with a measuring grid (check/grid.png)
// node ai.mjs save <folder> [--as=ai,svg,pdf,png]      saves the open drawing, with everything the user changed by hand
// node ai.mjs learn --id=short-name --where=source|error --pattern="regex" --bad="text it must catch" --good="text it must leave alone" --say="what to do" [--replace="..."] [--action=wait|start]
// node ai.mjs faults [--all] | forget <id> | undo      faults without a rule yet | take a rule out | the rules as they were before the last change
// node ai.mjs rescue <folder>                          after a crash: saves every unsaved open document there, without scripts
// node ai.mjs selftest [--quick]                       tests every rule and the engine; --quick without Illustrator. Not while unsaved documents are open
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import vm from "node:vm"; import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url"; import { paper } from "./paper.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), SKILL = path.dirname(HERE), RULES = path.join(SKILL, "faults.json"), HOME = process.env.ILLUSTRATOR_LESSONS || path.join(os.homedir(), ".claude", "illustrator-lessons"), LOG = path.join(HOME, "log.json"), BACK = path.join(HOME, "backups");
const args = process.argv.slice(2), cmd = args[0], words = args.slice(1).filter(a => !a.startsWith("--")), has = k => args.includes("--" + k), opt = k => { const a = args.find(a => a.startsWith("--" + k + "=")); return a && a.slice(k.length + 3); };
const stop = t => { console.error(t); process.exit(1) }, read = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")) } catch { return d } }, write = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + ".new", JSON.stringify(v, null, 1)); fs.renameSync(f + ".new", f) };
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms), slash = f => path.resolve(f).replace(/\\/g, "/");
const TMP = path.join(os.tmpdir(), "illustrator-design-" + process.pid); let LATE = false; process.on("exit", () => { if (!LATE) try { fs.rmSync(TMP, { recursive: true, force: true }) } catch { } });
const rules = () => read(RULES, null) || stop("faults.json is damaged: node ai.mjs undo");

// ------------------------------------------------------------ rules for the source text
// strings and comments become spaces, so that a rule never fires on a name or a remark; places stay the same
export const blank = s => s.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, m => /^["']/.test(m) ? m[0] + " ".repeat(m.length - 2) + m[0] : m.replace(/[^\n]/g, " "));
export function lint(src, R) {
  const found = []; let out = src;
  for (const r of R.filter(r => r.where === "source")) {
    const b = blank(out), M = [...b.matchAll(new RegExp(r.pattern, "g"))]; if (!M.length) continue;
    for (const m of M) found.push({ rule: r, line: b.slice(0, m.index).split("\n").length, fixed: r.replace !== undefined });
    if (r.replace !== undefined) for (const m of M.reverse()) out = out.slice(0, m.index) + r.replace.replace(/\$(\d)/g, (_, n) => m[n] ?? "") + out.slice(m.index + m[0].length);
  }
  return { found, out };
}

// ------------------------------------------------------------ talking to Illustrator
function send(file, start, wait = 600e3) { // a script that is cut off keeps Illustrator frozen for up to 25 minutes: give it time
  const mac = process.platform === "darwin", r = mac
    ? spawnSync("osascript", ["-e", `tell application "Adobe Illustrator" to do javascript (POSIX file "${file}")`], { encoding: "utf8", timeout: wait })
    : spawnSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(HERE, "run.ps1"), "-File", file, ...(start ? ["-Start"] : [])], { encoding: "utf8", timeout: wait, windowsHide: true });
  if (r.error) return r.error.code === "ETIMEDOUT" ? (LATE = true, `FAIL timeout: Illustrator did not answer for ${wait / 1000} seconds. ${wait < 5e4 ? "Nothing was drawn." : "It may still finish the drawing."} It is busy, or a dialog is open in it, or the user is working. Wait two minutes, then doctor. Still nothing: ask the user to look. Do not stop Illustrator and do not send a second drawing.`) : "FAIL " + r.error.message;
  return mac ? (r.status ? "FAIL " + r.stderr.trim() : "OK") : (r.stdout || r.stderr || "FAIL no answer").trim();
}
// runs a script; known faults are repaired and tried again
function run(body, info = {}) {
  fs.mkdirSync(TMP, { recursive: true });
  const out = path.join(TMP, "result.json"), trace = path.join(TMP, "step.txt"), RUN = { ...info, out: slash(out), trace: slash(trace) }; fs.rmSync(out, { force: true }); fs.rmSync(trace, { force: true });
  const engine = ["engine.jsx", "character.jsx", "expressions.jsx", ...(/\bhandArt\(/.test(body) && fs.existsSync(path.join(HERE, "hands.jsx")) ? ["hands.jsx"] : []), ...(/\b(limb|Limb|knee|bent)\(/.test(body) ? ["limb.jsx"] : [])].map(f => fs.readFileSync(path.join(HERE, f), "utf8")).join("\n"), make = n => `(function () { var RUN = ${JSON.stringify({ ...RUN, lines: n })};\nvar oldLevel = app.userInteractionLevel; app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;\n${engine}\nguard("drawing", function () {\n`;
  const lines = make(0).split("\n").length - 1, code = make(lines) + body + `\n});\nguard("end", function () { ${info.after || "finish();"} });\napp.userInteractionLevel = oldLevel;\n})();`, file = path.join(TMP, "run.jsx");
  fs.writeFileSync(file, "\ufeff" + code);
  if (info.preview) { const a = paper(fs.readFileSync(file, "utf8"), TMP); if (a.startsWith("OK") && fs.existsSync(out)) return { ...read(out, { errors: [{ message: "the result cannot be read" }] }), did: [] }; return { errors: [{ where: "Preview", message: a.replace(/^FAIL /, ""), line: 0 }], records: [], healed: {}, notes: [], did: [] } }
  // a short question first: a drawing is never sent into an Illustrator that is not listening
  const ask = path.join(TMP, "ask.jsx"); fs.writeFileSync(ask, "app.version;"); let start = false, did = [], ready = false;
  for (let i = 0; i < 4; i++) {
    let a = ready ? "OK" : send(ask, start, 30e3); if (a.startsWith("OK")) { ready = true; a = send(file, start) } if (a.startsWith("OK") && fs.existsSync(out)) return { ...read(out, { errors: [{ message: "the result cannot be read" }] }), did };
    const r = rules().find(r => r.where === "error" && new RegExp(r.pattern).test(a));
    if (!r?.action || i === 3) { if (!r) remember(a, "Illustrator"); return { errors: [{ where: "Illustrator", message: a.startsWith("OK") ? "the script ended without a result" : a.replace(/^FAIL /, "") + (fs.existsSync(trace) ? `\n    last step: ${fs.readFileSync(trace, "utf8").replace(/^\ufeff/, "")}` : ""), line: 0 }], records: [], healed: {}, notes: [], did, advice: r?.say } }
    did.push(r.say); ready = false; if (r.action === "start") start = true; sleep(r.action === "start" ? 1500 : 3000 * (i + 1));
  }
}
const rescue = d => process.platform === "darwin" ? "FAIL not possible on a Mac: ask the user to save by hand" : (spawnSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(HERE, "rescue.ps1"), ...(d ? ["-Folder", d] : [])], { encoding: "utf8", timeout: 120e3, windowsHide: true }).stdout || "FAIL no answer").trim();
// a fault inside the engine: the line of the drawing is the one that names the part
const lineOf = (e, src) => { if (e.line > 0) return e.line; for (const w of (e.where || "").split(" > ").reverse()) { const i = src.search(new RegExp(`["']${w.replace(/[^\w ]/g, "\\$&")}["']`)); if (w !== "drawing" && i >= 0) return src.slice(0, i).split("\n").length } return 0 };
const kind = t => t.replace(/"[^"]*"|'[^']*'/g, '"..."').replace(/\d+(\.\d+)?/g, "#").slice(0, 160);
function remember(text, project) { const L = read(LOG, {}), k = kind(text), e = L[k] ||= { count: 0, projects: [], first: new Date().toISOString().slice(0, 10) }; e.count++; e.last = new Date().toISOString().slice(0, 10); e.example = text.slice(0, 300); if (!e.projects.includes(project)) e.projects.push(project); write(LOG, L); return e }

// ------------------------------------------------------------ checking the drawing, only with numbers
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const flat = (r, n = 6) => { const o = [], P = r.pts, m = r.closed ? P.length : P.length - 1; for (let i = 0; i < m; i++) { const a = P[i], b = P[(i + 1) % P.length]; for (let j = 0; j < n; j++) { const t = j / n, u = 1 - t, f = (x, c, d, y) => u * u * u * x + 3 * u * u * t * c + 3 * u * t * t * d + t * t * t * y; o.push([f(a[0], a[4], b[2], b[0]), f(a[1], a[5], b[3], b[1])]) } } if (!r.closed) o.push(P.at(-1).slice(0, 2)); return o };
const bounds = p => p.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
function crosses(p) {
  const n = p.length, s = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; const a = p[i], b = p[i + 1], c = p[j], d = p[(j + 1) % n]; if (s(a, b, c) * s(a, b, d) < -1e-6 && s(c, d, a) * s(c, d, b) < -1e-6) return [Math.round(a[0]), Math.round(a[1])] } return null
}
export function check(res) {
  const L = [], [W, H] = res.board || [2000, 2000], add = (k, name, t) => { const id = k + ":" + name; if (!(res.accept || []).some(a => a === id || a === k) && !L.some(l => l.id === id)) L.push({ id, k, text: t }) }, colours = new Set; let all = [1e9, 1e9, -1e9, -1e9];
  for (const r of res.records) {
    for (const c of [].concat(r.fill || [], r.line || [])) colours.add(c.toUpperCase());
    const at = r.where.split(" > ").filter(w => !["drawing", "inside", "left", "right"].includes(w)); if (at.length > 1 && at.at(-1) === r.name) at.pop(); const name = (at.pop() || "") + "/" + r.name, p = r.kind === "text" ? [[r.box[0], r.box[1]], [r.box[2], r.box[3]]] : flat(r), b = bounds(p), ground = b[0] <= 1 && b[1] <= 1 && b[2] >= W - 1 && b[3] >= H - 1;
    if (r.pts && !r.fill && !r.line) add("invisible", name, `${name} has no fill and no line`);
    if (!r.inside && !ground) {
      if (b[2] < 0 || b[3] < 0 || b[0] > W || b[1] > H) add("outside", name, `${name} lies outside the board`);
      else { if (!res.bleed && !(b[0] <= 0 && b[2] >= W) && !(b[1] <= 0 && b[3] >= H) && (b[0] < -2 || b[1] < -2 || b[2] > W + 2 || b[3] > H + 2)) add("cut", name, `${name} is cut off by the edge of the board`); all = [Math.min(all[0], b[0]), Math.min(all[1], b[1]), Math.max(all[2], b[2]), Math.max(all[3], b[3])] }
    }
    if (r.kind === "text") { if (r.size < H * .011) add("small-text", name, `the text "${r.text.slice(0, 30)}" is very small (${r.size.toFixed(1)} on a board of ${H})`); continue }
    if (r.closed && r.fill && !/Water /.test(r.where) && Math.min(b[2] - b[0], b[3] - b[1]) < .4) add("sliver", name, `${name} is thinner than half a unit`);
    if (r.pts.length > 90 && r.kind !== "svg") add("many-points", name, `${name} has ${r.pts.length} points, that is hard to edit`);
    if (r.kind === "shape" && r.closed && r.fill && r.pts.length < 200 && !/ > (Eyes|Brows|Mouth|Marks) /.test(r.where)) { const x = crosses(flat(r, 5)); if (x) add("crossing", name, `the edge of ${name} crosses itself near ${x}`) }
    if (r.line && r.width >= 3 && r.join === "round" && !r.tips && r.closed && r.kind !== "oval") {
      const P = r.pts, n = P.length, far = (a, l) => l.find(q => Math.hypot(q[0] - a[0], q[1] - a[1]) > .5);
      for (let i = 0; i < n; i++) { const a = P[i], q = P[(i + n - 1) % n], z = P[(i + 1) % n], u = far(a, [[a[2], a[3]], [q[4], q[5]], q]), v = far(a, [[a[4], a[5]], [z[2], z[3]], z]); if (!u || !v) continue;
        const d = Math.abs(Math.atan2((u[0] - a[0]) * (v[1] - a[1]) - (u[1] - a[1]) * (v[0] - a[0]), (u[0] - a[0]) * (v[0] - a[0]) + (u[1] - a[1]) * (v[1] - a[1]))) * 180 / Math.PI;
        if (d < 24) { add("blunt", name, `${name} has a pointed end near ${Math.round(a[0])},${Math.round(a[1])} that the round outline makes blunt: use tips: true`); break } }
    }
  }
  const C = [...colours]; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const a = hex(C[i]), b = hex(C[j]); if (Math.max(...a.map((v, k) => Math.abs(v - b[k]))) <= 5) add("twin-colours", C[i] + C[j], `${C[i]} and ${C[j]} are almost the same colour: use one`) }
  if (all[0] < 1e8 && (all[2] - all[0]) < W * .4 && (all[3] - all[1]) < H * .4) add("small", "drawing", `the drawing fills only ${Math.round((all[2] - all[0]) / W * 100)} x ${Math.round((all[3] - all[1]) / H * 100)} % of the board`);
  if (res.images) add("images", "drawing", `${res.images} picture(s) inside: this is not a pure vector drawing`);
  return L
}

// ------------------------------------------------------------ the drawing folder
const drawn = () => { const d = path.resolve(words[0] || stop("which folder?")); return state(d).boardName ? d : stop("nothing was drawn from " + d) };
const folder = () => { const d = path.resolve(words[0] || stop("which folder?")); return fs.existsSync(path.join(d, "drawing.jsx")) ? d : stop("there is no drawing.jsx in " + d) }, state = d => read(path.join(d, ".state.json"), {}), keep = (d, s) => write(path.join(d, ".state.json"), { ...state(d), ...s });
const place = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); return to };
const ff = (...a) => { const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a], { encoding: "utf8" }); if (r.error) stop("FFmpeg is missing: close-ups need it"); if (r.status) stop("FFmpeg: " + r.stderr.trim()) }, measure = f => { const r = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", f], { encoding: "utf8" }); const m = (r.stdout || "").match(/(\d+),(\d+)/); return m ? [+m[1], +m[2]] : stop("cannot read the picture " + f) };
const area = (w, W, H) => { const v = w ? w.split(",").map(Number) : [0, 0, W, H]; if (v.length !== 4 || v.some(isNaN) || v[2] <= v[0] || v[3] <= v[1]) stop("an area is x0,y0,x1,y1"); return [Math.max(0, v[0]), Math.max(0, v[1]), Math.min(W, v[2]), Math.min(H, v[3])].map(Math.round) };

function saveParts(d, res) { if (res.parts) { fs.writeFileSync(path.join(d, "parts.json"), JSON.stringify({ board: res.board, note: "back to front. joint = the point a part turns round, parent = what it hangs on, set / is = versions of the same part, rest = the version that is seen", parts: res.parts, ...(res.expressions || {}) }, null, 1)); keep(d, { figure: reach(res, () => true), face: reach(res, n => hangs(res.parts, n, "Head")) }) } }
// the parts list comes from the last drawing: bring it up to date in the preview, without Illustrator
function refresh(d) { if (has("illustrator")) return; const { found, out } = lint(fs.readFileSync(path.join(d, "drawing.jsx"), "utf8").replace(/^\ufeff/, ""), rules()); if (found.some(f => !f.fixed)) return; const res = run(out, { preview: true, png: slash(path.join(TMP, "board.png")), scale: 100 }); if (!res.errors.length) saveParts(d, res) }

function draw(d) {
  const src = fs.readFileSync(path.join(d, "drawing.jsx"), "utf8").replace(/^\ufeff/, ""), { found, out } = lint(src, rules()), project = path.basename(d);
  for (const f of found) { console.log(`${f.fixed ? "repaired" : f.rule.stop ? "STOP" : "FAULT"}  line ${f.line}: ${f.rule.say}`); remember("rule " + f.rule.id, project) }
  if (found.some(f => !f.fixed)) stop("Not drawn. Correct drawing.jsx and draw again.");
  try { new vm.Script("(function(){" + out + "\n})", { filename: "drawing.jsx" }) } catch (e) { const l = (e.stack.match(/drawing\.jsx:(\d+)/) || [])[1]; stop(`FAULT  line ${l}: ${e.message}\n    ${(src.split("\n")[l - 1] || "").trim().slice(0, 140)}`) }
  fs.rmSync(path.join(d, "check", "board.png"), { force: true }); // an old picture must not pass for the new one
  // the open document is the file that `save` wrote, and nobody has written it since: no need to compare every shape
  const kept = Object.entries(state(d).saved || {}).map(([n, t]) => [path.join(d, n), t]).find(([f, t]) => f.endsWith(".ai") && fs.existsSync(f) && fs.statSync(f).mtimeMs === t);
  const res = run(out, { print: state(d).print || null, same: kept ? slash(kept[0]).toLowerCase() : null, png: slash(path.join(TMP, "board.png")), scale: 100 });
  for (const t of res.did || []) console.log("repaired  " + t);
  for (const [k, n] of Object.entries(res.healed || {})) console.log(`repaired  ${k}: ${n}`);
  for (const n of res.notes || []) console.log(n);
  for (const e of res.errors) { e.line = lineOf(e, src); const r = rules().find(r => r.where === "error" && new RegExp(r.pattern).test(e.message)), seen = r ? null : remember(e.message, project); console.log(`FAULT  ${e.where || ""}${e.line > 0 ? ", line " + e.line : ""}: ${e.message}${e.line > 0 ? "\n    " + (src.split("\n")[e.line - 1] || "").trim().slice(0, 140) : ""}${r ? "\n    " + r.say : seen.projects.length > 1 ? `\n    seen in ${seen.projects.length} drawings: write a rule (references/healing.md)` : ""}`) }
  if (!res.records.length) stop("Nothing was drawn.");
  if (res.print) keep(d, { print: res.print, boardName: res.boardName, board: res.board });
  const png = path.join(TMP, "board.png"); if (fs.existsSync(png)) place(png, path.join(d, "check", "board.png"));
  saveParts(d, res);
  const L = [...check(res), ...checkFigure(res)]; for (const l of L) { console.log(`LOOK  ${l.text}   [${l.id}]`); const e = remember("look " + l.k, project); if (e.projects.length === 3) console.log(`    ${l.k} has now come in 3 drawings: is there a better rule for the guide?`) }
  console.log(`${res.document}: ${res.records.length} shapes on ${res.layers?.length} layers (${(res.layers || []).slice().reverse().join(", ")}). ${res.errors.length} faults, ${L.length + (res.notes || []).filter(n => /^LOOK/.test(n)).length} to look at. Picture: ${path.join(d, "check", "board.png")}`);
  if (res.errors.length) process.exitCode = 1
}
// ------------------------------------------------------------ characters
const partOf = (res, r) => r.where.split(" > ").find(w => res.parts.some(p => p.name === w)), hangs = (P, n, on, i = 0) => { const p = P.find(p => p.name === n); return !!p && i < 14 && (n === on || p.parent === on || (p.parent ? hangs(P, p.parent, on, i + 1) : false)) };
function reach(res, want) { let b = null; for (const r of res.records) { const n = partOf(res, r); if (!n || !r.pts || r.inside || !want(n)) continue; const q = bounds(flat(r)); b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q } return b && b.map(Math.round) }
export function checkFigure(res) {
  const P = res.parts, L = []; if (!P) return L; const add = (k, n, t) => { const id = k + ":" + n; if (!(res.accept || []).some(a => a === id || a === k)) L.push({ id, k, text: t }) }, names = new Set(P.map(p => p.name)), versions = s => P.filter(p => p.set === s).map(p => p.is);
  for (const p of P) {
    if (p.parent && !names.has(p.parent)) add("no-parent", p.name, `${p.name} hangs on "${p.parent}", which does not exist`);
    if (!p.parent && !["Body", "Hips"].includes(p.name)) add("loose", p.name, `${p.name} hangs on nothing: it stays behind when the figure moves`);
    const b = reach(res, n => n === p.name); if (b && !p.set && !P.some(q => q.name === p.parent && Math.hypot(q.joint[0] - p.joint[0], q.joint[1] - p.joint[1]) < 1) && !/ line$/.test(p.name)) { const m = 12 + Math.max(b[2] - b[0], b[3] - b[1]) * .15; if (p.joint[0] < b[0] - m || p.joint[0] > b[2] + m || p.joint[1] < b[1] - m || p.joint[1] > b[3] + m) add("joint", p.name, `the joint of ${p.name} (${p.joint.map(Math.round)}) lies outside of it`) }
  }
  for (const n of names) if (/ L$/.test(n) && !names.has(n.replace(/ L$/, " R"))) add("one-side", n, `${n} has no partner on the right`);
  if (names.has("Head")) { if (!versions("lids").includes("closed") && !versions("eyes").some(e => /closed|happy/.test(e))) add("no-blink", "Head", "the figure cannot blink: no closed lids (eyes())"); if (versions("mouth").length < 3) add("no-speech", "Head", "fewer than three mouths: it cannot speak or laugh (mouth())"); if (!names.has("Nose")) add("no-nose", "Head", "there is no nose") }
  return L
}
const twice = o => Object.fromEntries(Object.entries(o).flatMap(([k, v]) => [[k + " L", v], [k + " R", -v]])), hands = (l, r = l) => ({ "hand L": l, "hand R": r });
const POSES = [
  { name: "As drawn" }, { name: "Arms down", turn: twice({ "Upper arm": -34, "Lower arm": -4 }), look: { lids: "half", mouth: "smile" } },
  { name: "Arms up", turn: twice({ "Upper arm": 96, "Lower arm": 26 }), look: { lids: "happy", mouth: "laugh", ...hands("open") } }, { name: "Elbows bent", turn: twice({ "Upper arm": -26, "Lower arm": -118 }), look: { ...hands("fist"), mouth: "wide" } },
  { name: "Across and up", turn: { "Upper arm L": -66, "Lower arm L": -34, "Upper arm R": -88, "Lower arm R": -62, Head: -6 }, look: { ...hands("fist", "point"), mouth: "talk" } },
  { name: "Wide stance", turn: twice({ "Upper arm": 22, "Lower arm": 60, "Upper leg": 25, "Lower leg": -21, Foot: -4 }), look: { ...hands("fist"), mouth: "shout" } },
  { name: "Step", turn: { "Upper leg L": 14, "Lower leg L": -20, "Upper leg R": 4, "Lower leg R": -4, "Upper arm L": -48, "Upper arm R": 16, Body: 4, Head: -5 }, look: { mouth: "small" } }, { name: "Lean", turn: { Body: -9, Head: -11, "Upper arm L": 40, "Upper arm R": 40, "Upper leg L": 6, "Upper leg R": 6 }, look: { lids: "closed", mouth: "sad" } }];
function posed(d, list, what) {
  const s = state(d), face = what === "faces", crop = opt("area")?.split(",").map(Number), b = crop || (face ? s.face : s.figure); if (!b) stop("this drawing has no pieces, or it was not drawn yet. A character is built with piece(), limb(), eyes() ... (references/character.md)");
  const w = b[2] - b[0], h = b[3] - b[1], pad = crop ? [0, 0] : face ? [.1, .14] : [.16, .12], zoom = face ? Math.min(420 / w, 420 / h) : Math.min(560 / w, 700 / h), cell = [w * (1 + pad[0] * 2) * zoom, h * (1 + pad[1] * 2) * zoom].map(Math.round), png = path.join(TMP, "poses.png");
  const { found, out } = lint(fs.readFileSync(path.join(d, "drawing.jsx"), "utf8").replace(/^\ufeff/, ""), rules()); if (found.some(f => !f.fixed)) stop("Correct the drawing first: draw");
  const r = run(out, { poses: list, cols: face && list.length > 12 ? 6 : 4, cell, zoom, from: [b[0] - w * pad[0], b[1] - h * pad[1]], only: face && !crop ? "Head" : null, clip: !!crop, preview: !has("illustrator"), png: slash(png), scale: 100, after: "drawPoses(); finish();" }); for (const t of r.did || []) console.log("repaired  " + t);
  for (const e of r.errors) console.log(`FAULT  ${e.where}: ${e.message}`); const to = path.join(d, "check", what + ".png"); fs.rmSync(to, { force: true }); if (fs.existsSync(png)) { place(png, to); console.log(`${list.length} ${what}: ${to}`) }
  if (!has("illustrator")) { if (r.errors.length) process.exitCode = 1; return }
  const c = run(`for (var i = app.documents.length - 1; i >= 0; i--) if (app.documents[i].artboards[0].name == ${JSON.stringify(s.boardName + " - pose test")}) app.documents[i].close(SaveOptions.DONOTSAVECHANGES);`, { after: 'var f = new File(RUN.out); f.open("w"); f.write(toJson({ errors: ERR, notes: [] })); f.close();' }); for (const e of c.errors) console.log("LOOK the test document could not be closed: " + e.message); if (r.errors.length) process.exitCode = 1
}
const faceList = d => { const J = read(path.join(d, "parts.json"), { parts: [] }), P = J.parts; if (J.expressions) return Object.entries(J.expressions).map(([name, look]) => ({ name, look })); const of = s => P.filter(p => p.set === s).map(p => p.is), lids = of("lids"), list = of("mouth").map(k => ({ name: k, look: { mouth: k, ...(k === "laugh" && lids.includes("happy") ? { lids: "happy" } : k === "sad" && lids.includes("half") ? { lids: "half" } : {}) } })); for (const l of lids) list.push({ name: "lids " + l, look: { lids: l } }); return list.length ? list : [{ name: "face" }] };
// finds the open document of a drawing: the one in front if it is one of them
const FIND = "var i, d = null; if (app.documents.length && app.activeDocument.artboards[0].name == RUN.board) d = app.activeDocument; for (i = 0; i < app.documents.length && !d; i++) if (app.documents[i].artboards[0].name == RUN.board) d = app.documents[i]; if (!d) throw new Error('the drawing is not open in Illustrator: draw it first'); app.activeDocument = d;";
const small = (body, info) => { const r = run(FIND + body, { ...info, after: 'var f = new File(RUN.out); f.encoding = "UTF-8"; f.open("w"); f.write(toJson({ errors: ERR, notes: NOTE })); f.close();' }); for (const t of r.did || []) console.log("repaired  " + t); if (r.errors.length) stop("FAULT  " + r.errors[0].message); return r };

if (cmd === "doctor") {
  const v = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" }); console.log("FFmpeg: " + (v.error ? "missing (needed for look and grid)" : "ok"));
  const r = run("NOTE.push('Illustrator ' + app.version + ', ' + app.documents.length + ' open document(s)');"); console.log(r.errors.length ? "Illustrator: " + r.errors[0].message + (r.advice ? "\n" + r.advice : "") : r.notes.join("\n") + ": answers"); if (r.errors.length) process.exitCode = 1;
  console.log(`${rules().length} rules, ${Object.keys(read(LOG, {})).length} kinds of faults seen so far`)
}
else if (cmd === "new") {
  const d = path.resolve(words[0] || stop("which folder?")), [w, h] = (opt("size") || "2000x2000").split("x").map(Number), name = opt("name") || path.basename(d); if (!(w > 0 && h > 0)) stop("--size=2000x2000");
  if (fs.existsSync(path.join(d, "drawing.jsx"))) stop("there is a drawing already in " + d); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "drawing.jsx"), fs.readFileSync(path.join(SKILL, "assets", opt("kind") === "character" ? "starter-character.jsx" : "starter.jsx"), "utf8").replace("NAME", name.replace(/["\\]/g, "")).replace("WIDTH", w).replace("HEIGHT", h)); console.log("started: " + path.join(d, "drawing.jsx"))
}
else if (cmd === "draw") draw(folder());
else if (cmd === "poses") { const d = folder(); posed(d, words[1] ? read(path.resolve(words[1]), null) || stop("cannot read " + words[1]) : POSES, "poses") }
else if (cmd === "faces") { const d = folder(); refresh(d); posed(d, faceList(d), "faces") }
else if (cmd === "look") {
  const d = drawn(), s = state(d), [W, H] = s.board, a = area(words[1], W, H), z = Math.min(1500 / (a[2] - a[0]), 1500 / (a[3] - a[1])), scale = Math.round(Math.min(776, 8000 / Math.max(W, H) * 100, Math.max(72, z * 100)));
  small("DOC = d; picture(RUN.png, RUN.scale);", { board: s.boardName, png: slash(path.join(TMP, "look.png")), scale }); const f = path.join(TMP, "look.png"), [w] = measure(f), k = w / W, o = path.join(d, "check", "look.png"), X = v => Math.round(v), size = `${X((a[2] - a[0]) * z)}:${X((a[3] - a[1]) * z)}`, cut = q => `crop=${X((a[2] - a[0]) * q)}:${X((a[3] - a[1]) * q)}:${X(a[0] * q)}:${X(a[1] * q)},scale=${size}:flags=lanczos,setsar=1`;
  fs.mkdirSync(path.dirname(o), { recursive: true });
  if (has("ref")) { if (!s.ref || !fs.existsSync(s.ref)) stop("no reference known: use grid first"); const [rw] = measure(s.ref); ff("-i", s.ref, "-i", f, "-filter_complex", `[0]format=rgb24,${cut(rw / W)}[a];[1]format=rgb24,${cut(k)}[b];[a][b]hstack`, "-frames:v", "1", o) }
  else ff("-i", f, "-vf", cut(k), "-frames:v", "1", o); console.log(o)
}
else if (cmd === "patch") {
  const d = drawn(), s = state(d), { found, out } = lint(fs.readFileSync(path.resolve(words[1] || stop("which script?")), "utf8").replace(/^\ufeff/, ""), rules()); for (const f of found) console.log(`${f.fixed ? "repaired" : "FAULT"}  line ${f.line}: ${f.rule.say}`); if (found.some(f => !f.fixed)) stop("Nothing was changed.");
  try { new vm.Script("(function(){" + out + "\n})") } catch (e) { stop("FAULT  " + e.message) }
  small(`DOC = d; var box0 = d.artboards[0].artboardRect; OX = box0[0]; OY = box0[1]; BOARD.width = box0[2] - box0[0]; BOARD.height = box0[1] - box0[3]; if (RUN.print && fingerprint(d) == RUN.print) NOTE.push("same");\nfunction part_(n) { var i; for (i = 0; i < d.groupItems.length; i++) if (d.groupItems[i].name == n) return d.groupItems[i]; for (i = 0; i < d.layers.length; i++) if (d.layers[i].name == n) return d.layers[i]; throw new Error("there is no part called " + n); }\nfunction clear(g) { for (var i = g.pageItems.length - 1; i >= 0; i--) g.pageItems[i].remove(); }\n${out}\nd.selection = null; app.redraw(); NOTE.push("print " + fingerprint(d));`, { board: s.boardName, print: s.print || null }).notes.forEach((n, i, all) => { if (n.startsWith("print ") && all.includes("same")) keep(d, { print: n.slice(6) }); else if (n !== "same" && !n.startsWith("print ")) console.log(n) }); console.log("changed. Look at it now: node ai.mjs look")
}
else if (cmd === "grid") {
  const d = folder(), pic = path.resolve(words[1] || stop("which picture?")), [W, H] = measure(pic), a = area(words[2], W, H), w = a[2] - a[0], h = a[3] - a[1], z = Math.min(1500 / w, 1500 / h), step = +opt("step") || [5, 10, 20, 50, 100, 200, 500].find(s => w / s < 40 && h / s < 40) || 500, o = path.join(d, "check", "grid.png");
  const font = ["C:/Windows/Fonts/arial.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"].find(f => fs.existsSync(f)), V = [];
  for (let x = Math.ceil(a[0] / step) * step; x < a[2]; x += step) { const m = x % (step * 5) === 0; V.push(`drawbox=x=${Math.round((x - a[0]) * z)}:y=0:w=1:h=ih:color=0x0090ff@${m ? .75 : .25}:t=fill`); if (m && font) V.push(`drawtext=fontfile='${font.replace(":", "\\:")}':text='${x}':x=${Math.round((x - a[0]) * z) + 3}:y=2:fontsize=15:fontcolor=0xe000a0`) }
  for (let y = Math.ceil(a[1] / step) * step; y < a[3]; y += step) { const m = y % (step * 5) === 0; V.push(`drawbox=x=0:y=${Math.round((y - a[1]) * z)}:w=iw:h=1:color=0x0090ff@${m ? .75 : .25}:t=fill`); if (m && font) V.push(`drawtext=fontfile='${font.replace(":", "\\:")}':text='${y}':x=2:y=${Math.round((y - a[1]) * z) + 3}:fontsize=15:fontcolor=0xe000a0`) }
  fs.mkdirSync(path.dirname(o), { recursive: true }); fs.mkdirSync(TMP, { recursive: true }); const script = path.join(TMP, "grid.txt"); fs.writeFileSync(script, `[0]format=rgb24,crop=${w}:${h}:${a[0]}:${a[1]},scale=${Math.round(w * z)}:${Math.round(h * z)}:flags=lanczos,${V.join(",")}`);
  ff("-i", pic, "-/filter_complex", script, "-frames:v", "1", o); keep(d, { ref: pic }); console.log(`${o}\nthe picture is ${W} x ${H}; a line every ${step}, a strong line with its number every ${step * 5} (the number stands to the right of or under its line)${state(d).board && state(d).board[0] !== W ? `\nboard and picture differ in size: multiply by ${(state(d).board[0] / W).toFixed(4)}` : ""}`)
}
else if (cmd === "save") {
  const d = drawn(), s = state(d), F = (opt("as") || "ai").split(",").map(f => f.trim()); if (!s.boardName) stop("draw it first"); if (F.some(f => !["ai", "svg", "pdf", "png"].includes(f))) stop("--as=ai,svg,pdf,png");
  const base = s.boardName.replace(/[\\/:*?"<>|]/g, "-"), mine = f => s.saved?.[path.basename(f)] === fs.statSync(f).mtimeMs, free = e => { let f = path.join(d, base + "." + e), i = 2; while (fs.existsSync(f) && !mine(f)) /* only a file that this command wrote and nobody has changed is written again */ f = path.join(d, `${base} ${i++}.${e}`); return f }, tmp = {}, out = {}; for (const f of F) { out[f] = free(f); tmp[f] = slash(path.join(TMP, "x." + f)) }
  // pdf and ai are written from the document itself: ai last, so that the open document ends up with the name of the .ai file
  small(`DOC = d; if (RUN.f.png) picture(RUN.f.png, 200); if (RUN.f.svg) { var o = new ExportOptionsSVG(); o.embedRasterImages = true; o.coordinatePrecision = 3; o.fontType = SVGFontType.OUTLINEFONT; d.exportFile(new File(RUN.f.svg), ExportType.SVG, o); } if (RUN.f.pdf) { var was = d.saved && d.path && String(d.fullName); d.saveAs(new File(RUN.t.pdf), new PDFSaveOptions()); if (!RUN.f.ai) { if (was) d.saveAs(new File(was)); else NOTE.push('the open document is now called ' + d.name); } } if (RUN.f.ai) d.saveAs(new File(RUN.t.ai), new IllustratorSaveOptions());`, { board: s.boardName, f: tmp, t: Object.fromEntries(F.map(f => [f, slash(out[f])])) }).notes.forEach(n => console.log(n));
  for (const f of F) { if (f === "png" || f === "svg") { if (!fs.existsSync(tmp[f])) stop("FAULT  the " + f + " file was not written"); place(tmp[f], out[f]) } if (!fs.existsSync(out[f])) stop("FAULT  not written: " + out[f]); keep(d, { saved: { ...state(d).saved, [path.basename(out[f])]: fs.statSync(out[f]).mtimeMs } }); console.log(`saved: ${out[f]} (${Math.ceil(fs.statSync(out[f]).size / 1024)} KB)`) }
}
else if (cmd === "learn") {
  const need = k => opt(k) || stop(`--${k}="..." is missing`), r = { id: need("id"), where: need("where"), pattern: need("pattern"), bad: need("bad"), good: need("good"), say: need("say") }; if (opt("replace") !== undefined) r.replace = opt("replace"); if (opt("action")) r.action = opt("action");
  const R = rules().filter(x => x.id !== r.id), w = testRule(r); if (w) stop("NOT LEARNED: " + w);
  if (r.where === "source") { const src = fs.readFileSync(path.join(SKILL, "assets", "starter.jsx"), "utf8"); if (lint(src, [r]).found.length) stop("NOT LEARNED: the rule also hits the starter, which is correct"); if (lint(fs.readFileSync(path.join(HERE, "engine.jsx"), "utf8"), [r]).found.length && !r.stop) stop("NOT LEARNED: the rule also hits the engine, which works") }
  backup(); write(RULES, [...R, r]); const L = read(LOG, {}); for (const k in L) if (r.where === "error" && new RegExp(r.pattern).test(L[k].example)) delete L[k]; write(LOG, L); console.log(`learned: ${r.id}. ${R.length + 1} rules. Take it back: node ai.mjs undo`)
}
else if (cmd === "faults") { const L = Object.entries(read(LOG, {})).filter(([k, e]) => has("all") || !(/^(rule|look) /.test(k) || rules().some(r => r.where === "error" && new RegExp(r.pattern).test(e.example)))).sort((a, b) => b[1].projects.length - a[1].projects.length || b[1].count - a[1].count); for (const [k, e] of L) console.log(`${e.count} times in ${e.projects.length} drawing(s), last ${e.last}: ${/^(rule|look) /.test(k) ? k : e.example}`); if (!L.length) console.log("no faults without a rule") }
else if (cmd === "forget") { const R = rules(), N = R.filter(r => r.id !== words[0]); if (N.length === R.length) stop("no rule " + words[0]); backup(); write(RULES, N); console.log("taken out: " + words[0]) }
else if (cmd === "undo") { const B = fs.existsSync(BACK) ? fs.readdirSync(BACK).sort() : []; if (!B.length) stop("there is no earlier state"); const f = path.join(BACK, B.at(-1)); fs.copyFileSync(f, RULES); fs.rmSync(f); console.log(`the rules are as they were before the last change: ${rules().length} rules`) }
else if (cmd === "selftest") selftest();
else if (cmd === "rescue") { const d = path.resolve(words[0] || stop("into which folder?")); fs.mkdirSync(d, { recursive: true }); console.log(rescue(d)) }
else if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\nimport ")[0].replace(/^\/\/ ?/gm, ""));

function backup() { fs.mkdirSync(BACK, { recursive: true }); fs.copyFileSync(RULES, path.join(BACK, `faults-${Date.now()}.json`)); for (const f of fs.readdirSync(BACK).sort().slice(0, -30)) fs.rmSync(path.join(BACK, f)) }
function testRule(r) {
  if (!["source", "error"].includes(r.where)) return "--where is source or error"; if (r.action && !["wait", "start"].includes(r.action)) return "--action is wait or start"; if (!/^[\w-]+$/.test(r.id)) return "the id is one short-name";
  let x; try { x = new RegExp(r.pattern) } catch (e) { return e.message } const t = s => r.where === "source" ? blank(s) : s;
  if (x.test("")) return "the pattern fits everything"; if (!x.test(t(r.bad))) return "the pattern does not catch the bad example" + (r.where === "source" ? " (text in quotes and remarks is not looked at)" : ""); if (x.test(t(r.good))) return "the pattern also hits the good example";
  if (r.replace !== undefined && x.test(blank(lint(r.bad, [r]).out))) return "after the repair the fault is still there"; return ""
}
function selftest() {
  let bad = 0; const ok = (n, v, more = "") => { if (!v) bad++; console.log(`${v ? "ok   " : "WRONG"} ${n}${v ? "" : " " + more}`) };
  for (const r of rules()) { const w = testRule(r); if (w) ok("rule " + r.id, false, w) } ok(`${rules().length} rules catch their fault and leave correct text alone`, !bad);
  const eng = ["engine.jsx", "character.jsx", "expressions.jsx", "limb.jsx"].map(f => fs.readFileSync(path.join(HERE, f), "utf8")).join("\n"), F = lint(eng, rules().filter(r => !r.stop)).found; ok("the engine follows its own rules", !F.length, F.map(f => f.rule.id + " line " + f.line).join(", "));
  const S = (kind, pts, o = {}) => ({ name: "T", where: "drawing > X", kind, closed: true, fill: "#336699", line: null, width: 0, join: "round", pts: pts.map(p => [p[0], p[1], p[0], p[1], p[0], p[1]]), ...o }), C = (...r) => check({ board: [1000, 1000], records: r }).map(l => l.k);
  { const box = {}; let miss = [], n = 0; try { vm.runInNewContext(fs.readFileSync(path.join(HERE, "expressions.jsx"), "utf8") + ";this.T = [EYES, BROWS, MOUTHS, EXPR]", box); const [E, B, M, X] = box.T; for (const k in X) { n++; const [e, b, m] = X[k]; for (const [t, v] of [[E, e], [B, b], [M, m]]) for (const q of String(v).split("/")) if (!t[q]) miss.push(k + ": " + q) } } catch (e) { miss.push(e.message) } ok("all " + n + " expressions have their eyes, brows and mouth", n > 30 && !miss.length, miss.join(", ")) }
  { const T = fs.mkdtempSync(path.join(os.tmpdir(), "illustrator-paper-")), f = path.join(T, "t.txt").replace(/\\/g, "/"); const a = paper("var f = new File(" + JSON.stringify(f) + "); f.open('w'); f.write('works'); f.close();", T), b = paper("this is not a script", T); ok("the preview runs a script and reports a broken one", a.startsWith("OK") && fs.existsSync(f) && b.startsWith("FAIL"), a + " / " + b); fs.rmSync(T, { recursive: true, force: true }) }
  ok("check finds a blunt tip", C(S("shape", [[100, 900], [120, 100], [140, 900]], { line: "#000000", width: 5 })).includes("blunt")); ok("check finds a crossing edge", C(S("shape", [[100, 100], [900, 900], [900, 100], [100, 900]])).includes("crossing")); ok("check finds shapes outside", C(S("shape", [[1100, 0], [1200, 0], [1200, 90]])).includes("outside")); ok("check finds twin colours", C(S("shape", [[0, 0], [900, 0], [900, 900]]), S("shape", [[0, 0], [900, 0], [900, 900]], { fill: "#346799" })).includes("twin-colours")); ok("check leaves a good shape alone", !C(S("shape", [[100, 100], [900, 100], [900, 900], [100, 900]], { line: "#000000", width: 5 })).length);
  const open = has("quick") ? "" : rescue(""); if (/^unsaved/m.test(open)) { console.log(open + "\nNot tested in Illustrator: these documents are not saved, and a test may never put them at risk. Save them first."); process.exitCode = 1 }
  else if (!has("quick")) {
    const src = `board({ name: "Skill self-test", width: 1000, height: 1000 });
layer("A", function (L) {
 pen(L, "start", "100,100 200,100 300,100", "#112233", 20, "start"); pen(L, "end", "100,200 200,200 300,200", "#112233", 20, "end");
 shape(L, "double", "100,300* 100,300* 200,300* 200,400*", "#445566");
 part(L, "broken", "400,100* 500,100* 500,200*", { fill: "#12345", line: "#000000" });
 shape(L, "typo", "1o0,100 200,100 200,200", "#778899");
 part(L, "after", "600,100 700,100 700,200 600,200", { fill: { from: "#112233", to: "#EEDDCC", angle: 90 }, line: "#000000", tips: true, inside: function (g) { oval(g, "spot", 650, 150, 20, 20, "#FFFFFF"); } });
 both(function (s) { oval(L, s, 200, 600, 50, 50, "#778899"); });
 place({ x: 100, around: [500, 800], turn: 90 }, function () { oval(L, "turned", 600, 800, 10, 10, "#778899"); });
 shape(L, "arc", "M100 800 A100 100 0 0 1 300 800 Z m0 50 h20 v20 h-20 z", "#778899"); text(L, "word", "Test", 500, 900, { size: 40, align: "center" });
}); layer("empty");`, r = run(src, { test: true, png: slash(path.join(TMP, "test.png")), scale: 50 }), by = n => r.records.find(x => x.name === n), wide = (x, at) => { const y = (x?.pts || []).filter(p => Math.abs(p[0] - at) < 1).map(p => p[1]); return y.length ? Math.max(...y) - Math.min(...y) : -1 }, near = (a, b) => Math.abs(a - b) < 1.5;
    ok("Illustrator answers", r.records.length > 5, JSON.stringify(r.errors)); if (r.records.length) try {
      ok("pen lines are thick at the right end", near(wide(by("start"), 100), 20) && near(wide(by("end"), 300), 20), `${wide(by("start"), 100)} ${wide(by("end"), 300)}`); const thick = n => { const b = bounds(flat(by(n), 12)); return b[3] - b[1] }; ok("pen lines do not bulge", thick("start") < 20.6 && thick("end") < 20.6, `${thick("start")} ${thick("end")}`); ok("double points are removed", by("double").pts.length === 3); ok("one broken part is reported, the rest is drawn", r.errors.length === 2 && /broken/.test(r.errors[0].where) && /1o0/.test(r.errors[1].message) && !by("typo") && !!by("spot") && !!by("arc"), JSON.stringify(r.errors)); ok("the fault names its line", lineOf(r.errors[0] || {}, src) === 5, String(lineOf(r.errors[0] || {}, src)));
      ok("mirror and turn", near(Math.max(...by("right").pts.map(p => p[0])), 850) && near(Math.max(...by("turned").pts.map(p => p[1])), 910), JSON.stringify(by("turned").pts[0])); const A = bounds(flat(by("arc"), 12)); ok("SVG arcs", near(A[1], 700) && near(A[0], 100) && near(A[2], 300), JSON.stringify(A)); const w = by("word").box; ok("text stands where it should", near((w[0] + w[2]) / 2, 500) && w[1] > 895 && w[1] < 925, JSON.stringify(w)); ok("empty layers go", !r.layers.includes("empty") && r.layers.length === 1, String(r.layers)); ok("a picture is written", fs.existsSync(path.join(TMP, "test.png")))
    } catch (e) { ok("all test shapes are there", false, e.message) }
    const e = run('for (var i = app.documents.length - 1; i >= 0; i--) if (app.documents[i].artboards[0].name == "Skill self-test") app.documents[i].close(SaveOptions.DONOTSAVECHANGES);', { after: 'var f = new File(RUN.out); f.open("w"); f.write(toJson({ errors: ERR, notes: [], n: app.documents.length })); f.close();' }); ok("the test document is closed, Illustrator still answers", !e.errors.length, JSON.stringify(e.errors));
  }
  console.log(bad ? `${bad} WRONG` : has("quick") ? "the parts without Illustrator work" : /^unsaved/m.test(open) ? "NOT COMPLETE: only the parts without Illustrator were tested, they work" : "everything works"); if (bad) process.exitCode = 1
}
