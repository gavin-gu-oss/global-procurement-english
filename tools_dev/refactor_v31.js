// One-time refactor: turn the layered v2.0.0 + v3.0.0 scripts into one clean source.
// In:  s2.js (v2 logic incl. data), s3.js (v3 modules). Out: data.js, app.js
// Rules: drop every v2 function that v3 fully replaces; rename v2 functions that v3 wraps to <name>Base;
// turn v3 "X = function" overrides into plain declarations; drop v2 listeners that v3 replaced;
// drop dead "if (typeof loadEpisode ...)" blocks; run all init once at the end.
const acorn = require(process.env.ACORN || 'acorn');
const fs = require('fs');
const [,, S2, S3, OUTDIR] = process.argv;
const s2 = fs.readFileSync(S2, 'utf8'), s3 = fs.readFileSync(S3, 'utf8');
const P = src => acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script' }).body;
const DATA = new Set(['CHAR_IMAGES', 'EPISODES_CATALOG', 'BUILTIN_SCRIPTS', 'CAST_META']);
const WRAP = { renderCatalog: '_v2RenderCatalog', renderFullReviewAndQuiz: '_v2RenderReview', pausePlayback: '_v2Pause',
  handleDictResult: '_v2HandleDict', submitEwSentence: '_v2SubmitEw' };
const txt = (src, n) => src.slice(n.start, n.end);
const lhs = (src, n) => n.type === 'ExpressionStatement' && n.expression.type === 'AssignmentExpression' ? txt(src, n.expression.left) : null;
const isFn = e => e && (e.type === 'FunctionExpression');

// --- v3: which names are fully replaced
const b3 = P(s3);
const replaced = new Set();
for (const n of b3) { const l = lhs(s3, n); if (l && /^[A-Za-z_$][\w$]*$/.test(l) && isFn(n.expression.right) && !WRAP[l]) replaced.add(l); }
replaced.add('switchTab'); // v3 hooks into switchTab inside its today module; merged below
// --- v2 pass
const b2 = P(s2);
let data = [], code = [], init = [], dropped = [];
const INIT_RE = /^(renderCast\(\)|renderAll\(\)|renderSrsView\(\)|renderDictationView\(\)|renderMindMapView\(\)|updateSrsDueBadge\(\)|renderSpeakingView\(\)|dictState\.items = buildDictationItems\(\))\s*;?$/;
for (const n of b2) {
  const t = txt(s2, n);
  if (n.type === 'VariableDeclaration' && n.declarations.every(d => DATA.has(d.id.name))) { data.push(t); continue; }
  if (n.type === 'FunctionDeclaration' && replaced.has(n.id.name)) { dropped.push('v2 fn ' + n.id.name); continue; }
  if (n.type === 'FunctionDeclaration' && WRAP[n.id.name]) { code.push(t.replace(/function\s+(\w+)/, (m, a) => 'function ' + a + 'Base')); continue; }
  const l = lhs(s2, n);
  if (l === 'window.selectEpisode') { code.push(t.replace(/^window\.selectEpisode\s*=\s*async function\s*\(/, 'async function selectEpisodeBase(')); continue; }
  if (l === 'window.answerQuiz' || l === 'renderSrsView') { dropped.push('v2 ' + l + ' override'); continue; }
  if (/^const _origRenderSrs20\b/.test(t)) { dropped.push(t); continue; }
  if (/^if \(typeof loadEpisode === "function"\)/.test(t)) { dropped.push('dead loadEpisode hook'); continue; }
  if (/getElementById\("(btnSaveByok|btnStartAiDrill|btnDictModeToggle)"\)\.addEventListener/.test(t)) { dropped.push('v2 listener ' + RegExp.$1); continue; }
  if (/^const (oldToggle|newToggle)\b|^oldToggle\.parentNode\.replaceChild/.test(t)) { dropped.push('clone hack ' + t.slice(0, 30)); continue; }
  if (/^newToggle\.addEventListener/.test(t)) { code.push(t.replace(/^newToggle/, 'document.getElementById("btnDictModeToggle")')); continue; }
  // v2's own dictation wrapper -> base + declaration
  if (n.type === 'FunctionDeclaration' && n.id.name === 'renderDictationView') { code.push(t.replace('function renderDictationView', 'function renderDictationViewBase')); continue; }
  if (/^const _origRenderDict\b/.test(t)) continue;
  if (l === 'renderDictationView') { code.push(t.replace(/^renderDictationView\s*=\s*function\s*\(/, 'function renderDictationView(').replace(/_origRenderDict\b/g, 'renderDictationViewBase').replace(/;\s*$/, '')); continue; }
  if (INIT_RE.test(t.trim())) { init.push(t.trim()); continue; }
  code.push(t);
}
// v2 switchTab body becomes switchTabBase; v3 hook becomes the declaration
const sw2 = b2.find(n => n.type === 'FunctionDeclaration' && n.id.name === 'switchTab');
code.push(txt(s2, sw2).replace('function switchTab', 'function switchTabBase'));
// --- v3 pass
let v3 = [];
for (const n of b3) {
  let t = txt(s3, n);
  const l = lhs(s3, n);
  if (/^const (_v2\w+)\s*=/.test(t)) continue;
  if (l && /^[A-Za-z_$][\w$]*$/.test(l) && isFn(n.expression.right)) {
    const r = txt(s3, n.expression.right);
    t = r.replace(/^(async\s+)?function\s*(\w*)\s*\(/, (m, a) => (a || '') + 'function ' + l + '(');
  }
  if (/^loadEpisode = window\.loadEpisode;?$/.test(t)) continue;
  v3.push(t);
}
let v3s = v3.join('\n\n');
for (const [base, alias] of Object.entries(WRAP)) v3s = v3s.replace(new RegExp('\\b' + alias + '\\b', 'g'), base + 'Base');
v3s = v3s.replace(/\b_v2SelectEpisode\b/g, 'selectEpisodeBase');
// the switchTab hook inside the today module
v3s = v3s.replace(/\n\s*const _sw = switchTab;\n\s*switchTab = function \(t\) \{ _sw\(t\); (.*?) \};\n/, (m, body) => { v3s_hook = body; return '\n'; });
var v3s_hook;
if (!v3s_hook) throw new Error('switchTab hook not found');
// v3Init: listeners were only cloned to drop the v2 ones, which are gone now
v3s = v3s.replace(/  const old = document\.getElementById\("btnStartAiDrill"\);\n  const fresh = old\.cloneNode\(true\); old\.parentNode\.replaceChild\(fresh, old\);\n  fresh\.addEventListener/, '  document.getElementById("btnStartAiDrill").addEventListener');
v3s = v3s.replace(/  const oldSave = document\.getElementById\("btnSaveByok"\);\n  if \(oldSave\) \{ const ns = oldSave\.cloneNode\(true\); oldSave\.parentNode\.replaceChild\(ns, oldSave\); ns\.addEventListener\("click", \(\) => v3SaveSettings\(\)\); \}/,
  '  document.getElementById("btnSaveByok")?.addEventListener("click", () => v3SaveSettings());');
if (/cloneNode/.test(v3s)) throw new Error('clone hack left in v3Init');
const swDecl = `function switchTab(t) { switchTabBase(t); ${v3s_hook} }`;
// put the one-time init right before v3Init (last statement)
const last = v3s.lastIndexOf('(function v3Init');
const initBlock = '// ---- one-time start-up (was spread over v2 and v3) ----\n' + init.join('\n') + '\n\n';
v3s = v3s.slice(0, last) + initBlock + v3s.slice(last);
const app = '"use strict";\n' + code.join('\n\n') + '\n\n' + swDecl + '\n\n' + v3s + '\n';
fs.writeFileSync(OUTDIR + '/data.js', data.join('\n') + '\n');
fs.writeFileSync(OUTDIR + '/app.js', app);
fs.writeFileSync(OUTDIR + '/refactor_log.txt', ['replaced by v3: ' + [...replaced].sort().join(', '), 'dropped:', ...dropped, 'init: ' + init.join(' | ')].join('\n'));
console.log('app.js', app.length, 'data.js', data.join('').length, 'dropped', dropped.length, 'init', init.length);
