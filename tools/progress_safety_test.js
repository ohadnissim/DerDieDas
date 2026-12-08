// Loads her save through the app's own normalizeProgress and checks nothing she earned is lost.
// Run: node tools/progress_safety_test.js   (exit 1 on any loss)
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
const grab = (start) => { const i = src.indexOf(start); if (i < 0) throw new Error("missing " + start);
  let depth = 0, j = src.indexOf("{", i), k = src.indexOf("[", i); const open = start.includes("[") || (k >= 0 && k < j) ? "[" : "{", close = open === "[" ? "]" : "}";
  j = src.indexOf(open, i); for (let p = j; p < src.length; p++) { if (src[p] === open) depth++; else if (src[p] === close && --depth === 0) return src.slice(i, p + 1); } };
const code = [grab("const LADEN = ["), "const clone = (o) => JSON.parse(JSON.stringify(o));", "const today = () => '2026-12-08';",
  grab("function blankProgress()"), grab("function normalizeProgress(p)"), grab("function progressWeight(p)"),
  "module.exports = { normalizeProgress, progressWeight };"].join("\n");
const m = { exports: {} }; new Function("module", code)(m);
const { normalizeProgress, progressWeight } = m.exports;

// A full save as older versions wrote it (fields from Nov 2026 on), plus every round-2 field.
const old = {
  words: { tafel: { box: 3, due: "2026-12-07", seen: 9, wrong: 1 }, hund: { box: 5, due: null, seen: 20, wrong: 2 } },
  stars: 312, sessions: 41, points: 90, pointsUsed: 40, roundsSinceQuiz: 2, quizzes: 7, gardenSeen: 30, sentNext: 3, fed: 4,
  leaves: 6, gift: 2, sentRounds: 3, memN: 5, bubN: 4,
  days: ["2026-11-20", "2026-11-21", "2026-12-07"], storySeen: "story3", storiesSeen: ["story1", "story2", "story3"],
  log: { "2026-12-07": { r: 12, w: 2 } }, lastPlayed: "2026-12-07", letters: { m: 3, i: 2 },
  phonLog: [{ d: "2026-12-01", w: "Schaf", m: 0.7, h: "sch" }], phonCal: { line: 0.55, t: "2026-12-01" },
  met: { ich: "2026-11-26" }, sil: { la: [3, 1] }, phon: { sch: [4, 1] }, played: { sil: 5, zoo: 2 }, mapSeen: ["sch", "st"],
  books: [{ h: "mila", o: ["ball", "hut"], d: "2026-12-02" }], lesen: { rounds: 4 },
  stickers: ["hund", "meer-wal", "weltraum-rakete"], nextStk: "katze", glitzer: ["meer-wal"], sbPro: true, bubFast: true, read: { birne: [3, 1], pinsel: [0, 2] }, sbSeen: ["mia-auto", "loewe-sofa"],
  questDay: "2026-12-07", missionSeen: "x", gardenPos: { hund: [10, 20] }, world: { garten: { s: { a: 1 } } }, trayed: ["hund"],
  islandsSeen: ["garten"], ate: ["kuchen"], lastIsland: "meer", starred: ["hund"], lifeStart: 5, butterflies: 3,
  owned: [], farbe: "rosa", konfetti: "herz", today: { d: "2026-12-08", s: ["words", "sil", "sb"], done: [true, false, false], chest: false }
};
const out = normalizeProgress(JSON.parse(JSON.stringify(old)));
const lost = [];
const walk = (a, b, at) => {
  if (a === null || typeof a !== "object") { if (JSON.stringify(a) !== JSON.stringify(b)) lost.push(at + ": " + JSON.stringify(a) + " -> " + JSON.stringify(b)); return; }
  for (const k of Object.keys(a)) { if (b == null || !(k in Object(b))) { lost.push(at + "." + k + " dropped"); continue; } walk(a[k], b[k], at + "." + k); }
};
walk(old, out, "progress");
const again = normalizeProgress(JSON.parse(JSON.stringify(out)));   // loading twice changes nothing
if (JSON.stringify(again) !== JSON.stringify(out)) lost.push("second load differs");
if (progressWeight(out) !== progressWeight(old)) lost.push("weight " + progressWeight(old) + " -> " + progressWeight(out));
if (progressWeight(normalizeProgress(null)) !== 0) lost.push("empty save has weight");
console.log(lost.length ? "LOST:\n  " + lost.join("\n  ") : "OK: every field she earned survives loading (" + Object.keys(old).length + " fields, weight " + progressWeight(out) + ")");
process.exit(lost.length ? 1 : 0);
