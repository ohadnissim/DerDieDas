(() => {
"use strict";

/* ---------- constants ---------- */
const ARTS = ["der","die","das"];
// Like Duolingo: every first answer to a word in a round counts, in any game. After MASTERED right answers in a row
// the word is learned: it gets its star and stops repeating, and only comes back for a quick check after 4, 7, 14 and
// 30 days. A mistake starts the count again. Grown-ups pick MASTERED (3, 4 or 5) in the word list.
const REVIEW_DAYS = [4, 7, 14, 30];
const REVIEW_SLOTS = 3;              // older words mixed into each practice round
let MASTERED = 3;                    // right answers in a row until a word is learned (its box)
const MAX_REQUEUE = 3;               // how many times a missed word returns in one session
const QUIZ_SIZE = 6;
const LS_KEY = "derdiedas.local.v1";
const RM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// The school's M list (Wortschatz M,m): the school sentences and the stories use these words, so they are always known.
const M_WORDS = [{"id":"maus","noun":"Maus","article":"die","emoji":"🐭","rec":true,"pic":"img/m-maus.webp"},{"id":"mann","noun":"Mann","article":"der","emoji":"👨","rec":true,"pic":"img/m-mann.webp"},{"id":"mond","noun":"Mond","article":"der","emoji":"🌙","rec":true,"pic":"img/m-mond.webp"},{"id":"mauer","noun":"Mauer","article":"die","emoji":"🧱","rec":true,"pic":"img/m-mauer.webp"},{"id":"wurm","noun":"Wurm","article":"der","emoji":"🪱","rec":true,"pic":"img/m-wurm.webp"},{"id":"mama","noun":"Mama","article":"die","emoji":"👩","rec":true,"pic":"img/m-mama.webp"},{"id":"messer","noun":"Messer","article":"das","emoji":"🔪","rec":true,"pic":"img/m-messer.webp"},{"id":"mantel","noun":"Mantel","article":"der","emoji":"🧥","rec":true,"pic":"img/m-mantel.webp"},{"id":"murmel","noun":"Murmel","article":"die","emoji":"🔮","rec":true,"pic":"img/m-murmel.webp"},{"id":"mund","noun":"Mund","article":"der","emoji":"👄","rec":true,"pic":"img/m-mund.webp"},{"id":"milch","noun":"Milch","article":"die","emoji":"🥛","rec":true,"pic":"img/m-milch.webp"},{"id":"ameise","noun":"Ameise","article":"die","emoji":"🐜","rec":true,"pic":"img/m-ameise.webp"},{"id":"muschel","noun":"Muschel","article":"die","emoji":"🐚","rec":true,"pic":"img/m-muschel.webp"},{"id":"eimer","noun":"Eimer","article":"der","emoji":"🪣","rec":true,"pic":"img/m-eimer.webp"},{"id":"helm","noun":"Helm","article":"der","emoji":"⛑️","rec":true,"pic":"img/m-helm.webp"},{"id":"ampel","noun":"Ampel","article":"die","emoji":"🚦","rec":true,"pic":"img/m-ampel.webp"}];
// The I words (Wortschatz I,i) are built in too, so "Der fliegende Teppich!" works on a device that never had that list.
const I_WORDS = [{"id":"igel","noun":"Igel","article":"der","emoji":"🦔","rec":true,"pic":"img/i-igel.webp"},{"id":"taxi","noun":"Taxi","article":"das","emoji":"🚕","rec":true,"pic":"img/i-taxi.webp"},{"id":"insel","noun":"Insel","article":"die","emoji":"🏝️","rec":true,"pic":"img/i-insel.webp"},{"id":"indianer","noun":"Indianer","article":"der","emoji":"🪶","rec":true,"pic":"img/i-indianer.webp"},{"id":"kiste","noun":"Kiste","article":"die","emoji":"📦","rec":true,"pic":"img/i-kiste.webp"},{"id":"birne","noun":"Birne","article":"die","emoji":"🍐","rec":true,"pic":"img/i-birne.webp"},{"id":"brille","noun":"Brille","article":"die","emoji":"👓","rec":true,"pic":"img/i-brille.webp"},{"id":"radio","noun":"Radio","article":"das","emoji":"📻","rec":true,"pic":"img/i-radio.webp"},{"id":"teppich","noun":"Teppich","article":"der","emoji":"🧶","rec":true,"pic":"img/i-teppich.webp"},{"id":"pinsel","noun":"Pinsel","article":"der","emoji":"🖌️","rec":true,"pic":"img/i-pinsel.webp"},{"id":"lineal","noun":"Lineal","article":"das","emoji":"📏","rec":true,"pic":"img/i-lineal.webp"},{"id":"polizist","noun":"Polizist","article":"der","emoji":"👮","rec":true,"pic":"img/i-polizist.webp"},{"id":"iglu","noun":"Iglu","article":"das","emoji":"🧊","rec":true,"pic":"img/i-iglu.webp","alt":["der"]}];
const L_WORDS = [{"id":"lineal","noun":"Lineal","article":"das","emoji":"📏","rec":true,"pic":"img/i-lineal.webp"},{"id":"laden","noun":"Laden","article":"der","emoji":"🏪","rec":true,"pic":"img/l-laden.webp"},{"id":"limonade","noun":"Limonade","article":"die","emoji":"🍋","rec":true,"pic":"img/l-limonade.webp"},{"id":"lupe","noun":"Lupe","article":"die","emoji":"🔍","rec":true,"pic":"img/l-lupe.webp"},{"id":"lehrerin","noun":"Lehrerin","article":"die","emoji":"👩‍🏫","rec":true,"pic":"img/l-lehrerin.webp"},{"id":"loewe","noun":"Löwe","article":"der","emoji":"🦁","rec":true,"pic":"img/l-loewe.webp"},{"id":"lama","noun":"Lama","article":"das","emoji":"🦙","rec":true,"pic":"img/l-lama.webp"},{"id":"leiter","noun":"Leiter","article":"die","emoji":"🪜","rec":true,"pic":"img/l-leiter.webp"},{"id":"lampe","noun":"Lampe","article":"die","emoji":"💡","rec":true,"pic":"img/l-lampe.webp"},{"id":"loeffel","noun":"Löffel","article":"der","emoji":"🥄","rec":true,"pic":"img/l-loeffel.webp"},{"id":"ball","noun":"Ball","article":"der","emoji":"🏐","rec":true,"pic":"img/l-ball.webp"},{"id":"seil","noun":"Seil","article":"das","emoji":"🪢","rec":true,"pic":"img/l-seil.webp"},{"id":"blume","noun":"Blume","article":"die","emoji":"🌼","rec":true,"pic":"img/l-blume.webp"},{"id":"salami","noun":"Salami","article":"die","emoji":"🍖","rec":true,"pic":"img/l-salami.webp"},{"id":"bleistift","noun":"Bleistift","article":"der","emoji":"✏️","rec":true,"pic":"img/l-bleistift.webp"},{"id":"schaukel","noun":"Schaukel","article":"die","emoji":"🛝","rec":true,"pic":"img/l-schaukel.webp"}];
// Picture words for practising T and Sch (and S, for the Sch-Lok): not in her der/die/das list, only in the letter games,
// the Sch-Lok and the stories. Mila says them (w-<id>, n-<id> in pk-xw).
const X_WORDS = [
  { id: "tanne", noun: "Tanne", article: "die", emoji: "🌲", rec: true, pic: "img/x-tanne.webp" },
  { id: "tasse", noun: "Tasse", article: "die", emoji: "☕", rec: true, pic: "img/x-tasse.webp" },
  { id: "tisch", noun: "Tisch", article: "der", emoji: "🪑", rec: true, pic: "img/t-tisch.webp" },
  { id: "tuer", noun: "Tür", article: "die", emoji: "🚪", rec: true, pic: "img/t-tuer.webp" },
  { id: "hut", noun: "Hut", article: "der", emoji: "🎩", rec: true, pic: "img/t-hut.webp" },
  { id: "schal", noun: "Schal", article: "der", emoji: "🧣", rec: true, pic: "img/x-schal.webp" },
  { id: "schuh", noun: "Schuh", article: "der", emoji: "👟", rec: true, pic: "img/x-schuh.webp" },
  { id: "schlitten", noun: "Schlitten", article: "der", emoji: "🛷", rec: true, pic: "img/x-schlitten.webp" },
  { id: "schokolade", noun: "Schokolade", article: "die", emoji: "🍫", rec: true, pic: "img/x-schokolade.webp" },
  { id: "schneemann", noun: "Schneemann", article: "der", emoji: "⛄", rec: true, pic: "img/x-schneemann.webp" },
  { id: "tasche", noun: "Tasche", article: "die", emoji: "👜", rec: true, pic: "img/x-tasche.webp" },
  { id: "flasche", noun: "Flasche", article: "die", emoji: "🍾", rec: true, pic: "img/x-flasche.webp" },
  { id: "geschenk", noun: "Geschenk", article: "das", emoji: "🎁", rec: true, pic: "img/x-geschenk.webp" },
  { id: "fisch", noun: "Fisch", article: "der", emoji: "🐟", rec: true, pic: "img/x-fisch.webp" },
  { id: "frosch", noun: "Frosch", article: "der", emoji: "🐸", rec: true, pic: "img/x-frosch.webp" },
  { id: "sonne", noun: "Sonne", article: "die", emoji: "☀️", rec: true, pic: "img/x-sonne.webp" },
  { id: "sofa", noun: "Sofa", article: "das", emoji: "🛋️", rec: true, pic: "img/x-sofa.webp" },
  { id: "socke", noun: "Socke", article: "die", emoji: "🧦", rec: true, pic: "img/x-socke.webp" },
  { id: "suppe", noun: "Suppe", article: "die", emoji: "🍲", rec: true, pic: "img/x-suppe.webp" },
  // St and Sp: at the start of a word the S is said Schhh (Schtern, Schpinne). In the Sch-Lok they ride on the Lok.
  { id: "stern", noun: "Stern", article: "der", emoji: "⭐", rec: true, pic: "img/x-stern.webp" },
  { id: "stuhl", noun: "Stuhl", article: "der", emoji: "🪑", rec: true, pic: "img/x-stuhl.webp" },
  { id: "stiefel", noun: "Stiefel", article: "der", emoji: "👢", rec: true, pic: "img/x-stiefel.webp" },
  { id: "stift", noun: "Stift", article: "der", emoji: "✏️", rec: true, pic: "img/x-stift.webp" },
  { id: "spinne", noun: "Spinne", article: "die", emoji: "🕷️", rec: true, pic: "img/x-spinne.webp" },
  { id: "spiegel", noun: "Spiegel", article: "der", emoji: "🪞", rec: true, pic: "img/x-spiegel.webp" },
  { id: "spaten", noun: "Spaten", article: "der", emoji: "🪏", rec: true, pic: "img/x-spaten.webp" },
  { id: "spatz", noun: "Spatz", article: "der", emoji: "🐦", rec: true, pic: "img/x-spatz.webp" },
  // Ch words for the Ch-Zoo: soft ch (ich), rough ch (ach), chs said ks
  { id: "licht", noun: "Licht", article: "das", emoji: "🕯️", rec: true, pic: "img/x-licht.webp" },
  { id: "becher", noun: "Becher", article: "der", emoji: "🥤", rec: true, pic: "img/x-becher.webp" },
  { id: "broetchen", noun: "Brötchen", article: "das", emoji: "🥖", rec: true, pic: "img/x-broetchen.webp" },
  { id: "kirche", noun: "Kirche", article: "die", emoji: "⛪", rec: true, pic: "img/x-kirche.webp" },
  { id: "maedchen", noun: "Mädchen", article: "das", emoji: "👧", rec: true, pic: "img/x-maedchen.webp" },
  { id: "buch", noun: "Buch", article: "das", emoji: "📕", rec: true, pic: "img/x-buch.webp" },
  { id: "dach", noun: "Dach", article: "das", emoji: "🏠", rec: true, pic: "img/x-dach.webp" },
  { id: "bauch", noun: "Bauch", article: "der", emoji: "🧸", rec: true, pic: "img/x-bauch.webp" },
  { id: "kuchen", noun: "Kuchen", article: "der", emoji: "🎂", rec: true, pic: "img/x-kuchen.webp" },
  { id: "koch", noun: "Koch", article: "der", emoji: "🧑‍🍳", rec: true, pic: "img/x-koch.webp" },
  { id: "drache", noun: "Drache", article: "der", emoji: "🐉", rec: true, pic: "img/x-drache.webp" },
  { id: "fuchs", noun: "Fuchs", article: "der", emoji: "🦊", rec: true, pic: "img/x-fuchs.webp" },
  { id: "dachs", noun: "Dachs", article: "der", emoji: "🦡", rec: true, pic: "img/x-dachs.webp" },
  { id: "ochse", noun: "Ochse", article: "der", emoji: "🐂", rec: true, pic: "img/x-ochse.webp" }
];
/* Words she knows come first (Ohad, 2026-11-25: "we have to make sure to currently use words she knows … happy to introduce
   slowly new words, but we cant stir too far away"). Her school lists and the words that have been in her games for weeks
   are known. The picture words added on 2026-11-25 (St, Sp and the Ch-Zoo words) are new: a game uses one only after
   Mila has shown it to her ("Neue Wörter!", meetWords), and at most newPerDay() new words a day across the whole app. */
// St and Sp words are known from the start (Ohad, 2026-11-25: "add them now, she needs to practice these as well")
const NEW_WORDS = new Set([
  "licht", "becher", "broetchen", "kirche", "maedchen", "buch", "dach", "bauch", "kuchen", "koch", "drache", "fuchs", "dachs", "ochse"]);
const newPerDay = () => [2, 4, 6].includes(Number(state.settings.newPerDay)) ? Number(state.settings.newPerDay) : 6;   // grown-ups pick 2, 4 or 6 (Neon round 2); 6 since Ohad, 2026-12-08
const isKnown = (id) => !NEW_WORDS.has(id) || !!(state.progress.met && state.progress.met[id]);
const newToday = () => Object.values(state.progress.met || {}).filter(d => d === today()).length;
// which of these new words may be shown today (none once today's two are used)
const canMeet = (ids, n) => ids.filter(id => !isKnown(id)).slice(0, Math.max(0, Math.min(n, newPerDay() - newToday())));
// Mila shows each word, one card at a time (picture, article in its colour, the word); she taps on. Then the words are known.
function meetWords(ids) {
  const words = ids.map(findWord).filter(Boolean);
  if (!words.length) return Promise.resolve();
  const box = $("meetBox"), card = $("meetCard"), word = $("meetWord"), go = $("meetGo");
  return new Promise(async (done) => {
    box.hidden = false; restart(box, "enter");
    let k = -1, busy = false;
    const next = async () => {
      if (busy) return; busy = true; k++;
      if (k >= words.length) { go.onclick = null; card.onclick = null; await say([C("mw-los")]); box.hidden = true; return done(); }
      const w = words[k];
      card.innerHTML = faceHTML(w); restart(card, "enter");
      word.innerHTML = '<span class="art ' + w.article + '">' + w.article + "</span> " + esc(w.noun);
      state.progress.met = state.progress.met || {}; state.progress.met[w.id] = today(); saveProgress();
      go.hidden = true;
      await say(k === 0 ? [C("mw-intro"), W(w)] : [W(w)]);
      go.hidden = false; bump(go); busy = false;
    };
    go.onclick = () => { pop(); next(); };
    card.onclick = () => say([W(words[Math.max(0, k)])]);
    next();
  });
}
const A_WORDS = [{"id":"apfel","noun":"Apfel","article":"der","emoji":"🍏","rec":true,"pic":"img/a-apfel.webp"},{"id":"ameise","noun":"Ameise","article":"die","emoji":"🐜","rec":true,"pic":"img/m-ameise.webp"},{"id":"ampel","noun":"Ampel","article":"die","emoji":"🚦","rec":true,"pic":"img/m-ampel.webp"},{"id":"arzt","noun":"Arzt","article":"der","emoji":"🩺","rec":true,"pic":"img/a-arzt.webp"},{"id":"affe","noun":"Affe","article":"der","emoji":"🐒","rec":true,"pic":"img/a-affe.webp"},{"id":"gras","noun":"Gras","article":"das","emoji":"🌱","rec":true,"pic":"img/a-gras.webp"},{"id":"ast","noun":"Ast","article":"der","emoji":"🌿","rec":true,"pic":"img/a-ast.webp"},{"id":"banane","noun":"Banane","article":"die","emoji":"🍌","rec":true,"pic":"img/a-banane.webp"},{"id":"arm","noun":"Arm","article":"der","emoji":"💪","rec":true,"pic":"img/a-arm.webp"},{"id":"dackel","noun":"Dackel","article":"der","emoji":"🐕","rec":true,"pic":"img/a-dackel.webp"},{"id":"hand","noun":"Hand","article":"die","emoji":"✋","rec":true,"pic":"img/a-hand.webp"},{"id":"lamm","noun":"Lamm","article":"das","emoji":"🐑","rec":true,"pic":"img/a-lamm.webp"}];
const T_WORDS = [{"id":"tafel","noun":"Tafel","article":"die","emoji":"🧑‍🏫","rec":true,"pic":"img/t-tafel.webp"},{"id":"auto","noun":"Auto","article":"das","emoji":"🚗","rec":true,"pic":"img/t-auto.webp"},{"id":"elefant","noun":"Elefant","article":"der","emoji":"🐘","rec":true,"pic":"img/t-elefant.webp"},{"id":"turm","noun":"Turm","article":"der","emoji":"🗼","rec":true,"pic":"img/t-turm.webp"},{"id":"hut","noun":"Hut","article":"der","emoji":"🎩","rec":true,"pic":"img/t-hut.webp"},{"id":"bett","noun":"Bett","article":"das","emoji":"🛏️","rec":true,"pic":"img/t-bett.webp"},{"id":"tuer","noun":"Tür","article":"die","emoji":"🚪","rec":true,"pic":"img/t-tuer.webp"},{"id":"telefon","noun":"Telefon","article":"das","emoji":"☎️","rec":true,"pic":"img/t-telefon.webp"},{"id":"tor","noun":"Tor","article":"das","emoji":"🥅","rec":true,"pic":"img/t-tor.webp"},{"id":"tinte","noun":"Tinte","article":"die","emoji":"🖋️","rec":true,"pic":"img/t-tinte.webp"},{"id":"tiger","noun":"Tiger","article":"der","emoji":"🐯","rec":true,"pic":"img/t-tiger.webp"},{"id":"tisch","noun":"Tisch","article":"der","emoji":"🪑","rec":true,"pic":"img/t-tisch.webp"},{"id":"topf","noun":"Topf","article":"der","emoji":"🍲","rec":true,"pic":"img/t-topf.webp"},{"id":"teller","noun":"Teller","article":"der","emoji":"🍽️","rec":true},{"id":"tomate","noun":"Tomate","article":"die","emoji":"🍅","rec":true},{"id":"tasse","noun":"Tasse","article":"die","emoji":"☕","rec":true},{"id":"tee","noun":"Tee","article":"der","emoji":"🍵","rec":true},{"id":"treppe","noun":"Treppe","article":"die","emoji":"🪜","rec":true},{"id":"ente","noun":"Ente","article":"die","emoji":"🦆","rec":true},{"id":"tulpe","noun":"Tulpe","article":"die","emoji":"🌷","rec":true}];
const KNOWN_WORDS = () => normalizeWords([...T_WORDS, ...A_WORDS, ...SAMPLE, ...M_WORDS, ...I_WORDS, ...L_WORDS, ...X_WORDS]);
const SAMPLE = [
  {noun:"Hund",article:"der",emoji:"🐶"},{noun:"Apfel",article:"der",emoji:"🍎"},{noun:"Ball",article:"der",emoji:"⚽"},{noun:"Mond",article:"der",emoji:"🌙"},
  {noun:"Katze",article:"die",emoji:"🐱"},{noun:"Sonne",article:"die",emoji:"☀️"},{noun:"Banane",article:"die",emoji:"🍌"},{noun:"Blume",article:"die",emoji:"🌸"},
  {noun:"Haus",article:"das",emoji:"🏠"},{noun:"Auto",article:"das",emoji:"🚗"},{noun:"Buch",article:"das",emoji:"📖"},{noun:"Ei",article:"das",emoji:"🥚"}
];
const EMOJI = {hund:"🐶",katze:"🐱",maus:"🐭",pferd:"🐴",kuh:"🐮",schwein:"🐷",schaf:"🐑",vogel:"🐦",fisch:"🐟",ente:"🦆",huhn:"🐔",hase:"🐰",
  baer:"🐻",loewe:"🦁",affe:"🐒",elefant:"🐘",frosch:"🐸",schmetterling:"🦋",biene:"🐝",schnecke:"🐌",spinne:"🕷️",schlange:"🐍",igel:"🦔",fuchs:"🦊",
  apfel:"🍎",birne:"🍐",banane:"🍌",erdbeere:"🍓",kirsche:"🍒",traube:"🍇",orange:"🍊",zitrone:"🍋",karotte:"🥕",tomate:"🍅",brot:"🍞",kaese:"🧀",
  ei:"🥚",milch:"🥛",kuchen:"🍰",eis:"🍦",pizza:"🍕",wasser:"💧",keks:"🍪",nudel:"🍝",
  haus:"🏠",schule:"🏫",auto:"🚗",bus:"🚌",zug:"🚆",fahrrad:"🚲",flugzeug:"✈️",schiff:"🚢",boot:"⛵",rakete:"🚀",
  ball:"⚽",buch:"📖",stift:"✏️",bleistift:"✏️",schere:"✂️",tasche:"👜",schultasche:"🎒",ranzen:"🎒",rucksack:"🎒",uhr:"⏰",
  stuhl:"🪑",bett:"🛏️",tuer:"🚪",fenster:"🪟",lampe:"💡",schluessel:"🔑",telefon:"📱",handy:"📱",computer:"💻",
  sonne:"☀️",mond:"🌙",stern:"⭐",wolke:"☁️",regen:"🌧️",schnee:"❄️",baum:"🌳",blume:"🌸",blatt:"🍃",berg:"⛰️",meer:"🌊",feuer:"🔥",regenbogen:"🌈",
  herz:"❤️",hand:"✋",fuss:"🦶",auge:"👁️",ohr:"👂",nase:"👃",mund:"👄",zahn:"🦷",
  hut:"🎩",muetze:"🧢",schuh:"👟",socke:"🧦",hose:"👖",kleid:"👗",jacke:"🧥",brille:"👓",
  geschenk:"🎁",kerze:"🕯️",ballon:"🎈",luftballon:"🎈",teddy:"🧸",trommel:"🥁",gitarre:"🎸",krone:"👑",puppe:"🪆",
  mama:"👩",papa:"👨",mann:"👨",murmel:"🔮",mauer:"🧱",ameise:"🐜",wurm:"🪱",muschel:"🐚",eimer:"🪣",messer:"🔪",helm:"⛑️",mantel:"🧥",ampel:"🚦",baby:"👶",kind:"🧒",junge:"👦",maedchen:"👧",oma:"👵",opa:"👴"};
// Sticker collection, in the order she earns them (mixed themes so each one feels different).
const STICKERS = ["dollhouse","firetruck","tiara","train","flamingo","palette","puppy","plane","doll","dumptruck","wings","lolly",
  "helmet","unicorn","suitcase","craft","kitten","balloon","costume","goggles","bracelet","camera","rainbow","cupcake"];
// Themed sets: each is a mission to complete. Every sticker is a word with its article (picture img/stk-<set>-<id>.webp,
// Mila says it from audio stk-<set>-<id>). A set is only used once all its pictures exist ("ready").
const STICKER_SETS = [
  { id: "weihnachten", name: "Weihnachten", color: "#D9343A", ready: true, items: [["tannenbaum", "der", "Tannenbaum"], ["stern", "der", "Stern"], ["schlitten", "der", "Schlitten"], ["nussknacker", "der", "Nussknacker"], ["kerze", "die", "Kerze"], ["glocke", "die", "Glocke"], ["zuckerstange", "die", "Zuckerstange"], ["schneeflocke", "die", "Schneeflocke"], ["geschenk", "das", "Geschenk"], ["rentier", "das", "Rentier"], ["plaetzchen", "das", "Plätzchen"], ["lebkuchenhaus", "das", "Lebkuchenhaus"], ["weihnachtsmann", "der", "Weihnachtsmann"], ["schneemann", "der", "Schneemann"], ["engel", "der", "Engel"], ["eisbaer", "der", "Eisbär"], ["muetze", "die", "Mütze"], ["kugel", "die", "Kugel"], ["mandarine", "die", "Mandarine"], ["schaukelpferd", "das", "Schaukelpferd"], ["lebkuchenherz", "das", "Lebkuchenherz"]] },
  { id: "halloween", name: "Halloween", color: "#FF8A1F", ready: true, items: [["kuerbis", "der", "Kürbis"], ["geist", "der", "Geist"], ["besen", "der", "Besen"], ["kessel", "der", "Kessel"], ["fledermaus", "die", "Fledermaus"], ["hexe", "die", "Hexe"], ["spinne", "die", "Spinne"], ["laterne", "die", "Laterne"], ["bonbon", "das", "Bonbon"], ["spinnennetz", "das", "Spinnennetz"], ["monster", "das", "Monster"], ["skelett", "das", "Skelett"]] },
  { id: "meer", name: "Unter dem Meer", color: "#3FA7D6", ready: true, items: [["wal", "der", "Wal"], ["delfin", "der", "Delfin"], ["seestern", "der", "Seestern"], ["fisch", "der", "Fisch"], ["schildkroete", "die", "Schildkröte"], ["qualle", "die", "Qualle"], ["krabbe", "die", "Krabbe"], ["moewe", "die", "Möwe"], ["robbe", "die", "Robbe"], ["seepferdchen", "das", "Seepferdchen"], ["schiff", "das", "Schiff"], ["walross", "das", "Walross"]] },
  { id: "wald", name: "Zauberwald", color: "#8E6CC8", ready: true, items: [["drache", "der", "Drache"], ["zauberstab", "der", "Zauberstab"], ["pilz", "der", "Pilz"], ["fuchs", "der", "Fuchs"], ["fee", "die", "Fee"], ["eule", "die", "Eule"], ["prinzessin", "die", "Prinzessin"], ["kutsche", "die", "Kutsche"], ["einhorn", "das", "Einhorn"], ["schloss", "das", "Schloss"], ["gluehwuermchen", "das", "Glühwürmchen"], ["zauberbuch", "das", "Zauberbuch"]] },
  { id: "hof", name: "Bauernhof", color: "#E8A03A", ready: true, items: [["traktor", "der", "Traktor"], ["hahn", "der", "Hahn"], ["esel", "der", "Esel"], ["kuh", "die", "Kuh"], ["ente", "die", "Ente"], ["ziege", "die", "Ziege"], ["scheune", "die", "Scheune"], ["schwein", "das", "Schwein"], ["pferd", "das", "Pferd"], ["schaf", "das", "Schaf"], ["kueken", "das", "Küken"], ["huhn", "das", "Huhn"]] },
  { id: "weltraum", name: "Weltraum", color: "#5B5BD6", ready: true, items: [["astronaut", "der", "Astronaut"], ["planet", "der", "Planet"], ["mond", "der", "Mond"], ["komet", "der", "Komet"], ["rakete", "die", "Rakete"], ["sonne", "die", "Sonne"], ["erde", "die", "Erde"], ["sternschnuppe", "die", "Sternschnuppe"], ["ufo", "das", "Ufo"], ["teleskop", "das", "Teleskop"], ["alien", "das", "Alien"], ["mondauto", "das", "Mondauto"]] },
  { id: "dino", name: "Dinosaurier", color: "#4E9A3A", ready: true, items: [["vulkan", "der", "Vulkan"], ["knochen", "der", "Knochen"], ["dinosaurier", "der", "Dinosaurier"], ["flugsaurier", "der", "Flugsaurier"], ["hoehle", "die", "Höhle"], ["palme", "die", "Palme"], ["fussspur", "die", "Fußspur"], ["libelle", "die", "Libelle"], ["ei", "das", "Ei"], ["fossil", "das", "Fossil"], ["nest", "das", "Nest"], ["mammut", "das", "Mammut"]] },
  { id: "safari", name: "Safari", color: "#D9922E", ready: true, items: [["loewe", "der", "Löwe"], ["affe", "der", "Affe"], ["elefant", "der", "Elefant"], ["papagei", "der", "Papagei"], ["giraffe", "die", "Giraffe"], ["schlange", "die", "Schlange"], ["gazelle", "die", "Gazelle"], ["kokosnuss", "die", "Kokosnuss"], ["zebra", "das", "Zebra"], ["nashorn", "das", "Nashorn"], ["nilpferd", "das", "Nilpferd"], ["krokodil", "das", "Krokodil"]] }
];
const themedSets = () => STICKER_SETS.filter(t => t.ready).map(t => ({ ...t, ids: t.items.map(i => t.id + "-" + i[0]) }));
const firstSet = () => ({ id: "erste", name: "Meine ersten Sticker", color: "#E2559A", ids: STICKERS });
const allSets = () => [...themedSets(), firstSet()];
const ALL_STICKERS = () => allSets().flatMap(t => t.ids);
// Her first stickers are words too: article, word, and an existing recording of the same word where there is one.
const FIRST_WORDS = {dollhouse:["das","Puppenhaus"], firetruck:["das","Feuerwehrauto"], tiara:["die","Krone"], train:["der","Zug"], flamingo:["der","Flamingo"],
  palette:["die","Farbpalette"], puppy:["der","Hund","w-hund"], plane:["das","Flugzeug"], doll:["die","Puppe"], dumptruck:["der","Lastwagen"],
  wings:["der","Schmetterling"], lolly:["das","Eis"], helmet:["der","Helm","w-helm"], unicorn:["das","Einhorn","stk-wald-einhorn"], suitcase:["der","Koffer"],
  craft:["die","Schere"], kitten:["die","Katze","w-katze"], balloon:["der","Ballon"], costume:["das","Kleid"], goggles:["die","Schwimmbrille"],
  bracelet:["das","Armband"], camera:["die","Kamera"], rainbow:["der","Regenbogen"], cupcake:["der","Muffin"]};
// The Laden: special things she buys with her stars (they are not stickers, so a sticker never brings them).
// welt – a thing to put on her islands (also a word: Mila says it), konfetti – how a win rains, farbe – the app's colours, insel – a new world.
const LADEN = [
  { id: "laden-kuchen", kind: "welt", art: "der", noun: "Kuchen", price: 100, who: "la" },
  { id: "laden-regenschirm", kind: "welt", art: "der", noun: "Regenschirm", price: 70, who: "lw" },
  { id: "laden-teddy", kind: "welt", art: "der", noun: "Teddybär", price: 90, who: "la" },
  { id: "laden-drachen", kind: "welt", art: "der", noun: "Drachen", price: 110, who: "lw" },
  { id: "laden-schaukel", kind: "welt", art: "die", noun: "Schaukel", clip: "w-schaukel", price: 120, who: "la" },
  { id: "laden-zelt", kind: "welt", art: "das", noun: "Zelt", price: 130, who: "lw" },
  { id: "konfetti-regenbogen", kind: "konfetti", noun: "Regenbogen-Konfetti", boom: "🌈", price: 150, who: "la", line: "ld-regenbogen" },
  { id: "laden-rutsche", kind: "welt", art: "die", noun: "Rutsche", price: 150, who: "lw" },
  { id: "farbe-rosa", kind: "farbe", noun: "Bonbonrosa", price: 180, who: "la", line: "ld-rosa" },
  { id: "laden-trampolin", kind: "welt", art: "das", noun: "Trampolin", price: 180, who: "lw" },
  { id: "laden-brunnen", kind: "welt", art: "der", noun: "Brunnen", price: 180, who: "la" },
  { id: "laden-schneemann", kind: "welt", art: "der", noun: "Schneemann", price: 210, who: "lw" },
  { id: "laden-schatzkiste", kind: "welt", art: "die", noun: "Schatzkiste", price: 240, who: "la" },
  { id: "konfetti-halloween", kind: "konfetti", noun: "Halloween-Konfetti", boom: "🦇", price: 240, who: "la", line: "ld-hwkonfetti", gift: "laden-fledermaus" },
  { id: "konfetti-sterne", kind: "konfetti", noun: "Sternen-Konfetti", boom: "🌟", price: 240, who: "lw", line: "ld-sterne" },
  { id: "konfetti-herzen", kind: "konfetti", noun: "Herzen-Konfetti", boom: "💖", price: 240, who: "la", line: "ld-herzen" },
  { id: "laden-baumhaus", kind: "welt", art: "das", noun: "Baumhaus", price: 270, who: "lw" },
  { id: "farbe-meer", kind: "farbe", noun: "Meeresblau", price: 300, who: "la", line: "ld-meer" },
  { id: "farbe-sonne", kind: "farbe", noun: "Sonnengelb", price: 300, who: "lw", line: "ld-sonne" },
  { id: "farbe-nacht", kind: "farbe", noun: "Nachthimmel", price: 300, who: "lw", line: "ld-nacht" },
  { id: "farbe-halloween", kind: "farbe", noun: "Kürbisnacht", price: 300, who: "la", line: "ld-kuerbisnacht" },
  { id: "laden-rakete", kind: "welt", art: "die", noun: "Rakete", price: 330, who: "la" },
  { id: "laden-karussell", kind: "welt", art: "das", noun: "Karussell", price: 360, who: "lw" },
  { id: "laden-kuerbiskutsche", kind: "welt", art: "die", noun: "Kürbiskutsche", price: 360, who: "la" },
  { id: "laden-leuchtturm", kind: "welt", art: "der", noun: "Leuchtturm", price: 390, who: "la" },
  { id: "laden-spukhaus", kind: "welt", art: "das", noun: "Spukhaus", price: 420, who: "lw" },
  { id: "laden-riesenrad", kind: "welt", art: "das", noun: "Riesenrad", price: 480, who: "lw" },
  { id: "laden-fledermaus", kind: "welt", art: "die", noun: "Fledermaus", clip: "stk-halloween-fledermaus", price: 0, extra: true },
  { id: "insel-zucker", kind: "insel", noun: "Zuckerinsel", img: "img/island-zucker.webp", price: 700, who: "lw", line: "ld-zucker" },
  { id: "schmuck-kiste", kind: "schmuck", noun: "Schmuckkiste", price: 60, who: "la", line: "ld-schmuckkiste", xm: true },
  { id: "baum-lichterkette", kind: "baum", art: "die", noun: "Lichterkette", price: 150, who: "lw", line: "ld-lichterkette", xm: true },
  { id: "baum-spitze", kind: "baum", art: "die", noun: "Baumspitze", price: 180, who: "la", line: "ld-baumspitze", xm: true },
  { id: "laden-schneekugel", kind: "welt", art: "die", noun: "Schneekugel", price: 180, who: "la", xm: true },
  { id: "konfetti-schnee", kind: "konfetti", noun: "Schneeflocken-Konfetti", boom: "❄️", price: 240, who: "lw", line: "ld-schneekonfetti", xm: true },
  { id: "laden-eisbahn", kind: "welt", art: "die", noun: "Eisbahn", price: 270, who: "lw", xm: true },
  { id: "farbe-weihnachten", kind: "farbe", noun: "Winterwunder", price: 300, who: "la", line: "ld-winterwunder", xm: true },
  { id: "laden-weihnachtsmarkt", kind: "welt", art: "der", noun: "Weihnachtsmarkt", price: 390, who: "la", xm: true },
  { id: "laden-rentierschlitten", kind: "welt", art: "der", noun: "Rentierschlitten", price: 420, who: "lw", xm: true }
];
const ladenItem = (id) => LADEN.find(x => x.id === id);
const owns = (id) => (state.progress.owned || []).includes(id);
const ownedWelt = () => (state.progress.owned || []).filter(id => (ladenItem(id) || {}).kind === "welt");
const stickerInfo = (id) => {
  const li = ladenItem(id); if (li && li.kind === "welt") return { set: null, art: li.art, noun: li.noun, clip: li.clip };
  for (const t of STICKER_SETS) for (const i of t.items) if (t.id + "-" + i[0] === id) return { set: t, art: i[1], noun: i[2] };
  const f = FIRST_WORDS[id];
  return f ? { set: null, art: f[0], noun: f[1], clip: f[2] } : null;
};
// The set she is working on: the first themed set that isn't complete, then the first stickers.
function activeSet() {
  const got = state.progress.stickers;
  return allSets().find(t => t.ids.some(id => !got.includes(id))) || null;
}
// The next sticker is a surprise from the active set, but stays the same until she wins it (so the home preview matches).
function nextStickerId() {
  const got = state.progress.stickers, t = activeSet(); if (!t) return null;
  const missing = t.ids.filter(id => !got.includes(id));
  if (t.id === "erste") return missing[0];
  if (!missing.includes(state.progress.nextStk)) state.progress.nextStk = pick(missing);
  return state.progress.nextStk;
}

/* ---------- circle friends, garden, stories ---------- */
// The friends DER, DIE and DAS are circles in the school colours: blue, red, yellow.
const FACE = '<span class="eyes"><i></i><i></i></span><span class="cheeks"><i></i><i></i></span><span class="smile"></span>';
const ORB = (a, cls) => '<span class="orb ' + a + (cls ? " " + cls : "") + '">' + FACE + "</span>";
// Garden items appear one per day played. x = centre in %, b = bottom in %, w = width in % of the garden.
const GARDEN = [
  {id:"tulips",x:22,y:52,w:11.2},{id:"tree",x:76,y:47,w:16.8,cls:"sway"},{id:"butterfly",x:30,y:26,w:8.4,cls:"fly"},{id:"swing",x:28,y:45,w:15.4},
  {id:"bunny",x:47,y:70,w:8.4},{id:"pool",x:61,y:69,w:15.4},{id:"sunflower",x:79,y:60,w:7.0,cls:"sway"},{id:"kite",x:72,y:27,w:8.4,cls:"fly"},
  {id:"mushroom",x:19,y:61,w:8.4},{id:"birdhouse",x:57.5,y:33,w:7.0},{id:"sandbox",x:33,y:71,w:12.6},{id:"pond",x:70,y:55,w:12.6}];
// Mia, Mil and Max from school come to play in the garden.
const KIDS = [{id:"mia",x:43,y:64,w:6,src:"img/kid-mia.webp"},{id:"mil",x:30,y:68,w:6,src:"img/kid-mil.webp"},{id:"max",x:72,y:61,w:6.4,src:"img/kid-max.webp"},{id:"mila",x:57,y:72,w:10,src:"img/mila.webp"}];
const HOUSE_SPOTS = {der:{x:37,y:42},die:{x:50,y:38},das:{x:63,y:42}};
// Built-in story: a whole little tale in simple sentences where der/die/das never change form. Weekly stories come from data/stories.json.
const DEFAULT_STORIES = [{id:"story2", title:"Wo ist der Ball?", pages:[
  {img:"img/story2-1.webp", audio:"story2-1", text:"Die Sonne lacht. Der Hund wacht auf. Der Ball ist auch da."},
  {img:"img/story2-2.webp", audio:"story2-2", text:"Oh nein! Wo ist der Ball? Der Ball ist weg!"},
  {img:"img/story2-3.webp", audio:"story2-3", text:"Da kommt die Katze. „Ich helfe dir!“, sagt die Katze.", q:{"text": "Wer hilft?", "audio": "sq-hilft", "answer": "katze", "choices": ["katze", "hund", "auto"]}},
  {img:"img/story2-4.webp", audio:"story2-4", text:"Das Auto ist lila. Die Katze und der Hund fahren los. Brumm, brumm!", q:{"text": "Was fährt?", "audio": "sq-faehrt", "answer": "auto", "choices": ["auto", "haus", "blume"]}},
  {img:"img/story2-5.webp", audio:"story2-5", text:"Das Haus ist leer. Der Ball ist nicht hier."},
  {img:"img/story2-6.webp", audio:"story2-6", text:"Die Blume winkt. „Da drüben!“, sagt die Blume."},
  {img:"img/story2-7.webp", audio:"story2-7", text:"Da ist der Ball! Der Ball schwimmt.", q:{"text": "Wo ist der Ball? Zeig mal!", "audio": "sq-ball", "answer": "ball", "choices": ["ball", "banane", "ei"]}},
  {img:"img/story2-8.webp", audio:"story2-8", text:"Der Hund springt. Platsch! Die Katze lacht."},
  {img:"img/story2-9.webp", audio:"story2-9", text:"Der Mond kommt. Der Hund und die Katze schlafen. Gute Nacht!", q:{"text": "Wer schläft?", "audio": "sq-schlaeft", "answer": "katze", "choices": ["katze", "apfel", "auto"]}}]}];

/* ---------- hand signs ---------- */
const DEFAULT_ART = {hund:"der",apfel:"der",ball:"der",mond:"der",katze:"die",sonne:"die",banane:"die",blume:"die",haus:"das",auto:"das",buch:"das",ei:"das"};
// Hand signs: fist = der, raised pointing finger = die, flat hand = das.
// The peace sign is kept for "well done", because that is her own gesture for liking something.
const SIGNS = {der:{img:"img/sign-der.webp",emoji:"✊"},die:{img:"img/sign-die.webp",emoji:"☝️"},das:{img:"img/sign-das.webp",emoji:"✋"}};
const SYMS = {der:'<circle cx="10" cy="10" r="8" fill="currentColor"/>',die:'<circle cx="10" cy="10" r="8" fill="currentColor"/>',das:'<circle cx="10" cy="10" r="8" fill="currentColor"/>'};

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad = (n) => String(n).padStart(2, "0");
const fmt = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const today = () => fmt(new Date());
const addDays = (iso, n) => { const [y, m, d] = iso.split("-").map(Number); return fmt(new Date(y, m - 1, d + n)); };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const norm = (s) => String(s).trim().toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z0-9-]/g,"");
const capNoun = (s) => { s = String(s).trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
const clone = (o) => JSON.parse(JSON.stringify(o));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const guessEmoji = (noun) => EMOJI[norm(noun)] || "";

/* ---------- pictures ---------- */
// Clay illustrations shipped next to the page. Words without one fall back to their emoji.
const PICS = new Set(Object.keys(DEFAULT_ART));
const picSrc = (w) => w.pic ? String(w.pic) : (PICS.has(w.id) ? "img/" + w.id + ".webp" : "");
const failedPics = new Set();
function faceHTML(w) {
  const src = picSrc(w);
  if (src && !failedPics.has(src)) return '<span class="tile"><img class="pic" src="' + esc(src) + '" alt="" data-fallback="' + esc(w.emoji || w.noun) + '"></span>';
  return w.emoji ? '<span class="emo">' + esc(w.emoji) + "</span>" : '<span class="txt">' + esc(w.noun) + "</span>";
}
document.addEventListener("error", (e) => {
  const img = e.target;
  if (!img || img.tagName !== "IMG") return;
  failedPics.add(img.getAttribute("src"));
  if (img.dataset.yay) { img.closest(".tile").outerHTML = '<span class="fallback">✌️</span>'; return; }
  if (img.dataset.star) { $("starImg").hidden = true; $("bigStar").hidden = false; return; }
  if (img.dataset.friend) { img.remove(); return; }
  if (img.dataset.garden) { img.replaceWith(document.createTextNode("🌼")); return; }
  if (img.dataset.sticker) { img.replaceWith(document.createTextNode("⭐")); return; }
  const holder = img.closest(".tile, .card-pic");
  if (!holder) return;
  if (holder.id === "cardPic") { holder.hidden = true; $("emoji").hidden = false; return; }
  if (holder.id === "qPic") { holder.hidden = true; $("qEmoji").hidden = false; return; }
  holder.replaceWith(document.createTextNode(img.dataset.fallback || ""));
}, true);
function setPicture(picEl, emoEl, w) {
  const src = picSrc(w);
  emoEl.className = "emoji" + (w.emoji ? "" : " text");
  emoEl.textContent = w.emoji || w.noun;
  if (src && !failedPics.has(src)) { picEl.innerHTML = '<img class="pic" src="' + esc(src) + '" alt="">'; picEl.hidden = false; emoEl.hidden = true; }
  else { picEl.hidden = true; emoEl.hidden = false; }
}
function preload(w) { const src = w && picSrc(w); if (src && !failedPics.has(src)) { const i = new Image(); i.src = src; } }

/* ---------- state ---------- */
const state = {
  mode: "loading",          // loading | online | local
  db: null,
  wordsLoaded: false,
  words: [],                // this week's words [{id, noun, article, emoji, s?, pic?, rec?}]
  bank: [],                 // words from earlier weeks, still reviewed
  sample: false,
  settings: { sessionLength: 8, sayFirst: "always", quizEvery: 2, perSticker: 30 },
  progress: blankProgress(),
  stories: DEFAULT_STORIES,
  dbError: ""
};
function blankProgress() { return { words: {}, stars: 0, sessions: 0, lastPlayed: null, points: 0, pointsUsed: 0, stickers: [], roundsSinceQuiz: 0, quizzes: 0, days: [], gardenSeen: 0, storySeen: "", log: {}, starred: null, letters: {} }; }
function normalizeProgress(p) {
  const out = blankProgress();
  if (p && typeof p === "object") {
    for (const k of ["stars", "sessions", "points", "pointsUsed", "roundsSinceQuiz", "quizzes", "gardenSeen", "sentNext", "fed", "leaves", "gift", "sentRounds", "memN", "bubN"]) out[k] = Number(p[k]) || 0;
    if (Array.isArray(p.days)) out.days = p.days.filter(d => typeof d === "string").slice(-120);
    out.storySeen = typeof p.storySeen === "string" ? p.storySeen : "";
    out.storiesSeen = Array.isArray(p.storiesSeen) ? p.storiesSeen.filter(x => typeof x === "string") : (out.storySeen ? [out.storySeen] : []);
    if (p.log && typeof p.log === "object") out.log = clone(p.log);
    out.lastPlayed = p.lastPlayed || null;
    if (p.words && typeof p.words === "object") out.words = clone(p.words);
    if (p.letters && typeof p.letters === "object") out.letters = clone(p.letters);
    if (Array.isArray(p.phonLog)) out.phonLog = p.phonLog.filter(x => x && typeof x.w === "string" && Number.isFinite(Number(x.m))).slice(-40).map(x => ({ d: String(x.d || ""), w: x.w, m: Number(x.m), h: String(x.h || "") }));
    if (p.phonCal && Number.isFinite(Number(p.phonCal.line))) out.phonCal = { line: Number(p.phonCal.line), t: String(p.phonCal.t || "") };
    if (p.met && typeof p.met === "object") { out.met = {}; for (const [k, v] of Object.entries(p.met)) if (typeof v === "string") out.met[k] = v; }
    if (p.read && typeof p.read === "object") { out.read = {}; for (const [k, v] of Object.entries(p.read)) if (Array.isArray(v) && /^[a-z0-9-]{1,30}$/.test(k)) out.read[k] = [Number(v[0]) || 0, Number(v[1]) || 0]; }
    if (p.sil && typeof p.sil === "object") { out.sil = {}; for (const [k, v] of Object.entries(p.sil)) if (Array.isArray(v) && /^[a-z]{2}$/.test(k)) out.sil[k] = [Number(v[0]) || 0, Number(v[1]) || 0]; }
    if (p.today && typeof p.today === "object" && typeof p.today.d === "string" && Array.isArray(p.today.s) && p.today.s.length === 3 && Array.isArray(p.today.done))
      out.today = { d: p.today.d, s: p.today.s.map(String), done: [0, 1, 2].map(i => !!p.today.done[i]), chest: !!p.today.chest };
    if (p.phon && typeof p.phon === "object") { out.phon = {}; for (const [k, v] of Object.entries(p.phon)) if (Array.isArray(v) && /^[a-zäöüß]{1,3}$/.test(k)) out.phon[k] = [Number(v[0]) || 0, Number(v[1]) || 0]; }
    if (p.played && typeof p.played === "object") { out.played = {}; for (const [k, v] of Object.entries(p.played)) if (Number.isFinite(Number(v))) out.played[k] = Number(v); }
    if (Array.isArray(p.mapSeen)) out.mapSeen = p.mapSeen.filter(x => typeof x === "string");
    if (Array.isArray(p.books)) out.books = p.books.filter(b => b && typeof b.h === "string" && Array.isArray(b.o)).slice(-30).map(b => ({ h: b.h, o: b.o.filter(x => typeof x === "string"), d: String(b.d || "") }));
    if (p.lesen && typeof p.lesen === "object") out.lesen = { rounds: Math.max(0, Number(p.lesen.rounds) || 0) };
    if (Array.isArray(p.stickers)) out.stickers = p.stickers.filter(s => typeof s === "string");
    out.nextStk = typeof p.nextStk === "string" ? p.nextStk : "";
    out.glitzer = Array.isArray(p.glitzer) ? p.glitzer.filter(x => typeof x === "string") : [];
    out.sbPro = !!p.sbPro; if (Array.isArray(p.sbSeen)) out.sbSeen = p.sbSeen.filter(x => typeof x === "string" && /^[a-z0-9-]{1,30}$/.test(x)).slice(-12); out.bubFast = !!p.bubFast;
    out.questDay = typeof p.questDay === "string" ? p.questDay : "";
    out.missionSeen = typeof p.missionSeen === "string" ? p.missionSeen : "";
    if (p.gardenPos && typeof p.gardenPos === "object") out.gardenPos = clone(p.gardenPos);
    if (p.world && typeof p.world === "object") out.world = clone(p.world);
    if (Array.isArray(p.trayed)) out.trayed = p.trayed.filter(x => typeof x === "string");
    if (Array.isArray(p.islandsSeen)) out.islandsSeen = p.islandsSeen.filter(x => typeof x === "string");
    if (Array.isArray(p.ate)) out.ate = p.ate.filter(x => typeof x === "string");
    out.lastIsland = typeof p.lastIsland === "string" ? p.lastIsland : "";
    if (Array.isArray(p.starred)) out.starred = p.starred.filter(s => typeof s === "string");
    if (p.lifeStart != null) out.lifeStart = Number(p.lifeStart) || 0;
    if (p.butterflies != null) out.butterflies = Number(p.butterflies) || 0;
    out.owned = Array.isArray(p.owned) ? p.owned.filter(x => typeof x === "string") : [];
    for (const it of LADEN) if (it.gift && out.owned.includes(it.id) && !out.owned.includes(it.gift)) out.owned.push(it.gift);
    out.farbe = typeof p.farbe === "string" ? p.farbe : "";
    out.konfetti = typeof p.konfetti === "string" ? p.konfetti : "";
    if (p.xmBox && typeof p.xmBox === "object") for (const k in p.xmBox) if (Number(p.xmBox[k]) > 0) (out.xmBox || (out.xmBox = {}))[k] = Math.floor(Number(p.xmBox[k]));
    if (Array.isArray(p.xmTree)) out.xmTree = p.xmTree.filter(t => t && typeof t.o === "string").map(t => ({ o: t.o, x: Number(t.x) || 50, y: Number(t.y) || 50 }));
    if (p.xmAdvent && typeof p.xmAdvent === "object") out.xmAdvent = { y: Number(p.xmAdvent.y) || 0, days: (Array.isArray(p.xmAdvent.days) ? p.xmAdvent.days : []).map(Number).filter(Number.isInteger) };
    out.xmAdvSeen = typeof p.xmAdvSeen === "string" ? p.xmAdvSeen : "";
    if (p.schCal && typeof p.schCal === "object") { const c = p.schCal, ok = (o) => o && typeof o === "object" && ["pk", "cen", "tilt"].every(k => Number.isFinite(Number(o[k])));
      if (typeof c.t === "string" && ok(c.sch) && ok(c.s) && ok(c.sd)) out.schCal = clone(c); }
    if (p.xmWin && typeof p.xmWin === "object") out.xmWin = { d: String(p.xmWin.d || ""), n: Number(p.xmWin.n) || 0 };
  }
  return out;
}
// A word the school accepts with two articles (der/das Iglu) lists the second one in alt: both count as right.
const artOK = (w, a) => a === w.article || (w.alt || []).includes(a);
function normalizeWords(list) {
  const seen = new Set(), out = [];
  for (const w of Array.isArray(list) ? list : []) {
    if (!w || !ARTS.includes(String(w.article).toLowerCase()) || !String(w.noun || "").trim()) continue;
    const noun = capNoun(w.noun), id = w.id ? String(w.id) : norm(noun);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, noun, article: String(w.article).toLowerCase(), emoji: String(w.emoji || ""), ...(w.pic ? { pic: String(w.pic) } : {}), ...(w.s ? { s: String(w.s) } : {}), ...(w.rec ? { rec: true } : {}), ...(Array.isArray(w.alt) && w.alt.length ? { alt: w.alt.filter(a => ARTS.includes(a)) } : {}) });
  }
  return out;
}
// Which wrong circle she tapped for a word, so the grown-ups can see what gets mixed up.
function noteMiss(w, picked) {
  if (!w || !ARTS.includes(picked) || artOK(w, picked)) return;
  const mix = { ...(prog(w.id).mix || {}) };
  mix[picked] = (mix[picked] || 0) + 1;
  setProg(w.id, { mix, missed: today() });
}
const mixText = (p) => ARTS.filter(a => p.mix && p.mix[a]).sort((a, b) => p.mix[b] - p.mix[a]).map(a => "“" + a + "” " + p.mix[a] + "×").join(", ");
const prog = (id) => state.progress.words[id] || { box: 0, due: null, seen: 0, wrong: 0 };
const setProg = (id, patch) => { state.progress.words[id] = { ...prog(id), ...patch }; };
// First-try answers (practice and quiz) needed for each new sticker.
const perSticker = () => Math.max(3, Number(state.settings.perSticker) || 30);
function fixPace() { if (state.settings.r2 !== 1) { state.settings.r2 = 1; if (state.settings.sayFirst !== "new") state.settings.sayFirst = "smart"; if (![2, 4, 6].includes(Number(state.settings.newPerDay))) state.settings.newPerDay = 4; }
  if (state.settings.r3 !== 1) { state.settings.r3 = 1; state.settings.newPerDay = 6; }   // Ohad, 2026-12-08: "set new words a day to 6"
  if (state.settings.stkPace !== 2) { if (!(Number(state.settings.perSticker) > 10)) state.settings.perSticker = 30; state.settings.stkPace = 2; } }
function syncLearn() { const n = Number(state.settings.learnAfter); MASTERED = [3, 4, 5].includes(n) ? n : 3; }
const learned = (w) => (prog(w.id).box || 0) >= MASTERED;
// a word she knows only comes back when its check is due; every other word keeps coming until she knows it
const needsWork = (w) => { const p = prog(w.id); return (p.box || 0) < MASTERED || !p.due || p.due <= today(); };
// The first answer to a word in a round: right moves it one step up, wrong starts it over. done (a Set) keeps a
// game from counting the same word twice in one round.
function scoreWord(id, ok, done) {
  if (!id || (done && done.has(id))) return;
  if (done) done.add(id);
  const p = prog(id), patch = { seen: (p.seen || 0) + 1 };
  if (ok) {
    patch.box = Math.min(MASTERED + REVIEW_DAYS.length - 1, (p.box || 0) + 1);
    patch.due = patch.box < MASTERED ? today() : addDays(today(), REVIEW_DAYS[patch.box - MASTERED]);
  } else { patch.box = 0; patch.due = today(); patch.wrong = (p.wrong || 0) + 1; }
  setProg(id, patch);
}
const quizDue = () => state.words.length >= 3 && state.progress.roundsSinceQuiz >= (Number(state.settings.quizEvery) || 2);
function needsPractice(w) {
  const p = prog(w.id), q = p.q;
  if (q && q.ok === false) return "missed in the last quiz";
  if (q && q.w > 0 && q.w >= q.r) return "often missed in quizzes";
  if ((p.wrong || 0) >= 2 && (p.box || 0) < 2) return "often missed in practice";
  const mix = p.mix || {}, top = ARTS.filter(a => mix[a]).sort((a, b) => mix[b] - mix[a])[0];
  if (top && mix[top] >= 2 && (p.box || 0) < MASTERED) return "often picks “" + top + "”";
  return "";
}

/* ---------- keeping her progress safe (Ohad, 2026-12-08: "we don't delete her progress, but we take it into account") ----------
   Her progress only grows: words met, stickers, days, sessions, stories, books. Stars go down in the Laden, so they are not
   counted. A save that would shrink it a lot is a bug, never her, so it is refused. Only the grown-ups' Reset, Load backup
   and Restore may shrink it (allowShrink). Every day the heaviest save of the day is kept as a snapshot (last 7 days),
   in localStorage and, in the iPad app, in the native store too. Grown-ups → Settings can bring any of them back. */
function progressWeight(p) {
  if (!p || typeof p !== "object") return 0;
  const n = (x) => Array.isArray(x) ? x.length : (x && typeof x === "object" ? Object.keys(x).length : 0);
  return n(p.words) + n(p.stickers) + n(p.days) + (Number(p.sessions) || 0) + n(p.storiesSeen) + n(p.books) + n(p.glitzer) + n(p.met) + n(p.read);
}
let peakWeight = 0, allowShrink = false;
// what is already on this device, read before anything runs: a bug that saves before loading (the round-1 boot bug) is caught too
let storedWeight = (() => { try { const d = JSON.parse(localStorage.getItem(LS_KEY) || "null"); return progressWeight(d && d.progress); } catch { return 0; } })();
function shrinkBlocked() {
  const w = progressWeight(state.progress);
  if (allowShrink) { peakWeight = storedWeight = w; return false; }
  const top = Math.max(peakWeight, storedWeight);
  if (top > 5 && w < top * 0.6) { console.warn("save refused: her progress would shrink from", top, "to", w); return true; }
  storedWeight = w;
  if (w > peakWeight) peakWeight = w;
  return false;
}
const SNAP_KEY = "derdiedas.snaps";
function snapGet() { try { const a = JSON.parse(localStorage.getItem(SNAP_KEY) || "[]"); return Array.isArray(a) ? a.filter(x => x && typeof x.j === "string" && typeof x.d === "string") : []; } catch { return []; } }
let snapAt = 0;
function snapKeep(json) {
  const now = Date.now(), d = today(), w = progressWeight(state.progress);
  let a = snapGet(); const i = a.findIndex(x => x.d === d);
  if (i >= 0 && (now - snapAt < 120000 || w < (a[i].w || 0))) return;   // at most every 2 minutes, and never a lighter copy over a heavier one
  snapAt = now;
  if (i >= 0) a[i] = { d, w, j: json }; else a.push({ d, w, j: json });
  a = a.sort((x, y) => x.d < y.d ? -1 : 1).slice(-7);
  for (let keep = a.length; keep > 0; keep--) { try { localStorage.setItem(SNAP_KEY, JSON.stringify(a.slice(-keep))); break; } catch {} }
  const c = nativeRead && nativeStore(); if (c) c.nativePromise("SaveStore", "set", { key: SNAP_KEY, value: JSON.stringify(a) }).catch(() => {});
}
function saveJSON() { return JSON.stringify({ words: state.words, bank: state.bank, settings: state.settings, sample: state.sample, progress: state.progress, saved: Date.now() }); }

/* ---------- local fallback storage ---------- */
function lsGet() { try { return JSON.parse(localStorage.getItem(LS_KEY) || "null"); } catch { return null; } }
function lsSet() {
  if (!state.progressLoaded) return;   // never write before the saved state is read: boot renders Home (and builds today's path) first
  if (shrinkBlocked()) return;
  const json = saveJSON();
  try { localStorage.setItem(LS_KEY, json); } catch {}
  nativeSave(json); snapKeep(json);
}
// In the iPad app iOS can empty the web storage (her islands and stickers were lost after an app update), so the app also
// keeps the save in its own settings (SaveStore in SceneDelegate.swift). At start the newer of the two copies wins.
const nativeStore = () => { const c = window.Capacitor; return c && c.nativePromise && (c.PluginHeaders || []).some(h => h.name === "SaveStore") ? c : null; };
let nativeTimer = 0, nativeJson = null, nativeRead = false;   // only write after the copy was read, so a blank start never overwrites it
function nativeSave(json) {
  if (!nativeRead || !nativeStore()) return;
  nativeJson = json; clearTimeout(nativeTimer);
  nativeTimer = setTimeout(flushNative, 400);
}
function flushNative() {
  const c = nativeStore(); if (!c || nativeJson === null) return;
  const value = nativeJson; nativeJson = null; clearTimeout(nativeTimer);
  c.nativePromise("SaveStore", "set", { key: LS_KEY, value }).catch(() => {});
}
document.addEventListener("visibilitychange", () => { if (document.hidden) flushNative(); });
async function restoreNative() {
  const c = nativeStore(); if (!c) return;
  let r = null;
  try { r = await Promise.race([c.nativePromise("SaveStore", "get", { key: LS_KEY }), sleep(4000).then(() => false)]); } catch { return; }
  if (r === false) return;
  nativeRead = true;
  const copy = r && typeof r.value === "string" ? r.value : null;
  let mine = null; try { mine = localStorage.getItem(LS_KEY); } catch {}
  const at = (j) => { try { return Number(JSON.parse(j).saved) || 0; } catch { return -1; } };
  const wt = (j) => { try { return progressWeight(JSON.parse(j).progress); } catch { return 0; } };
  // the newer copy wins, unless it lost most of her progress: then the fuller one wins
  let useCopy = copy && at(copy) >= 0 && (!mine || at(copy) > at(mine));
  if (copy && mine && at(copy) >= 0) { const wc = wt(copy), wm = wt(mine); if (useCopy && wm > 5 && wc < wm * 0.6) useCopy = false; else if (!useCopy && wc > 5 && wm < wc * 0.6) useCopy = true; }
  if (useCopy) { try { localStorage.setItem(LS_KEY, copy); } catch {} }
  else if (mine && (!copy || at(mine) !== at(copy))) nativeSave(mine);
  // snapshots: keep whichever list holds more days
  try {
    const rs = await Promise.race([c.nativePromise("SaveStore", "get", { key: SNAP_KEY }), sleep(3000).then(() => null)]);
    const ns = rs && typeof rs.value === "string" ? JSON.parse(rs.value) : null;
    if (Array.isArray(ns) && ns.length > snapGet().length) localStorage.setItem(SNAP_KEY, rs.value);
  } catch {}
}
function loadLocal() {
  const d = lsGet();
  if (d) {
    state.words = normalizeWords(d.words); state.bank = normalizeWords(d.bank); state.sample = !!d.sample;
    state.settings = { ...state.settings, ...(d.settings || {}) }; fixPace(); syncLearn();
    state.progress = normalizeProgress(d.progress);
  } else {
    state.words = normalizeWords(SAMPLE); state.sample = true;
  }
  // nothing saved here, but a snapshot is: then she can be brought back (Grown-ups → Settings)
  peakWeight = progressWeight(state.progress);
  state.wordsLoaded = true; state.progressLoaded = true;
}

/* ---------- saving (one write at a time per document) ---------- */
let progSaving = false, progDirty = false;
async function saveProgress() {
  if (!state.progressLoaded) return;
  if (state.mode !== "online") { lsSet(); return; }
  if (shrinkBlocked()) return;
  snapKeep(saveJSON());
  if (progSaving) { progDirty = true; return; }
  progSaving = true;
  try { await state.db.doc("progress/main").set(clone(state.progress)); }
  catch (e) { console.warn("progress save failed", e); }
  progSaving = false;
  if (progDirty) { progDirty = false; saveProgress(); }
}
let wordsChain = Promise.resolve();
function saveWords() {
  if (!state.wordsLoaded) return Promise.resolve(false);
  if (state.mode !== "online") { lsSet(); return Promise.resolve(true); }
  const body = { words: clone(state.words), bank: clone(state.bank), settings: clone(state.settings), sample: state.sample, updated: today() };
  wordsChain = wordsChain.then(() => state.db.doc("lists/current").set(body).then(() => true, (e) => { console.warn(e); return false; }));
  return wordsChain;
}

/* ---------- sound: recorded voice first, iPad voice as fallback ---------- */
// Bump AUDIO_V when a recording is replaced, so the iPad fetches the new file instead of a cached one.
const AUDIO_V = 58;
// Recorded clips (Mila's voice) live in audio/<key>.mp3. Words added later have no clip and use the iPad's German voice.
const CLIP_TEXT = {"p-super":"Super!","p-richtig":"Richtig!","p-toll":"Toll!","p-prima":"Prima!","p-genau":"Genau!","p-klasse":"Klasse!",
  "f-wieheisst":"Wie heißt das?","f-schau":"Schau!","f-supergemacht":"Super gemacht!",
  "f-welche":"Der, die oder das?","f-ja":"Ja!","f-quizzeit":"Quiz-Zeit!","a-der":"der","a-die":"die","a-das":"das",
  "f-stimmt":"Stimmt das?","f-nein":"Nein!","f-jastimmt":"Ja, das stimmt!","f-paare":"Finde die Paare!","f-garten":"Dein Garten wächst!",
  "f-hoer":"Hör mal!","f-grosse":"Jetzt Mama oder Papa!",
  "f-hallo":"Hallo! Ich bin Mila. Los geht's!","f-farben":"Farbenspiel! Hör gut zu!",
  "k-mia-hallo":"Hallo! Ich bin Mia!","k-mia-tschuess":"Tschüss, Schmetterling!","k-mia-ei":"Oh, schau mal! Ein Ei!","k-mia-hallomila":"Hallo, kleine Mila!","k-mia-c1":"Juhu!","k-mia-c2":"Super!","k-mia-c3":"Klasse!",
  "k-mil-hallo":"Hallo! Ich bin Mil!","k-mil-c1":"Juhu, super!","k-mil-c2":"Klasse! Toll gemacht!",
  "k-max-hallo":"Hallo! Ich bin Max!","k-max-c1":"Juhu, super!","k-max-c2":"Klasse! Toll gemacht!",
  "f-welchegeschichte":"Welche Geschichte?",
  "f-saetze":"Wir lesen Sätze! Hör gut zu.","f-welchefarbe":"Welche Farbe kommt hier?","f-liesdu":"Jetzt liest du! Lies den Satz laut.",
  "f-hoerobs":"Hör mal, ob es stimmt!","f-denregel":"Nach malt wird der zu den!","f-superlesen":"Super gelesen!","f-satzmit":"Lies mit! Welche Farbe passt?","st-malt":"malt","a-den":"den",
  "st-mila":"Mila","st-mil":"Mil","st-mia":"Mia","st-max":"Max",
  "f-mission-meer":"Neue Mission: Unter dem Meer! Sammle alle Meerestiere!","f-mission-wald":"Neue Mission: der Zauberwald! Sammle alle Zaubersticker!",
  "f-mission-hof":"Neue Mission: der Bauernhof! Sammle alle Tiere vom Bauernhof!","f-setdone":"Juhu! Du hast das ganze Set geschafft!",
  "ld-kuchen":"Der Kuchen kostet hundert Sterne. Möchtest du ihn kaufen?","ld-regenschirm":"Der Regenschirm kostet siebzig Sterne. Möchtest du ihn kaufen?","ld-teddy":"Der Teddybär kostet neunzig Sterne. Möchtest du ihn kaufen?","ld-drachen":"Der Drachen kostet hundertzehn Sterne. Möchtest du ihn kaufen?","ld-schaukel":"Die Schaukel kostet hundertzwanzig Sterne. Möchtest du sie kaufen?","ld-zelt":"Das Zelt kostet hundertdreißig Sterne. Möchtest du es kaufen?","ld-regenbogen":"Regenbogen-Konfetti! Wenn du gewinnst, regnet es bunte Punkte. Das kostet hundertfünfzig Sterne.","ld-rutsche":"Die Rutsche kostet hundertfünfzig Sterne. Möchtest du sie kaufen?","ld-rosa":"Die Farbe Bonbonrosa für dein Spiel! Sie kostet hundertachtzig Sterne.","ld-trampolin":"Das Trampolin kostet hundertachtzig Sterne. Möchtest du es kaufen?","stk-laden-kuchen":"der Kuchen","stk-laden-regenschirm":"der Regenschirm","stk-laden-teddy":"der Teddybär","stk-laden-drachen":"der Drachen","stk-laden-zelt":"das Zelt","stk-laden-rutsche":"die Rutsche","stk-laden-trampolin":"das Trampolin",
  "f-mission-halloween":"Neue Mission: Halloween! Sammle alle Halloween-Sticker!","stk-laden-spukhaus":"das Spukhaus","stk-laden-kuerbiskutsche":"die Kürbiskutsche","lw-hw":"Buh! Ich bin ein Vampir-Löwe! Fröhliches Halloween!","la-hw":"Hihi, ich bin eine Hexe! Fröhliches Halloween!","ld-spukhaus":"Das Spukhaus kostet vierhundertzwanzig Sterne. Möchtest du es kaufen?","ld-kuerbiskutsche":"Die Kürbiskutsche kostet dreihundertsechzig Sterne. Möchtest du sie kaufen?","ld-hwkonfetti":"Halloween-Konfetti! Wenn du gewinnst, fliegen Fledermäuse und Kürbisse. Das kostet zweihundertvierzig Sterne.","ld-kuerbisnacht":"Die Farbe Kürbisnacht! Dann ist bei dir immer Halloween. Sie kostet dreihundert Sterne.",
  "f-gestalten":"Du bist die Gärtnerin! Zieh alles dahin, wo du es haben willst.","f-wieschoen":"Wie schön! Dein Garten ist toll!",
  "f-upsi":"Upsi! Nicht schlimm.","f-hoppla":"Hoppla! Macht nichts.","f-jetztdu":"Jetzt du! Tipp mal!","f-jetztweisst":"Super! Jetzt weißt du es!",
  "f-maxsagt":"Max sagt ein Wort. Stimmt das?","f-hoerspiel":"Hörspiel! Hör gut zu!",
  "k-mia-hilf":"Hilf mir mal!","k-mia-danke":"Danke!","k-mil-hilf":"Hilf mir mal!","k-mil-danke":"Danke!","k-max-hilf":"Hilf mir mal!","k-max-danke":"Danke!","f-supergesagt":"Super gesagt!","f-fast":"Fast! Hör mal:","f-nichtgehoert":"Ich habe dich nicht gehört. Sag es nochmal!",
  "wr-welcher":"Welchen Buchstaben schreibst du?","wr-gross-m":"Das ist das große M. M wie Maus!","wr-klein-m":"Und das ist das kleine m.","wr-gross-i":"Das ist das große I. I wie Igel!","wr-klein-i":"Und das ist das kleine i. Es hat einen Punkt!","wr-gross-l":"Das ist das große L. L wie Löwe!","wr-klein-l":"Und das ist das kleine l.","wr-gross-a":"Das ist das große A. A wie Apfel!","wr-klein-a":"Und das ist das kleine a.","wr-jetztdu":"Jetzt du! Fahr mit dem Finger nach.","wr-punkte":"Jetzt mit Pünktchen!","wr-allein":"Und jetzt ganz allein!","wr-gruen":"Fang beim grünen Punkt an!","wr-punkt":"Und jetzt der Punkt!",
  "lh-welcher":"Welchen Buchstaben suchen wir?","lh-wo-m":"Wo hörst du das M?","lh-wo-i":"Wo hörst du das I?","lh-wo-l":"Wo hörst du das L?","lh-wo-a":"Wo hörst du das A?",
  "lh-tipp":"Jedes Plättchen ist ein Laut. Tipp auf das richtige Plättchen!","lh-nochmal":"Hör noch mal genau!",
  "lp-frage":"Am Anfang, in der Mitte oder am Ende?","lp-tipp":"Tipp auf das richtige Kästchen!","lp-anfang":"Am Anfang!","lp-mitte":"In der Mitte!","lp-ende":"Am Ende!",
  "lw-hallo":"Willkommen im Laden! Ich bin der Löwe.","lw-tap1":"Brüll! Keine Angst, ich bin ganz lieb!","lw-tap2":"Ich verkaufe die schönsten Sachen der Welt!",
  "lw-tap3":"Hahaha! Das kitzelt in meiner Mähne!","lw-danke":"Danke schön! Viel Spaß damit!","lw-insel":"Du findest es bei deinen Stickern. Stell es auf eine Insel!",
  "lw-tschuess":"Tschüss! Komm bald wieder!","la-hallo":"Hallo! Ich bin das Lama. Schau dich ruhig um!","la-tap1":"Hihi! Ich mag Sterne. Sie glitzern so schön!",
  "la-tap2":"Möchtest du etwas kaufen? Tipp einfach drauf!","la-tap3":"Ich bin ein Lama, kein Schaf! Hihi!","la-mehr":"Dafür brauchst du noch mehr Sterne. Spiel weiter, dann klappt es!",
  "la-juhu":"Juhu! Das gehört jetzt dir!","la-hast":"Das hast du schon! Es gehört dir.","la-farbe":"Schau mal! Dein Spiel hat jetzt eine neue Farbe!",
  "la-konfetti":"Gewinn ein Spiel, dann siehst du es!","ld-brunnen":"Der Brunnen kostet hundertachtzig Sterne. Möchtest du ihn kaufen?","ld-schneemann":"Der Schneemann kostet zweihundertzehn Sterne. Möchtest du ihn kaufen?",
  "ld-schatzkiste":"Die Schatzkiste kostet zweihundertvierzig Sterne. Möchtest du sie kaufen?","ld-baumhaus":"Das Baumhaus kostet zweihundertsiebzig Sterne. Möchtest du es kaufen?","ld-rakete":"Die Rakete kostet dreihundertdreißig Sterne. Möchtest du sie kaufen?",
  "ld-karussell":"Das Karussell kostet dreihundertsechzig Sterne. Möchtest du es kaufen?","ld-leuchtturm":"Der Leuchtturm kostet dreihundertneunzig Sterne. Möchtest du ihn kaufen?","ld-riesenrad":"Das Riesenrad kostet vierhundertachtzig Sterne. Möchtest du es kaufen?",
  "ld-sterne":"Sternen-Konfetti! Wenn du gewinnst, regnet es Sterne. Das kostet zweihundertvierzig Sterne.","ld-herzen":"Herzen-Konfetti! Wenn du gewinnst, regnet es Herzen. Das kostet zweihundertvierzig Sterne.","ld-nacht":"Die Farbe Nachthimmel für dein Spiel! Sie kostet dreihundert Sterne.",
  "ld-meer":"Die Farbe Meeresblau für dein Spiel! Sie kostet dreihundert Sterne.","ld-sonne":"Die Farbe Sonnengelb für dein Spiel! Sie kostet dreihundert Sterne.","ld-zucker":"Die Zuckerinsel! Eine ganz neue Welt, nur für dich. Sie kostet siebenhundert Sterne.",
  "stk-laden-brunnen":"der Brunnen","stk-laden-schneemann":"der Schneemann","stk-laden-schatzkiste":"die Schatzkiste",
  "stk-laden-baumhaus":"das Baumhaus","stk-laden-rakete":"die Rakete","stk-laden-karussell":"das Karussell",
  "stk-laden-leuchtturm":"der Leuchtturm","stk-laden-riesenrad":"das Riesenrad",
  "f-mission-weihnachten":"Neue Mission: Weihnachten! Sammle alle Weihnachts-Sticker!","o-gewonnen":"Juhu! Du hast Schmuck für deinen Baum gewonnen!","xb-hallo":"Schau mal, dein Weihnachtsbaum! Zieh den Schmuck aus der Kiste an den Baum!","xb-schoen":"Oh, wie schön dein Baum glitzert!","xb-leer":"Die Schmuckkiste ist leer. Spiel eine Runde, dann gibt es neuen Schmuck!","xb-tipp":"Zieh den Schmuck an einen grünen Zweig!","adv-hallo":"Der Adventskalender! Welches Türchen ist heute dran?","adv-heute":"Mach das Türchen von heute auf!","adv-morgen":"Toll! Morgen wartet das nächste Türchen auf dich.","adv-bald":"Am ersten Dezember geht es los. Dann gibt es jeden Tag ein Türchen!","adv-warte":"Psst! Dieses Türchen ist noch zu. Ein bisschen warten!","adv-baum":"Komm, wir hängen es an den Baum!","adv-sticker":"Ein neuer Sticker für dich!","adv-nikolaus":"Heute ist Nikolaus! Ein Sticker für dich!","adv-lichter":"Eine Lichterkette für deinen Baum! Jetzt leuchtet er!","adv-spitze":"Frohe Weihnachten! Der goldene Stern für die Spitze von deinem Baum!","adv-sterne-20":"Zwanzig Sterne für dich!","adv-sterne-30":"Dreißig Sterne für dich!","adv-sterne-40":"Vierzig Sterne für dich!","adv-sterne-50":"Fünfzig Sterne für dich!","sl-intro":"Tschu tschu! Das ist die Schhh-Lok. Sie fährt nur mit Schhh!","sl-frage":"Hörst du Schhh oder Sss?","sl-sch":"Ja, Schhh!","sl-s":"Ja, Sss!","sl-nein":"Hör noch mal genau.","sl-sag":"Mach die Lippen rund wie ein Kuss und sag es mit mir:","sl-puste":"Jetzt schieb die Lok an! Sag ganz lange Schhhhh!","sl-stsp":"Hör mal genau: Hier klingt das S am Anfang wie Schhh!","ld-intro":"Du bist jetzt Lautdetektiv! Ich sage dir Wörter. Hörst du unseren Laut, tipp auf die Lupe. Hörst du ihn nicht, tipp auf Nein.","ld-m":"Wir suchen das M!","ld-i":"Wir suchen das I, wie Igel!","ld-l":"Wir suchen das L!","ld-a":"Wir suchen das A!","ld-t":"Wir suchen das T!","ld-sch":"Wir suchen das Schhh!","ld-jaes":"Ja! Da ist es!","ld-keins-gut":"Richtig! Da ist keins.","ld-doch":"Hör noch mal genau. Da ist es doch!","ld-keins":"Hör noch mal genau. Da ist keins.","cz-intro":"Hör genau hin! Welches Bild klingt so wie dein Wort?","cz-frage":"Wie klingt dieses Wort?","cz-katze":"Ja! Wie bei Milch.","cz-drache":"Ja! Wie bei Buch.","cz-fuchs":"Ja! So wie bei Fuchs.","cz-nein":"Hör noch mal genau.","cz-sag":"Jetzt du! Sag es ganz deutlich.","cz-ich-tipp":"Lächle breit und lass die Luft ganz leise zischen. So: ich.","cz-ach-tipp":"Mach den Mund weit auf, und lass es hinten im Hals kratzen. So: ach.","cz-gut":"Super! Genau so!","cz-fertig":"Super gehört und super gesagt!","mw-intro":"Neue Wörter! Schau gut hin und hör gut zu.","mw-los":"Jetzt kennst du sie. Los geht es!","ec-intro":"Echo! Ich sage ein Wort, und du sagst es mir nach. Wir werden immer schneller!","ec-schneller":"Und jetzt schneller!","ec-fertig":"Was für ein tolles Echo! Super gemacht!","ec-nochmal":"Sag es noch mal mit mir.","mk-intro":"Das ist deine Insel-Karte! Jeder Laut, den du lernst, macht einen neuen Ort auf.","mk-zu":"Dieser Ort ist noch zu. Lern zuerst seinen Laut, dann geht er auf!","mk-neu":"Juhu! Ein neuer Ort ist offen!","mk-m":"Die Mühle! M wie Mühle.","mk-i":"Das Iglu! I wie Iglu.","mk-l":"Der Leuchtturm! L wie Leuchtturm.","mk-a":"Der Apfelbaum! A, wie Apfel.","mk-t":"Der Tannenwald! T wie Tanne.","mk-sch":"Der Bahnhof! Hier wohnt die Schhh-Lok.","mk-st":"Der Sternturm! Hör mal: Stern.","mk-sp":"Der Spinnengarten! Hör mal: Spinne.","mk-ch":"Der Zoo! Hier hörst du weich wie ich und rau wie Buch.","bk-wer":"Wer ist in deinem Buch? Tipp auf einen!","bk-was":"Was wird gemalt? Such drei Sachen aus!","bk-lies":"Jetzt lies du! Ich lese es dir danach vor.","bk-fertig":"Dein Buch ist fertig! Es steht jetzt in deinem Regal.","bk-ende":"Ende! Das war ein schönes Buch.","sl-sag-s":"Lächle wie eine Schlange, die Zähne zusammen, und sag es mit mir:","sm-gut-s":"Ja! Super gezischt, wie eine Schlange!","sl-zaehne":"Das war ein Schhh. Für das Sss lächle breit und mach die Zähne zusammen, wie eine Schlange!","sb-mia-ist-im-auto":"Mia ist im Auto.","sb-mia-ist-am-auto":"Mia ist am Auto.","sb-mil-ist-im-auto":"Mil ist im Auto.","sb-die-katze-ist-im-bett":"Die Katze ist im Bett.","sb-die-katze-ist-am-bett":"Die Katze ist am Bett.","sb-der-hund-ist-im-bett":"Der Hund ist im Bett.","sb-der-ball-ist-im-tor":"Der Ball ist im Tor.","sb-der-ball-ist-am-tor":"Der Ball ist am Tor.","sb-max-ist-im-tor":"Max ist im Tor.","sb-mil-ist-am-turm":"Mil ist am Turm.","sb-mil-ist-im-turm":"Mil ist im Turm.","sb-mia-ist-am-turm":"Mia ist am Turm.","sb-mila-ist-im-apfel":"Mila ist im Apfel.","sb-mila-ist-am-apfel":"Mila ist am Apfel.","sb-die-maus-ist-im-apfel":"Die Maus ist im Apfel.","sb-der-hund-ist-am-haus":"Der Hund ist am Haus.","sb-der-hund-ist-im-haus":"Der Hund ist im Haus.","sb-die-katze-ist-am-haus":"Die Katze ist am Haus.","sb-der-tiger-ist-am-bett":"Der Tiger ist am Bett.","sb-der-tiger-ist-im-bett":"Der Tiger ist im Bett.","sb-der-elefant-ist-am-bett":"Der Elefant ist am Bett.","sb-die-ente-ist-im-topf":"Die Ente ist im Topf.","sb-die-ente-ist-am-topf":"Die Ente ist am Topf.","sb-die-maus-ist-im-topf":"Die Maus ist im Topf.","sb-max-ist-im-bett":"Max ist im Bett.","sb-max-ist-am-bett":"Max ist am Bett.","sb-mila-ist-im-bett":"Mila ist im Bett.","sb-der-elefant-ist-am-auto":"Der Elefant ist am Auto.","sb-der-elefant-ist-im-auto":"Der Elefant ist im Auto.","sb-der-tiger-ist-am-auto":"Der Tiger ist am Auto.","sb-mia-ist-am-tor":"Mia ist am Tor.","sb-mia-ist-im-tor":"Mia ist im Tor.","sb-max-ist-am-tor":"Max ist am Tor.","sb-die-maus-ist-im-haus":"Die Maus ist im Haus.","sb-die-maus-ist-am-haus":"Die Maus ist am Haus.","sb-die-ente-ist-im-haus":"Die Ente ist im Haus.","sb-intro":"Welcher Satz passt zum Bild? Lies die Sätze. Wenn du willst, tipp auf das Ohr, dann lese ich vor.","sb-im":"Im heißt: drin.","sb-am":"Am heißt: daneben.","sb-wer":"Schau genau: Wer ist auf dem Bild?","sb-ort":"Schau genau: Ist es drin oder daneben?","sb-ja":"Ja! Der Satz passt zum Bild!","sb-nein":"Hm, passt das? Lies noch einmal genau.","sil-pi":"Pi","sil-ta":"Ta","sil-te":"Te","sil-to":"To","sil-le":"Le","sil-ne":"Ne","sil-pe":"Pe","sil-ba":"Ba","sil-bi":"Bi","sil-bu":"Bu","sil-pa":"Pa","sil-pu":"Pu","sil-da":"Da","sil-de":"De","sil-di":"Di","sil-do":"Do","sil-du":"Du","sil-ga":"Ga","sil-go":"Go","sil-gu":"Gu","sil-ka":"Ka","sil-ki":"Ki","sil-ku":"Ku","sil-ti":"Ti","sil-tu":"Tu","sil-ma":"Ma","sil-mi":"Mi","sil-na":"Na","sil-ni":"Ni","sil-no":"No","sil-nu":"Nu","sil-la":"La","sil-li":"Li","sil-lo":"Lo","sil-lu":"Lu","sil-wa":"Wa","sil-wi":"Wi","sil-wo":"Wo","sil-sa":"Sa","sil-si":"Si","sil-so":"So","sil-su":"Su","sil-ha":"Ha","sil-intro":"Hör gut zu! Welche Silbe sage ich? Tipp auf die richtige Karte.","sil-anl":"Hör gut zu! Mit welchem Laut fängt das Wort an?","sil-hint-b":"Beim B brummen die Lippen ganz weich.","sil-hint-p":"Beim P pusten die Lippen. Halte die Hand davor, dann spürst du die Luft!","sil-hint-d":"Beim D tippt die Zunge oben an die Zähne.","sil-nochmal":"Hör noch einmal genau hin.","door-woerter":"Wörter!","door-lesen":"Lesen und Laute!","door-welt":"Meine Welt!","door-laute":"Laute hören!","hm-hallo":"Heute mit Mila! Drei Schritte, dann gibt es einen Schatz.","hm-weiter":"Super! Weiter geht's!","hm-schatz":"Alles geschafft! Mach die Schatzkiste auf!","hm-fertig":"Juhu! Drei Blätter für Mila! Bis morgen!","hm-schon":"Heute hast du schon alles geschafft. Du darfst noch weiter spielen!","gl-danke":"Mmm, lecker! Danke für die Blätter!","stk-weihnachten-weihnachtsmann":"der Weihnachtsmann","stk-weihnachten-schneemann":"der Schneemann","stk-weihnachten-engel":"der Engel","stk-weihnachten-eisbaer":"der Eisbär","stk-weihnachten-muetze":"die Mütze","stk-weihnachten-kugel":"die Kugel","stk-weihnachten-mandarine":"die Mandarine","stk-weihnachten-schaukelpferd":"das Schaukelpferd","stk-weihnachten-lebkuchenherz":"das Lebkuchenherz","rd-bau":"Bau das Wort! Tipp die Silben der Reihe nach.","rd-lies":"Lies das Wort. Welches Bild passt? Wenn du Hilfe brauchst, tipp auf das Ohr.","rd-ww":"Wort-Werkstatt! Hör gut zu und bau das Wort aus den Lauten.","rd-pl":"Eins oder viele? Hör gut zu und tipp auf das richtige Bild.","pl-ente":"die Enten","pl-tomate":"die Tomaten","pl-tulpe":"die Tulpen","pl-tasse":"die Tassen","pl-hut":"die Hüte","pl-auto":"die Autos","pl-topf":"die Töpfe","pl-tiger":"die Tiger","pl-elefant":"die Elefanten","pl-teller":"die Teller","pl-tisch":"die Tische","pl-turm":"die Türme","sb-profi":"Profi-Modus! Jetzt liest du die Sätze ganz allein.","mem-lesen":"Finde das Bild und das passende Wort!","bl-schnell":"Schnell-Modus! Jetzt wird es schnell!","bl-wechsel":"Achtung, wechseln!","q-mia-der":"Mia wünscht sich drei der-Sticker!","q-mia-die":"Mia wünscht sich drei die-Sticker!","q-mia-das":"Mia wünscht sich drei das-Sticker!","q-mil-der":"Mil wünscht sich drei der-Sticker!","q-mil-die":"Mil wünscht sich drei die-Sticker!","q-mil-das":"Mil wünscht sich drei das-Sticker!","q-max-der":"Max wünscht sich drei der-Sticker!","q-max-die":"Max wünscht sich drei die-Sticker!","q-max-das":"Max wünscht sich drei das-Sticker!","q-danke":"Danke! Dafür glitzert jetzt ein Sticker!","gl-neu":"Glitzer! Ein Sticker glitzert jetzt!","f-mission-weltraum":"Neue Mission: der Weltraum! Sammle alle Sticker aus dem Weltraum!","f-mission-dino":"Neue Mission: die Dinosaurier! Sammle alle Sticker von der Dino-Insel!","f-mission-safari":"Neue Mission: die Safari! Sammle alle Tiere von der Safari!","stk-weltraum-astronaut":"der Astronaut","stk-weltraum-planet":"der Planet","stk-weltraum-mond":"der Mond","stk-weltraum-komet":"der Komet","stk-weltraum-rakete":"die Rakete","stk-weltraum-sonne":"die Sonne","stk-weltraum-erde":"die Erde","stk-weltraum-sternschnuppe":"die Sternschnuppe","stk-weltraum-ufo":"das Ufo","stk-weltraum-teleskop":"das Teleskop","stk-weltraum-alien":"das Alien","stk-weltraum-mondauto":"das Mondauto","stk-dino-vulkan":"der Vulkan","stk-dino-knochen":"der Knochen","stk-dino-dinosaurier":"der Dinosaurier","stk-dino-flugsaurier":"der Flugsaurier","stk-dino-hoehle":"die Höhle","stk-dino-palme":"die Palme","stk-dino-fussspur":"die Fußspur","stk-dino-libelle":"die Libelle","stk-dino-ei":"das Ei","stk-dino-fossil":"das Fossil","stk-dino-nest":"das Nest","stk-dino-mammut":"das Mammut","stk-safari-loewe":"der Löwe","stk-safari-affe":"der Affe","stk-safari-elefant":"der Elefant","stk-safari-papagei":"der Papagei","stk-safari-giraffe":"die Giraffe","stk-safari-schlange":"die Schlange","stk-safari-gazelle":"die Gazelle","stk-safari-kokosnuss":"die Kokosnuss","stk-safari-zebra":"das Zebra","stk-safari-nashorn":"das Nashorn","stk-safari-nilpferd":"das Nilpferd","stk-safari-krokodil":"das Krokodil","wr-gross-b":"Das ist das große B. B wie Birne!","wr-klein-b":"Und das ist das kleine b.","wr-gross-p":"Das ist das große P. P wie Pinsel!","wr-klein-p":"Und das ist das kleine p.","wr-gross-d":"Das ist das große D. D wie Dackel!","wr-klein-d":"Und das ist das kleine d.","st-selbst":"Jetzt liest du selbst! Tipp auf ein Wort, dann sage ich es. Tipp auf mich, dann lese ich die ganze Seite.","mb-dran":"Jetzt du! Lies die Seite vor. Tipp auf das Mikrofon.","mb-toll":"Toll vorgelesen!","mem-ja":"Richtig, das passt!","ir-intro":"Spiel mit deinen Stickern von dieser Insel! Lesen, Test oder Memory?","wr-silbe":"Schreib die Silbe!","wr-wort":"Schreib das Wort!","ws-mama":"Mama","wk-intro":"Wort-Kombis! Aus zwei Wörtern wird ein neues Wort. Tipp auf das Plus!","wk-regel":"Das letzte Wort sagt dir: der, die oder das!","wk-ja":"Ja! Das letzte Wort bestimmt es.","wk-nein":"Schau auf das letzte Wort!","wk-n-sonnenblume":"Sonnenblume!","wk-w-sonnenblume":"die Sonnenblume","wk-n-tintenfisch":"Tintenfisch!","wk-w-tintenfisch":"der Tintenfisch","wk-n-spiegelei":"Spiegelei!","wk-w-spiegelei":"das Spiegelei","wk-n-blumentopf":"Blumentopf!","wk-w-blumentopf":"der Blumentopf","wk-n-mondauto":"Mondauto!","wk-w-mondauto":"das Mondauto","wk-n-sonnenhut":"Sonnenhut!","wk-w-sonnenhut":"der Sonnenhut","wk-n-haustuer":"Haustür!","wk-w-haustuer":"die Haustür","wk-n-handschuh":"Handschuh!","wk-w-handschuh":"der Handschuh","wk-n-sonnenbrille":"Sonnenbrille!","wk-w-sonnenbrille":"die Sonnenbrille","wk-n-apfelkuchen":"Apfelkuchen!","wk-w-apfelkuchen":"der Apfelkuchen","wk-n-handtasche":"Handtasche!","wk-w-handtasche":"die Handtasche","wk-n-teeloeffel":"Teelöffel!","wk-w-teeloeffel":"der Teelöffel","wk-n-milchflasche":"Milchflasche!","wk-w-milchflasche":"die Milchflasche","eq-intro":"Echt oder Quatsch? Lies den Satz! Stimmt das, oder ist das Quatsch?","eq-lies":"Lies du zuerst! Tipp noch mal, dann lese ich vor.","eq-echt":"Ja, das stimmt!","eq-quatsch":"Ja, das ist Quatsch!","eq-nein":"Hmm, lies noch mal genau.","eq-s-fisch-schwimmt":"Der Fisch schwimmt.","eq-s-hund-bellt":"Der Hund bellt.","eq-s-sonne-scheint":"Die Sonne scheint.","eq-s-ente-schwimmt":"Die Ente schwimmt.","eq-s-auto-faehrt":"Das Auto fährt.","eq-s-ball-rollt":"Der Ball rollt.","eq-s-milch-weiss":"Die Milch ist weiß.","eq-s-banane-gelb":"Die Banane ist gelb.","eq-s-tisch-schwimmt":"Der Tisch schwimmt.","eq-s-tasse-bellt":"Die Tasse bellt.","eq-s-hut-singt":"Der Hut singt.","eq-s-tomate-blau":"Die Tomate ist blau.","eq-s-teller-tanzt":"Der Teller tanzt.","eq-s-stuhl-lacht":"Der Stuhl lacht.","eq-s-sofa-fliegt":"Das Sofa fliegt.","eq-s-loeffel-schlaeft":"Der Löffel schläft.","sb-der-hund-ist-im-auto":"Der Hund ist im Auto.","sb-der-hund-ist-am-auto":"Der Hund ist am Auto.","sb-die-maus-ist-im-auto":"Die Maus ist im Auto.","sb-mia-ist-im-bett":"Mia ist im Bett.","sb-mia-ist-am-bett":"Mia ist am Bett.","sb-die-maus-ist-in-der-mauer":"Die Maus ist in der Mauer.","sb-die-maus-ist-an-der-mauer":"Die Maus ist an der Mauer.","sb-der-igel-ist-in-der-mauer":"Der Igel ist in der Mauer.","sb-der-igel-ist-an-der-birne":"Der Igel ist an der Birne.","sb-der-igel-ist-in-der-birne":"Der Igel ist in der Birne.","sb-die-maus-ist-an-der-birne":"Die Maus ist an der Birne.","sb-der-loewe-ist-am-laden":"Der Löwe ist am Laden.","sb-der-loewe-ist-im-laden":"Der Löwe ist im Laden.","sb-der-tiger-ist-am-laden":"Der Tiger ist am Laden.","sb-der-loewe-ist-auf-dem-sofa":"Der Löwe ist auf dem Sofa.","sb-der-loewe-ist-unter-dem-sofa":"Der Löwe ist unter dem Sofa.","sb-das-lama-ist-auf-dem-sofa":"Das Lama ist auf dem Sofa.","sb-mia-ist-auf-der-schaukel":"Mia ist auf der Schaukel.","sb-mia-ist-unter-der-schaukel":"Mia ist unter der Schaukel.","sb-mil-ist-auf-der-schaukel":"Mil ist auf der Schaukel.","sb-der-ball-ist-auf-dem-dach":"Der Ball ist auf dem Dach.","sb-der-ball-ist-unter-dem-dach":"Der Ball ist unter dem Dach.","sb-der-hut-ist-auf-dem-dach":"Der Hut ist auf dem Dach.","sb-mil-ist-auf-der-leiter":"Mil ist auf der Leiter.","sb-mil-ist-unter-der-leiter":"Mil ist unter der Leiter.","sb-max-ist-auf-der-leiter":"Max ist auf der Leiter.","sb-der-elefant-ist-auf-dem-bett":"Der Elefant ist auf dem Bett.","sb-der-elefant-ist-unter-dem-bett":"Der Elefant ist unter dem Bett.","sb-der-tiger-ist-auf-dem-bett":"Der Tiger ist auf dem Bett.","sb-der-tiger-ist-am-tisch":"Der Tiger ist am Tisch.","sb-der-tiger-ist-auf-dem-tisch":"Der Tiger ist auf dem Tisch.","sb-der-elefant-ist-am-tisch":"Der Elefant ist am Tisch.","sb-die-ente-ist-im-auto":"Die Ente ist im Auto.","sb-die-ente-ist-am-auto":"Die Ente ist am Auto.","sb-max-ist-im-auto":"Max ist im Auto.","sb-die-tomate-ist-auf-dem-hut":"Die Tomate ist auf dem Hut.","sb-die-tomate-ist-unter-dem-hut":"Die Tomate ist unter dem Hut.","sb-der-apfel-ist-auf-dem-hut":"Der Apfel ist auf dem Hut.","sl-lippen":"Das war ein S wie eine Schlange. Mach die Lippen rund wie ein Kuss, dann wird es ein Schhh!","sl-fertig":"Tschu tschu! Die Schhh-Lok ist angekommen. Super gemacht!","sm-schlange":"Erst üben wir! Mach wie die Schlange: Sss!","sm-lok":"Und jetzt wie die Lok: Schhh!","sm-nochmal":"Noch mal, ganz lange und laut!","sm-kenne":"Super! Jetzt kenne ich dein Schhh und dein Sss.","sm-du":"Jetzt du!","sm-gut":"Ja! Das war ein schönes Schhh!","wr-gross-t":"Das ist das große T. T wie Tanne!","wr-klein-t":"Und das ist das kleine t.","lh-wo-t":"Wo hörst du das T?","lh-wo-sch":"Wo hörst du das Schhh?","adv-1":"Türchen eins!","adv-2":"Türchen zwei!","adv-3":"Türchen drei!","adv-4":"Türchen vier!","adv-5":"Türchen fünf!","adv-6":"Türchen sechs!","adv-7":"Türchen sieben!","adv-8":"Türchen acht!","adv-9":"Türchen neun!","adv-10":"Türchen zehn!","adv-11":"Türchen elf!","adv-12":"Türchen zwölf!","adv-13":"Türchen dreizehn!","adv-14":"Türchen vierzehn!","adv-15":"Türchen fünfzehn!","adv-16":"Türchen sechzehn!","adv-17":"Türchen siebzehn!","adv-18":"Türchen achtzehn!","adv-19":"Türchen neunzehn!","adv-20":"Türchen zwanzig!","adv-21":"Türchen einundzwanzig!","adv-22":"Türchen zweiundzwanzig!","adv-23":"Türchen dreiundzwanzig!","adv-24":"Türchen vierundzwanzig!","o-kugel-rot":"Eine rote Kugel!","o-kugel-blau":"Eine blaue Kugel!","o-kugel-gold":"Eine goldene Kugel!","o-kugel-lila":"Eine lila Kugel!","o-stern":"Ein Stern!","o-glocke":"Eine Glocke!","o-zuckerstange":"Eine Zuckerstange!","o-lebkuchenmann":"Ein Lebkuchenmann!","o-engel":"Ein Engel!","o-schneeflocke":"Eine Schneeflocke!","o-tannenzapfen":"Ein Tannenzapfen!","o-herz":"Ein Herz!","stk-weihnachten-tannenbaum":"der Tannenbaum","stk-weihnachten-stern":"der Stern","stk-weihnachten-schlitten":"der Schlitten","stk-weihnachten-nussknacker":"der Nussknacker","stk-weihnachten-kerze":"die Kerze","stk-weihnachten-glocke":"die Glocke","stk-weihnachten-zuckerstange":"die Zuckerstange","stk-weihnachten-schneeflocke":"die Schneeflocke","stk-weihnachten-geschenk":"das Geschenk","stk-weihnachten-rentier":"das Rentier","stk-weihnachten-plaetzchen":"das Plätzchen","stk-weihnachten-lebkuchenhaus":"das Lebkuchenhaus","stk-laden-schneekugel":"die Schneekugel","stk-laden-eisbahn":"die Eisbahn","stk-laden-weihnachtsmarkt":"der Weihnachtsmarkt","stk-laden-rentierschlitten":"der Rentierschlitten","lw-xm":"Ho ho ho! Ich bin der Weihnachts-Löwe! Frohe Weihnachten!","lw-baum":"Schau gleich an deinem Weihnachtsbaum nach!","ld-lichterkette":"Die Lichterkette kostet hundertfünfzig Sterne. Möchtest du sie kaufen?","ld-schneekonfetti":"Das Schneeflocken-Konfetti kostet zweihundertvierzig Sterne. Möchtest du es kaufen?","ld-eisbahn":"Die Eisbahn kostet zweihundertsiebzig Sterne. Möchtest du sie kaufen?","ld-rentierschlitten":"Der Rentierschlitten kostet vierhundertzwanzig Sterne. Möchtest du ihn kaufen?","la-xm":"Hallo! Ich bin ein kleiner Weihnachtsengel! Frohe Weihnachten!","ld-schmuckkiste":"Die Schmuckkiste kostet sechzig Sterne. Da sind drei Sachen für deinen Baum drin!","ld-baumspitze":"Die Baumspitze kostet hundertachtzig Sterne. Möchtest du sie kaufen?","ld-schneekugel":"Die Schneekugel kostet hundertachtzig Sterne. Möchtest du sie kaufen?","ld-winterwunder":"Das Winterwunder kostet dreihundert Sterne. Dann ist bei dir immer Weihnachten!","ld-weihnachtsmarkt":"Der Weihnachtsmarkt kostet dreihundertneunzig Sterne. Möchtest du ihn kaufen?"};
const PRAISE = ["p-super","p-richtig","p-toll","p-prima","p-genau","p-klasse"];
const CLIPS = new Set([...Object.keys(CLIP_TEXT), ...Object.keys(DEFAULT_ART).flatMap(id => ["w-" + id, ...ARTS.map(a => "q-" + id + "-" + a)])]);
const C = (key) => ({ key, text: CLIP_TEXT[key] });
// Newer stories keep all their clips in one file: clip key -> [file, start, length] (seconds).
const SPRITE = {};
// Groups of short clips packed into one file each, so the page stays under its file limit: file -> { clip key: [start, length] }.
const PACKS = /*PACKS*/{"pk-sk19b":{"sk19-1b":[0.3,1.621],"sk19-4b":[2.221,2.335],"sk19-5b":[4.856,1.35],"sk19-6b":[6.505,1.214],"sk19-7b":[8.019,1.26],"sk19-9b":[9.579,1.813],"sk19-10b":[11.691,1.021]},"pk-sk19":{"sk19-2a":[0.3,1.769],"sk19-3a":[2.369,1.146],"sk19-8a":[3.815,0.575]},"pk-stk":{"stk-hof-ente":[0.3,1.01],"stk-hof-esel":[1.61,1.07],"stk-hof-hahn":[2.98,0.94],"stk-hof-huhn":[4.22,0.98],"stk-hof-kueken":[5.5,1.009],"stk-hof-kuh":[6.809,0.86],"stk-hof-pferd":[7.969,1.1],"stk-hof-schaf":[9.369,1.03],"stk-hof-scheune":[10.699,0.97],"stk-hof-schwein":[11.969,1.19],"stk-hof-traktor":[13.459,1.17],"stk-hof-ziege":[14.929,1.07],"stk-meer-delfin":[16.299,1.05],"stk-meer-fisch":[17.649,0.99],"stk-meer-krabbe":[18.939,0.87],"stk-meer-moewe":[20.109,0.99],"stk-meer-qualle":[21.399,1.03],"stk-meer-robbe":[22.729,0.93],"stk-meer-schiff":[23.959,1.05],"stk-meer-schildkroete":[25.309,1.32],"stk-meer-seepferdchen":[26.929,1.42],"stk-meer-seestern":[28.649,1.2],"stk-meer-wal":[30.149,1.0],"stk-meer-walross":[31.449,1.221],"stk-wald-drache":[32.97,0.95],"stk-wald-einhorn":[34.22,1.14],"stk-wald-eule":[35.66,0.91],"stk-wald-fee":[36.87,0.8],"stk-wald-fuchs":[37.97,1.03],"stk-wald-gluehwuermchen":[39.3,1.35],"stk-wald-kutsche":[40.95,0.95],"stk-wald-pilz":[42.2,1.02],"stk-wald-prinzessin":[43.52,1.18],"stk-wald-schloss":[45.0,1.11],"stk-wald-zauberbuch":[46.41,1.4],"stk-wald-zauberstab":[48.11,1.314]},"pw-igel":{"w-igel":[0.3,1.11],"n-igel":[1.71,0.77],"q-igel-der":[2.78,1.11],"q-igel-die":[4.19,1.13],"q-igel-das":[5.62,1.03],"x-max-igel-der":[6.95,1.0],"x-max-igel-die":[8.25,1.04],"st-den-igel":[9.59,1.05]},"pw-taxi":{"w-taxi":[0.3,1.08],"n-taxi":[1.68,0.86],"q-taxi-der":[2.84,1.15],"q-taxi-die":[4.29,1.04],"q-taxi-das":[5.63,1.11],"x-max-taxi-das":[7.04,1.05],"x-max-taxi-der":[8.39,1.25]},"pw-insel":{"w-insel":[0.3,0.97],"n-insel":[1.57,0.83],"q-insel-der":[2.7,1.01],"q-insel-die":[4.01,1.05],"q-insel-das":[5.36,1.04],"x-max-insel-die":[6.7,1.19],"x-max-insel-das":[8.19,1.1]},"pw-indianer":{"w-indianer":[0.3,1.24],"n-indianer":[1.84,1.01],"q-indianer-der":[3.15,1.18],"q-indianer-die":[4.63,1.08],"q-indianer-das":[6.01,1.17],"x-max-indianer-der":[7.48,1.36],"x-max-indianer-die":[9.14,1.51],"st-den-indianer":[10.95,1.17]},"pw-kiste":{"w-kiste":[0.3,1.03],"n-kiste":[1.63,0.89],"q-kiste-der":[2.82,1.03],"q-kiste-die":[4.15,1.0],"q-kiste-das":[5.45,1.12],"x-max-kiste-die":[6.87,1.09],"x-max-kiste-der":[8.26,1.1]},"pw-birne":{"w-birne":[0.3,1.03],"n-birne":[1.63,0.84],"q-birne-der":[2.77,0.89],"q-birne-die":[3.96,1.03],"q-birne-das":[5.29,1.03],"x-max-birne-die":[6.62,1.53],"x-max-birne-das":[8.45,1.07]},"pw-brille":{"w-brille":[0.3,0.97],"n-brille":[1.57,0.73],"q-brille-der":[2.6,0.91],"q-brille-die":[3.81,0.88],"q-brille-das":[4.99,1.11],"x-max-brille-die":[6.4,1.0],"x-max-brille-der":[7.7,1.03]},"pw-radio":{"w-radio":[0.3,1.12],"n-radio":[1.72,0.92],"q-radio-der":[2.94,1.12],"q-radio-die":[4.36,1.17],"q-radio-das":[5.83,1.12],"x-max-radio-das":[7.25,1.17],"x-max-radio-die":[8.72,1.02]},"pw-teppich":{"w-teppich":[0.3,1.12],"n-teppich":[1.72,0.896],"q-teppich-der":[2.916,1.14],"q-teppich-die":[4.356,0.952],"q-teppich-das":[5.608,1.1],"x-max-teppich-der":[7.008,1.12],"x-max-teppich-das":[8.428,1.33],"st-den-teppich":[10.058,1.13]},"pw-pinsel":{"w-pinsel":[0.3,0.98],"n-pinsel":[1.58,0.87],"q-pinsel-der":[2.75,1.06],"q-pinsel-die":[4.11,1.06],"q-pinsel-das":[5.47,1.1],"x-max-pinsel-der":[6.87,1.09],"x-max-pinsel-die":[8.26,1.09],"st-den-pinsel":[9.65,1.22]},"pw-lineal":{"w-lineal":[0.3,1.241],"n-lineal":[1.841,1.04],"q-lineal-der":[3.181,1.17],"q-lineal-die":[4.651,1.23],"q-lineal-das":[6.181,1.19],"x-max-lineal-das":[7.671,1.56],"x-max-lineal-der":[9.531,1.12]},"pw-polizist":{"w-polizist":[0.3,1.221],"n-polizist":[1.821,1.05],"q-polizist-der":[3.171,1.2],"q-polizist-die":[4.671,1.29],"q-polizist-das":[6.261,1.36],"x-max-polizist-der":[7.921,1.28],"x-max-polizist-das":[9.501,1.09],"st-den-polizist":[10.891,1.31]},"pw-iglu":{"w-iglu":[0.3,1.06],"n-iglu":[1.66,0.84],"q-iglu-der":[2.8,1.1],"q-iglu-die":[4.2,1.03],"q-iglu-das":[5.53,0.98],"x-max-iglu-das":[6.81,1.174],"x-max-iglu-die":[8.284,1.36]},"pw-laden":{"w-laden":[0.3,0.93],"n-laden":[1.53,0.74],"q-laden-der":[2.57,0.86],"q-laden-die":[3.73,0.86],"q-laden-das":[4.89,0.84],"st-den-laden":[6.03,0.94]},"pw-limonade":{"w-limonade":[0.3,1.12],"n-limonade":[1.72,0.99],"q-limonade-der":[3.01,1.17],"q-limonade-die":[4.48,1.01],"q-limonade-das":[5.79,1.03]},"pw-lupe":{"w-lupe":[0.3,0.93],"n-lupe":[1.53,0.83],"q-lupe-der":[2.66,0.77],"q-lupe-die":[3.73,1.03],"q-lupe-das":[5.06,0.9]},"pw-lehrerin":{"w-lehrerin":[0.3,0.94],"n-lehrerin":[1.54,1.13],"q-lehrerin-der":[2.97,1.04],"q-lehrerin-die":[4.31,0.99],"q-lehrerin-das":[5.6,0.97]},"pw-loewe":{"w-loewe":[0.3,0.84],"n-loewe":[1.44,0.66],"q-loewe-der":[2.4,0.86],"q-loewe-die":[3.56,0.85],"q-loewe-das":[4.71,0.72]},"pw-lama":{"w-lama":[0.3,0.94],"n-lama":[1.54,0.71],"q-lama-der":[2.55,0.89],"q-lama-die":[3.74,0.93],"q-lama-das":[4.97,0.97]},"pw-leiter":{"w-leiter":[0.3,0.9],"n-leiter":[1.5,0.69],"q-leiter-der":[2.49,0.89],"q-leiter-die":[3.68,0.83],"q-leiter-das":[4.81,0.82]},"pw-lampe":{"w-lampe":[0.3,0.92],"n-lampe":[1.52,0.66],"q-lampe-der":[2.48,0.93],"q-lampe-die":[3.71,0.88],"q-lampe-das":[4.89,0.9]},"pw-loeffel":{"w-loeffel":[0.3,0.91],"n-loeffel":[1.51,0.66],"q-loeffel-der":[2.47,0.85],"q-loeffel-die":[3.62,0.91],"q-loeffel-das":[4.83,0.91],"st-den-loeffel":[6.04,0.96]},"pw-seil":{"w-seil":[0.3,1.01],"n-seil":[1.61,0.62],"q-seil-der":[2.53,0.8],"q-seil-die":[3.63,0.75],"q-seil-das":[4.68,0.909]},"pw-salami":{"w-salami":[0.3,1.07],"n-salami":[1.67,0.97],"q-salami-der":[2.94,0.95],"q-salami-die":[4.19,0.92],"q-salami-das":[5.41,1.0]},"pw-bleistift":{"w-bleistift":[0.3,1.09],"n-bleistift":[1.69,1.05],"q-bleistift-der":[3.04,1.06],"q-bleistift-die":[4.4,1.09],"q-bleistift-das":[5.79,1.06],"st-den-bleistift":[7.15,1.3]},"pw-schaukel":{"w-schaukel":[0.3,0.95],"n-schaukel":[1.55,0.89],"q-schaukel-der":[2.74,0.94],"q-schaukel-die":[3.98,0.93],"q-schaukel-das":[5.21,0.98]},"pw-ball":{"n-ball":[0.3,0.64],"st-den-ball":[1.24,1.06]},"pw-blume":{"n-blume":[0.3,0.69]},"pk-sk7":{"sk7-1b":[0.3,0.63],"sk7-2a":[1.23,0.94],"sk7-4a":[2.47,1.78],"sk7-5a":[4.55,0.61],"sk7-7a":[5.46,0.96],"sk7-8a":[6.72,1.53],"sk7-9b":[8.55,0.71]},"pk-sk8":{"sk8-2a":[0.3,1.51],"sk8-3a":[2.11,0.79],"sk8-4a":[3.2,1.106],"sk8-6a":[4.606,0.91],"sk8-7a":[5.816,0.74],"sk8-9a":[6.856,0.39],"sk8-9b":[7.546,0.71]},"pk-xmax-l":{"x-max-laden-der":[0.3,0.63],"x-max-laden-das":[1.23,0.7],"x-max-limonade-die":[2.23,1.81],"x-max-limonade-der":[4.34,1.19],"x-max-lupe-die":[5.83,0.66],"x-max-lupe-das":[6.79,0.91],"x-max-lehrerin-die":[8.0,0.92],"x-max-lehrerin-der":[9.22,0.81],"x-max-loewe-der":[10.33,0.98],"x-max-loewe-die":[11.61,0.72],"x-max-lama-das":[12.63,1.03],"x-max-lama-die":[13.96,0.85],"x-max-leiter-die":[15.11,0.98],"x-max-leiter-der":[16.39,0.78],"x-max-lampe-die":[17.47,0.68],"x-max-lampe-das":[18.45,0.77],"x-max-loeffel-der":[19.52,0.67],"x-max-loeffel-die":[20.49,0.86],"x-max-ball-der":[21.65,0.63],"x-max-ball-das":[22.58,0.78],"x-max-seil-das":[23.66,0.74],"x-max-seil-der":[24.7,0.76],"x-max-blume-die":[25.76,0.95],"x-max-blume-der":[27.01,0.85],"x-max-salami-die":[28.16,0.81],"x-max-salami-das":[29.27,0.75],"x-max-bleistift-der":[30.32,0.94],"x-max-bleistift-die":[31.56,0.89],"x-max-schaukel-die":[32.75,0.92],"x-max-schaukel-der":[33.97,0.88]},"pk-stk-first":{"stk-balloon":[0.3,0.85],"stk-bracelet":[1.45,1.17],"stk-camera":[2.92,0.93],"stk-costume":[4.15,0.9],"stk-craft":[5.35,0.92],"stk-cupcake":[6.57,0.94],"stk-doll":[7.81,0.82],"stk-dollhouse":[8.93,1.21],"stk-dumptruck":[10.44,1.05],"stk-firetruck":[11.79,1.36],"stk-flamingo":[13.45,1.12],"stk-goggles":[14.87,1.07],"stk-lolly":[16.24,0.88],"stk-palette":[17.42,1.24],"stk-plane":[18.96,1.17],"stk-rainbow":[20.43,1.21],"stk-suitcase":[21.94,0.89],"stk-tiara":[23.13,0.92],"stk-train":[24.35,0.87],"stk-wings":[25.52,1.2]},"pk-sk9":{"sk9-1b":[0.3,1.16],"sk9-2a":[1.76,1.41],"sk9-4a":[3.47,1.56],"sk9-5a":[5.33,1.27],"sk9-7a":[6.9,0.76],"sk9-9a":[7.96,2.108],"sk9-10b":[10.368,1.14]},"pk-life":{"k-mia-tschuess":[0.3,1.85],"k-mia-ei":[2.45,2.46],"k-mia-hallomila":[5.21,1.93]},"pk-sk10":{"sk10-1b":[0.3,1.162],"sk10-2a":[1.762,1.31],"sk10-4a":[3.372,1.6],"sk10-5a":[5.272,0.92],"sk10-7a":[6.492,1.12],"sk10-8a":[7.912,1.28],"sk10-9b":[9.492,0.84],"sk10-10b":[10.632,1.664]},"pk-laden":{"lw-hallo":[0.3,3.08],"lw-tap1":[3.68,3.52],"lw-tap2":[7.5,2.82],"lw-tap3":[10.62,3.3],"lw-danke":[14.22,2.64],"lw-insel":[17.16,4.13],"lw-tschuess":[21.59,1.93],"la-hallo":[23.82,2.85],"la-tap1":[26.97,4.12],"la-tap2":[31.39,4.04],"la-tap3":[35.73,3.9],"la-mehr":[39.93,5.19],"la-juhu":[45.42,2.66],"la-hast":[48.38,2.49],"la-farbe":[51.17,3.88],"la-konfetti":[55.35,2.82],"ld-brunnen":[58.47,4.95],"ld-schneemann":[63.72,5.34],"ld-schatzkiste":[69.36,5.53],"ld-baumhaus":[75.19,5.68],"ld-rakete":[81.17,5.47],"ld-karussell":[86.94,4.75],"ld-leuchtturm":[91.99,5.5],"ld-riesenrad":[97.79,4.48],"ld-sterne":[102.57,7.21],"ld-herzen":[110.08,7.65],"ld-nacht":[118.03,4.94],"ld-meer":[123.27,5.47],"ld-sonne":[129.04,5.23],"ld-zucker":[134.57,7.46],"stk-laden-brunnen":[142.33,1.01],"stk-laden-schneemann":[143.64,1.27],"stk-laden-schatzkiste":[145.21,1.36],"stk-laden-baumhaus":[146.87,1.35],"stk-laden-rakete":[148.52,1.045],"stk-laden-karussell":[149.865,1.24],"stk-laden-leuchtturm":[151.405,1.01],"stk-laden-riesenrad":[152.715,1.26]},"pk-pos":{"lp-frage":[0.3,2.47],"lp-tipp":[3.07,2.14],"lp-anfang":[5.51,0.97],"lp-mitte":[6.78,1.08],"lp-ende":[8.16,1.04]},"pk-laut":{"lh-welcher":[0.3,1.76],"lh-wo-m":[2.36,1.417],"lh-wo-i":[4.077,1.51],"lh-wo-l":[5.887,1.31],"lh-tipp":[7.497,4.24],"lh-nochmal":[12.037,1.483]},"pk-sk11":{"sk11-3a":[0.3,1.554],"sk11-4a":[2.154,1.574],"sk11-5a":[4.028,1.54],"sk11-7a":[5.868,1.28],"sk11-8a":[7.448,0.774],"sk11-9a":[8.522,0.624]},"pk-hw":{"stk-halloween-kuerbis":[0.3,1.13],"stk-halloween-geist":[1.73,1.13],"stk-halloween-besen":[3.16,1.0],"stk-halloween-kessel":[4.46,1.03],"stk-halloween-fledermaus":[5.79,1.231],"stk-halloween-hexe":[7.321,1.02],"stk-halloween-spinne":[8.641,0.97],"stk-halloween-laterne":[9.911,1.09],"stk-halloween-bonbon":[11.301,1.07],"stk-halloween-spinnennetz":[12.671,1.43],"stk-halloween-monster":[14.401,1.15],"stk-halloween-skelett":[15.851,1.01],"f-mission-halloween":[17.161,4.71],"stk-laden-spukhaus":[22.171,1.29],"stk-laden-kuerbiskutsche":[23.761,1.34],"lw-hw":[25.401,4.37],"la-hw":[30.071,3.81],"ld-spukhaus":[34.181,4.55],"ld-kuerbiskutsche":[39.031,5.55],"ld-hwkonfetti":[44.881,9.37],"ld-kuerbisnacht":[54.551,7.1]},"pk-billig":{"ld-kuchen":[0.3,4.276],"ld-regenschirm":[4.876,4.603],"ld-teddy":[9.779,4.801],"ld-drachen":[14.879,4.571],"ld-schaukel":[19.75,4.818],"ld-zelt":[24.868,4.266],"ld-regenbogen":[29.434,8.581],"ld-rutsche":[38.315,4.488],"ld-rosa":[43.103,6.82],"ld-trampolin":[50.224,4.125],"stk-laden-kuchen":[54.649,0.708],"stk-laden-regenschirm":[55.657,1.041],"stk-laden-teddy":[56.998,0.939],"stk-laden-drachen":[58.236,0.738],"stk-laden-zelt":[59.274,0.776],"stk-laden-rutsche":[60.35,0.797],"stk-laden-trampolin":[61.448,0.991]},"pw-affe":{"w-affe":[0.3,0.94],"n-affe":[1.54,0.62],"q-affe-der":[2.46,0.94],"q-affe-die":[3.7,0.88],"q-affe-das":[4.88,1.04]},"pw-ast":{"w-ast":[0.3,1.03],"n-ast":[1.63,0.58],"q-ast-der":[2.51,0.99],"q-ast-die":[3.8,0.86],"q-ast-das":[4.96,0.97],"st-den-ast":[6.23,0.89]},"pw-arm":{"w-arm":[0.3,0.8],"n-arm":[1.4,0.5],"q-arm-der":[2.2,0.79],"q-arm-die":[3.29,0.73],"q-arm-das":[4.32,0.94],"st-den-arm":[5.56,0.78]},"pw-dackel":{"w-dackel":[0.3,0.75],"n-dackel":[1.35,0.56],"q-dackel-der":[2.21,0.7],"q-dackel-die":[3.21,0.71],"q-dackel-das":[4.22,0.92],"st-den-dackel":[5.44,0.86]},"pw-hand":{"w-hand":[0.3,0.65],"n-hand":[1.25,0.61],"q-hand-der":[2.16,0.77],"q-hand-die":[3.23,0.69],"q-hand-das":[4.22,0.78]},"pw-lamm":{"w-lamm":[0.3,0.78],"n-lamm":[1.38,0.49],"q-lamm-der":[2.17,0.71],"q-lamm-die":[3.18,0.75],"q-lamm-das":[4.23,0.8]},"pw-arzt":{"w-arzt":[0.3,0.98],"n-arzt":[1.58,0.68],"q-arzt-der":[2.56,1.06],"q-arzt-die":[3.92,0.99],"q-arzt-das":[5.21,1.12],"st-den-arzt":[6.63,1.1]},"pw-gras":{"w-gras":[0.3,1.38],"n-gras":[1.98,1.14],"q-gras-der":[3.42,1.36],"q-gras-die":[5.08,1.24],"q-gras-das":[6.62,1.34]},"pw-apfel":{"n-apfel":[0.3,0.79],"st-den-apfel":[1.39,1.02]},"pw-banane":{"n-banane":[0.3,0.93]},"pk-a":{"lh-wo-a":[0.3,1.57],"wr-gross-a":[2.17,3.22],"wr-klein-a":[5.69,2.98]},"pk-xmax-a":{"x-max-apfel-der":[0.3,1.051],"x-max-apfel-die":[1.651,0.824],"x-max-affe-der":[2.775,0.836],"x-max-affe-das":[3.912,0.723],"x-max-ast-der":[4.935,0.483],"x-max-ast-die":[5.718,0.441],"x-max-arm-der":[6.459,0.536],"x-max-arm-das":[7.295,0.557],"x-max-dackel-der":[8.153,0.745],"x-max-dackel-die":[9.198,0.723],"x-max-hand-die":[10.221,0.507],"x-max-hand-der":[11.028,0.7],"x-max-lamm-das":[12.028,0.548],"x-max-lamm-die":[12.876,0.676],"x-max-gras-das":[13.852,1.0],"x-max-gras-der":[15.152,0.55],"x-max-banane-die":[16.002,0.714],"x-max-banane-das":[17.016,0.755]},"pk-sk12":{"sk12-1a":[0.3,0.584],"sk12-3a":[1.184,0.973],"sk12-4a":[2.457,1.258],"sk12-7a":[4.015,0.601],"sk12-8a":[4.916,0.645],"sk12-9a":[5.861,0.62]},"pk-xm":{"f-mission-weihnachten":[0.3,4.95],"o-gewonnen":[5.55,4.36],"xb-hallo":[10.21,5.62],"xb-schoen":[16.13,2.29],"xb-leer":[18.72,5.9],"xb-tipp":[24.92,2.75],"adv-hallo":[27.97,4.31],"adv-heute":[32.58,2.57],"adv-morgen":[35.45,4.11],"adv-bald":[39.86,5.81],"adv-warte":[45.97,4.7],"adv-baum":[50.97,2.35],"adv-sticker":[53.62,1.91],"adv-nikolaus":[55.83,3.9],"adv-lichter":[60.03,4.37],"adv-spitze":[64.7,6.03],"adv-sterne-20":[71.03,2.3],"adv-sterne-30":[73.63,2.17],"adv-sterne-40":[76.1,2.17],"adv-sterne-50":[78.57,2.3],"sl-intro":[81.17,5.7],"sl-frage":[87.17,2.52],"sl-sch":[89.99,1.12],"sl-s":[91.41,1.1],"sl-nein":[92.81,1.34],"sl-sag":[94.45,4.23],"sl-puste":[98.98,7.721],"sl-lippen":[107.001,7.04],"sl-fertig":[114.341,5.46],"wr-gross-t":[120.101,3.72],"wr-klein-t":[124.121,1.92],"lh-wo-t":[126.341,2.15],"lh-wo-sch":[128.791,2.21],"adv-1":[131.301,1.55],"adv-2":[133.151,1.45],"adv-3":[134.901,1.41],"adv-4":[136.611,1.39],"adv-5":[138.301,1.38],"adv-6":[139.981,1.46],"adv-7":[141.741,1.55],"adv-8":[143.591,1.64],"adv-9":[145.531,1.47],"adv-10":[147.301,1.61],"adv-11":[149.211,1.61],"adv-12":[151.121,1.81],"adv-13":[153.231,1.3],"adv-14":[154.831,1.18],"adv-15":[156.311,1.31],"adv-16":[157.921,1.26],"adv-17":[159.481,1.33],"adv-18":[161.111,1.24],"adv-19":[162.651,1.28],"adv-20":[164.231,1.44],"adv-21":[165.971,1.78],"adv-22":[168.051,1.89],"adv-23":[170.241,1.83],"adv-24":[172.371,1.81],"o-kugel-rot":[174.481,1.4],"o-kugel-blau":[176.181,1.39],"o-kugel-gold":[177.871,1.6],"o-kugel-lila":[179.771,1.68],"o-stern":[181.751,0.99],"o-glocke":[183.041,0.97],"o-zuckerstange":[184.311,1.48],"o-lebkuchenmann":[186.091,1.33],"o-engel":[187.721,0.85],"o-schneeflocke":[188.871,1.18],"o-tannenzapfen":[190.351,1.4],"o-herz":[192.051,1.02],"stk-weihnachten-tannenbaum":[193.371,1.13],"stk-weihnachten-stern":[194.801,0.98],"stk-weihnachten-schlitten":[196.081,1.01],"stk-weihnachten-nussknacker":[197.391,1.17],"stk-weihnachten-kerze":[198.861,1.07],"stk-weihnachten-glocke":[200.231,0.95],"stk-weihnachten-zuckerstange":[201.481,1.1],"stk-weihnachten-schneeflocke":[202.881,1.08],"stk-weihnachten-geschenk":[204.261,0.89],"stk-weihnachten-rentier":[205.451,1.0],"stk-weihnachten-plaetzchen":[206.751,0.96],"stk-weihnachten-lebkuchenhaus":[208.011,1.39],"stk-laden-schneekugel":[209.701,1.06],"stk-laden-eisbahn":[211.061,0.9],"stk-laden-weihnachtsmarkt":[212.261,1.23],"stk-laden-rentierschlitten":[213.791,1.32],"lw-xm":[215.411,5.49],"lw-baum":[221.201,2.72],"ld-lichterkette":[224.221,5.06],"ld-schneekonfetti":[229.581,5.81],"ld-eisbahn":[235.691,4.94],"ld-rentierschlitten":[240.931,5.01],"la-xm":[246.241,4.66],"ld-schmuckkiste":[251.201,5.81],"ld-baumspitze":[257.311,6.57],"ld-schneekugel":[264.181,6.77],"ld-winterwunder":[271.251,7.7],"ld-weihnachtsmarkt":[279.251,6.85]},"pk-xw":{"w-tanne":[0.3,0.72],"w-tasse":[1.32,0.78],"w-tisch":[2.4,0.75],"w-tuer":[3.45,0.72],"w-hut":[4.47,0.72],"w-schal":[5.49,0.81],"w-schuh":[6.6,0.7],"w-schlitten":[7.6,0.89],"w-schokolade":[8.79,1.08],"w-schneemann":[10.17,0.91],"w-tasche":[11.38,0.69],"w-flasche":[12.37,0.79],"w-geschenk":[13.46,0.97],"w-fisch":[14.73,1.01],"w-frosch":[16.04,1.06],"w-sonne":[17.4,0.79],"w-sofa":[18.49,0.98],"w-socke":[19.77,0.88],"w-suppe":[20.95,0.85],"n-tanne":[22.1,0.65],"n-tasse":[23.05,0.6],"n-tisch":[23.95,0.55],"n-tuer":[24.8,0.54],"n-hut":[25.64,0.59],"n-schal":[26.53,0.61],"n-schuh":[27.44,0.58],"n-schlitten":[28.32,0.65],"n-schokolade":[29.27,0.93],"n-schneemann":[30.5,0.71],"n-tasche":[31.51,0.61],"n-flasche":[32.42,0.65],"n-geschenk":[33.37,0.69],"n-fisch":[34.36,0.55],"n-frosch":[35.21,0.71],"n-sonne":[36.22,0.54],"n-sofa":[37.06,0.63],"n-socke":[37.99,0.6],"n-suppe":[38.89,0.56]},"pk-sk14":{"sk14-2a":[0.3,1.14],"sk14-3a":[1.74,1.05],"sk14-5a":[3.09,0.844],"sk14-7a":[4.234,0.95],"sk14-9a":[5.484,1.21],"sk15-2a":[6.994,0.66],"sk15-3a":[7.954,0.56],"sk15-5a":[8.814,0.8],"sk15-6a":[9.914,0.58],"sk15-8a":[10.794,0.98],"sk15-9a":[12.074,0.49],"sk16-2a":[12.864,1.14],"sk16-3a":[14.304,1.338],"sk16-5a":[15.942,0.66],"sk16-6a":[16.902,1.39],"sk16-8a":[18.592,0.78],"sk16-10a":[19.672,1.0]},"pk-schm":{"sm-schlange":[0.3,3.752],"sm-lok":[4.352,2.593],"sm-nochmal":[7.245,2.003],"sm-kenne":[9.548,3.841],"sm-du":[13.689,0.74],"sm-gut":[14.729,2.836]},"pk-st":{"w-stern":[0.3,0.816],"w-stuhl":[1.416,0.877],"w-stiefel":[2.594,0.903],"w-stift":[3.797,0.798],"w-spinne":[4.895,0.716],"w-spiegel":[5.911,0.864],"w-spaten":[7.075,0.868],"w-spatz":[8.243,0.784],"n-stern":[9.327,0.657],"n-stuhl":[10.284,0.672],"n-stiefel":[11.256,0.763],"n-stift":[12.319,0.723],"n-spinne":[13.342,0.75],"n-spiegel":[14.392,0.835],"n-spaten":[15.527,0.827],"n-spatz":[16.654,0.75],"sl-stsp":[17.704,3.529]},"pk-det":{"ld-intro":[0.3,8.415],"ld-m":[9.015,1.152],"ld-i":[10.467,1.785],"ld-l":[12.551,1.278],"ld-a":[14.13,1.221],"ld-t":[15.651,1.108],"ld-sch":[17.059,1.739],"ld-jaes":[19.097,0.96],"ld-keins-gut":[20.357,1.525],"ld-doch":[22.182,2.092],"ld-keins":[24.574,2.26]},"pk-zoo":{"w-licht":[0.3,0.851],"w-becher":[1.451,0.847],"w-broetchen":[2.598,0.95],"w-kirche":[3.848,0.925],"w-maedchen":[5.072,1.06],"w-buch":[6.432,0.901],"w-dach":[7.633,0.638],"w-bauch":[8.572,0.712],"w-kuchen":[9.583,0.92],"w-koch":[10.803,0.8],"w-drache":[11.903,0.94],"w-fuchs":[13.144,0.784],"w-dachs":[14.228,0.936],"w-ochse":[15.464,0.877],"n-licht":[16.64,0.708],"n-becher":[17.648,0.627],"n-broetchen":[18.575,0.803],"n-kirche":[19.678,0.661],"n-maedchen":[20.64,0.846],"n-buch":[21.786,0.487],"n-dach":[22.572,0.531],"n-bauch":[23.404,0.498],"n-kuchen":[24.202,0.654],"n-koch":[25.156,0.533],"n-drache":[25.989,0.648],"n-fuchs":[26.937,0.624],"n-dachs":[27.86,0.621],"n-ochse":[28.781,0.593],"cz-intro":[29.675,10.504],"cz-frage":[40.479,1.497],"cz-katze":[42.276,3.472],"cz-drache":[46.047,3.072],"cz-fuchs":[49.419,3.345],"cz-nein":[53.064,0.946],"cz-sag":[54.31,2.566],"cz-ich-tipp":[57.176,5.08],"cz-ach-tipp":[62.556,5.458],"cz-gut":[68.314,1.345],"cz-fertig":[69.96,2.511]},"pk-mw":{"mw-intro":[0.3,3.232],"mw-los":[3.832,2.022]},"pk-ec":{"ec-intro":[0.3,5.49],"ec-schneller":[6.09,1.243],"ec-fertig":[7.632,2.412],"ec-nochmal":[10.344,1.33]},"pk-mk":{"mk-intro":[0.3,5.298],"mk-zu":[5.898,4.349],"mk-neu":[10.547,2.26],"mk-m":[13.108,1.777],"mk-i":[15.185,1.996],"mk-l":[17.481,2.212],"mk-a":[19.993,2.116],"mk-t":[22.409,2.407],"mk-sch":[25.115,2.455],"mk-st":[27.87,2.021],"mk-sp":[30.191,2.845],"mk-ch":[33.337,4.247]},"pk-bk":{"bk-wer":[0.3,2.404],"bk-was":[3.004,2.432],"bk-lies":[5.737,2.666],"bk-fertig":[8.703,3.338],"bk-ende":[12.342,1.943]},"pk-zoo2":{"cz-intro":[0.3,3.26],"cz-frage":[3.86,1.564],"cz-katze":[5.724,1.227],"cz-drache":[7.251,1.465],"cz-fuchs":[9.016,2.036],"cz-ich-tipp":[11.352,4.331],"cz-ach-tipp":[15.984,4.274],"cz-fertig":[20.558,2.049],"mk-ch":[22.907,3.985]},"pk-sss":{"sl-sag-s":[0.3,3.638],"sm-gut-s":[4.238,2.124],"sl-zaehne":[6.663,6.529]},"pk-sb":{"sb-mia-ist-im-auto":[0.3,1.174],"sb-mia-ist-am-auto":[1.774,1.377],"sb-mil-ist-im-auto":[3.452,1.181],"sb-die-katze-ist-im-bett":[4.932,1.224],"sb-die-katze-ist-am-bett":[6.456,1.221],"sb-der-hund-ist-im-bett":[7.977,1.315],"sb-der-ball-ist-im-tor":[9.592,1.467],"sb-der-ball-ist-am-tor":[11.359,1.297],"sb-max-ist-im-tor":[12.956,1.244],"sb-mil-ist-am-turm":[14.5,1.059],"sb-mil-ist-im-turm":[15.859,1.064],"sb-mia-ist-am-turm":[17.223,1.265],"sb-mila-ist-im-apfel":[18.789,1.209],"sb-mila-ist-am-apfel":[20.298,1.293],"sb-die-maus-ist-im-apfel":[21.891,1.485],"sb-der-hund-ist-am-haus":[23.676,1.18],"sb-der-hund-ist-im-haus":[25.156,1.322],"sb-die-katze-ist-am-haus":[26.778,1.379],"sb-der-tiger-ist-am-bett":[28.457,1.567],"sb-der-tiger-ist-im-bett":[30.324,1.593],"sb-der-elefant-ist-am-bett":[32.217,1.406],"sb-die-ente-ist-im-topf":[33.923,1.394],"sb-die-ente-ist-am-topf":[35.617,1.313],"sb-die-maus-ist-im-topf":[37.231,1.293],"sb-max-ist-im-bett":[38.824,1.175],"sb-max-ist-am-bett":[40.299,1.105],"sb-mila-ist-im-bett":[41.704,1.082],"sb-der-elefant-ist-am-auto":[43.087,1.533],"sb-der-elefant-ist-im-auto":[44.92,1.544],"sb-der-tiger-ist-am-auto":[46.763,1.636],"sb-mia-ist-am-tor":[48.699,1.024],"sb-mia-ist-im-tor":[50.023,1.241],"sb-max-ist-am-tor":[51.565,1.089],"sb-die-maus-ist-im-haus":[52.954,1.408],"sb-die-maus-ist-am-haus":[54.662,1.347],"sb-die-ente-ist-im-haus":[56.309,1.463],"sb-intro":[58.072,6.432],"sb-im":[64.804,1.274],"sb-am":[66.378,1.161],"sb-wer":[67.839,2.214],"sb-ort":[70.353,2.533],"sb-ja":[73.186,2.145],"sb-nein":[75.631,2.587]},"pk-sil":{"sil-ba":[0.3,0.403],"sil-bi":[1.003,0.31],"sil-bu":[1.613,0.548],"sil-pa":[2.462,0.352],"sil-pu":[3.113,0.479],"sil-da":[3.893,0.441],"sil-de":[4.634,0.929],"sil-di":[5.863,0.51],"sil-do":[6.672,0.473],"sil-du":[7.446,0.495],"sil-ga":[8.241,0.455],"sil-go":[8.996,0.519],"sil-gu":[9.814,0.45],"sil-ka":[10.565,0.483],"sil-ki":[11.348,0.49],"sil-ku":[12.138,0.429],"sil-ti":[12.866,0.436],"sil-tu":[13.602,0.455],"sil-ma":[14.357,0.61],"sil-mi":[15.267,0.577],"sil-na":[16.144,0.632],"sil-ni":[17.075,0.433],"sil-no":[17.809,0.614],"sil-nu":[18.722,0.421],"sil-la":[19.443,0.738],"sil-li":[20.481,0.528],"sil-lo":[21.309,0.464],"sil-lu":[22.073,0.743],"sil-wa":[23.117,0.574],"sil-wi":[23.99,0.56],"sil-wo":[24.851,0.418],"sil-sa":[25.569,0.367],"sil-si":[26.236,0.447],"sil-so":[26.983,0.583],"sil-su":[27.866,0.506],"sil-ha":[28.672,0.53],"sil-intro":[29.502,4.855],"sil-anl":[34.657,2.696],"sil-hint-b":[37.653,2.473],"sil-hint-p":[40.426,4.78],"sil-hint-d":[45.506,2.507],"sil-nochmal":[48.313,1.451]},"pw-tafel":{"w-tafel":[0.3,0.891],"n-tafel":[1.491,0.592],"q-tafel-der":[2.383,0.786],"q-tafel-die":[3.47,0.798],"q-tafel-das":[4.568,0.976]},"pw-auto":{"w-auto":[0.3,0.857],"n-auto":[1.457,0.623],"q-auto-der":[2.38,0.808],"q-auto-die":[3.488,0.825],"q-auto-das":[4.612,0.936]},"pw-elefant":{"w-elefant":[0.3,1.182],"n-elefant":[1.782,0.978],"q-elefant-der":[3.06,1.049],"q-elefant-die":[4.409,0.995],"q-elefant-das":[5.704,0.941],"st-den-elefant":[6.945,1.149]},"pw-turm":{"w-turm":[0.3,0.785],"n-turm":[1.385,0.534],"q-turm-der":[2.219,0.761],"q-turm-die":[3.281,0.821],"q-turm-das":[4.401,0.872],"st-den-turm":[5.573,0.788]},"pw-hut":{"w-hut":[0.3,0.821],"n-hut":[1.421,0.571],"q-hut-der":[2.292,0.746],"q-hut-die":[3.337,0.759],"q-hut-das":[4.396,0.674],"st-den-hut":[5.371,0.719]},"pw-bett":{"w-bett":[0.3,0.686],"n-bett":[1.286,0.582],"q-bett-der":[2.168,0.699],"q-bett-die":[3.166,0.643],"q-bett-das":[4.109,0.666]},"pw-tuer":{"w-tuer":[0.3,0.692],"n-tuer":[1.292,0.515],"q-tuer-der":[2.107,0.657],"q-tuer-die":[3.064,0.673],"q-tuer-das":[4.037,0.672]},"pw-telefon":{"w-telefon":[0.3,1.06],"n-telefon":[1.66,0.851],"q-telefon-der":[2.811,0.911],"q-telefon-die":[4.022,0.882],"q-telefon-das":[5.204,0.901]},"pw-tor":{"w-tor":[0.3,0.869],"n-tor":[1.469,0.521],"q-tor-der":[2.289,0.744],"q-tor-die":[3.333,0.634],"q-tor-das":[4.268,0.739]},"pw-tinte":{"w-tinte":[0.3,0.866],"n-tinte":[1.466,0.596],"q-tinte-der":[2.362,0.729],"q-tinte-die":[3.391,0.963],"q-tinte-das":[4.654,0.825]},"pw-tiger":{"w-tiger":[0.3,0.873],"n-tiger":[1.473,0.659],"q-tiger-der":[2.432,0.659],"q-tiger-die":[3.391,0.782],"q-tiger-das":[4.473,0.836],"st-den-tiger":[5.609,0.856]},"pw-tisch":{"w-tisch":[0.3,0.691],"n-tisch":[1.291,0.565],"q-tisch-der":[2.155,0.785],"q-tisch-die":[3.241,0.712],"q-tisch-das":[4.253,0.917],"st-den-tisch":[5.47,0.865]},"pw-topf":{"w-topf":[0.3,0.812],"n-topf":[1.412,0.586],"q-topf-der":[2.298,0.689],"q-topf-die":[3.287,0.686],"q-topf-das":[4.273,0.756],"st-den-topf":[5.329,0.81]},"pw-teller":{"w-teller":[0.3,0.754],"n-teller":[1.354,0.558],"q-teller-der":[2.212,0.809],"q-teller-die":[3.321,0.747],"q-teller-das":[4.368,0.925],"st-den-teller":[5.593,0.808]},"pw-tomate":{"w-tomate":[0.3,1.148],"n-tomate":[1.748,0.855],"q-tomate-der":[2.902,0.865],"q-tomate-die":[4.067,0.909],"q-tomate-das":[5.276,0.894]},"pw-tasse":{"w-tasse":[0.3,0.709],"n-tasse":[1.309,0.63],"q-tasse-der":[2.239,0.641],"q-tasse-die":[3.18,0.8],"q-tasse-das":[4.28,1.09]},"pw-tee":{"w-tee":[0.3,0.673],"n-tee":[1.273,0.46],"q-tee-der":[2.033,0.677],"q-tee-die":[3.011,0.634],"q-tee-das":[3.945,0.653],"st-den-tee":[4.898,0.667]},"pw-treppe":{"w-treppe":[0.3,0.821],"n-treppe":[1.421,0.71],"q-treppe-der":[2.431,0.907],"q-treppe-die":[3.638,0.77],"q-treppe-das":[4.708,0.878]},"pw-ente":{"w-ente":[0.3,0.753],"n-ente":[1.353,0.634],"q-ente-der":[2.287,0.752],"q-ente-die":[3.339,0.742],"q-ente-das":[4.381,0.768]},"pw-tulpe":{"w-tulpe":[0.3,0.791],"n-tulpe":[1.391,0.698],"q-tulpe-der":[2.39,0.882],"q-tulpe-die":[3.572,0.786],"q-tulpe-das":[4.658,0.859]},"pk-home":{"door-woerter":[0.3,0.75],"door-lesen":[1.35,1.255],"door-welt":[2.905,0.958],"door-laute":[4.163,0.982],"hm-hallo":[5.445,4.261],"hm-weiter":[10.006,1.828],"hm-schatz":[12.134,2.548],"hm-fertig":[14.982,2.763],"hm-schon":[18.045,3.987],"gl-danke":[22.332,2.122]},"pk-sk17":{"sk17-2a":[0.3,2.221],"sk17-3a":[2.821,2.08],"sk17-5a":[5.201,1.625],"sk17-6a":[7.126,1.624],"sk17-8a":[9.051,0.805],"sk17-9a":[10.155,1.956]},"pk-sk18":{"sk18-1a":[0.3,0.617],"sk18-2a":[1.217,2.718],"sk18-4a":[4.234,2.444],"sk18-6a":[6.979,0.518],"sk18-7a":[7.796,2.78],"sk18-9a":[10.876,0.866]},"pk-st18b":{"story18-1b":[0.3,2.656]},"pk-ldp":{"ld-regenschirm":[0.3,3.698],"ld-teddy":[4.298,3.807],"ld-drachen":[8.405,3.93],"ld-schaukel":[12.635,4.038],"ld-zelt":[16.973,3.944],"ld-regenbogen":[21.217,6.425],"ld-rutsche":[27.942,3.889],"ld-rosa":[32.131,5.314],"ld-trampolin":[37.745,3.934],"ld-brunnen":[41.979,3.906],"ld-schneemann":[46.185,3.889],"ld-schatzkiste":[50.374,4.617],"ld-hwkonfetti":[55.291,6.981],"ld-sterne":[62.572,6.832],"ld-herzen":[69.704,6.121],"ld-baumhaus":[76.125,4.547],"ld-meer":[80.972,4.894],"ld-sonne":[86.167,4.783],"ld-nacht":[91.249,4.989],"ld-kuerbisnacht":[96.538,5.33],"ld-rakete":[102.168,4.161],"ld-karussell":[106.629,4.511],"ld-kuerbiskutsche":[111.44,5.205],"ld-leuchtturm":[116.945,4.849],"ld-spukhaus":[122.094,4.492],"ld-riesenrad":[126.886,4.772],"ld-zucker":[131.958,6.031],"ld-lichterkette":[138.289,4.929],"ld-baumspitze":[143.518,4.197],"ld-schneekugel":[148.014,4.455],"ld-schneekonfetti":[152.769,5.548],"ld-eisbahn":[158.617,4.376],"ld-winterwunder":[163.294,5.255],"ld-weihnachtsmarkt":[168.849,4.959],"ld-rentierschlitten":[174.108,4.521]},"pk-xm2":{"stk-weihnachten-weihnachtsmann":[0.3,1.18],"stk-weihnachten-schneemann":[1.78,0.986],"stk-weihnachten-engel":[3.066,0.798],"stk-weihnachten-eisbaer":[4.164,0.897],"stk-weihnachten-muetze":[5.361,0.79],"stk-weihnachten-kugel":[6.451,1.066],"stk-weihnachten-mandarine":[7.817,0.98],"stk-weihnachten-schaukelpferd":[9.097,1.4],"stk-weihnachten-lebkuchenherz":[10.798,1.361]},"pk-r2":{"rd-bau":[0.3,3.051],"rd-lies":[3.651,6.378],"rd-ww":[10.329,4.226],"rd-pl":[14.856,3.9],"pl-ente":[19.056,0.935],"pl-tomate":[20.29,1.071],"pl-tulpe":[21.662,1.067],"pl-tasse":[23.028,0.922],"pl-hut":[24.25,0.808],"pl-auto":[25.359,0.934],"pl-topf":[26.593,0.806],"pl-tiger":[27.699,0.74],"pl-elefant":[28.739,1.127],"pl-teller":[30.166,0.753],"pl-tisch":[31.219,0.817],"pl-turm":[32.336,0.804],"sb-profi":[33.44,3.101],"mem-lesen":[36.841,2.515],"bl-schnell":[39.656,2.28],"bl-wechsel":[42.236,1.295],"q-mia-der":[43.831,1.801],"q-mia-die":[45.932,1.844],"q-mia-das":[48.076,1.904],"q-mil-der":[50.281,2.096],"q-mil-die":[52.676,1.911],"q-mil-das":[54.888,2.129],"q-max-der":[57.316,1.836],"q-max-die":[59.452,1.856],"q-max-das":[61.608,1.855],"q-danke":[63.763,2.605],"gl-neu":[66.668,2.3],"f-mission-weltraum":[69.268,4.798],"f-mission-dino":[74.366,5.481],"f-mission-safari":[80.147,4.72],"stk-weltraum-astronaut":[85.166,1.291],"stk-weltraum-planet":[86.757,0.988],"stk-weltraum-mond":[88.045,0.831],"stk-weltraum-komet":[89.175,1.052],"stk-weltraum-rakete":[90.527,1.022],"stk-weltraum-sonne":[91.85,0.77],"stk-weltraum-erde":[92.92,0.941],"stk-weltraum-sternschnuppe":[94.161,1.341],"stk-weltraum-ufo":[95.802,0.761],"stk-weltraum-teleskop":[96.863,1.092],"stk-weltraum-alien":[98.255,0.916],"stk-weltraum-mondauto":[99.471,1.271],"stk-dino-vulkan":[101.043,0.932],"stk-dino-knochen":[102.275,0.938],"stk-dino-dinosaurier":[103.513,1.198],"stk-dino-flugsaurier":[105.011,1.256],"stk-dino-hoehle":[106.567,0.939],"stk-dino-palme":[107.806,0.846],"stk-dino-fussspur":[108.952,1.05],"stk-dino-libelle":[110.302,0.961],"stk-dino-ei":[111.563,0.613],"stk-dino-fossil":[112.476,1.065],"stk-dino-nest":[113.841,0.839],"stk-dino-mammut":[114.98,0.807],"stk-safari-loewe":[116.087,0.846],"stk-safari-affe":[117.233,0.772],"stk-safari-elefant":[118.305,0.99],"stk-safari-papagei":[119.595,0.795],"stk-safari-giraffe":[120.69,0.935],"stk-safari-schlange":[121.926,0.929],"stk-safari-gazelle":[123.155,0.977],"stk-safari-kokosnuss":[124.432,1.124],"stk-safari-zebra":[125.856,1.006],"stk-safari-nashorn":[127.162,0.971],"stk-safari-nilpferd":[128.433,1.165],"stk-safari-krokodil":[129.898,1.01],"wr-gross-b":[131.208,2.136],"wr-klein-b":[133.645,1.769],"wr-gross-p":[135.713,1.925],"wr-klein-p":[137.938,1.501],"wr-gross-d":[139.739,1.903],"wr-klein-d":[141.942,1.648],"st-selbst":[143.889,6.67],"mb-dran":[150.86,3.559],"mb-toll":[154.719,1.035],"mem-ja":[156.053,1.273]},"pk-r2b":{"q-max-das":[0.3,1.855]},"pk-sil2":{"sil-pi":[0.3,0.297],"sil-ta":[0.897,0.399],"sil-te":[1.596,0.404],"sil-to":[2.3,0.399],"sil-le":[2.999,0.443],"sil-ne":[3.743,0.352],"sil-pe":[4.395,0.446]},"pk-r3":{"ir-intro":[0.3,5.309],"wr-silbe":[5.909,1.153],"wr-wort":[7.362,1.232],"ws-mama":[8.894,0.618],"wk-intro":[9.812,6.001],"wk-regel":[16.114,2.969],"wk-ja":[19.383,2.193],"wk-nein":[21.876,1.545],"wk-n-sonnenblume":[23.721,1.023],"wk-w-sonnenblume":[25.044,1.235],"wk-n-tintenfisch":[26.58,0.9],"wk-w-tintenfisch":[27.78,1.255],"wk-n-spiegelei":[29.334,0.99],"wk-w-spiegelei":[30.624,1.073],"wk-n-blumentopf":[31.997,0.978],"wk-w-blumentopf":[33.275,1.165],"wk-n-mondauto":[34.74,0.894],"wk-w-mondauto":[35.934,1.301],"wk-n-sonnenhut":[37.535,0.955],"wk-w-sonnenhut":[38.79,1.254],"wk-n-haustuer":[40.344,0.791],"wk-w-haustuer":[41.435,0.927],"wk-n-handschuh":[42.662,0.678],"wk-w-handschuh":[43.64,1.074],"wk-n-sonnenbrille":[45.014,0.975],"wk-w-sonnenbrille":[46.289,1.125],"wk-n-apfelkuchen":[47.714,0.943],"wk-w-apfelkuchen":[48.958,1.332],"wk-n-handtasche":[50.59,0.85],"wk-w-handtasche":[51.74,0.982],"wk-n-teeloeffel":[53.021,0.819],"wk-w-teeloeffel":[54.14,0.974],"wk-n-milchflasche":[55.414,1.07],"wk-w-milchflasche":[56.784,1.113],"eq-intro":[58.197,4.459],"eq-lies":[62.956,3.421],"eq-echt":[66.677,1.056],"eq-quatsch":[68.033,1.178],"eq-nein":[69.511,1.363],"eq-s-fisch-schwimmt":[71.175,1.239],"eq-s-hund-bellt":[72.714,1.011],"eq-s-sonne-scheint":[74.025,1.093],"eq-s-ente-schwimmt":[75.418,1.128],"eq-s-auto-faehrt":[76.846,1.019],"eq-s-ball-rollt":[78.165,1.056],"eq-s-milch-weiss":[79.521,1.29],"eq-s-banane-gelb":[81.111,1.442],"eq-s-tisch-schwimmt":[82.853,1.11],"eq-s-tasse-bellt":[84.262,0.867],"eq-s-hut-singt":[85.43,1.051],"eq-s-tomate-blau":[86.781,1.154],"eq-s-teller-tanzt":[88.234,1.122],"eq-s-stuhl-lacht":[89.657,1.093],"eq-s-sofa-fliegt":[91.049,1.193],"eq-s-loeffel-schlaeft":[92.542,1.137],"sb-der-hund-ist-im-auto":[93.979,1.357],"sb-der-hund-ist-am-auto":[95.636,1.428],"sb-die-maus-ist-im-auto":[97.364,1.389],"sb-mia-ist-im-bett":[99.053,1.115],"sb-mia-ist-am-bett":[100.468,1.169],"sb-die-maus-ist-in-der-mauer":[101.937,1.592],"sb-die-maus-ist-an-der-mauer":[103.829,1.495],"sb-der-igel-ist-in-der-mauer":[105.624,1.482],"sb-der-igel-ist-an-der-birne":[107.406,1.561],"sb-der-igel-ist-in-der-birne":[109.267,1.436],"sb-die-maus-ist-an-der-birne":[111.003,1.491],"sb-der-loewe-ist-am-laden":[112.794,1.627],"sb-der-loewe-ist-im-laden":[114.721,1.387],"sb-der-tiger-ist-am-laden":[116.409,1.551],"sb-der-loewe-ist-auf-dem-sofa":[118.259,1.635],"sb-der-loewe-ist-unter-dem-sofa":[120.194,1.643],"sb-das-lama-ist-auf-dem-sofa":[122.137,1.728],"sb-mia-ist-auf-der-schaukel":[124.165,1.523],"sb-mia-ist-unter-der-schaukel":[125.988,1.607],"sb-mil-ist-auf-der-schaukel":[127.895,1.479],"sb-der-ball-ist-auf-dem-dach":[129.674,1.458],"sb-der-ball-ist-unter-dem-dach":[131.432,1.538],"sb-der-hut-ist-auf-dem-dach":[133.27,1.387],"sb-mil-ist-auf-der-leiter":[134.957,1.337],"sb-mil-ist-unter-der-leiter":[136.594,1.584],"sb-max-ist-auf-der-leiter":[138.478,1.43],"sb-der-elefant-ist-auf-dem-bett":[140.208,1.686],"sb-der-elefant-ist-unter-dem-bett":[142.195,1.841],"sb-der-tiger-ist-auf-dem-bett":[144.336,1.551],"sb-der-tiger-ist-am-tisch":[146.187,1.489],"sb-der-tiger-ist-auf-dem-tisch":[147.976,1.559],"sb-der-elefant-ist-am-tisch":[149.834,1.506],"sb-die-ente-ist-im-auto":[151.64,1.47],"sb-die-ente-ist-am-auto":[153.411,1.589],"sb-max-ist-im-auto":[155.299,1.2],"sb-die-tomate-ist-auf-dem-hut":[156.799,1.747],"sb-die-tomate-ist-unter-dem-hut":[158.846,1.78],"sb-der-apfel-ist-auf-dem-hut":[160.926,1.493]}}/*END*/;
for (const f in PACKS) for (const k in PACKS[f]) SPRITE[k] = [f, ...PACKS[f][k]];
for (const k in SPRITE) CLIPS.delete(k);
// The word alone (no article), for the listening and moving games.
const NOUN_IDS = new Set(["tafel", "auto", "elefant", "turm", "bett", "telefon", "tor", "tinte", "tiger", "topf", "teller", "tomate", "tee", "treppe", "ente", "tulpe", "licht", "becher", "broetchen", "kirche", "maedchen", "buch", "dach", "bauch", "kuchen", "koch", "drache", "fuchs", "dachs", "ochse", "stern", "stuhl", "stiefel", "stift", "spinne", "spiegel", "spaten", "spatz", "tanne", "tasse", "tisch", "tuer", "hut", "schal", "schuh", "schlitten", "schokolade", "schneemann", "tasche", "flasche", "geschenk", "fisch", "frosch", "sonne", "sofa", "socke", "suppe", "maus", "mann", "mond", "mauer", "wurm", "mama", "messer", "mantel", "murmel", "mund", "milch", "ameise", "muschel", "eimer", "helm", "ampel",
  "igel", "taxi", "insel", "indianer", "kiste", "birne", "brille", "radio", "teppich", "pinsel", "lineal", "polizist", "iglu",
  "laden", "limonade", "lupe", "lehrerin", "loewe", "lama", "leiter", "lampe", "loeffel", "ball", "seil", "blume", "salami", "bleistift", "schaukel",
  "apfel", "affe", "ast", "arm", "dackel", "hand", "lamm", "arzt", "gras", "banane"]);
const N = (w) => w.stk ? stickerSay(w.stk) : ({ key: NOUN_IDS.has(w.id) && norm(w.noun) === w.id ? "n-" + w.id : null, text: w.noun });
// Max says each of these words twice over: [the right article, his favourite mistake].
// (Not Arzt: Max's voice model can't say it, every take came out as "der A".)
const MAX_CLAIMS = { apfel: ["der", "die"], affe: ["der", "das"], ast: ["der", "die"], arm: ["der", "das"], dackel: ["der", "die"], hand: ["die", "der"],
  lamm: ["das", "die"], gras: ["das", "der"], banane: ["die", "das"], maus: ["die", "der"], mann: ["der", "die"], mond: ["der", "das"], mauer: ["die", "der"], wurm: ["der", "die"], mama: ["die", "der"], messer: ["das", "der"], mantel: ["der", "die"],
  murmel: ["die", "der"], mund: ["der", "die"], milch: ["die", "das"], ameise: ["die", "der"], muschel: ["die", "das"], eimer: ["der", "die"], helm: ["der", "das"], ampel: ["die", "der"],
  igel: ["der", "die"], taxi: ["das", "der"], insel: ["die", "das"], indianer: ["der", "die"], kiste: ["die", "der"], birne: ["die", "das"], brille: ["die", "der"],
  radio: ["das", "die"], teppich: ["der", "das"], pinsel: ["der", "die"], lineal: ["das", "der"], polizist: ["der", "das"], iglu: ["das", "die"],
  laden: ["der", "das"], limonade: ["die", "der"], lupe: ["die", "das"], lehrerin: ["die", "der"], loewe: ["der", "die"], lama: ["das", "die"], leiter: ["die", "der"],
  lampe: ["die", "das"], loeffel: ["der", "die"], ball: ["der", "das"], seil: ["das", "der"], blume: ["die", "der"], salami: ["die", "das"], bleistift: ["der", "die"], schaukel: ["die", "der"] };
// Lines written but not recorded yet: they are said by the device's German voice until their recordings are added
// (then the key comes out of this list). Keeps the app from asking for files that are not there.
const PENDING = new Set([]);
const maxSays = (w, a) => ({ key: "x-max-" + w.id + "-" + a, text: a + " " + w.noun });
// Words recorded later carry rec: true (their w-/s- clips ship in audio/).
const builtIn = (w) => DEFAULT_ART[w.id] === w.article && norm(w.noun) === w.id;
function registerClips() {
  for (const id of NOUN_IDS) CLIPS.add("n-" + id);
  for (const w of X_WORDS) CLIPS.add("w-" + w.id);
  for (const id in MAX_CLAIMS) for (const a of MAX_CLAIMS[id]) CLIPS.add("x-max-" + id + "-" + a);
  for (const id of DEN_IDS) CLIPS.add("st-den-" + id);
  for (const k in SENT_T) CLIPS.add(sentFile(k));
  for (const t of STICKER_SETS) for (const i of t.items) CLIPS.add("stk-" + t.id + "-" + i[0]);
  for (const w of [...state.words, ...state.bank, ...M_WORDS, ...I_WORDS, ...L_WORDS]) if (w.rec) { CLIPS.add("w-" + w.id); for (const a of ARTS) CLIPS.add("q-" + w.id + "-" + a); }
  for (const st of state.stories) if (st.sprite) { CLIPS.add(st.sprite.file); for (const k in st.sprite.map) SPRITE[k] = [st.sprite.file, ...st.sprite.map[k]]; }
  for (const f in PACKS) CLIPS.add(f);
  for (const k in SPRITE) CLIPS.delete(k);   // packed clips play as slices of their file
  for (const k of PENDING) CLIPS.delete(k);
  const add = (k) => { if (k && !SPRITE[k]) CLIPS.add(k); };
  for (const st of state.stories) add(st.titleAudio);
  for (const st of state.stories) for (const pg of st.pages) { add(pg.audio); add(pg.q && pg.q.audio); for (const l of pg.lines || (pg.kid ? [pg.kid] : [])) add(l.audio); add(pg.find && pg.find.audio); }
}
const W = (w) => w.stk ? stickerSay(w.stk) : ({ key: builtIn(w) || w.rec ? "w-" + w.id : null, text: w.article + " " + w.noun });
// The grown-up's answer in "Stimmt das?", said as a question (all three articles recorded the same way,
// so the tone never gives away whether it is right).
const Qs = (w, a) => ({ key: builtIn(w) || w.rec ? "q-" + w.id + "-" + a : null, text: a + " " + w.noun + "?" });

let actx = null;
function ctx() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { actx = null; } }
  if (actx && actx.state !== "running" && actx.state !== "closed") { try { actx.resume(); } catch {} }   // iPad: "suspended" or "interrupted"
  return actx;
}
// iPad: "playback" keeps Mila loud on the main speaker (and not muted by silent mode); "play-and-record" only while recording.
function audioMode(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {} }
// Clips load a few at a time in the background; the one Mila needs right now jumps the queue.
// (Safari decodes one clip after another, so loading all ~200 at once made the first words wait and go silent.)
const buffers = new Map(), waiting = new Map(), loadQueue = [];
let loadsActive = 0, loadGen = 0;
// Mila's clips load three ways, so they also play inside the iPad app (Capacitor serves .mp3 files differently from a web server):
// fetch, then XMLHttpRequest (both decoded for Web Audio), and if both fail say() plays the file with a plain <audio> element.
const clipURL = (key) => "audio/" + key + ".mp3?v=" + AUDIO_V;
const clipStat = { ok: 0, fail: 0, el: 0, err: "" };
function xhrClip(url) {
  return new Promise((res, rej) => {
    const x = new XMLHttpRequest();
    x.open("GET", url); x.responseType = "arraybuffer";
    x.onload = () => ((x.status === 200 || x.status === 0) && x.response && x.response.byteLength ? res(x.response) : rej(new Error("xhr " + x.status)));
    x.onerror = () => rej(new Error("xhr failed"));
    x.send();
  });
}
function fetchClip(key) {
  const c = ctx(); if (!c) return Promise.resolve(null);
  const url = clipURL(key);
  // an iPad whose sound engine got stuck can leave decoding hanging for ever: give up after 10 s
  const decode = (b) => Promise.race([new Promise((res, rej) => { const pr = c.decodeAudioData(b, res, rej); if (pr && pr.catch) pr.catch(rej); }),
    sleep(10000).then(() => { throw new Error("decode timeout"); })]);
  return fetch(url)
    .then(r => { if (!r.ok && r.status !== 0) throw new Error("fetch " + r.status); return r.arrayBuffer(); })   // the app's files come with status 0
    .then(b => { if (!b || !b.byteLength) throw new Error("fetch empty"); return decode(b); })
    .catch(e1 => xhrClip(url).then(decode).catch(e2 => { throw new Error((e1 && e1.message || e1) + " / " + (e2 && e2.message || e2)); }))
    .then(buf => { clipStat.ok++; return buf; }, e => { clipStat.fail++; clipStat.err = key + ": " + (e && e.message || e); return null; });
}
// Last resort before the iPad voice: play the recording with an <audio> element.
function playElement(key, my) {
  return new Promise((resolve) => {
    let a, started = false, done = false;
    try { a = new Audio(clipURL(key)); } catch { return resolve(false); }
    const fin = (ok) => { if (done) return; done = true; talking(false); resolve(ok); };
    a.onended = () => fin(true);
    a.onerror = () => fin(started);
    current = { stop: () => { try { a.pause(); } catch {} fin(true); } };
    talking(true);
    const pr = a.play();
    if (pr && pr.then) pr.then(() => { started = true; clipStat.el++; }, () => fin(false)); else started = true;
    setTimeout(() => { if (!started) fin(false); }, 4000);
  });
}
function startLoad(key) {
  const resolve = waiting.get(key); if (!resolve) return;
  waiting.delete(key);
  const i = loadQueue.indexOf(key); if (i >= 0) loadQueue.splice(i, 1);
  loadsActive++;
  const gen = loadGen;
  fetchClip(key).then(buf => {
    if (!buf) buffers.delete(key);   // failed: the next time it is needed it loads again instead of staying silent
    resolve(buf); if (gen === loadGen) { loadsActive--; pumpLoads(); }
  });
}
function pumpLoads() { while (loadsActive < 3 && loadQueue.length) startLoad(loadQueue[0]); }
function loadClip(key, urgent = false) {
  if (!buffers.has(key)) {
    buffers.set(key, new Promise(r => waiting.set(key, r)));
    loadQueue.push(key);
  }
  if (urgent) startLoad(key); else pumpLoads();
  return buffers.get(key);
}
let unlocked = false;
// Why sound could stop until the app was restarted, and what brings it back:
// - After the iPad was locked or the app was in the background, iOS can leave the sound engine "interrupted": wake it,
//   and if it is still stuck a moment later, start a fresh one.
// - Sometimes it says "running" but its clock has stopped (after a call, Siri, headphones, or the microphone): nothing
//   plays and nothing reports an error. A watchdog notices the stopped clock and starts a fresh engine.
// - After the microphone, iOS switches the sound to call mode and back; the old engine can stay silent. The next tap
//   after a recording starts a fresh engine (a tap, so iOS lets it play straight away).
// Clips that were already decoded keep working in the new engine, so nothing has to load again.
let reviving = null, soundSuspect = false;
const soundStat = { fresh: 0, why: "" };
function freshContext(why) {
  const old = actx; actx = null;
  try { old && old.close(); } catch {}
  soundStat.fresh++; soundStat.why = why;
  loadsActive = 0; loadGen++;               // loads still waiting on the old engine are started again
  for (const k of [...waiting.keys()]) { buffers.delete(k); waiting.delete(k); }
  loadQueue.length = 0;
  const c = ctx(); if (!c) return;
  try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch {}
  CLIPS.forEach(k => { if (!/^s?sp-/.test(k)) loadClip(k); });   // only the ones not decoded yet actually load
}
function reviveAudio() {
  if (!actx || actx.state === "running" || actx.state === "closed") return Promise.resolve();
  if (reviving) return reviving;
  const old = actx;
  try { old.resume(); } catch {}
  reviving = sleep(300).then(() => {
    reviving = null;
    if (actx !== old || old.state === "running") return;
    freshContext("stuck after a pause");
  });
  return reviving;
}
let hiddenAt = 0;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (!micStream) audioMode("playback");
  if (hiddenAt && Date.now() - hiddenAt > 30000) soundSuspect = true;   // away a while: the next tap starts a fresh engine
  reviveAudio();
});
// The watchdog: an engine that says "running" while its clock stands still is silent.
let wdCtx = null, wdT = 0, wdW = 0;
setInterval(() => {
  if (document.hidden || !actx || !unlocked || micStream) { wdCtx = null; return; }
  const t = actx.currentTime, w = performance.now() / 1000;
  if (wdCtx === actx && actx.state === "running" && w - wdW > 1.5 && t - wdT < 0.05) { wdCtx = null; freshContext("clock stopped"); return; }
  if (actx.state !== "running" && actx.state !== "closed") { try { actx.resume(); } catch {} }
  wdCtx = actx; wdT = t; wdW = w;
}, 2000);
window.addEventListener("pageshow", () => reviveAudio());
function unlockAudio() {
  if (!micStream) audioMode("playback");
  if (unlocked && soundSuspect && !micStream && !listening) { soundSuspect = false; freshContext("after the microphone or a pause"); return; }
  if (unlocked) { reviveAudio(); return; }
  const c = ctx(); if (!c) return;
  unlocked = true;
  try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch {}
  CLIPS.forEach(k => { if (!/^s?sp-/.test(k)) loadClip(k); });   // sentence and story files load when they are needed
}
for (const ev of ["pointerdown", "touchend", "click", "keydown"]) document.addEventListener(ev, unlockAudio, { capture: true });
let current = null;
function stopAudio() { talkers = 0; document.body.classList.remove("talking"); try { current && current.stop(); } catch {} current = null; try { window.speechSynthesis && speechSynthesis.cancel(); } catch {} }
let talkers = 0;
function talking(on) { talkers = Math.max(0, talkers + (on ? 1 : -1)); document.body.classList.toggle("talking", talkers > 0); }
function playBuffer(buf, from = 0, dur = null) {
  return new Promise((resolve) => {
    const c = ctx(); if (!c) return resolve();
    const s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination);
    let done = false; const fin = () => { if (!done) { done = true; talking(false); resolve(); } };
    const len = dur == null ? buf.duration - from : dur;
    talking(true); s.onended = fin; current = s; s.start(0, from, len);
    setTimeout(fin, len * 1000 + 300);
  });
}
let sayToken = 0;
// parts: strings (spoken by the iPad voice) or {key, text} (recorded clip, else the text)
async function say(parts, rate = 0.82) {
  const my = ++sayToken;
  stopAudio();
  if (actx && actx.state !== "running") await reviveAudio();
  for (const p of (Array.isArray(parts) ? parts : [parts]).filter(Boolean)) {
    if (my !== sayToken) return;
    let { key, text, from, dur } = typeof p === "string" ? { key: null, text: p } : p;
    if (key && SPRITE[key] && from == null) [key, from, dur] = SPRITE[key];
    let buf = null;
    if (key && CLIPS.has(key)) buf = await Promise.race([loadClip(key, true), sleep(8000).then(() => null)]);
    if (my !== sayToken) return;
    if (buf) { await playBuffer(buf, from || 0, dur == null ? null : dur); continue; }
    if (key && CLIPS.has(key) && from == null && await playElement(key, my)) continue;   // a slice of a shared file never plays whole
    if (my !== sayToken) return;
    if (text) await tts(text, rate, my);
  }
}

/* iPad German voice (used for words without a recording) */
const LS_VOICE = "derdiedas.voice";
const NOVELTY = /grandma|grandpa|rocko|shelley|sandy|reed|flo|eddy|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox/i;
let deVoice = null, voiceStatus = "unknown";         // unknown | ok | none
const hasTTS = "speechSynthesis" in window;
const allVoices = () => { try { return speechSynthesis.getVoices() || []; } catch { return []; } };
function germanVoices() {
  const score = (v) => (/^de[-_]DE/i.test(v.lang) ? 4 : 0) + (/premium|enhanced|erweitert/i.test(v.name) ? 3 : 0)
    + (/anna|helena|petra|markus|yannick|martin|google/i.test(v.name) ? 2 : 0) + (NOVELTY.test(v.name) ? -6 : 0) + (v.localService ? 1 : 0);
  return allVoices().filter(v => /^de([-_]|$)/i.test(v.lang)).sort((a, b) => score(b) - score(a));
}
function pickVoice() {
  if (!hasTTS) { voiceStatus = "none"; return; }
  const vs = allVoices(), de = germanVoices();
  let want = ""; try { want = localStorage.getItem(LS_VOICE) || ""; } catch {}
  deVoice = (want && de.find(v => v.voiceURI === want)) || de[0] || null;
  const before = voiceStatus;
  voiceStatus = deVoice ? "ok" : (vs.length ? "none" : "unknown");
  if (before !== voiceStatus) { renderVoiceWarn(); if (grownOpen && gateOk) renderGrown(); }
}
function waitForVoices(ms = 1200) {
  return new Promise((resolve) => {
    if (allVoices().length) return resolve();
    const t0 = Date.now();
    const iv = setInterval(() => { if (allVoices().length || Date.now() - t0 > ms) { clearInterval(iv); resolve(); } }, 100);
  });
}
function tts(text, rate, my) {
  return new Promise((resolve) => {
    if (!hasTTS) return resolve();
    let finished = false;
    talking(true);
    const done = () => { if (!finished) { finished = true; talking(false); resolve(); } };
    setTimeout(done, 2500 + text.length * 120);   // never leave the game waiting on speech
    (deVoice ? Promise.resolve() : waitForVoices()).then(() => {
      if (my !== sayToken) return done();
      if (!deVoice) pickVoice();
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = deVoice ? deVoice.lang : "de-DE";
        if (deVoice) u.voice = deVoice;
        u.rate = rate; u.pitch = 1.05;
        u.onend = done; u.onerror = done;
        setTimeout(() => { if (my === sayToken) speechSynthesis.speak(u); else done(); }, 60);
      } catch { done(); }
    });
  });
}
// Only warn when a word actually needs the iPad voice.
function renderVoiceWarn() { $("voiceWarn").hidden = !(voiceStatus === "none" && state.words.some(w => !W(w).key)); }

/* little sound effects */
function tone(freqs, type = "sine", len = 0.14, gap = 0.1, vol = 0.18) {
  const c = ctx(); if (!c) return;
  try {
    freqs.forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * gap;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + 0.02);
    });
  } catch {}
}
const chime = () => tone([660, 880, 1320], "triangle", 0.22, 0.09);
const boop  = () => tone([220, 180], "sine", 0.18, 0.12, 0.14);
const pop   = () => tone([520, 780], "triangle", 0.1, 0.06, 0.12);
const fanfare = () => tone([523, 659, 784, 1047, 1319], "triangle", 0.24, 0.1, 0.16);
// A sliding blip: "nom nom" when a friend eats the picture (down), "ptui" when it spits one back (up).
function slide(from, to, len, delays, type = "sine", vol = 0.18) {
  const c = ctx(); if (!c) return;
  try {
    delays.forEach((d) => {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + d;
      o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.02);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + 0.04);
    });
  } catch {}
}
const nom = () => slide(520, 230, 0.11, [0, 0.19]);
const ptui = () => slide(240, 900, 0.09, [0], "triangle", 0.14);

/* ---------- motion helpers ---------- */
function bump(el) { if (!el || RM()) return; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
function sparkle(el, n = 14) {
  if (!el || RM()) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const css = getComputedStyle(document.documentElement);
  const cols = ["--star", "--pink", "--grape"].map(v => css.getPropertyValue(v).trim());
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "spark"; s.textContent = pick(["✦", "★", "✧", "●"]); s.style.color = pick(cols);
    s.style.left = cx + "px"; s.style.top = cy + "px";
    document.body.appendChild(s);
    const ang = (Math.PI * 2 * i) / n + Math.random() * .5, dist = 70 + Math.random() * Math.max(r.width, r.height) * .45;
    s.animate([{ transform: "translate(0,0) scale(.4)", opacity: 1 },
      { transform: "translate(" + Math.cos(ang) * dist + "px," + Math.sin(ang) * dist + "px) scale(1.2) rotate(" + (Math.random() * 180 - 90) + "deg)", opacity: 0 }],
      { duration: 700 + Math.random() * 400, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => s.remove();
  }
}
// The picture flies into the chosen button/house, like moving into its house.
function flyTo(from, to) {
  if (RM() || !from || !to || !from.animate) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const f = from.cloneNode(true);
  f.removeAttribute("id"); f.hidden = false; f.classList.add("flyer");
  Object.assign(f.style, { left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px", margin: 0 });
  document.body.appendChild(f);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const s = Math.min(b.height / a.height, .4);
  f.animate([
    { transform: "translate(0,0) scale(1) rotate(0)", opacity: 1 },
    { transform: "translate(" + dx * .5 + "px," + (dy * .5 - 80) + "px) scale(" + (s + .25) + ") rotate(-12deg)", opacity: 1, offset: .55 },
    { transform: "translate(" + dx + "px," + dy + "px) scale(" + s + ") rotate(0)", opacity: 0 }
  ], { duration: 780, easing: "cubic-bezier(.3,.1,.3,1)" }).onfinish = () => {
    f.remove();
    to.animate([{ transform: "scale(1)" }, { transform: "scale(1.14)" }, { transform: "scale(1)" }], { duration: 300 });
    sparkle(to, 10);
  };
}
function confettiShape(c2, kind, s) {
  c2.beginPath();
  if (kind === "konfetti-regenbogen") { c2.arc(0, 0, s * .32, 0, Math.PI * 2); }
  else if (kind === "konfetti-halloween") {
    const h = s * .5;
    if (c2.fillStyle === "#ff8a1f") { c2.ellipse(0, 0, h * .9, h * .75, 0, 0, Math.PI * 2); c2.fill(); c2.fillStyle = "#3E8E3A"; c2.beginPath(); c2.rect(-h * .1, -h * .95, h * .2, h * .3); }
    else {
      c2.moveTo(0, -h * .35); c2.quadraticCurveTo(h * .5, -h * .8, h * 1.3, -h * .45);
      c2.quadraticCurveTo(h * .95, -h * .2, h * 1.05, h * .2); c2.quadraticCurveTo(h * .75, 0, h * .55, h * .3);
      c2.quadraticCurveTo(h * .35, h * .05, 0, h * .45); c2.quadraticCurveTo(-h * .35, h * .05, -h * .55, h * .3);
      c2.quadraticCurveTo(-h * .75, 0, -h * 1.05, h * .2); c2.quadraticCurveTo(-h * .95, -h * .2, -h * 1.3, -h * .45);
      c2.quadraticCurveTo(-h * .5, -h * .8, 0, -h * .35);
    }
  } else if (kind === "konfetti-schnee") {
    c2.strokeStyle = c2.fillStyle; c2.lineWidth = Math.max(1.5, s * .1); c2.lineCap = "round";
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, r = s * .5; c2.moveTo(0, 0); c2.lineTo(Math.cos(a) * r, Math.sin(a) * r); c2.moveTo(Math.cos(a) * r * .55, Math.sin(a) * r * .55); c2.lineTo(Math.cos(a + .5) * r * .78, Math.sin(a + .5) * r * .78); }
    c2.stroke(); return;
  } else if (kind === "konfetti-sterne") {
    for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .22 : s * .5, a = -Math.PI / 2 + i * Math.PI / 5; c2.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  } else {
    const h = s * .5; c2.moveTo(0, h * .7);
    c2.bezierCurveTo(-h * 1.3, -h * .2, -h * .5, -h * 1.1, 0, -h * .35);
    c2.bezierCurveTo(h * .5, -h * 1.1, h * 1.3, -h * .2, 0, h * .7);
  }
  c2.closePath(); c2.fill();
}
function confetti() {
  if (RM()) return;
  const cv = $("confetti"), c2 = cv.getContext("2d");
  cv.hidden = false;
  const dpr = window.devicePixelRatio || 1;
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; c2.setTransform(dpr, 0, 0, dpr, 0, 0);
  const css = getComputedStyle(document.documentElement);
  const kind = state.progress.konfetti || "";
  const cols = kind === "konfetti-sterne" ? ["#FFD43B", "#FFB800", "#FFF3A0", "#FF9F1C"] : kind === "konfetti-herzen" ? ["#FF5C8A", "#FF8CC2", "#E2355F", "#FFB3D6"]
    : kind === "konfetti-halloween" ? ["#FF8A1F", "#FF8A1F", "#7B4BC0", "#2A1838"]
    : kind === "konfetti-schnee" ? ["#FFFFFF", "#DDEEFF", "#9FCBF5", "#FFFFFF", "#D9343A"]
    : kind === "konfetti-regenbogen" ? ["#FF4D4D", "#FF9F1C", "#FFD43B", "#4CC66B", "#3FA7F5", "#9B5DE5"]
    : ["--pink", "--grape", "--star", "--der", "--das"].map(v => css.getPropertyValue(v).trim());
  const ps = Array.from({ length: 140 }, () => ({
    x: innerWidth / 2 + (Math.random() - .5) * 160, y: innerHeight * .38,
    vx: (Math.random() - .5) * 15, vy: -Math.random() * 15 - 4, r: Math.random() * Math.PI,
    vr: (Math.random() - .5) * .3, s: 8 + Math.random() * 9, c: pick(cols), round: Math.random() < .35 }));
  const t0 = performance.now();
  (function frame(t) {
    c2.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of ps) {
      p.vy += .33; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      c2.save(); c2.translate(p.x, p.y); c2.rotate(p.r); c2.fillStyle = p.c;
      if (kind) { confettiShape(c2, kind, p.s * 1.3); }
      else if (p.round) { c2.beginPath(); c2.arc(0, 0, p.s / 2.4, 0, Math.PI * 2); c2.fill(); } else c2.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      c2.restore();
    }
    if (t - t0 < 2800) requestAnimationFrame(frame); else { c2.clearRect(0, 0, innerWidth, innerHeight); cv.hidden = true; }
  })(t0);
}

/* ---------- screens ---------- */
const SCREENS = ["home", "wkScreen", "eqScreen", "warm", "play", "quiz", "done", "bookScreen", "memory", "bubbles", "milaScreen", "judge", "cgame", "shelf", "story", "gardenScreen", "sent", "write", "laut", "laden", "xmTreeScreen", "xmAdvScreen", "schScreen", "detScreen", "zooScreen", "echoScreen", "karteScreen", "mybookScreen", "sbScreen", "silScreen", "roomScreen"];
function show(name) {
  clearFix();
  for (const s of SCREENS) { const el = $(s), on = s === name; if (on && el.hidden && !RM()) restart(el, "m-in"); el.hidden = !on; }
}
let S = null, Q = null, M = null, J = null, ST = null, WU = null, G = null, T = null, L = null, B = null, SL = null, SB = null, SY = null, DT = null, H = null, ZO = null, EC = null, MB = null;
let lastActivity = "practice";
const busy = () => !!(S || Q || M || J || ST || WU || G || T || L || B || SL || SB || SY || DT || H || ZO || EC || MB || RD || WK || EQ);

/* ---------- home ---------- */
function renderStars() {
  for (const id of ["starsHome", "starsPlay", "starsQuiz", "starsBook"]) $(id).textContent = state.progress.stars;
  document.querySelectorAll(".starsN").forEach(el => el.textContent = state.progress.stars);
}
function renderHome() {
  renderStars(); applyFarbe();
  const ready = state.wordsLoaded && state.words.length > 0;
  $("playBtn").disabled = !ready;
  $("quizBtn").disabled = !(ready && state.words.length >= 3);
  $("quizDue").hidden = !quizDue();
  $("memBtn").disabled = $("judgeBtn").disabled = !(ready && state.words.length >= 3);
  $("bubbleBtn").disabled = !(ready && bubbleWords().length >= 6);
  $("sentBtn").disabled = !state.wordsLoaded;
  $("hearBtn").disabled = !(ready && state.words.length >= 3);
  $("maxBtn").disabled = gameWords("max").length < 3;
  $("gardenDue").hidden = !(gardenCount() > state.progress.gardenSeen || unseenStickers().length);
  renderMilaHome(); renderToday();
  const latest = state.stories[state.stories.length - 1];
  $("storyDue").hidden = !latest || state.stories.every(storyDone);
  registerClips();
  $("bookCount").textContent = state.progress.stickers.length;
  const nextStk = nextStickerId(), full = !nextStk;
  const have = full ? perSticker() : Math.min(perSticker(), state.progress.points - (state.progress.pointsUsed || 0));
  const pNext = Math.max(0, Math.min(1, have / perSticker()));
  $("gift").innerHTML = nextStk ? '<img src="img/stk-' + nextStk + '.webp" alt="" style="filter:grayscale(' + (1 - pNext).toFixed(2) + ');opacity:' + (0.45 + 0.55 * pNext).toFixed(2) + '">' : "★";
  $("slots").innerHTML = '<span><span class="meter"><span class="fill" style="width:' + Math.round(have / perSticker() * 100) + '%"></span></span><span class="mcount"><b>' + have + "</b> / " + perSticker() + ' ★</span></span><span class="ns on">★</span>';
  for (const a of ARTS) {
    const box = $("rooms-" + a);
    const ws = state.words.filter(w => w.article === a);
    if (!state.wordsLoaded) { box.innerHTML = '<div class="empty">…</div>'; continue; }
    box.innerHTML = ws.map(w => {
      const m = prog(w.id).box >= MASTERED;
      return '<button class="w ' + (m ? "mastered" : "learning") + '" data-id="' + esc(w.id) + '" aria-label="' + esc(w.article + " " + w.noun) + '">' + faceHTML(w) + "</button>";
    }).join("");
  }
  for (const a of ARTS) {
    const ws = state.words.filter(w => w.article === a), m = ws.filter(w => prog(w.id).box >= MASTERED).length;
    $("ring-" + a).style.setProperty("--pct", ws.length ? Math.round(m / ws.length * 100) : 0);
    $("cnt-" + a).textContent = ws.length ? m + "/" + ws.length : "";
    $("ring-" + a).classList.toggle("full", ws.length > 0 && m === ws.length);
  }
  renderVoiceWarn();
  $("xmAdvBtn").hidden = $("xmTreeBtn").hidden = !XM_SEASON;
  $("advDue").hidden = !advDue();
  renderDoors();
  setTimeout(celebrateStarred, 500);
  setTimeout(xmAuto, 1200);
}
// A word just earned its star: it lights up in its circle's room; a circle whose words all have stars gets confetti.
function celebrateStarred() {
  if (busy() || $("home").hidden || !state.wordsLoaded || grownOpen) return;
  const pr = state.progress, mastered = state.words.filter(w => prog(w.id).box >= MASTERED);
  if (!Array.isArray(pr.starred)) { pr.starred = mastered.map(w => w.id); saveProgress(); return; }   // first time: no fuss about old stars
  const fresh = mastered.filter(w => !pr.starred.includes(w.id));
  if (!fresh.length) return;
  pr.starred = [...pr.starred, ...fresh.map(w => w.id)].slice(-300); saveProgress();
  fresh.slice(0, 4).forEach((w, k) => setTimeout(() => {
    const tile = document.querySelector('#rooms-' + w.article + ' .w[data-id="' + w.id + '"]');
    if (tile && tile.offsetParent) { restart(tile, "newstar"); sparkle(tile, 12); }
    else sparkle(document.querySelector('.house[data-a="' + w.article + '"] .house-img'), 10);
  }, k * 500));
  chime();
  const full = ARTS.filter(a => fresh.some(w => w.article === a) && state.words.filter(w => w.article === a).every(w => prog(w.id).box >= MASTERED));
  if (full.length) { setTimeout(() => { fanfare(); confetti(); full.forEach(a => sparkle(document.querySelector('.house[data-a="' + a + '"] .house-img'), 16)); }, 900); }
  say([C(pick(PRAISE)), ...fresh.slice(0, 3).map(w => W(w))]);
}
$("houses").addEventListener("click", (e) => {
  const top = e.target.closest("[data-say]");
  if (top) { say([C("a-" + top.dataset.say)]); bump(top.querySelector(".house-img")); sparkle(top, 8); return; }
  const b = e.target.closest(".w");
  if (!b) return;
  const w = state.words.find(x => x.id === b.dataset.id);
  if (w) { say([W(w)]); bump(b); }
});

/* ---------- practice round ---------- */
// Words leaving this week's list move to the bank, so they keep coming back for review.
function archiveWords(oldWords) {
  const current = new Set(state.words.map(w => w.id));
  const keep = state.bank.filter(w => !current.has(w.id) && !oldWords.some(o => o.id === w.id));
  state.bank = normalizeWords([...keep, ...oldWords.filter(w => !current.has(w.id))]);
}
// Older words for this round: the ones she struggled with always come back; words she knows only when due.
function reviewWords(max) {
  const t = today();
  const weakness = (w) => { const p = prog(w.id), q = p.q || {}; return (needsPractice(w) ? 100 : 0) + (q.w || 0) * 5 + (p.wrong || 0) * 2 - (p.box || 0) * 3; };
  const cand = state.bank.filter(w => needsPractice(w) || (prog(w.id).box || 0) < MASTERED || !prog(w.id).due || prog(w.id).due <= t);
  return shuffle(cand).sort((a, b) => weakness(b) - weakness(a)).slice(0, max);
}
const allWords = () => [...state.words, ...state.bank];
// Every game: this week's words she hasn't learned yet (the tricky ones always come along), plus the older words she
// struggled with most. Learned words stay away until their check is due; only when there are too few other words do
// they fill up the game, the ones due soonest first. ok() limits it to words a game can use (e.g. ones with a recording).
function mixWords(n, older = 2, ok = () => true) {
  const work = trickyFirst(state.words.filter(w => ok(w) && needsWork(w)), n), old = reviewWords(99).filter(ok);
  const nOld = Math.min(old.length, Math.max(older, n - work.length));
  const pick = [...work.slice(0, n - nOld), ...old.slice(0, nOld)];
  if (pick.length < n) pick.push(...knownSoonest(allWords().filter(w => ok(w) && !pick.includes(w))).slice(0, n - pick.length));
  return shuffle(pick);
}
const knownSoonest = (ws) => shuffle(ws).sort((a, b) => (prog(a.id).due || "").localeCompare(prog(b.id).due || ""));
function startSession(only) {
  if (Array.isArray(only) && only.length) {
    // grown-ups' "Practise these now": just the tricky words (topped up to 3 with others)
    const extra = shuffle(state.words.filter(w => !only.includes(w))).slice(0, Math.max(0, 3 - only.length));
    const words = shuffle([...only, ...extra]).slice(0, 12);
    S = { words, queue: words.map(w => w.id), done: {}, graded: {}, misses: {}, earned: 0, card: null };
    renderStars(); show("play"); nextCard(); return;
  }
  if (!state.words.length) return;
  // the words she hasn't learned yet (tricky ones and those she is closest to forgetting first), then older words;
  // words she has learned only come back when their check is due, or to fill a round up to 4
  const pool = shuffle(state.words.filter(needsWork)).map(w => ({ w, p: prog(w.id) }));
  pool.sort((a, b) => ((needsPractice(b.w) ? 1 : 0) - (needsPractice(a.w) ? 1 : 0)) || ((a.p.box || 0) - (b.p.box || 0)));
  const len = Math.max(3, Number(state.settings.sessionLength) || 8);
  const review = reviewWords(Math.min(REVIEW_SLOTS, Math.max(0, len - 3)));
  const n = Math.min(len - review.length, pool.length);
  const pickd = [...pool.slice(0, n).map(x => x.w), ...review];
  if (pickd.length < 4) pickd.push(...knownSoonest(state.words.filter(w => !pickd.includes(w))).slice(0, 4 - pickd.length));
  const words = shuffle(pickd);
  S = { words, queue: words.map(w => w.id), done: {}, graded: {}, misses: {}, earned: 0, card: null };
  renderStars();
  show("play");
  nextCard();
}
function renderDots() {
  const cur = S.card && S.card.w.id;
  $("dots").innerHTML = S.words.map(w => '<span class="dot ' + (S.done[w.id] ? w.article : "") + (w.id === cur ? " now" : "") + '"></span>').join("");
}
function restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function nextCard() {
  while (S.queue.length && !S.words.find(w => w.id === S.queue[0])) S.queue.shift();
  if (!S.queue.length) return finishSession();
  const id = S.queue.shift();
  const w = S.words.find(x => x.id === id);
  // smart (Neon round 2): Mila says the article only while the word is new; after that she says just the word
  const sf = state.settings.sayFirst, bx = prog(w.id).box || 0;
  const hinted = sf === "smart" ? bx === 0 : sf !== "new" || bx < MASTERED;
  S.card = { w, attempts: 0, locked: false, hinted, listening: true };
  setPicture($("cardPic"), $("emoji"), w);
  preload(S.words.find(x => x.id === S.queue[0]));
  $("caption").className = "caption"; $("caption").innerHTML = "";
  $("card").className = "card"; restart($("card"), "enter");
  $("yay").hidden = true;
  document.querySelectorAll(".choice").forEach(b => { b.disabled = false; b.className = "choice orb " + b.dataset.a; });
  $("choices").hidden = false; restart($("choices"), "enter");
  $("repeat").hidden = true;
  renderDots();
  // Say it the right way first; taps are held until she has heard it.
  $("choices").classList.add("wait");
  const card = S.card;
  sleep(350).then(() => say(hinted ? [W(w)] : sf === "smart" && N(w).key ? [N(w)] : [C("f-wieheisst")], 0.75)).then(() => {
    if (S && S.card === card) { card.listening = false; $("choices").classList.remove("wait"); feedReady("play"); }
  });
}
function requeue(id) {
  S.misses[id] = (S.misses[id] || 0) + 1;
  if (S.misses[id] > MAX_REQUEUE) { S.done[id] = true; return; }   // stop looping; it comes back next session
  S.queue.splice(Math.min(2, S.queue.length), 0, id);
}
function grade(id, clean) {
  if (id in S.graded) return;           // only the first time a word shows up in a round counts
  S.graded[id] = clean;
  scoreWord(id, clean);
}
// Daily log for the grown-ups' weekly report: stars, practice rounds, quizzes, games, words said right.
function logDay(field, n = 1) {
  const t = today(), log = state.progress.log || (state.progress.log = {});
  const d = log[t] || (log[t] = { st: 0, r: 0, q: 0, g: 0, s: 0 });
  d[field] = (d[field] || 0) + n;
  const keys = Object.keys(log).sort(); while (keys.length > 60) delete log[keys.shift()];
}
// Every star, from any game or story, also counts toward the next sticker.
// where she last touched the screen, so a won star can fly from there to the counter
let lastTap = null;
document.addEventListener("pointerdown", (e) => { lastTap = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { capture: true });
function flyStar() {
  if (RM() || !lastTap || performance.now() - lastTap.t > 4000) return;
  const pill = [...document.querySelectorAll(".pill")].find(p => p.offsetParent && p.querySelector(".starsN"));
  if (!pill) return;
  const r = pill.getBoundingClientRect(), el = document.createElement("span");
  el.className = "m-star"; el.textContent = "★"; document.body.appendChild(el);
  const dx = r.left + r.width / 2 - lastTap.x, dy = r.top + r.height / 2 - lastTap.y;
  const a = el.animate([
    { transform: `translate(${lastTap.x - 15}px,${lastTap.y - 15}px) scale(.6)`, opacity: 0 },
    { transform: `translate(${lastTap.x - 15 + dx * .3}px,${lastTap.y - 15 + dy * .3 - 70}px) scale(1.5)`, opacity: 1, offset: .35 },
    { transform: `translate(${lastTap.x - 15 + dx}px,${lastTap.y - 15 + dy}px) scale(.7)`, opacity: .9 }
  ], { duration: 750, easing: "cubic-bezier(.45,0,.55,1)" });
  a.onfinish = () => { el.remove(); restart(pill, "m-got"); };
}
function addStars(n = 1) {
  flyStar();
  state.progress.stars += n; state.progress.points += n; logDay("st", n);
  const f = awardStickers();
  if (f.length) { roundFresh.push(...f); saveProgress(); stickerToast(f[0]); }
  if (glitzerFresh.length) { const g = glitzerFresh.pop(); glitzerFresh = []; saveProgress(); glitzerToast(g); }
  renderStars();
}
// Stickers won during a round are kept here so the end screen can still reveal them.
let roundFresh = [];
function takeFresh() { const f = roundFresh.concat(awardStickers()); roundFresh = []; return f; }
function stickerToast(id) {
  document.querySelector(".stoast")?.remove();
  const t = document.createElement("div");
  t.className = "stoast"; t.innerHTML = '<img src="img/stk-' + id + '.webp" alt=""><span>Neuer Sticker!</span>';
  document.body.appendChild(t);
  chime(); setTimeout(() => sparkle(t, 14), 350);
  setTimeout(() => t.remove(), 2600);
}
function earnStar(pillId) {
  addStars();
  renderStars(); bump($(pillId).parentElement);
}
function answer(a, btn, fed) {
  const c = S && S.card;
  if (!c || c.locked || c.listening) return;
  c.attempts++;
  const w = c.w;
  if (artOK(w, a)) {
    c.locked = true;
    chime();
    btn.classList.add("right");
    if (!fed) flyTo($("cardPic").hidden ? $("emoji") : $("cardPic"), btn);
    munch(btn, fed ? 150 : 760);
    cheer(w.article, btn);
    const y = $("yay"); y.hidden = false; restart(y, "show");
    const clean = c.attempts === 1;
    grade(w.id, clean);
    if (clean) { S.done[w.id] = true; S.earned++; earnStar("starsPlay"); }
    else requeue(w.id);
    saveProgress();
    reveal();
    const kid = Math.random() < 0.5 ? pick(KID_IDS) : null;
    if (kid) kidPop(kid);
    say([C(kid ? pick(KID_CHEERS[kid]) : pick(PRAISE)), W(w)]).then(showRepeat);
  } else {
    // she is shown the right circle and taps it herself; the word comes back later in this round
    c.locked = true; noteMiss(w, a);
    grade(w.id, false); requeue(w.id); saveProgress();
    const right = document.querySelector('#choices .choice[data-a="' + w.article + '"]');
    document.querySelectorAll("#choices .choice").forEach(b => { b.disabled = b !== right; });
    reveal();
    oops(btn, right, w, { pic: $("cardPic").hidden ? $("emoji") : $("cardPic") }).then(() => { if (S && S.card === c) showRepeat(); });
  }
}
function reveal() {
  const w = S.card.w;
  $("card").className = "card " + w.article;
  $("caption").innerHTML = '<span class="art ' + w.article + '">' + w.article + "</span> " + esc(w.noun);
  $("caption").className = "caption show";
  renderDots();
}
function renderSign(a) {
  const el = $("sign"), sg = SIGNS[a];
  el.dataset.a = a;
  const face = failedPics.has(sg.img) ? '<span class="fallback">' + sg.emoji + "</span>"
    : '<span class="tile"><img class="pic" src="' + sg.img + '" alt="" data-fallback="' + sg.emoji + '"></span>';
  el.innerHTML = face + '<span class="badge"><svg class="sym" viewBox="0 0 20 20">' + SYMS[a] + "</svg></span>";
}
let nextTimer = 0;
function showRepeat() {
  if (!S) return;
  $("choices").hidden = true;
  renderSign(S.card.w.article);
  $("repeat").hidden = false; restart($("repeat"), "repeat");
  $("nextBtn").disabled = true;
  $("micBtn").hidden = !micAllowed();
  $("micBtn").classList.toggle("invite", micAllowed());
  document.querySelector("#repeat .mouth").hidden = micAllowed();   // the mic button replaces the talking-head hint
  clearTimeout(nextTimer);
  // With the microphone on, the arrow stays locked until she has said the word into it.
  S.card.mustSpeak = micAllowed() && state.settings.mustSpeak !== false;
  S.card.tries = 0;
  if (!S.card.mustSpeak) nextTimer = setTimeout(() => { $("nextBtn").disabled = false; }, 1400);   // a moment to say it out loud
}
function finishSession() {
  state.progress.sessions++; logDay("r");
  state.progress.roundsSinceQuiz++;
  state.progress.lastPlayed = today();
  const fresh = takeFresh();
  const grew = markDay();
  saveProgress();
  const rows = S.words.map(w => ({ w, mark: "" }));
  const earned = S.earned;
  S = null; lastActivity = "practice";
  showDone(earned, rows, fresh, quizDue(), grew);
}
function quitSession() {
  clearFix();
  if (busy()) { saveProgress(); S = Q = M = J = ST = G = T = L = B = SL = SB = SY = DT = H = ZO = EC = MB = RD = WK = EQ = null; }
  ADV = null; slMicStop();
  stopRecording();
  stopAudio();
  goHome();
}

/* ---------- quiz: picture only, no hints, one try per word ---------- */
function quizWords() {
  const practised = [...state.words.filter(w => (prog(w.id).seen || 0) > 0), ...reviewWords(2)];
  const pool = practised.length >= 3 ? practised : state.words;
  // words she hasn't been quizzed on first, then the ones quizzed longest ago; learned words only when their check is due
  const rank = (w) => { const q = prog(w.id).q, later = needsWork(w) ? 0 : 1e7; if (!q) return later - 1e6; return later + (Date.parse(q.last) / 864e5 || 0) - (q.w || 0) * 2 + (q.ok === false ? -50 : 0); };
  return shuffle(shuffle(pool).sort((a, b) => rank(a) - rank(b)).slice(0, Math.min(QUIZ_SIZE, pool.length)));
}
function startQuiz(list) {
  if (!list && state.words.length < 3) return;
  if (!list) irKind = null;
  Q = { words: list || quizWords(), i: 0, res: {}, earned: 0, locked: true };
  renderStars();
  show("quiz");
  renderQDots();
  $("qcard").className = "card"; $("qPic").hidden = true; $("qEmoji").hidden = true; $("qCaption").className = "caption";
  document.querySelectorAll(".qhouse").forEach(b => { b.className = "qhouse"; b.disabled = true; });
  fanfare();
  say([C("f-quizzeit")]).then(() => { if (Q) nextQ(); });
}
function renderQDots() {
  $("qdots").innerHTML = Q.words.map((w, i) => '<span class="dot ' + (w.id in Q.res ? (Q.res[w.id] ? "ok" : "miss") : "") + (i === Q.i ? " now" : "") + '"></span>').join("");
}
function nextQ() {
  if (Q.i >= Q.words.length) return finishQuiz();
  const w = Q.words[Q.i];
  setPicture($("qPic"), $("qEmoji"), w);
  preload(Q.words[Q.i + 1]);
  $("qCaption").className = "caption"; $("qCaption").innerHTML = "";
  $("qcard").className = "card"; restart($("qcard"), "enter");
  document.querySelectorAll(".qhouse").forEach(b => { b.className = "qhouse"; b.disabled = false; });
  $("qhouses").classList.add("wait");
  Q.locked = true;
  renderQDots();
  const my = Q;
  sleep(300).then(() => say([C("f-welche")])).then(() => { if (Q === my) { Q.locked = false; $("qhouses").classList.remove("wait"); feedReady("quiz"); } });
}
function quizAnswer(a, btn, fed) {
  if (!Q || Q.locked) return;
  Q.locked = true;
  const w = Q.words[Q.i], ok = artOK(w, a), p = w.stk ? {} : prog(w.id), q = p.q || { r: 0, w: 0 };
  Q.res[w.id] = ok;
  if (!w.stk) {   // Insel-Runde sticker words don't count as school words
    setProg(w.id, { q: { r: q.r + (ok ? 1 : 0), w: q.w + (ok ? 0 : 1), last: today(), ok } });
    scoreWord(w.id, ok);
    if (!ok) noteMiss(w, a);
  }
  document.querySelectorAll(".qhouse").forEach(b => b.disabled = true);
  $("qcard").className = "card " + w.article;
  $("qCaption").innerHTML = '<span class="art ' + w.article + '">' + w.article + "</span> " + esc(w.noun);
  $("qCaption").className = "caption show";
  const right = document.querySelector('.qhouse[data-a="' + w.article + '"]');
  let spoken;
  if (ok) {
    chime(); btn.classList.add("right");
    if (!fed) flyTo($("qPic").hidden ? $("qEmoji") : $("qPic"), btn);
    munch(btn, fed ? 150 : 760);
    cheer(w.article, btn);
    Q.earned++; earnStar("starsQuiz");
    spoken = say([C("f-ja"), W(w)]);
  } else {
    spoken = oops(btn, right, w, { pic: $("qPic").hidden ? $("qEmoji") : $("qPic") });
  }
  renderQDots();
  saveProgress();
  const my = Q;
  spoken.then(() => sleep(ok ? 500 : 900)).then(() => { if (Q === my) { Q.i++; nextQ(); } });
}
function finishQuiz() {
  state.progress.quizzes++; logDay("q");
  state.progress.roundsSinceQuiz = 0;
  state.progress.lastPlayed = today();
  const fresh = takeFresh();
  const grew = markDay();
  saveProgress();
  const rows = Q.words.map(w => ({ w, mark: Q.res[w.id] ? "ok" : "miss" }));
  const earned = Q.earned;
  if (Q.words.length && Q.words.every(w => Q.res[w.id])) { const g = glitzerUp(); if (g) { saveProgress(); setTimeout(() => glitzerToast(g), 1800); } }
  Q = null; lastActivity = "quiz";
  showDone(earned, rows, fresh, false, grew);
}

/* ---------- stickers ---------- */
// For the games and the story: hand out any stickers that are due and save.
function stickersNow() { const f = takeFresh(); saveProgress(); return f; }
let glitzerFresh = [];
function awardStickers() {
  // Count only points gathered since the last sticker, so changing the setting never takes one away.
  const due = state.progress.stickers.length + Math.floor((state.progress.points - (state.progress.pointsUsed || 0)) / perSticker());
  const fresh = [];
  while (state.progress.stickers.length < due) {
    const next = nextStickerId();
    if (!next) {   // nothing left to win: a sticker of a finished set turns gold
      const g = glitzerUp(); if (!g) break;
      state.progress.pointsUsed = (state.progress.pointsUsed || 0) + perSticker(); glitzerFresh.push(g); continue;
    }
    state.progress.stickers.push(next); fresh.push(next); state.progress.nextStk = "";
    state.progress.pointsUsed = (state.progress.pointsUsed || 0) + perSticker();
  }
  return fresh;
}
const stickerImg = (id) => '<img class="pic' + (isGlitzer(id) ? " glz" : "") + '" src="img/stk-' + id + '.webp" alt="" data-sticker="1">';
const stickerSay = (id) => { const i = stickerInfo(id); return i ? { key: i.clip || "stk-" + id, text: i.art + " " + i.noun } : null; };
// A themed set that this batch of fresh stickers just completed (for the big celebration).
const setJustDone = (fresh) => themedSets().find(t => fresh.some(id => t.ids.includes(id)) && t.ids.every(id => state.progress.stickers.includes(id))) || null;
let lastFresh = [];
let bookSet = null;
function renderBook() {
  renderStars();
  const got = state.progress.stickers, sets = allSets();
  const t = sets.find(x => x.id === bookSet) || activeSet() || sets[0];
  bookSet = t.id;
  const have = t.ids.filter(id => got.includes(id)).length;
  $("bookTotal").textContent = have + " / " + t.ids.length;
  $("bookIcon").src = "img/stk-" + (t.ids.find(id => got.includes(id)) || t.ids[0]) + ".webp";
  $("bookTabs").hidden = sets.length < 2;
  $("bookTabs").innerHTML = sets.map(x => {
    const n = x.ids.filter(id => got.includes(id)).length, done = n === x.ids.length;
    return '<button class="btab' + (x.id === t.id ? " on" : "") + (done ? " complete" : "") + '" data-set="' + x.id + '" style="--sc:' + x.color + '">' +
      '<img src="img/stk-' + (x.ids.find(id => got.includes(id)) || x.ids[0]) + '.webp" alt="">' + '<span>' + (done ? "🏆" : n + "/" + x.ids.length) + "</span></button>";
  }).join("");
  $("bookHead").innerHTML = '<span class="bh-name"></span>' + (have === t.ids.length ? '<span class="bh-done">🏆 Geschafft!</span>' : "");
  $("bookHead").querySelector(".bh-name").textContent = t.name;
  $("bookHead").style.setProperty("--sc", t.color);
  const themed = t.id !== "erste";
  $("bookGrid").innerHTML = t.ids.map((id, i) => {
    const info = stickerInfo(id);
    const label = info ? '<span class="slabel"><span class="' + info.art + '">' + info.art + "</span> " + esc(info.noun) + "</span>" : "";
    if (got.includes(id)) return '<button class="slot got' + (lastFresh.includes(id) ? " new" : "") + (isGlitzer(id) ? " glitzer" : "") + '" data-stk="' + id + '" style="animation-delay:' + (i * 0.03) + 's">' + stickerImg(id) + label + "</button>";
    // themed sets show a faded picture of what is still to find: that is the mission
    return themed ? '<div class="slot hunt"><img class="pic" src="img/stk-' + id + '.webp" alt=""><span class="q">?</span></div>' : '<div class="slot empty">?</div>';
  }).join("");
}
$("bookTabs").addEventListener("click", (e) => { const b = e.target.closest(".btab"); if (!b) return; pop(); bookSet = b.dataset.set; renderBook(); });
$("bookGrid").addEventListener("click", (e) => {
  const b = e.target.closest(".slot.got"); if (!b) return;
  pop(); sparkle(b, 10); b.animate && !RM() && b.animate([{ transform: "rotate(0) scale(1)" }, { transform: "rotate(-8deg) scale(1.1)" }, { transform: "rotate(8deg) scale(1.1)" }, { transform: "rotate(0) scale(1)" }], { duration: 500 });
  const w = stickerSay(b.dataset.stk); if (w) say([w]);
});
let bookFrom = null;   // the Album now opens from the islands (Neon: stickers live in one place) and goes back there
function openBook() {
  bookFrom = $("gardenScreen").hidden ? null : "garden";
  bookSet = null; renderBook(); show("bookScreen");
  // the first time a new themed set is the mission, Mila announces it
  const t = activeSet();
  if (t && t.id !== "erste" && state.progress.missionSeen !== t.id) { state.progress.missionSeen = t.id; saveProgress(); say([C("f-mission-" + t.id)]); }
}

/* ---------- round finished ---------- */
function showDone(earned, rows, fresh, offerQuiz, grew) {
  $("doneGarden").hidden = !(grew || fresh.length);   // a new sticker can go straight onto an island
  $("earned").textContent = earned;
  $("practised").innerHTML = rows.map((r, i) => '<span class="item" style="animation-delay:' + (0.3 + i * 0.06) + 's">' + (r.html || faceHTML(r.w)) +
    (r.mark ? '<span class="mark ' + r.mark + '">' + (r.mark === "ok" ? "✓" : "↻") + "</span>" : "") + "</span>").join("");
  $("doneQuiz").hidden = !offerQuiz;
  const rv = $("reveal");
  lastFresh = fresh;
  const setDone = fresh.length ? setJustDone(fresh) : null;
  $("setDone").hidden = true;
  if (fresh.length) {
    rv.hidden = false; rv.classList.remove("open");
    $("revealBack").innerHTML = stickerImg(fresh[0]);
    $("revealMore").hidden = fresh.length < 2; $("revealMore").textContent = "+" + (fresh.length - 1);
  } else rv.hidden = true;
  const orn = xmWinOrnament();
  $("doneOrn").hidden = !orn;
  if (orn) { $("doneOrn").innerHTML = '<span>🎄 +</span><img src="' + ornImg(orn) + '" alt="">'; saveProgress(); }
  const hm = todayAfterDone();
  show("done");
  confetti(); fanfare();
  say([C("f-supergemacht"), ...(hm ? [C(hm)] : [])]).then(() => {
    if (!fresh.length || rv.hidden) return;
    return sleep(300).then(() => { rv.classList.add("open"); chime(); setTimeout(() => sparkle(rv, 18), 450); return sleep(700); })
      .then(() => { const w = stickerSay(fresh[0]); if (w) return say([w]); })
      .then(() => {
        if (!setDone) return;
        // a whole themed set is complete: trophy, fanfare, and the next mission
        $("setDone").textContent = "🏆 " + setDone.name + " komplett!"; $("setDone").hidden = false;
        confetti(); fanfare(); sparkle($("setDone"), 24);
        const next = activeSet(), parts = [C("f-setdone")];
        if (next && next.id !== "erste") { parts.push(C("f-mission-" + next.id)); state.progress.missionSeen = next.id; saveProgress(); }
        return say(parts);
      });
  }).then(() => { if (grew) { sparkle($("doneGarden"), 12); return say([C("f-garten")]); } if (fresh.length) sparkle($("doneGarden"), 12); })
    .then(() => { if (orn && !$("done").hidden) { sparkle($("doneOrn"), 14); return say([C("o-gewonnen"), C("o-" + orn)]); } });
}
$("reveal").addEventListener("click", () => { if (!$("reveal").classList.contains("open")) { $("reveal").classList.add("open"); chime(); sparkle($("reveal"), 18); } else openBook(); });

/* ---------- wiring ---------- */
document.querySelectorAll(".choice").forEach(b => b.addEventListener("click", () => answer(b.dataset.a, b)));
document.querySelectorAll(".qhouse").forEach(b => b.addEventListener("click", () => quizAnswer(b.dataset.a, b)));
$("listenBtn").addEventListener("click", () => {
  if (!S || !S.card) return;
  const w = S.card.w;
  say(S.card.locked || S.card.hinted ? [W(w)] : [C("f-wieheisst")], 0.75);
});
$("qListen").addEventListener("click", () => { if (Q && Q.words[Q.i]) say(Q.locked && Q.words[Q.i].id in Q.res ? [W(Q.words[Q.i])] : [C("f-welche")]); });
$("againBtn").addEventListener("click", () => { if (S && S.card) say([W(S.card.w)], 0.72); });
$("nextBtn").addEventListener("click", () => { if (S) { pop(); nextCard(); } });
$("quitBtn").addEventListener("click", quitSession);
$("quizQuit").addEventListener("click", quitSession);
$("playBtn").addEventListener("click", () => { pop(); startPractice(); });
$("quizBtn").addEventListener("click", () => { pop(); startQuiz(); });
$("doneQuiz").addEventListener("click", () => { pop(); startQuiz(); });
$("homeBtn").addEventListener("click", () => { lastFresh = []; todayGoing = false; goHome(); });
$("againSessionBtn").addEventListener("click", () => { pop(); if (irKind && lastActivity === { quiz: "quiz", mem: "memory", lies: "sil" }[irKind]) return irStart(irKind); ({ practice: startPractice, quiz: startQuiz, memory: startMemory, bubbles: startBubbles, judge: startJudge, story: () => startStory(state.stories.find(x => x.id === lastStoryId)), max: () => startCircleGame("max"), hear: () => startCircleGame("hear"), sent: startSent, sch: startSch, write: () => startWrite(lastLetter), laut: () => startLaut(lastLaut), det: () => startDet(lastDet), sb: startSb, wk: startWk, eq: startEq, sil: () => startSil(lastSil), zoo: startZoo, echo: startEcho, pos: () => startLaut(lastLaut, "pos") })[lastActivity](); });
$("doneGarden").addEventListener("click", () => { pop(); openGarden(); });
$("memBtn").addEventListener("click", () => { pop(); startMemory(); });
$("bubbleBtn").addEventListener("click", () => { pop(); startBubbles(); });
$("judgeBtn").addEventListener("click", () => { pop(); startJudge(); });
$("storyBtn").addEventListener("click", () => { pop(); openStories(); });
$("gardenBtn").addEventListener("click", () => { pop(); openGarden(); });
$("ladenBtn").addEventListener("click", () => { pop(); openLaden(); });
$("sentBtn").addEventListener("click", () => { pop(); startSent(); });
$("writeBtn").addEventListener("click", () => { pop(); startWrite(); });
$("milaBtn").addEventListener("click", () => { sparkle($("milaBtn"), 10); pop(); openTree(); });
document.querySelectorAll("[data-home]").forEach(b => b.addEventListener("click", quitSession));
$("micBtn").addEventListener("click", () => { if (S && S.card) recordHer(S.card.w); });
$("bookBtn").addEventListener("click", () => { pop(); openBook(); });
$("nextSticker").addEventListener("click", () => { pop(); openBook(); });
$("bookBack").addEventListener("click", () => { lastFresh = []; if (bookFrom === "garden") { bookFrom = null; return openGarden(); } goHome(); });

/* ---------- a wrong tap: clear, kind, and she puts it right herself ---------- */
// The tapped circle shakes its head (🙈), Mila says "Upsi! Nicht schlimm.", the right circle lights up gold with a
// finger pointing at it, Mila says the answer and "Jetzt du!". She taps the right circle herself, the picture flies into it,
// and she hears it once more: seeing, hearing and doing the right answer is what makes it stick.
let FIX = null;
function clearFix() {
  document.querySelectorAll(".oopsbadge").forEach(n => n.remove());
  if (!FIX) return;
  clearTimeout(FIX.timer); FIX.hand.remove(); FIX.right.classList.remove("callme"); FIX = null;
}
function oops(wrongBtn, rightBtn, w, opts = {}) {
  clearFix();
  boop();
  if (wrongBtn) {
    wrongBtn.classList.remove("oops", "wrong", "hint"); void wrongBtn.offsetWidth; wrongBtn.classList.add("oops");
    const bd = document.createElement("span"); bd.className = "oopsbadge"; bd.textContent = "🙈"; bd.setAttribute("aria-hidden", "true");
    wrongBtn.appendChild(bd);
  }
  if (!rightBtn) return say([C(pick(["f-upsi", "f-hoppla"])), ...(w ? [W(w)] : [])]);
  rightBtn.disabled = false; rightBtn.classList.remove("wrong", "hint", "oops");
  return new Promise((resolve) => {
    const hand = document.createElement("span");
    hand.className = "fixhand"; hand.textContent = "👆"; hand.setAttribute("aria-hidden", "true"); hand.hidden = true;
    document.body.appendChild(hand);
    const f = FIX = { right: rightBtn, hand, resolve, w, opts, timer: 0 };
    f.prompt = () => say([w ? ART(w.article) : ART(opts.art), ...(w ? [W(w)] : []), C("f-jetztdu")]);
    f.place = () => { const r = rightBtn.getBoundingClientRect(); hand.style.left = (r.left + r.width / 2) + "px"; hand.style.top = Math.min(r.top + r.height * .62, innerHeight - 78) + "px"; };
    setTimeout(() => { if (FIX !== f) return; rightBtn.classList.add("callme"); f.place(); hand.hidden = false; sparkle(rightBtn, 10); }, 550);
    say([C(pick(["f-upsi", "f-hoppla"]))]).then(() => FIX === f && f.prompt()).then(() => {
      // still waiting? after a little while the right circle waves again and Mila repeats it
      const again = () => { if (FIX !== f) return; restart(rightBtn, "callme"); f.place(); f.prompt(); f.timer = setTimeout(again, 9000); };
      if (FIX === f) f.timer = setTimeout(again, 7000);
    });
  });
}
function fixDone() {
  const f = FIX; if (!f) return;
  clearTimeout(f.timer); f.hand.remove(); FIX = null;
  const b = f.right, a = f.w ? f.w.article : f.opts.art;
  stopAudio(); sayToken++;
  b.classList.remove("callme"); b.classList.add("right", "fixed");
  chime(); sparkle(b, 14); cheer(a, b);
  if (f.opts.pic) flyTo(f.opts.pic, b);
  if (f.opts.pic || f.fed) munch(b, f.fed ? 150 : 760);     // a friend that gets the picture eats it
  setTimeout(() => document.querySelectorAll(".oopsbadge").forEach(n => n.remove()), 1200);
  (f.w ? say([W(f.w), C("f-jetztweisst")]) : say([ART(a)])).then(f.resolve);
}
// While she is putting a mistake right, only the glowing circle counts; Mila's face repeats the answer.
document.addEventListener("click", (e) => {
  if (!FIX) return;
  const b = e.target.closest("button");
  if (!b || b.closest(".bar")) return;                       // home / close still work
  e.stopPropagation(); e.preventDefault();
  if (b === FIX.right || FIX.right.contains(b)) fixDone();
  else if (b.classList.contains("mila-btn")) FIX.prompt();
  else { restart(FIX.right, "callme"); FIX.place(); }
}, true);

/* ---------- feeding the circle friends ----------
   In practice and the test she can drag the picture into the der, die or das friend instead of tapping it.
   The friends watch the picture, open their mouths when it comes close, munch the right word and spit a wrong one back. */
const FEED = {
  play: { pic: () => $("cardPic").hidden ? $("emoji") : $("cardPic"), orbs: () => [...document.querySelectorAll("#choices .choice")] },
  quiz: { pic: () => $("qPic").hidden ? $("qEmoji") : $("qPic"), orbs: () => [...document.querySelectorAll("#qhouses .qhouse")] } };
let fd = null, feedHintT = 0;
const feedScreen = () => !$("play").hidden && !$("choices").hidden ? "play" : !$("quiz").hidden ? "quiz" : null;
const orbIn = (b) => b.classList.contains("orb") ? b : b.querySelector(".orb");
// Who may eat now: while she puts a mistake right only the glowing friend, otherwise all three once she has heard the word.
function feedTargets(scr) {
  if (FIX) return FEED[scr].orbs().includes(FIX.right) ? [FIX.right] : [];
  if (scr === "play") { const c = S && S.card; return c && !c.locked && !c.listening ? FEED.play.orbs() : []; }
  return Q && !Q.locked ? FEED.quiz.orbs() : [];
}
// Their eyes follow the picture or her finger; between turns they look at the card.
function lookAt(scr, x, y) {
  for (const b of FEED[scr].orbs()) {
    const o = orbIn(b), r = o && o.getBoundingClientRect(); if (!r || !r.width) continue;
    const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * .35), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 90) * 3;
    o.style.setProperty("--lx", (dx / d * k).toFixed(2) + "cqw"); o.style.setProperty("--ly", (dy / d * k).toFixed(2) + "cqw");
  }
}
function lookAtPic(scr) {
  const pic = FEED[scr].pic(), r = pic && pic.getBoundingClientRect();
  if (r && r.width) lookAt(scr, r.left + r.width / 2, r.top + r.height / 2);
}
// Called once she has heard the word: the friends look at the picture, and until she has fed them twice a hand shows how.
function feedReady(scr) {
  lookAtPic(scr);
  clearTimeout(feedHintT);
  if ((state.progress.fed || 0) >= 2 || RM()) return;
  const pic = FEED[scr].pic();
  feedHintT = setTimeout(() => {
    if (feedScreen() !== scr || fd || FIX || !feedTargets(scr).length || FEED[scr].pic() !== pic) return;
    const a = pic.getBoundingClientRect(), o = orbIn(FEED[scr].orbs()[1]).getBoundingClientRect();
    if (!a.width || !o.width) return;
    const x = a.left + a.width / 2, y = a.top + a.height * .55, ty = Math.max(40, o.top - y - 10);
    const h = document.createElement("span"); h.className = "feedhand"; h.textContent = "👆"; h.setAttribute("aria-hidden", "true");
    Object.assign(h.style, { left: x + "px", top: y + "px" });
    document.body.appendChild(h);
    h.animate([{ opacity: 0, transform: "translate(-30%,0) scale(1.2)" }, { opacity: 1, transform: "translate(-30%,0) scale(1)", offset: .2 },
      { opacity: 1, transform: "translate(-30%," + ty * .8 + "px)", offset: .75 }, { opacity: 0, transform: "translate(-30%," + ty + "px)" }],
      { duration: 1900, easing: "ease-in-out" }).onfinish = () => h.remove();
    pic.animate([{ translate: "0 0" }, { translate: "0 0", offset: .2 }, { translate: "0 " + Math.min(36, ty * .15) + "px", offset: .6 }, { translate: "0 0" }],
      { duration: 1900, easing: "ease-in-out" });
  }, 2600);
}
// The friend that gets the picture eats it: nom nom, and a happy chew.
function munch(b, delay) { if (b) setTimeout(() => { nom(); if (!RM()) retrigger(b, "munch", 900); }, delay); }
function feedTarget(scr, x, y) {
  let best = null, bd = Infinity;
  for (const b of feedTargets(scr)) {
    const r = orbIn(b).getBoundingClientRect(), dist = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
    if (dist < r.width * .95 && dist < bd) { best = b; bd = dist; }
  }
  return best;
}
// The picture she carries hangs just above her finger, so she can still see the friends' faces.
const carryAt = (d, x, y) => (x - d.ox) + "px " + (y - d.oy) + "px";
function liftPic(d, x, y) {
  const r = d.r, g = d.pic.cloneNode(true);
  d.ox = r.left + r.width / 2; d.oy = r.top + r.height * .92;
  g.removeAttribute("id"); g.hidden = false; g.classList.add("feeding");
  Object.assign(g.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", translate: "0px 0px", transformOrigin: "50% 92%",
    transition: "translate .16s ease-out,scale .16s cubic-bezier(.3,1.5,.5,1),rotate .16s" });
  document.body.appendChild(g);
  d.pic.classList.add("held"); d.ghost = g;
  requestAnimationFrame(() => { g.style.scale = ".46"; g.style.rotate = "-6deg"; g.style.translate = carryAt(d, x, y); setTimeout(() => { if (g.isConnected) g.style.transition = ""; }, 180); });
  pop();
}
// Dropped nowhere: the picture springs back onto the card.
function flyBack(d) {
  const g = d.ghost, from = { translate: g.style.translate, scale: g.style.scale || "1", rotate: g.style.rotate || "0deg" };
  Object.assign(g.style, { transition: "none", translate: "0px 0px", scale: "1", rotate: "0deg" });
  g.animate([from, { translate: "0px 0px", scale: "1", rotate: "0deg" }], { duration: 380, easing: "cubic-bezier(.3,1.35,.5,1)" })
    .onfinish = () => { g.remove(); d.pic.classList.remove("held"); };
}
// Dropped on a friend: it goes into the mouth. The right friend munches it; a wrong one spits it back onto the card.
function dropPic(d, b) {
  const g = d.ghost, m = orbIn(b).querySelector(".mouth-o").getBoundingClientRect();
  const to = carryAt(d, m.left + m.width / 2, m.top + m.height / 2);
  const right = FIX ? b === FIX.right : artOK(d.scr === "play" ? S.card.w : Q.words[Q.i], b.dataset.a);
  state.progress.fed = (state.progress.fed || 0) + 1;
  g.style.transition = "none";
  g.animate([{ translate: g.style.translate, scale: g.style.scale || "1", rotate: g.style.rotate || "0deg" }, { translate: to, scale: ".04", rotate: "0deg" }],
    { duration: 230, easing: "cubic-bezier(.5,0,.8,.6)", fill: "forwards" }).onfinish = () => {
    if (right) {
      g.remove(); d.pic.classList.remove("held");
      if (!RM()) d.pic.animate([{ scale: ".5", opacity: 0 }, { scale: "1", opacity: 1 }], { duration: 320, delay: 450, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "backwards" });
      return;
    }
    ptui();
    const mid = ((m.left + m.width / 2 - d.ox) / 2) + "px " + ((m.top + m.height / 2 - d.oy) / 2 - 140) + "px";
    g.animate([{ translate: to, scale: ".04", rotate: "0deg" }, { translate: mid, scale: ".6", rotate: "200deg", offset: .5 },
      { translate: "0px 0px", scale: "1", rotate: "360deg" }], { duration: 650, easing: "cubic-bezier(.3,.7,.4,1)", fill: "forwards" })
      .onfinish = () => { g.remove(); d.pic.classList.remove("held"); };
  };
  if (FIX) { FIX.fed = true; FIX.opts.pic = null; fixDone(); }
  else if (d.scr === "play") answer(b.dataset.a, b, true);
  else quizAnswer(b.dataset.a, b, true);
}
document.addEventListener("pointerdown", (e) => {
  clearTimeout(feedHintT); document.querySelector(".feedhand")?.remove();
  const scr = feedScreen(); if (!scr || fd || e.button > 0) return;
  const pic = FEED[scr].pic();
  if (!pic || pic.hidden || !pic.contains(e.target) || e.target.closest("button") || !feedTargets(scr).length) return;
  e.preventDefault();
  fd = { scr, pid: e.pointerId, pic, x0: e.clientX, y0: e.clientY, r: pic.getBoundingClientRect(), moved: false, ghost: null, over: null };
  try { pic.setPointerCapture(e.pointerId); } catch {}
});
document.addEventListener("pointermove", (e) => {
  const scr = feedScreen(); if (!scr) return;
  if (!fd || e.pointerId !== fd.pid) { if (e.pointerType === "mouse" || e.buttons) lookAt(scr, e.clientX, e.clientY); return; }
  const dx = e.clientX - fd.x0, dy = e.clientY - fd.y0;
  if (!fd.moved) { if (Math.hypot(dx, dy) < 8) return; fd.moved = true; return liftPic(fd, e.clientX, e.clientY); }
  const t = feedTarget(fd.scr, e.clientX, e.clientY), g = fd.ghost;
  if (t !== fd.over) { fd.over?.classList.remove("hungry"); t?.classList.add("hungry"); g.style.scale = t ? ".36" : ".46"; fd.over = t;
    g.style.transition = t ? "translate .14s ease-out,scale .16s cubic-bezier(.3,1.5,.5,1),rotate .16s" : ""; }
  // Near a friend it snaps right above its open mouth, so she sees the whole face; elsewhere it follows her finger.
  const o = t && orbIn(t).getBoundingClientRect();
  g.style.translate = o ? carryAt(fd, o.left + o.width / 2, o.top + o.height * .12) : carryAt(fd, e.clientX, e.clientY);
  lookAt(fd.scr, o ? o.left + o.width / 2 : e.clientX, o ? o.top : e.clientY);
});
function feedEnd(e, cancel) {
  if (!fd || e.pointerId !== fd.pid) return;
  const d = fd; fd = null;
  d.over?.classList.remove("hungry");
  setTimeout(() => { if (feedScreen() === d.scr && !fd) lookAtPic(d.scr); }, 900);
  if (!d.moved) return;
  const b = !cancel && feedScreen() === d.scr ? feedTarget(d.scr, e.clientX, e.clientY) : null;
  if (b) return dropPic(d, b);
  if (FIX && !cancel) { restart(FIX.right, "callme"); FIX.place(); }
  flyBack(d);
}
document.addEventListener("pointerup", (e) => feedEnd(e, false));
document.addEventListener("pointercancel", (e) => feedEnd(e, true));

/* ---------- colour help: just the circle and its article, no pictures or sentences ---------- */
const ART = (a) => C("a-" + a);
// Tap Mila: each circle lights up in turn while she says its article: der (blue), die (red), das (yellow).
let chantOn = false;
async function playChant() {
  if (chantOn) return;
  chantOn = true;
  const box = $("chant"), items = [...box.querySelectorAll(".chant-item")];
  items.forEach(it => it.className = "chant-item");
  box.hidden = false;
  for (const it of items) {
    if (!chantOn) break;
    it.classList.add("on"); pop(); sparkle(it, 8);
    await say([ART(it.dataset.a)], 0.8);
    await sleep(450);
    it.classList.remove("on"); it.classList.add("seen");
  }
  if (chantOn) await sleep(900);
  closeChant();
}
function closeChant() { chantOn = false; $("chant").hidden = true; }
$("chant").addEventListener("click", () => { stopAudio(); closeChant(); });

/* ---------- colour warm-up before practice: hear der/die/das, tap the colour ---------- */
const WARM_TAPS = 6;
function startPractice() {
  if (!state.words.length) return;
  if (state.settings.warmup !== true) return startSession();   // off unless a grown-up switches it on
  let seq; do { seq = shuffle([...ARTS, ...ARTS]); } while (seq.some((a, i) => a === seq[i - 1]));   // no colour twice in a row
  WU = { seq: seq.slice(0, WARM_TAPS), i: 0, miss: false, locked: true, marks: [] };
  document.querySelectorAll(".worb").forEach(b => { b.className = "worb"; b.disabled = false; });
  renderWarmDots();
  show("warm");
  const my = WU;
  sleep(300).then(() => say([C("f-farben")])).then(() => { if (WU === my) warmPrompt(); });
}
function renderWarmDots() { $("warmDots").innerHTML = WU.seq.map((a, i) => '<span class="dot ' + (WU.marks[i] || "") + (i === WU.i ? " now" : "") + '"></span>').join(""); }
function warmPrompt() {
  if (!WU) return;
  if (WU.i >= WU.seq.length) return warmDone();
  WU.locked = true; WU.miss = false;
  document.querySelectorAll(".worb").forEach(b => b.className = "worb");
  $("warmOrbs").classList.add("wait");
  renderWarmDots();
  const my = WU;
  sleep(250).then(() => say([ART(WU.seq[WU.i])], 0.8)).then(() => { if (WU === my) { WU.locked = false; $("warmOrbs").classList.remove("wait"); } });
}
function warmTap(b) {
  if (!WU || WU.locked) return;
  const a = WU.seq[WU.i];
  if (b.dataset.a === a) {
    WU.locked = true; chime(); b.classList.add("right"); sparkle(b, 10); cheer(a, b);
    WU.marks[WU.i] = (WU.miss ? "" : "warmok ") + a;
    WU.i++; renderWarmDots();
    const my = WU;
    say([ART(a)]).then(() => sleep(250)).then(() => { if (WU === my) warmPrompt(); });
  } else {
    WU.miss = true; WU.locked = true;
    const right = document.querySelector('.worb[data-a="' + a + '"]'), my = WU;
    oops(b, right, null, { art: a }).then(() => {                          // she tapped the right one herself
      if (WU !== my) return;
      WU.marks[WU.i] = a; WU.i++; renderWarmDots(); warmPrompt();
    });
  }
}
function warmDone() {
  const perfect = WU.marks.every(m => m.startsWith("warmok"));
  WU = null;
  document.querySelectorAll(".worb").forEach(b => sparkle(b, 8));
  if (perfect) { chime(); addStars(); }
  say([C(perfect ? "p-super" : "p-toll")]).then(() => sleep(200)).then(() => { if (!$("warm").hidden) startSession(); });
}
document.querySelectorAll(".worb").forEach(b => b.addEventListener("click", () => warmTap(b)));
$("warmListen").addEventListener("click", () => { if (WU && WU.seq[WU.i]) say([ART(WU.seq[WU.i])], 0.8); });
$("warmQuit").addEventListener("click", () => { WU = null; stopAudio(); goHome(); });

/* ---------- Mia, Mil and Max: their own voices ---------- */
const KID_IDS = ["mia", "mil", "max"];
const KID_NAMES = { mia: "Mia", mil: "Mil", max: "Max", tonio: "Tonio", tim: "Tim" };
const KID_CHEERS = { mia: ["k-mia-c1", "k-mia-c2", "k-mia-c3"], mil: ["k-mil-c1", "k-mil-c2"], max: ["k-max-c1", "k-max-c2"] };
// The kid slides up from the bottom corner while cheering, then slides away.
let kidSide = false;
function kidPop(id) {
  if (RM()) return;
  document.querySelectorAll(".kidpop").forEach(n => n.remove());      // one friend at a time, never stacked
  kidSide = !kidSide;
  const img = document.createElement("img");
  img.src = "img/kid-" + id + ".webp"; img.alt = ""; img.className = "kidpop" + (kidSide ? " right" : ""); img.dataset.friend = "1";
  document.body.appendChild(img);
  setTimeout(() => img.remove(), 2400);
}

/* ---------- circle friends: jump and cheer ---------- */
function jump(el) { if (!el || RM() || !el.animate) return; el.animate([{ transform: "translateY(0)" }, { transform: "translateY(-26px) scale(1.1)" }, { transform: "translateY(0)" }], { duration: 480, easing: "cubic-bezier(.3,1.4,.5,1)" }); }
// The matching friend hops out of the button to cheer.
function cheer(a, anchor) {
  if (RM() || !anchor) return;
  const r = anchor.getBoundingClientRect();
  const f = document.createElement("span");
  f.className = "cheer orb " + a; f.innerHTML = FACE;
  document.body.appendChild(f);
  const w = Math.min(120, Math.max(80, r.height * .9));
  Object.assign(f.style, { left: (r.left + r.width / 2 - w / 2) + "px", top: (r.top - w * .75) + "px", width: w + "px" });
  f.animate([
    { transform: "translateY(60px) scale(.3)", opacity: 0 },
    { transform: "translateY(-30px) scale(1.1) rotate(-8deg)", opacity: 1, offset: .35 },
    { transform: "translateY(0) scale(1) rotate(6deg)", opacity: 1, offset: .6 },
    { transform: "translateY(-14px) scale(1) rotate(0)", opacity: 1, offset: .8 },
    { transform: "translateY(40px) scale(.6)", opacity: 0 }], { duration: 1500, easing: "ease-out" }).onfinish = () => f.remove();
}

/* ---------- garden: one new thing per day played ---------- */
const gardenCount = () => Math.min(GARDEN.length, state.progress.days.length);
function markDay() {
  const t = today();
  if (state.progress.days.includes(t)) return false;
  state.progress.days.push(t);
  if (state.progress.days.length > 120) state.progress.days.shift();
  return state.progress.days.length <= GARDEN.length;
}
function renderGarden() {
  renderStars();
  const n = gardenCount(), seen = Math.min(state.progress.gardenSeen, n);
  $("gardenCount").textContent = n;
  const z = (y) => Math.round(10 + y * .6);           // things further forward stand out more when the island tilts
  const P = (id, x, y) => { const q = (state.progress.gardenPos || {})[id]; return q ? { x: q.x, y: q.y, sx: q.f ? -1 : 1 } : { x, y, sx: 1 }; };
  const gi = (g0, i) => { const q = P("g-" + g0.id, g0.x, g0.y), g = { ...g0, x: q.x, y: q.y }; return '<button class="gi ' + (g.cls || "") + (i >= seen ? " new" : "") + '" data-g="' + g.id + '" data-pos="g-' + g.id + '" style="--sx:' + q.sx + ";left:" + g.x + "%;top:" + g.y + "%;width:" + g.w + "%;z-index:" + Math.round(g.y) + ";--z:" + z(g.y) + "px" +
    (i >= seen ? ";animation-delay:" + (0.5 + (i - seen) * 0.4) + "s" : "") + '"><img src="img/g-' + g.id + '.webp" alt="" data-garden="1"></button>'; };
  const next = GARDEN[n];
  $("garden").innerHTML = '<div class="island" id="island"><div class="floaty"><img class="base" src="img/island.webp" alt="">' +
    ARTS.map((a, i) => { const h = P("h-" + a, HOUSE_SPOTS[a].x, HOUSE_SPOTS[a].y); return '<button class="ghouse" data-a="' + a + '" data-pos="h-' + a + '" style="left:' + h.x + "%;top:" + h.y + "%;width:9%;z-index:" + Math.round(h.y) + ";--z:" + z(h.y) + 'px">' + '<span class="gorb">' + ORB(a) + '</span>' + '<span class="gshadow"></span></button>'; }).join("") +
    GARDEN.slice(0, n).map(gi).join("") +
    KIDS.map(k => { const q = P("k-" + k.id, k.x, k.y); return '<button class="kid" data-kid="' + k.id + '" data-pos="k-' + k.id + '" style="--sx:' + q.sx + ";left:" + q.x + "%;top:" + q.y + "%;width:" + k.w + "%;z-index:" + Math.round(q.y) + '"><img src="' + k.src + '" alt="" data-garden="1"></button>'; }).join("") +
    (next ? '<div class="sprout" style="left:' + next.x + "%;top:" + Math.max(next.y, 30) + '%;z-index:' + Math.round(next.y) + '">🌱</div>' : "") +
    Array.from({ length: 10 }, (_, i) => '<span class="mote" style="left:' + (20 + Math.random() * 60) + "%;top:" + (40 + Math.random() * 35) + "%;animation-delay:" + (-Math.random() * 7) + 's"></span>').join("") +
    "</div></div>";
  if (n > seen) {
    chime();
    setTimeout(() => { document.querySelectorAll(".gi.new").forEach(el => sparkle(el, 12)); say([C("f-garten")]); }, 1100);
    state.progress.gardenSeen = n; saveProgress();
  }
}
// Drag (or tilt the iPad) to turn the island a little in 3D; it springs back when let go.
let tiltWired = false;
function setTilt(rx, ry) { const el = $("island"); if (el) { el.style.setProperty("--rx", rx + "deg"); el.style.setProperty("--ry", ry + "deg"); } }
function enableTilt() {
  if (tiltWired) return; tiltWired = true;
  const g = $("garden"); let start = null;
  g.addEventListener("pointerdown", (e) => { if (designing || wd || e.target.closest(".wdrag")) return; start = { x: e.clientX, y: e.clientY }; $("island")?.classList.add("drag"); askOrientation(); });
  g.addEventListener("pointermove", (e) => {
    if (!start || RM()) return;
    const dx = (e.clientX - start.x) / g.clientWidth, dy = (e.clientY - start.y) / g.clientHeight;
    setTilt(Math.max(-14, Math.min(14, 8 - dy * 40)), Math.max(-22, Math.min(22, dx * 60)));
  });
  const end = () => { start = null; $("island")?.classList.remove("drag"); setTilt(0, 0); };
  g.addEventListener("pointerup", end); g.addEventListener("pointercancel", end); g.addEventListener("pointerleave", end);
  window.addEventListener("deviceorientation", (e) => {
    if (start || designing || wd || RM() || $("gardenScreen").hidden || e.beta == null) return;
    setTilt(Math.max(-10, Math.min(10, (e.beta - 45) / 4)), Math.max(-16, Math.min(16, (e.gamma || 0) / 2.5)));
  });
}
let orientAsked = false;
function askOrientation() {
  if (orientAsked) return; orientAsked = true;
  try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(() => {}); } catch {}
}
$("garden").addEventListener("click", (e) => {
  if (designing || curIsland !== "garten") return;
  const h = e.target.closest(".ghouse");
  if (h) { say([C("a-" + h.dataset.a)]); jump(h.querySelector(".gorb") || h); sparkle(h, 8); return; }
  const k = e.target.closest(".kid");
  if (k) { pop(); jump(k.querySelector("img")); sparkle(k, 10); say([C(k.dataset.kid === "mila" ? "f-hallo" : "k-" + k.dataset.kid + "-hallo")]); return; }
  const g = e.target.closest(".gi");
  if (g) { pop(); jump(g.querySelector("img")); sparkle(g, 8); }
});

/* ---------- garden design: she drags things where she wants them (saved), a tap turns them around ---------- */
let designing = false, dragEl = null, dragFrom = null;
function setDesign(on) {
  designing = on;
  $("garden").classList.toggle("design", on); $("gardenEdit").classList.toggle("on", on); $("gardenHint").hidden = !on;
  if (on) setTilt(0, 0);
}
$("gardenEdit").addEventListener("click", () => {
  pop(); setDesign(!designing);
  if (designing) say([C("f-gestalten")]); else { sparkle($("island"), 20); chime(); say([C("f-wieschoen")]); }
});
function savePos(el) {
  const pos = state.progress.gardenPos || (state.progress.gardenPos = {});
  pos[el.dataset.pos] = { x: Math.round(parseFloat(el.style.left) * 10) / 10, y: Math.round(parseFloat(el.style.top) * 10) / 10, f: getComputedStyle(el).getPropertyValue("--sx").trim() === "-1" };
  saveProgress();
}
$("garden").addEventListener("pointerdown", (e) => {
  if (!designing) return;
  const el = e.target.closest("[data-pos]"); if (!el) return;
  e.preventDefault(); dragEl = el; dragFrom = { x: e.clientX, y: e.clientY, moved: false };
  el.classList.add("moving"); try { el.setPointerCapture(e.pointerId); } catch {}
});
$("garden").addEventListener("pointermove", (e) => {
  if (!dragEl) return;
  if (Math.abs(e.clientX - dragFrom.x) + Math.abs(e.clientY - dragFrom.y) > 6) dragFrom.moved = true;
  if (!dragFrom.moved) return;
  const r = $("island").getBoundingClientRect(), h = dragEl.getBoundingClientRect().height;
  // the thing hangs from its feet, so follow the finger with its middle and keep it on the island
  const x = Math.max(6, Math.min(94, (e.clientX - r.left) / r.width * 100));
  const y = Math.max(18, Math.min(92, (e.clientY - r.top + h / 2) / r.height * 100));
  dragEl.style.left = x + "%"; dragEl.style.top = y + "%"; dragEl.style.zIndex = Math.round(y);
});
const dragEnd = () => {
  if (!dragEl) return;
  const el = dragEl; dragEl = null; el.classList.remove("moving");
  if (!dragFrom.moved) {          // a tap turns it the other way
    if (!el.classList.contains("ghouse")) el.style.setProperty("--sx", getComputedStyle(el).getPropertyValue("--sx").trim() === "-1" ? "1" : "-1");
    jump(el.querySelector("img, .orb"));
  }
  pop(); sparkle(el, 6); savePos(el);
};
$("garden").addEventListener("pointerup", dragEnd); $("garden").addEventListener("pointercancel", dragEnd);

/* ---------- the world: her garden and the sticker islands ---------- */
// The garden is the first island. Each themed sticker mission has its own island: the first is open from the start, the next opens
// when the mission before it is complete (or once she has one of its stickers). She places any sticker she has won on any open island.
// Mila says its word when it lands or is tapped; dropped on the right der/die/das friend, the friend jumps for joy.
const ISLANDS = [
  { id: "garten", name: "Mein Garten", icon: "img/g-tulips.webp", img: "img/island.webp", sky: "linear-gradient(180deg,#BCBDE3,#CCC6E1 25%,#E7C4D5 50%,#F3CCCE 75%,#F2CECC)" },
  { id: "weihnachten", set: "weihnachten", name: "Winterinsel", icon: "img/cut-weihnachten-tannenbaum.webp", img: "img/island-weihnachten.webp", fx: "snow",
    houses: { der: [36, 40], die: [50, 37], das: [64, 40] }, sky: "linear-gradient(180deg,#A9C8EA,#C3D8EE 25%,#DCE6F2 50%,#EEEFF6 75%,#F7F1F0)" },
  { id: "halloween", set: "halloween", name: "Halloween", icon: "img/cut-halloween-kuerbis.webp", img: "img/island-halloween.webp", fx: "ffly",
    houses: { der: [36, 40], die: [50, 37], das: [64, 40] }, sky: "linear-gradient(180deg,#5B3C8F,#8A4E9E 25%,#C8608A 50%,#EE8A5E 75%,#F6A65A)" },
  { id: "meer", set: "meer", name: "Unter dem Meer", icon: "img/cut-meer-wal.webp", img: "img/island-meer.webp", fx: "bub",
    houses: { der: [33, 33], die: [50, 30], das: [67, 33] }, sky: "linear-gradient(180deg,#BEBDE4,#CEC6E1 25%,#EAC1D6 50%,#F4CBCD 75%,#F3CDCB)" },
  { id: "wald", set: "wald", name: "Zauberwald", icon: "img/cut-wald-einhorn.webp", img: "img/island-wald.webp", fx: "ffly",
    houses: { der: [34, 47], die: [50, 44], das: [66, 47] }, sky: "linear-gradient(180deg,#BDBCE4,#CFC5E1 25%,#EBC2D5 50%,#F6CBCD 75%,#F3CECB)" },
  { id: "hof", set: "hof", name: "Bauernhof", icon: "img/cut-hof-kuh.webp", img: "img/island-hof.webp", fx: "petal",
    houses: { der: [38, 44], die: [52, 41], das: [66, 44] }, sky: "linear-gradient(180deg,#BDDBE2,#CCDEDC 25%,#E0DED4 50%,#F1D9C1 75%,#F4D6B8)" },
  { id: "weltraum", set: "weltraum", name: "Weltraum", icon: "img/cut-weltraum-rakete.webp", img: "img/island-weltraum.webp", fx: "ffly",
    houses: { der: [36, 40], die: [50, 37], das: [64, 40] }, sky: "linear-gradient(180deg,#BEBEE6,#DBBDDE 25%,#FCBDC9 50%,#F7D6D0 75%,#F7D8CA)" },
  { id: "dino", set: "dino", name: "Dino-Insel", icon: "img/cut-dino-dinosaurier.webp", img: "img/island-dino.webp", fx: "petal",
    houses: { der: [36, 40], die: [50, 37], das: [64, 40] }, sky: "linear-gradient(180deg,#BCBEE6,#DDC0DC 25%,#FCBAC6 50%,#F6D6D2 75%,#F6D5CB)" },
  { id: "safari", set: "safari", name: "Safari", icon: "img/cut-safari-giraffe.webp", img: "img/island-safari.webp", fx: "petal",
    houses: { der: [36, 40], die: [50, 37], das: [64, 40] }, sky: "linear-gradient(180deg,#E9A88D,#F1B88E 25%,#F9BD7E 50%,#F3BF85 75%,#F2B67E)" },
  { id: "zucker", shop: "insel-zucker", name: "Zuckerinsel", icon: "img/zucker-icon.webp", img: "img/island-zucker.webp", fx: "petal",
    houses: { der: [36, 40], die: [50, 37], das: [64, 40] }, sky: "linear-gradient(180deg,#D9C6F0,#E8C8E8 25%,#F6CCDD 50%,#FBD3D6 75%,#FCDCD3)" }
];
// How a sticker moves when it stands on an island (all others breathe).
const STK_MOVE = {
  swim: ["safari-krokodil", "safari-nilpferd", "halloween-geist", "meer-wal", "meer-delfin", "meer-fisch", "meer-qualle", "meer-seepferdchen", "meer-schildkroete", "meer-robbe", "meer-walross", "meer-krabbe", "flamingo"],
  fly: ["weltraum-rakete", "weltraum-ufo", "weltraum-komet", "weltraum-sternschnuppe", "weltraum-astronaut", "dino-flugsaurier", "dino-libelle", "safari-papagei", "laden-rentierschlitten", "weihnachten-schneeflocke", "weihnachten-stern", "laden-drachen", "laden-fledermaus", "halloween-fledermaus", "halloween-hexe", "halloween-besen", "laden-rakete", "meer-moewe", "wald-fee", "wald-eule", "wald-gluehwuermchen", "wald-drache", "wald-zauberstab", "wings", "balloon", "plane"],
  rock: ["weltraum-mondauto", "weihnachten-schlitten", "laden-schneekugel", "laden-schaukel", "laden-kuerbiskutsche", "meer-schiff", "hof-traktor", "wald-kutsche", "firetruck", "dumptruck", "train"],
  still: ["dino-vulkan", "dino-hoehle", "dino-nest", "weltraum-teleskop", "laden-weihnachtsmarkt", "laden-eisbahn", "weihnachten-lebkuchenhaus", "laden-zelt", "laden-rutsche", "laden-trampolin", "laden-spukhaus", "laden-leuchtturm", "laden-baumhaus", "laden-riesenrad", "laden-karussell", "wald-schloss", "hof-scheune", "dollhouse", "rainbow"] };
const moveOf = (id) => Object.keys(STK_MOVE).find(k => STK_MOVE[k].includes(id)) || "breathe";
let curIsland = "garten", night = false, wd = null, paradeToken = 0;
const islandById = (id) => ISLANDS.find(i => i.id === id) || ISLANDS[0];
function islandOpen(isl) {
  if (isl.shop) return owns(isl.shop);
  if (!isl.set || isl.set === "weihnachten" || isl.set === "halloween") return true;
  const sets = themedSets(), i = sets.findIndex(t => t.id === isl.set), got = state.progress.stickers;
  if (i < 0) return false;
  return i === 0 || sets[i].ids.some(id => got.includes(id)) || sets[i - 1].ids.every(id => got.includes(id));
}
const islandData = (id) => { const w = state.progress.world || (state.progress.world = {}); return w[id] || (w[id] = { s: {}, h: {} }); };
function placedIds() { const out = new Set(), w = state.progress.world || {}; for (const k in w) for (const id in (w[k].s || {})) out.add(id); return out; }
const knownSticker = (id) => ALL_STICKERS().includes(id) || (ladenItem(id) || {}).kind === "welt";
const trayIds = () => { const pl = placedIds(); return [...state.progress.stickers, ...ownedWelt()].filter(id => knownSticker(id) && !pl.has(id)); };
const unseenStickers = () => { const seen = new Set(state.progress.trayed || []); return trayIds().filter(id => !seen.has(id)); };
// Where new stickers go first: the island of the newest one she hasn't placed (if it is open), else the sea.
function newStickerIsland() {
  const u = unseenStickers(), last = u[u.length - 1] || "";
  return (ISLANDS.find(i => i.set && last.startsWith(i.set + "-") && islandOpen(i)) || ISLANDS[1]).id;
}
const retrigger = (el, cls, ms = 700) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };

// Open the world: a garden that grew comes first, then an island with new stickers to place, else where she was last.
function openGarden(pref) {
  let id = typeof pref === "string" ? pref : gardenCount() > state.progress.gardenSeen ? "garten" : unseenStickers().length ? newStickerIsland() : state.progress.lastIsland || "garten";
  if (!islandOpen(islandById(id))) id = "garten";
  show("gardenScreen");
  goIsland(id);
}
function goIsland(id) {
  const isl = islandById(id);
  paradeToken++; wd = null; document.querySelector(".stkghost")?.remove(); clearVisit();
  curIsland = isl.id; state.progress.lastIsland = isl.id;
  const g = $("garden");
  g.style.background = isl.sky; g.classList.toggle("night", night); $("nightBtn").classList.toggle("on", night);
  $("gardenEdit").hidden = !!(isl.set || isl.shop);
  setDesign(false);
  if (isl.set || isl.shop) renderIsland(isl); else renderGarden();
  $("island")?.classList.add("arrive");
  nightStars();
  renderTray();
  renderWorldBar(isl);
  enableTilt();
  if (isl.set) planVisit(true);
  // the first visit to a newly opened island: a little party, and Mila names its mission
  const seen = state.progress.islandsSeen || (state.progress.islandsSeen = []);
  if ((isl.set || isl.shop) && !seen.includes(isl.id)) {
    seen.push(isl.id);
    // (a mission she already finished gets a cheer instead of "new mission")
    const t = themedSets().find(x => x.id === isl.set), done = !t || t.ids.every(id => state.progress.stickers.includes(id));
    setTimeout(() => { if (curIsland !== isl.id || $("gardenScreen").hidden) return; confetti(); fanfare(); say([C(done ? "p-toll" : "f-mission-" + isl.set)]); }, 600);
  }
  saveProgress();
}
function renderWorldBar(isl) {
  $("worldIcon").src = isl.icon;
  $("irBtn").hidden = islandWords(isl).length < IR_MIN; $("irPick").hidden = true;
  const t = isl.set && themedSets().find(x => x.id === isl.set);
  $("gardenCount").textContent = t ? t.ids.filter(id => state.progress.stickers.includes(id)).length + " / " + t.ids.length : isl.shop ? Object.keys(islandData(isl.id).s).length : gardenCount();
  const target = unseenStickers().length ? newStickerIsland() : "";
  $("islandNav").innerHTML = ISLANDS.map(i => {
    const open = islandOpen(i), fresh = open && i.set && !(state.progress.islandsSeen || []).includes(i.id);
    const due = i.id !== curIsland && (fresh || (i.id === "garten" ? gardenCount() > state.progress.gardenSeen : i.id === target));
    return '<button class="inav' + (i.id === curIsland ? " on" : "") + (open ? "" : " locked") + '" data-isl="' + i.id + '" aria-label="' + esc(i.name) + '">' +
      '<img src="' + i.icon + '" alt="" draggable="false">' + (open ? "" : '<span class="lock">🔒</span>') + (due ? '<span class="due">!</span>' : "") + "</button>";
  }).join("");
}
$("islandNav").addEventListener("click", (e) => {
  const b = e.target.closest(".inav"); if (!b) return;
  const isl = islandById(b.dataset.isl);
  if (!islandOpen(isl) && isl.shop) { retrigger(b, "shake", 500); say([C((ladenItem(isl.shop) || {}).line)]); return; }   // it is in the Laden
  if (!islandOpen(isl)) {
    // still locked: it shakes, shows how far the mission she is on has come, and Mila says the mission
    retrigger(b, "shake", 500);
    const t = activeSet();
    b.querySelector(".need")?.remove();
    if (t && t.id !== "erste") {
      const n = t.ids.filter(id => state.progress.stickers.includes(id)).length;
      b.insertAdjacentHTML("beforeend", '<span class="need"><img src="img/cut-' + t.ids[0] + '.webp" alt="">' + n + " / " + t.ids.length + "</span>");
      setTimeout(() => b.querySelector(".need")?.remove(), 2600);
      say([C("f-mission-" + t.id)]);
    }
    return;
  }
  if (isl.id === curIsland) return;
  pop(); goIsland(isl.id);
});

function renderIsland(isl) {
  const my = islandData(isl.id), z = (y) => Math.round(10 + y * .6);
  const houses = ARTS.map(a => {
    const q = my.h[a] || { x: isl.houses[a][0], y: isl.houses[a][1] };
    return '<button class="ghouse wdrag" data-a="' + a + '" style="left:' + q.x + "%;top:" + q.y + "%;width:8%;z-index:" + Math.round(q.y) + ";--z:" + z(q.y) + 'px">' + '<span class="gorb">' + ORB(a) + '</span>' + '<span class="gshadow"></span></button>';
  }).join("");
  const stks = Object.keys(my.s).filter(knownSticker).map(id => stkHTML(id, my.s[id])).join("");
  $("garden").innerHTML = '<div class="island" id="island"><div class="floaty"><img class="base" src="' + isl.img + '" alt="" draggable="false">' + houses + stks + fxHTML(isl) + "</div></div>";
}
// Stickers further back stand a little smaller and sit deeper in the 3D island.
const stkStyle = (q) => "left:" + q.x + "%;top:" + q.y + "%;z-index:" + Math.round(q.y) + ";--z:" + Math.round(10 + q.y * .6) + "px;--d:" + (0.7 + 0.5 * q.y / 100).toFixed(3);
function stkHTML(id, q) {
  const mv = moveOf(id);
  return '<button class="stk wdrag' + (mv === "fly" ? " flies" : "") + (isGlitzer(id) ? " glitzer" : "") + '" data-id="' + id + '" aria-label="' + esc((stickerSay(id) || {}).text || "") + '" style="' + stkStyle(q) + '">' +
    '<span class="in"><img class="mv-' + mv + '" src="img/cut-' + id + '.webp" alt="" draggable="false" style="animation-delay:' + (-Math.random() * 4).toFixed(2) + 's"></span></button>';
}
function fxHTML(isl) {
  const r = Math.random, n = (k, f) => Array.from({ length: k }, f).join("");
  if (isl.fx === "snow") return n(18, () => '<span class="fx flake" style="left:' + (6 + r() * 88).toFixed(1) + "%;top:" + (4 + r() * 40).toFixed(1) + "%;--s:" + (0.7 + r() * 1.1).toFixed(2) + ";animation-delay:" + (-r() * 9).toFixed(2) + 's">❄</span>');
  if (isl.fx === "bub") return n(12, () => '<span class="fx bub" style="left:' + (28 + r() * 44).toFixed(1) + "%;top:" + (42 + r() * 20).toFixed(1) + "%;--s:" + (0.6 + r() * 0.9).toFixed(2) + ";animation-delay:" + (-r() * 6).toFixed(2) + 's"></span>');
  if (isl.fx === "ffly") return n(14, () => '<span class="fx ffly" style="left:' + (14 + r() * 72).toFixed(1) + "%;top:" + (18 + r() * 48).toFixed(1) + "%;animation-delay:" + (-r() * 7).toFixed(2) + "s," + (-r() * 2).toFixed(2) + 's"></span>');
  if (isl.fx === "petal") return n(10, () => '<span class="fx petal" style="left:' + (8 + r() * 60).toFixed(1) + "%;top:" + (8 + r() * 40).toFixed(1) + "%;--c:" + pick(["#FFB3D6", "#FFE27A", "#FFFFFF", "#C9A7F5"]) + ";animation-delay:" + (-r() * 9).toFixed(2) + 's"></span>');
  return "";
}
function nightStars() {
  const r = Math.random;
  const stars = (n, top) => Array.from({ length: n }, () => '<span class="nstar" style="left:' + (r() * 100).toFixed(1) + "%;top:" + (r() * top).toFixed(1) +
    "%;scale:" + (0.5 + r()).toFixed(2) + ";animation-delay:" + (-r() * 2.6).toFixed(2) + 's"></span>').join("");
  $("garden").insertAdjacentHTML("afterbegin", stars(30, 60));
  $("island")?.querySelector(".base")?.insertAdjacentHTML("afterend", '<span class="veil"></span>' + stars(22, 30));
}
$("nightBtn").addEventListener("click", () => {
  night = !night;
  $("garden").classList.toggle("night", night); $("nightBtn").classList.toggle("on", night);
  if (night) tone([784, 659, 523, 392], "sine", 0.3, 0.12, 0.12); else chime();
});

// The tray: every sticker she has won and not placed yet. This island's own stickers come first, then new ones, newest first.
function renderTray() {
  const isl = islandById(curIsland);
  document.querySelector("#gardenScreen .hand")?.remove();
  $("tray").hidden = !(isl.set || isl.shop);
  if (!(isl.set || isl.shop)) return;
  const seen = new Set(state.progress.trayed || []), ids = trayIds();
  const mine = (id) => id.startsWith((isl.set || "laden") + "-") ? 1 : 0;
  const order = ids.map((id, i) => [id, i]).sort((a, b) => (mine(b[0]) - mine(a[0])) || (seen.has(a[0]) - seen.has(b[0])) || (b[1] - a[1])).map(x => x[0]);
  $("trayIn").scrollLeft = 0;
  $("trayIn").innerHTML = order.length
    ? order.map((id, i) => '<button class="titem' + (seen.has(id) ? "" : " fresh") + '" data-id="' + id + '" aria-label="' + esc((stickerSay(id) || {}).text || "") +
        '" style="animation-delay:' + Math.min(i * .03, .6).toFixed(2) + 's"><img src="img/cut-' + id + '.webp" alt="" draggable="false"></button>').join("")
    : '<div class="tray-empty">⭐ ' + (state.progress.stickers.length ? "Alle Sticker sind auf den Inseln!" : "Spiel und sammle Sticker!") + "</div>";
  const t = state.progress.trayed || (state.progress.trayed = []);
  for (const id of ids) if (!t.includes(id)) t.push(id);
  // an empty island: a hand shows that a sticker goes from the tray up onto it
  const first = $("trayIn").querySelector(".titem");
  if (first && !Object.keys(islandData(isl.id).s).length) {
    const r = first.getBoundingClientRect(), sr = $("gardenScreen").getBoundingClientRect();
    $("gardenScreen").insertAdjacentHTML("beforeend", '<div class="hand" style="left:' + Math.round(r.left - sr.left + r.width / 2 - 16) + "px;top:" + Math.round(r.top - sr.top + r.height * .4) + 'px">👆</div>');
  }
}

/* moving stickers: pull one up out of the tray, move it around, or drop it back into the tray */
const islandRect = () => $("island").getBoundingClientRect();
const overTray = (y) => !$("tray").hidden && y > $("tray").getBoundingClientRect().top - 6;
const depth = (y) => 0.7 + 0.5 * Math.max(10, Math.min(99, y)) / 100;
// lowest spot a sticker can stand on: just above the tray, so none hides behind it
const yMax = (r) => $("tray").hidden ? 99 : Math.max(40, Math.min(99, ($("tray").getBoundingClientRect().top - 4 - r.top) / r.height * 100));
function houseAt(e) {
  for (const h of $("island").querySelectorAll(".ghouse")) {
    const r = h.getBoundingClientRect(), m = r.width * .3;
    if (e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m) return h;
  }
  return null;
}
function wordChip(el, id) {
  const i = stickerInfo(id); if (!i || !el) return;
  el.querySelector(".wchip")?.remove();
  const c = document.createElement("span"); c.className = "wchip";
  c.innerHTML = '<b class="' + i.art + '">' + i.art + "</b> " + esc(i.noun);
  el.appendChild(c); setTimeout(() => c.remove(), 2300);
}
const REACT = [
  [{ transform: "none" }, { transform: "translateY(-40%) scale(1.08)" }, { transform: "translateY(0) scale(1.12,.88)" }, { transform: "none" }],
  [{ transform: "rotateY(0deg)" }, { transform: "rotateY(360deg)" }],
  [{ transform: "none" }, { transform: "rotate(-14deg)" }, { transform: "rotate(12deg)" }, { transform: "rotate(-6deg)" }, { transform: "none" }],
  [{ transform: "none" }, { transform: "scale(1.3)" }, { transform: "scale(.92)" }, { transform: "none" }]];
function react(el, k) {
  const inn = el && el.querySelector(".in"); if (!inn || !inn.animate || RM()) return;
  inn.animate(REACT[k == null ? Math.floor(Math.random() * REACT.length) : k], { duration: 650, easing: "cubic-bezier(.3,1.3,.5,1)" });
}
// It lands with a squish and Mila says its word. On the right friend, the friend jumps for joy; on the wrong one, it shakes its head.
function landed(el, id, house) {
  const inn = el.querySelector(".in"), info = stickerInfo(id), w = stickerSay(id);
  if (inn.animate && !RM()) inn.animate([{ transform: "translateY(-24%) scale(1.1,.9)" }, { transform: "translateY(0) scale(1.16,.8)" }, { transform: "scale(.95,1.07)" }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.3,1.3,.5,1)" });
  sparkle(el, 8); pop(); wordChip(el, id);
  if (house && info && house.dataset.a === info.art) { retrigger(house, "happy"); sparkle(house, 16); chime(); say([C("f-ja"), w]); return; }
  if (house) retrigger(house, "nope", 550);
  if (w) say([w]);
}
// A sticker dropped on a friend stands right in front of it if it lives there, and bounces a bit away if not.
function besideHouse(h, right) {
  const hx = parseFloat(h.style.left), hy = parseFloat(h.style.top), s = Math.random() < .5 ? -1 : 1;
  return right ? { x: Math.max(3, Math.min(97, hx + s * 7)), y: Math.min(99, hy + 9) } : { x: Math.max(3, Math.min(97, hx + s * 17)), y: Math.min(99, hy + 18) };
}
const round1 = (q) => ({ x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10 });
function placeSticker(id, q, house) {
  const info = stickerInfo(id);
  if (house) q = besideHouse(house, info && house.dataset.a === info.art);
  q = round1(q);
  islandData(curIsland).s[id] = q;
  $("island").querySelector(".floaty").insertAdjacentHTML("beforeend", stkHTML(id, q));
  landed($("island").querySelector('.stk[data-id="' + id + '"]'), id, house);
  $("trayIn").querySelector('.titem[data-id="' + id + '"]')?.remove();
  if (!$("trayIn").querySelector(".titem")) renderTray();
  saveProgress();
}
// She tapped a friend: it calls its stickers, and each one hops while Mila says it.
async function parade(h) {
  const a = h.dataset.a, my = ++paradeToken;
  retrigger(h, "happy"); sparkle(h, 10);
  const els = [...$("island").querySelectorAll(".stk")].filter(el => (stickerInfo(el.dataset.id) || {}).art === a)
    .sort((p, q) => parseFloat(p.style.left) - parseFloat(q.style.left));
  await say([C("a-" + a)]);
  for (const el of els) {
    if (my !== paradeToken || !el.isConnected || $("gardenScreen").hidden) return;
    react(el, 0); wordChip(el, el.dataset.id); sparkle(el, 6);
    await say([stickerSay(el.dataset.id)]);
    await sleep(120);
  }
  if (my === paradeToken && els.length) chime();
}
$("gardenScreen").addEventListener("pointerdown", (e) => {
  if (curIsland === "garten" || wd) return;
  const t = e.target.closest(".titem");
  if (t) { wd = { kind: "tray", src: t, id: t.dataset.id, x0: e.clientX, y0: e.clientY, pid: e.pointerId, moved: false }; return; }
  const el = e.target.closest(".wdrag");
  if (!el || !$("island") || !$("island").contains(el)) return;
  e.preventDefault();
  wd = { kind: el.classList.contains("stk") ? "stk" : "house", el, id: el.dataset.id, x0: e.clientX, y0: e.clientY, pid: e.pointerId, moved: false };
  try { el.setPointerCapture(e.pointerId); } catch {}
});
$("gardenScreen").addEventListener("pointermove", (e) => {
  if (!wd || e.pointerId !== wd.pid) return;
  const dx = e.clientX - wd.x0, dy = e.clientY - wd.y0;
  if (wd.scroll != null) { $("trayIn").scrollLeft = wd.scroll - dx; wd.vx = e.clientX - wd.lx; wd.lx = e.clientX; return; }
  if (!wd.moved) {
    if (wd.kind === "tray" && wd.scroll == null) {
      if (Math.abs(dx) + Math.abs(dy) < 10) return;
      try { wd.src.setPointerCapture(wd.pid); } catch {}
      // upwards (even a bit slanted) pulls the sticker out; sideways scrolls the tray
      if (!(-dy > Math.abs(dx) * 0.35)) { wd.scroll = $("trayIn").scrollLeft; wd.vx = 0; wd.lx = e.clientX; return; }
    }
    if (wd.kind === "tray") {
      document.querySelector("#gardenScreen .hand")?.remove();
      wd.src.classList.add("taken");
      const g = document.createElement("div"); g.className = "stkghost"; g.innerHTML = '<img src="img/cut-' + wd.id + '.webp" alt="">';
      document.body.appendChild(g); wd.ghost = g; pop();
    } else {
      if (Math.abs(dx) + Math.abs(dy) < 8) return;
      wd.el.classList.add("lift"); wd.half = wd.el.getBoundingClientRect().height / 2;
    }
    wd.moved = true; paradeToken++; setTilt(0, 0);
  }
  e.preventDefault();
  const r = islandRect();
  if (wd.kind === "tray") {
    // the sticker grows or shrinks with where it would stand, so it already fits the island
    const img = wd.ghost.firstChild, ar = img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1;
    const w = r.width * 0.125 * depth((e.clientY - r.top) / r.height * 100) * 1.12, h = w * ar;
    wd.half = h / 2;
    wd.ghost.style.width = w + "px";
    wd.ghost.style.transform = "translate(" + (e.clientX - w / 2) + "px," + (e.clientY - h / 2) + "px)";
  } else {
    const el = wd.el, x = Math.max(3, Math.min(97, (e.clientX - r.left) / r.width * 100)), y = Math.max(10, Math.min(yMax(r), (e.clientY - r.top + wd.half) / r.height * 100));
    el.style.left = x + "%"; el.style.top = y + "%";
    if (wd.kind === "stk") { el.style.setProperty("--d", depth(y).toFixed(3)); $("tray").classList.toggle("drop", overTray(e.clientY)); }
  }
  if (wd.kind !== "house") {
    const v = visitAt(e), h = v ? null : houseAt(e);
    $("island").querySelectorAll(".ghouse").forEach(x => x.classList.toggle("target", x === h));
    V?.el.classList.toggle("target", !!v);
  }
});
function endWorldDrag(e, cancel) {
  if (!wd || e.pointerId !== wd.pid) return;
  const d = wd; wd = null;
  $("tray").classList.remove("drop");
  const isl = $("island");
  if (isl) isl.querySelectorAll(".ghouse.target").forEach(x => x.classList.remove("target"));
  V?.el.classList.remove("target");
  if (d.kind === "tray") {
    if (d.scroll != null) { glide(d.vx); return; }
    if (!d.moved) {      // a tap in the tray: it wiggles and Mila says it
      if (cancel) return;
      if (d.src.animate && !RM()) d.src.animate([{ transform: "none" }, { transform: "rotate(-10deg) scale(1.12)" }, { transform: "rotate(8deg) scale(1.12)" }, { transform: "none" }], { duration: 450 });
      const w = stickerSay(d.id); if (w) say([w]);
      return;
    }
    d.ghost.remove();
    if (cancel || overTray(e.clientY) || !isl) { d.src.classList.remove("taken"); pop(); return; }
    if (visitAt(e)) { giveVisit(d.id, true); return; }
    const r = islandRect();
    placeSticker(d.id, { x: Math.max(3, Math.min(97, (e.clientX - r.left) / r.width * 100)), y: Math.max(10, Math.min(yMax(r), (e.clientY - r.top + d.half) / r.height * 100)) }, houseAt(e));
    return;
  }
  const el = d.el;
  if (d.kind === "stk") {
    el.classList.remove("lift");
    if (!d.moved) {      // a tap: it does a little trick and Mila says its word
      if (cancel) return;
      paradeToken++; react(el); wordChip(el, d.id); sparkle(el, 8); pop();
      const w = stickerSay(d.id); if (w) say([w]);
      return;
    }
    if (!cancel && overTray(e.clientY)) {      // back into the tray
      delete islandData(curIsland).s[d.id];
      el.classList.add("gone"); setTimeout(() => el.remove(), 300);
      pop(); saveProgress(); renderTray();
      return;
    }
    if (!cancel && visitAt(e)) { giveVisit(d.id, false, el); return; }
    const house = cancel ? null : houseAt(e), info = stickerInfo(d.id);
    let q = { x: parseFloat(el.style.left), y: parseFloat(el.style.top) };
    if (house) q = besideHouse(house, info && house.dataset.a === info.art);
    q = round1(q);
    islandData(curIsland).s[d.id] = q;
    el.setAttribute("style", stkStyle(q));
    saveProgress();
    landed(el, d.id, house);
    return;
  }
  // a der/die/das friend
  if (!d.moved) { if (!cancel) parade(el); return; }
  const q = round1({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) });
  islandData(curIsland).h[el.dataset.a] = q;
  el.style.zIndex = Math.round(q.y); el.style.setProperty("--z", Math.round(10 + q.y * .6) + "px");
  saveProgress(); pop(); sparkle(el, 6);
}
// the tray keeps sliding a little after a swipe, like a native list
function glide(v) {
  const t = $("trayIn");
  const step = () => { if (Math.abs(v) < 0.4 || wd) return; t.scrollLeft -= v; v *= 0.93; requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
/* ---------- island visitors ----------
   Now and then Mia, Mil or Max hops onto a sticker island and asks for one of her stickers ("Hilf mir mal!", then Mila
   names it). She brings it to them, from the island or the tray: they say "Danke!", jump for joy and she gets a star. */
const VISITORS = ["mia", "mil", "max"];
// where a friend can stand on each island: the front edge, left or right
const VISIT_SPOTS = { weihnachten: [[25, 58], [75, 58]], meer: [[24, 59], [76, 59]], wald: [[27, 57], [77, 57]], hof: [[26, 58], [75, 57]] };
let V = null, visitT = 0, visitN = 0, lastKid = "";
function clearVisit() {
  clearTimeout(visitT); visitT = 0;
  if (V) { clearTimeout(V.bored); V.el.remove(); V = null; }
}
// Called when an island opens: the first friend comes after a few seconds, then every half minute or so, three at most.
function planVisit(first) {
  clearTimeout(visitT);
  if (first) visitN = 0;
  if (visitN >= 3) return;
  visitT = setTimeout(startVisit, first ? 6000 : 22000 + Math.random() * 12000);
}
// what a friend can ask for: her stickers of this island's set that are on this island or still in the tray
function visitWants(isl) {
  const t = themedSets().find(x => x.id === isl.set); if (!t) return [];
  const here = islandData(isl.id).s, tray = new Set(trayIds());
  return t.ids.filter(id => state.progress.stickers.includes(id) && (here[id] || tray.has(id)));
}
function startVisit() {
  visitT = 0;
  const isl = islandById(curIsland), fl = $("island")?.querySelector(".floaty");
  if (!isl.set || !fl || $("gardenScreen").hidden || V) return;
  if (wd || $("garden").classList.contains("design")) { visitT = setTimeout(startVisit, 4000); return; }   // she is busy: a bit later
  // from the second friend on, once a day, a friend may wish for three stickers with the same article (Neon round 2)
  const quest = visitN >= 1 && state.progress.questDay !== today() && Math.random() < .6 ? questFor(isl) : null;
  const wants = quest ? [""] : visitWants(isl); if (!wants.length) return;
  const kid = pick(VISITORS.filter(k => k !== lastKid)), want = pick(wants), left = Math.random() < .5;
  const sp = (VISIT_SPOTS[isl.id] || [[24, 58], [76, 58]])[left ? 0 : 1];
  lastKid = kid; visitN++;
  const q = { x: sp[0], y: Math.min(yMax(islandRect()) - 1, sp[1]) };
  const el = document.createElement("button");
  el.className = "visit " + (left ? "fromleft" : "fromright");
  el.setAttribute("aria-label", kid);
  el.setAttribute("style", stkStyle(q));
  el.innerHTML = '<span class="vin"><img src="img/kid-' + kid + '.webp" alt="" draggable="false"></span>' +
    (quest ? '<span class="vwant quest"><span class="qart ' + quest + '">' + quest + '</span><b class="qn">3</b></span>' : '<span class="vwant"><img src="img/cut-' + want + '.webp" alt="" draggable="false"></span>');
  fl.appendChild(el);
  V = { el, kid, want, q, bored: 0, quest, got: [] };
  pop();
  // they hop in, then ask
  setTimeout(() => { if (V && V.el === el) { el.classList.add("asking"); askVisit(); } }, 1300);
  V.bored = setTimeout(() => leaveVisit(false), quest ? 90000 : 45000);
}
function askVisit() {
  if (!V || $("gardenScreen").hidden) return;
  retrigger(V.el.querySelector(".vwant"), "wiggle", 600);
  say(V.quest ? [C("k-" + V.kid + "-hilf"), C("q-" + V.kid + "-" + V.quest)] : [C("k-" + V.kid + "-hilf"), stickerSay(V.want)]);
}
function leaveVisit() {
  if (!V) return;
  const v = V; V = null; clearTimeout(v.bored);
  v.el.classList.remove("asking", "target"); v.el.classList.add("leaving");
  setTimeout(() => v.el.remove(), 1300);
  planVisit(false);
}
// Is the finger on the friend (or their thought bubble)?
const visitAt = (e) => {
  if (!V) return null;
  const a = V.el.getBoundingClientRect(), b = V.el.querySelector(".vwant").getBoundingClientRect(), m = a.width * .45;
  const l = Math.min(a.left, b.left), t = Math.min(a.top, b.top), r = Math.max(a.right, b.right), btm = a.bottom;
  return e.clientX > l - m && e.clientX < r + m && e.clientY > t - m && e.clientY < btm + m ? V : null;
};
// She dropped a sticker on the friend. The right one: it stands next to them and they say thank you.
// Another one: it hops a bit away, the friend shakes their head, Mila names it and they ask again.
function giveVisit(id, fromTray, el) {
  const v = V, right = v.quest ? (stickerInfo(id) || {}).art === v.quest && !v.got.includes(id) : id === v.want, s = v.q.x < 50 ? 1 : -1;
  const q = round1({ x: Math.max(3, Math.min(97, v.q.x + s * (right ? 11 + 8 * v.got.length : 19))), y: Math.min(yMax(islandRect()), v.q.y + (right ? 1.5 : 4)) });
  v.el.classList.remove("target");
  islandData(curIsland).s[id] = q;
  if (fromTray) {
    $("island").querySelector(".floaty").insertAdjacentHTML("beforeend", stkHTML(id, q));
    el = $("island").querySelector('.stk[data-id="' + id + '"]');
    $("trayIn").querySelector('.titem[data-id="' + id + '"]')?.remove();
    if (!$("trayIn").querySelector(".titem")) renderTray();
  } else el.setAttribute("style", stkStyle(q));
  saveProgress();
  sparkle(el, 8); pop(); wordChip(el, id);
  if (!right) {
    retrigger(v.el.querySelector(".vin"), "nope", 550);
    say([stickerSay(id)]).then(() => sleep(300)).then(() => { if (V === v) askVisit(); });
    return;
  }
  if (v.quest) {
    v.got.push(id); react(el, 0); chime();
    const left = 3 - v.got.length, qn = v.el.querySelector(".qn"); if (qn) { qn.textContent = String(left); retrigger(qn, "wiggle", 600); }
    if (left > 0) { say([stickerSay(id)]); return; }
    // the wish is done: thank you, two stars, and one of her three stickers turns gold
    clearTimeout(v.bored); state.progress.questDay = today();
    v.el.classList.remove("asking"); v.el.classList.add("thanks");
    retrigger(v.el.querySelector(".vin"), "happy", 1300); sparkle(v.el, 18); confetti();
    const g = glitzerUp(v.got); if (g) $("island").querySelector('.stk[data-id="' + g + '"]')?.classList.add("glitzer");
    const had2 = state.progress.stickers.length;
    addStars(2); renderStars(); saveProgress();
    if (state.progress.stickers.length > had2) { roundFresh = []; renderTray(); renderWorldBar(islandById(curIsland)); }
    say([C("k-" + v.kid + "-danke"), C("q-danke")]).then(() => sleep(500)).then(() => { if (V === v) leaveVisit(); });
    return;
  }
  clearTimeout(v.bored);
  react(el, 0);
  v.el.classList.remove("asking"); v.el.classList.add("thanks");
  retrigger(v.el.querySelector(".vin"), "happy", 1300); sparkle(v.el, 18); chime(); confetti();
  // a star for helping (and if that wins a new sticker, it shows up in the tray right away)
  const had = state.progress.stickers.length;
  addStars(); renderStars(); saveProgress();
  if (state.progress.stickers.length > had) { roundFresh = []; renderTray(); renderWorldBar(islandById(curIsland)); }
  say([C("k-" + v.kid + "-danke"), stickerSay(id)]).then(() => sleep(500)).then(() => { if (V === v) leaveVisit(); });
}
// a tap on the friend: they hop and ask again
$("garden").addEventListener("click", (e) => {
  const el = e.target.closest(".visit"); if (!el || !V || V.el !== el || !el.classList.contains("asking")) return;
  pop(); askVisit();
});
$("gardenScreen").addEventListener("pointerup", (e) => endWorldDrag(e, false));
$("gardenScreen").addEventListener("pointercancel", (e) => endWorldDrag(e, true));

/* ---------- memory: find two pictures that live in the same house ---------- */
const MEM_PAIRS = 8;
function startMemory() {
  const mn = state.progress.memN = (state.progress.memN || 0) + 1;
  if (mn >= 4 && mn % 2 === 0 && startMemory2()) return;
  const pool = mixWords(Math.max(12, state.words.length), 4);
  const by = {}; for (const a of ARTS) by[a] = shuffle(pool.filter(w => w.article === a));
  // up to 8 pairs (16 cards); each article gets pairs in proportion to its words, at least one if it has any
  const want = Math.min(MEM_PAIRS, Math.max(3, state.words.length));
  const plan = {}; for (const a of ARTS) plan[a] = by[a].length ? Math.max(1, Math.floor(by[a].length / 2)) : 0;
  const total = () => ARTS.reduce((n, a) => n + plan[a], 0);
  while (total() > want) { const a = ARTS.reduce((x, y) => plan[y] > plan[x] ? y : x); plan[a]--; }
  for (let guard = 0; total() < want && guard < 20; guard++) {
    const a = ARTS.filter(x => by[x].length).reduce((x, y) => by[y].length / (plan[y] + 1) > by[x].length / (plan[x] + 1) ? y : x, ARTS.find(x => by[x].length));
    if (!a) break; plan[a]++;
  }
  let cards = [];
  for (const a of ARTS) for (let i = 0; i < plan[a] * 2; i++) cards.push(by[a][i % by[a].length]);
  if (cards.length < 6) return;
  cards = shuffle(cards);
  M = { cards, open: [], matched: new Set(), pairs: cards.length / 2, found: 0, earned: 0, lock: false };
  const cols = cards.length > 8 ? 4 : 3, rows = Math.ceil(cards.length / cols);
  $("mgrid").style.gridTemplateColumns = "repeat(" + cols + ",minmax(0,1fr))";
  $("mgrid").style.width = "min(100%, 760px, calc((100vh - 170px) * " + (cols / rows).toFixed(2) + "))";   // all rows fit on screen
  $("mgrid").innerHTML = cards.map((w, i) => '<button class="mcard deal ' + w.article + '" data-i="' + i + '" style="animation-delay:' + (i * 0.05) + 's"><span class="in"><span class="f back">★</span><span class="f front">' + faceHTML(w) + "</span></span></button>").join("");
  renderMDots();
  renderStars();
  show("memory");
  say([C("f-paare")]);
}
function renderMDots() { $("mdots").innerHTML = Array.from({ length: M.pairs }, (_, i) => '<span class="dot' + (i < M.found ? " ok" : "") + '"></span>').join(""); }
$("mgrid").addEventListener("click", (e) => {
  const b = e.target.closest(".mcard"); if (!b || !M || M.lock) return;
  const i = Number(b.dataset.i);
  if (M.matched.has(i) || M.open.includes(i)) return;
  const cw = (k) => M.lv2 ? M.cards[k].w : M.cards[k], w = cw(i);
  b.classList.add("up"); pop();
  if (!M.lv2) say([W(w)]); else if (M.cards[i].kind === "pic") say([N(w)]);
  M.open.push(i);
  if (M.open.length < 2) return;
  M.lock = true;
  const [x, y] = M.open, wx = cw(x), wy = cw(y);
  const cx = $("mgrid").children[x], cy = $("mgrid").children[y];
  if (M.lv2 ? wx.id === wy.id && M.cards[x].kind !== M.cards[y].kind : wx.article === wy.article) {
    if (M.lv2) say([W(wx)]);
    setTimeout(() => {
      M.matched.add(x); M.matched.add(y); M.open = []; M.found++; M.earned++;
      cx.classList.add("matched"); cy.classList.add("matched");
      chime(); cheer(wx.article, cy); sparkle(cx, 8); sparkle(cy, 8);
      addStars();
      renderMDots();
      M.lock = false;
      if (M.found === M.pairs) setTimeout(finishMemory, 1300);
    }, 700);
  } else {
    setTimeout(() => { boop(); cx.classList.remove("up"); cy.classList.remove("up"); M.open = []; M.lock = false; }, 1300);
  }
});
function finishMemory() {
  if (!M) return;
  const seen = new Set(), rows = [];
  for (const c of M.cards) { const w = M.lv2 ? c.w : c; if (!seen.has(w.id)) { seen.add(w.id); rows.push({ w, mark: "" }); } }
  const earned = M.earned, grew = markDay(); logDay("g");
  M = null; lastActivity = "memory";
  state.progress.lastPlayed = today(); saveProgress();
  showDone(earned, rows, stickersNow(), quizDue(), grew);
}

/* ---------- Mila's tree ----------
   The words she is learning now hang on Mila's tree as leaves: this week's words she doesn't know yet (tricky ones
   first) and older words she still mixes up. Each branch is one of three little games, taking turns:
   - Hör mal: Mila asks for a word ("Hör mal! … die Leiter") and she feeds her that leaf.
   - Mila's favourite: Mila only wants der, die or das leaves right now (her speech bubble shows that friend), and she
     feeds her all of them. These answers count for learning the words, like every other der/die/das game.
   - Falling leaves: leaves float down from the tree, Mila names one and she catches it before it reaches the grass.
   Every leaf Mila eats makes her grow: bigger, chubby, a cocoon, and at last a butterfly. After a while as a butterfly she
   flies away and leaves an egg on the tree; a new little Mila hatches and it all starts again. Every butterfly that flew
   away stays fluttering around the tree, each in its own colour. */
const MILA_STAGES = [
  { at: 0, img: "img/mila.webp", w: 17, x: 38, bottom: 46.5, mouth: [30, 40], cls: "idle" },
  { at: 8, img: "img/mila-2.webp", w: 23, x: 38, bottom: 46, mouth: [12, 32], cls: "idle" },
  { at: 18, img: "img/mila-3.webp", w: 24, x: 38, bottom: 45.5, mouth: [20, 72], cls: "idle" },
  { at: 30, img: "img/mila-4.webp", w: 10, x: 38, top: 50.5, mouth: [50, 30], cls: "cocoon" },
  { at: 45, img: "img/mila-5.webp", w: 24, x: 38, bottom: 52, mouth: [50, 22], cls: "flies" }];
// Leaves stay between 50% and 75% across, so they are on screen in portrait too.
const LEAF_SPOTS = [[57, 40], [64, 34], [70.5, 41], [60, 26], [67, 21], [54.5, 31], [71, 29], [63.5, 47]];
const TREE_GAMES = ["hoer", "art", "fall"];
const SPEAKER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const ateList = () => state.progress.ate || (state.progress.ate = []);   // every word she has fed Mila at least once
const leafCount = () => Math.max(state.progress.leaves || 0, ateList().length);   // how many leaves Mila has eaten
// One life of Mila: LIFE leaves from a little caterpillar to a butterfly that flies away (the butterfly stays for 10 leaves).
const LIFE = 55;
const lifeStart = () => state.progress.lifeStart || 0;   // how many leaves she had eaten when this Mila hatched
const milaStage = (n = leafCount()) => MILA_STAGES.reduce((k, s, i) => n - lifeStart() >= s.at ? i : k, 0);
const BFLY_SPOTS = [[52, 19], [78, 17], [49, 45], [79, 47], [66, 13], [58, 53], [46, 32], [82, 32]];   // around the tree's crown
const BFLY_HUES = [0, 150, 280, 60, 210, 320, 100, 30];
function renderFlock() {
  const n = Math.min(state.progress.butterflies || 0, BFLY_SPOTS.length);
  $("tFlock").innerHTML = Array.from({ length: n }, (_, i) => '<img class="tbfly" src="img/mila-5.webp" alt="" style="left:' + BFLY_SPOTS[i][0] + "%;top:" + BFLY_SPOTS[i][1] +
    "%;filter:hue-rotate(" + BFLY_HUES[i] + "deg) drop-shadow(0 4px 4px rgba(40,60,30,.2));animation-delay:" + (-i * .7).toFixed(1) + 's">').join("");
}
// The butterfly flies away, an egg is left behind, and a new little Mila hatches.
async function newLife(round) {
  const m = $("tMila"), alive = () => !$("milaScreen").hidden;
  m.classList.remove("asking"); retrigger(m, "away", 2400); sparkle(m, 20);
  await say([C("k-mia-tschuess")]); await sleep(900); if (!alive()) return;
  state.progress.butterflies = (state.progress.butterflies || 0) + 1;
  state.progress.lifeStart = leafCount(); saveProgress();
  renderFlock(); sparkle($("tFlock"), 14);
  $("tMilaImg").src = "img/mila-egg.webp"; m.className = "tmila egg";
  Object.assign(m.style, { left: "38%", width: "9%", top: "", bottom: "47%" });
  await say([C("k-mia-ei")]); await sleep(700); if (!alive()) return;
  m.classList.add("hatch"); sparkle(m, 16); chime(); await sleep(1100); if (!alive()) return;
  placeMila(true); confetti(); fanfare(); sparkle(m, 24); renderGrowBar(); renderMilaHome();
  await say([C("k-mia-hallomila")]);
}
let tw = null, TR = null, treeTurn = Math.floor(Math.random() * TREE_GAMES.length);   // the leaf she is dragging; this branch
function renderMilaHome() {
  $("milaHomeImg").src = MILA_STAGES[milaStage()].img;
  // the badge: this week's words she hasn't fed Mila yet
  const n = state.words.filter(w => !ateList().includes(w.id)).length;
  $("milaDue").hidden = !n; $("milaDue").textContent = n > 9 ? "9+" : String(n);
  const g = state.progress.gift || 0;
  $("milaGift").hidden = !g; $("milaGift").textContent = "+" + g;
}
function placeMila(grow) {
  const st = MILA_STAGES[milaStage()], m = $("tMila");
  $("tMilaImg").src = st.img;
  m.className = "tmila " + st.cls + (grow ? " grow" : "") + (TR && TR.asking ? " asking" : "");
  Object.assign(m.style, { left: st.x + "%", width: st.w + "%", top: st.top != null ? st.top + "%" : "", bottom: st.bottom != null ? st.bottom + "%" : "" });
}
function renderGrowBar() {
  const n = leafCount(), life = n - lifeStart(), i = milaStage(n), cur = MILA_STAGES[i], nx = MILA_STAGES[i + 1] || { at: LIFE, img: "img/mila-egg.webp" };
  const pct = Math.min(100, Math.round((life - cur.at) / (nx.at - cur.at) * 100));
  $("tGrow").innerHTML = '<span class="lfi"></span><b>' + n + '</b><span class="bar2"><i style="width:' + pct + '%"></i></span>' +
    '<img class="next" src="' + nx.img + '" alt="">';
}
const leafHTML = (w, cls, style) => '<button class="tleaf ' + cls + '" data-id="' + esc(w.id) + '" aria-label="' + esc(w.article + " " + w.noun) + '" style="' + style + '">' +
  '<span class="lf" style="animation-delay:' + (-Math.random() * 3).toFixed(2) + 's"></span>' + faceHTML(w) + "</button>";
function renderLeaves(ws) {
  $("tLeaves").innerHTML = ws.map((w, i) => leafHTML(w, "new", "left:" + LEAF_SPOTS[i][0] + "%;top:" + LEAF_SPOTS[i][1] + "%;animation-delay:" + (i * .08) + "s")).join("");
}
// A new branch: the words she is learning now, and the next of the three games.
function newLeaves() {
  const mode = TREE_GAMES[treeTurn++ % TREE_GAMES.length];
  const ws = mixWords(LEAF_SPOTS.length, 2, mode === "art" ? (w) => ARTS.includes(w.article) : undefined);
  const my = TR = { mode, ws, eaten: new Set(), want: null, art: null, asking: false, last: null, first: true, scored: new Set(), fl: [] };
  $("tHungry").hidden = true; $("tMila").classList.remove("asking");
  if (mode === "fall") $("tLeaves").innerHTML = ""; else renderLeaves(ws);
  sleep(700).then(() => {
    if (TR !== my || $("milaScreen").hidden) return;
    if (mode === "fall") { say([C("f-schau")]).then(() => { if (TR === my) { startFall(my); askLeaf(); } }); return; }
    sparkle($("tLeaves"), 12); askLeaf();
  });
}
function openTree() {
  show("milaScreen");
  TR = null; placeMila(false); renderGrowBar(); renderFlock();
  newLeaves();
  if (state.progress.gift) setTimeout(feedGifts, 700);
}
const leavesLeft = () => TR.ws.filter(w => !TR.eaten.has(w.id));
// Mila asks for the next leaf. When the branch is empty, she cheers and a button brings the next game.
function askLeaf() {
  if (!TR || $("milaScreen").hidden) return;
  const left = leavesLeft();
  if (!left.length) {
    TR.want = TR.art = null; TR.asking = false; $("tMila").classList.remove("asking");
    confetti(); chime();
    const h = $("tHungry"); h.hidden = false; Object.assign(h.style, { left: "62%", top: "36%" });
    say([C("f-supergemacht")]);
    return;
  }
  if (TR.mode === "art") {
    if (TR.art && left.some(w => artOK(w, TR.art))) return;   // she still wants more of the same
    const arts = ARTS.filter(a => left.some(w => artOK(w, a)));
    TR.art = pick(arts.filter(a => a !== TR.art).length ? arts.filter(a => a !== TR.art) : arts);
  } else {
    const other = left.filter(w => w !== TR.last);
    TR.want = pick(other.length ? other : left);
  }
  sayWant();
}
// Mila says what she wants, and her speech bubble shows it: a speaker for a word, or the der/die/das friend.
function sayWant() {
  if (!TR || !(TR.want || TR.art)) return;
  TR.asking = true;
  const m = $("tMila"), b = $("tSay");
  b.innerHTML = TR.mode === "art" ? ORB(TR.art) : SPEAKER;
  b.className = "tsay" + (TR.mode === "art" ? " art" : "");
  retrigger(m, "talk", 1000); m.classList.add("asking");
  say(TR.mode === "art" ? [C("a-" + TR.art)] : TR.first && TR.mode === "hoer" ? [C("f-hoer"), W(TR.want)] : [W(TR.want)]);
  TR.first = false;
}
const isWanted = (w) => TR.mode === "art" ? artOK(w, TR.art) : w === TR.want;
// Mila eats a leaf she wanted: it flies into her mouth, she chews, says the word, and maybe grows.
function feedMila(el, w) {
  const round = TR, before = milaStage(), st = MILA_STAGES[before], img = $("tMilaImg").getBoundingClientRect(), r = el.getBoundingClientRect();
  const mx = img.left + img.width * st.mouth[0] / 100, my = img.top + img.height * st.mouth[1] / 100;
  const dx = el._dx || 0, dy = el._dy || 0;
  el.style.pointerEvents = "none";
  round.eaten.add(w.id); round.last = w;
  if (round.mode === "art") scoreWord(w.id, true, round.scored);
  else { round.want = null; round.asking = false; $("tMila").classList.remove("asking"); }
  el.animate([{ translate: "calc(-50% + " + dx + "px) calc(-50% + " + dy + "px)", scale: 1 },
    { translate: "calc(-50% + " + (mx - (r.left + r.width / 2) + dx) + "px) calc(-50% + " + (my - (r.top + r.height / 2) + dy) + "px)", scale: .15, opacity: .6 }],
    { duration: 320, easing: "cubic-bezier(.5,0,.8,.6)", fill: "forwards" }).onfinish = () => {
    el.remove();
    const n = leafCount() + 1;
    if (!ateList().includes(w.id)) ateList().push(w.id);
    state.progress.leaves = n;
    if (round.eaten.size % 2 === 0) addStars();
    saveProgress();
    nom(); retrigger($("tMila"), "chomp", 750); sparkle($("tMila"), 10);
    renderGrowBar(); renderMilaHome();
    const now = milaStage();
    say([W(w)]).then(() => {
      if (now !== before && !$("milaScreen").hidden) {
        // she grows: a new picture with a flash, confetti and a fanfare
        placeMila(true); confetti(); fanfare(); sparkle($("tMila"), 24);
        return say([C(now === MILA_STAGES.length - 1 ? "f-supergemacht" : pick(PRAISE))]);
      }
      if (now === MILA_STAGES.length - 1 && leafCount() - lifeStart() >= LIFE && !$("milaScreen").hidden) return newLife(round);
    }).then(() => sleep(350)).then(() => { if (TR === round) askLeaf(); });
  };
}
// Not a leaf she wants: Mila shakes her head (or spits it out) and says what it is, then asks again.
function notThisLeaf(el, w) {
  const round = TR, ask = round.want || round.art;
  if (round.mode === "art") { scoreWord(w.id, false, round.scored); noteMiss(w, round.art); saveProgress(); ptui(); } else boop();
  if (el) backToTwig(el);
  retrigger($("tMila"), "nope", 550);
  say([W(w)]).then(() => sleep(400)).then(() => { if (TR === round && (round.want || round.art) === ask) sayWant(); });
}
function backToTwig(el) {
  const from = el.style.translate; el.style.translate = ""; el._dx = el._dy = 0;
  el.animate([{ translate: from || "-50% -50%" }, { translate: "-50% -50%" }], { duration: 380, easing: "cubic-bezier(.3,1.4,.5,1)" });
}
// Falling leaves: a few at a time float down past Mila, swaying; the one she asked for always comes along soon.
function startFall(my) {
  let last = 0, nextAt = 0;
  const box = $("tLeaves");
  const spawn = (t) => {
    const falling = new Set(my.fl.map(f => f.w.id)), left = leavesLeft().filter(w => !falling.has(w.id));
    if (!left.length) return;
    const w = my.want && !falling.has(my.want.id) && (Math.random() < .6 || my.fl.length >= 2) ? my.want : pick(left);
    const x = 50 + Math.random() * 22;
    box.insertAdjacentHTML("beforeend", leafHTML(w, "fall", "left:" + x.toFixed(1) + "%;top:-8%"));
    my.fl.push({ w, el: box.lastElementChild, x, y: -8, vy: 7 + Math.random() * 3, ph: Math.random() * 6 });
    nextAt = t + 1300 + Math.random() * 700;
  };
  const step = (t) => {
    if (TR !== my || $("milaScreen").hidden) return;
    const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
    if (t >= nextAt && my.fl.length < 3 && leavesLeft().length) spawn(t);
    for (const f of my.fl.slice()) {
      f.y += f.vy * dt;
      f.el.style.left = (f.x + Math.sin(t / 700 + f.ph) * 2.5).toFixed(2) + "%";
      f.el.style.top = f.y.toFixed(2) + "%";
      f.el.style.rotate = (Math.sin(t / 500 + f.ph) * 14).toFixed(1) + "deg";
      if (f.y > 104) { f.el.remove(); my.fl.splice(my.fl.indexOf(f), 1); }   // on the grass: it floats down again later
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function catchLeaf(el) {
  const my = TR, f = my.fl.find(x => x.el === el); if (!f) return;
  if (!my.want) return;
  if (f.w !== my.want) {      // not that one: it wiggles and Mila says what it is
    el.animate([{ scale: 1 }, { scale: 1.2 }, { scale: 1 }], { duration: 300 });
    return notThisLeaf(null, f.w);
  }
  my.fl.splice(my.fl.indexOf(f), 1);
  el.style.rotate = ""; pop();
  feedMila(el, f.w);
}
const nearMila = (x, y) => { const m = $("tMilaImg").getBoundingClientRect(); return x > m.left - 30 && x < m.right + 30 && y > m.top - 40 && y < m.bottom + 30; };
$("tLeaves").addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".tleaf"); if (!el || tw || !TR) return;
  e.preventDefault();
  if (TR.mode === "fall") return catchLeaf(el);
  tw = { el, pid: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false };
  try { el.setPointerCapture(e.pointerId); } catch {}
});
$("tLeaves").addEventListener("pointermove", (e) => {
  if (!tw || e.pointerId !== tw.pid) return;
  const dx = e.clientX - tw.x0, dy = e.clientY - tw.y0;
  if (!tw.moved && Math.hypot(dx, dy) < 8) return;
  if (!tw.moved) { tw.moved = true; tw.el.classList.remove("new"); tw.el.classList.add("lift"); pop(); }
  tw.el._dx = dx; tw.el._dy = dy; tw.el.style.translate = "calc(-50% + " + dx + "px) calc(-50% + " + dy + "px)";
  $("tMila").classList.toggle("hungry", nearMila(e.clientX, e.clientY));
});
function leafUp(e, cancel) {
  if (!tw || e.pointerId !== tw.pid) return;
  const d = tw; tw = null; $("tMila").classList.remove("hungry");
  const w = TR && TR.ws.find(x => x.id === d.el.dataset.id);
  if (!d.moved) {
    // a tap: the leaf wiggles and Mila says the word (in the der/die/das game only the noun, so the article stays her job)
    if (cancel || !w) return;
    d.el.animate([{ rotate: "0deg" }, { rotate: "-14deg" }, { rotate: "10deg" }, { rotate: "0deg" }], { duration: 450 });
    if (TR.mode !== "art") say([W(w)]); else if (N(w).key) say([N(w)]);
    return;
  }
  d.el.classList.remove("lift");
  if (!cancel && w && TR.asking && nearMila(e.clientX, e.clientY)) return isWanted(w) ? feedMila(d.el, w) : notThisLeaf(d.el, w);
  backToTwig(d.el);      // not on Mila (or she hasn't asked yet): back to its twig
}
$("tLeaves").addEventListener("pointerup", (e) => leafUp(e, false));
$("tLeaves").addEventListener("pointercancel", (e) => leafUp(e, true));
// a tap on Mila: she says again what she wants (with nothing to ask for, she sings der, die, das)
$("tMila").addEventListener("click", () => { if (tw) return; sparkle($("tMila"), 10); if (TR && TR.asking) sayWant(); else playChant(); });
$("tHungry").addEventListener("click", () => { pop(); newLeaves(); });

/* ---------- bubble game ----------
   Mila calls der, die or das, and that circle friend waits at the bottom with its mouth open. Bubbles with her words float up;
   she pops the ones that go with the friend and it eats them. A wrong bubble goes grey and Mila says it with its own article.
   Three rounds, one per article, each a bit faster. A star for every three right pops. */
const BUB_GOAL = 6;
const bubbleWords = () => allWords().filter(w => ARTS.includes(w.article));
function startBubbles() {
  if (bubbleWords().length < 6) return;
  // this week's words and her tricky older ones, with at least three words for every article
  const pool = mixWords(16, 6, (w) => ARTS.includes(w.article));
  for (const a of ARTS) { const have = pool.filter(w => w.article === a).length; if (have < 3) pool.push(...shuffle(bubbleWords().filter(w => w.article === a && !pool.includes(w))).slice(0, 3 - have)); }
  // Schnell-Modus (Neon round 2): after she once popped five right in a row, every other game is fast, and halfway through a round
  // the friend switches to another article; it gives two bonus stars at the end
  const bn = state.progress.bubN = (state.progress.bubN || 0) + 1, fast = !!state.progress.bubFast && bn % 2 === 0;
  B = { fast, pool, rounds: shuffle([...ARTS]).filter(a => pool.some(w => w.article === a)), r: -1, got: 0, hits: 0, streak: 0, earned: 0,
    popped: [], bubs: [], last: 0, next: 0, live: false, scored: new Set() };
  $("bfield").innerHTML = ""; $("bfriend").className = "bfriend intro";
  renderStars(); show("bubbles");
  const my = B; requestAnimationFrame(t => bubLoop(my, t));
  $("bubbles").classList.toggle("fast", fast);
  say([C(fast ? "bl-schnell" : "f-hoer")]).then(() => { if (B === my) nextBubRound(); });
}
function renderBDots() {
  const a = B.rounds[B.r] || "";
  $("bdots").innerHTML = Array.from({ length: BUB_GOAL }, (_, i) => '<span class="dot' + (i < B.got ? " " + a : "") + (i === B.got ? " now" : "") + '"></span>').join("");
}
function nextBubRound() {
  const b = B; b.r++; b.got = 0; b.live = false; b.sw = false;
  if (b.r >= b.rounds.length) return finishBubbles();
  const a = b.rounds[b.r], fr = $("bfriend");
  fr.querySelector(".orb").className = "orb " + a;
  $("blabel").className = "blabel " + a; $("blabel").textContent = a;
  fr.className = "bfriend intro"; renderBDots();
  sparkle(fr, 12); chime();
  sleep(450).then(() => say([ART(a)], 0.8)).then(() => sleep(250)).then(() => {
    if (B !== b) return;
    fr.classList.remove("intro"); b.live = true; b.next = 0;
  });
}
function spawnBubble(b, W, H) {
  const a = b.rounds[b.r], live = b.bubs.filter(x => !x.done);
  const wantTarget = !live.some(x => x.w.article === a) || Math.random() < 0.5;
  const onScreen = new Set(live.map(x => x.w.id));
  const pool = b.pool.filter(w => (w.article === a) === wantTarget && !onScreen.has(w.id));
  if (!pool.length) return;
  const w = pick(pool), size = Math.min(160, Math.max(92, Math.min(W, H) * .16)) * (0.88 + Math.random() * .24);
  const el = document.createElement("div");
  el.className = "bub"; el.dataset.id = w.id; el.style.setProperty("--s", size + "px");
  el.innerHTML = '<span class="face">' + faceHTML(w) + "</span>";
  // spread them out: start away from the bubbles that are still low on the screen
  let x = 0;
  for (let k = 0; k < 6; k++) { x = size / 2 + 10 + Math.random() * (W - size - 20); if (!live.some(o => o.y > H * .55 && Math.abs(o.x - x) < size)) break; }
  const bb = { w, el, s: size, x, y: H + size / 2, vy: H / (7 - b.r * 1.3) * (0.9 + Math.random() * .2) * (b.fast ? 1.35 : 1), amp: 10 + Math.random() * 16, f: 1 + Math.random(), ph: Math.random() * 6, done: false };
  el.style.translate = (x - size / 2) + "px " + (bb.y - size / 2) + "px";
  $("bfield").appendChild(el); b.bubs.push(bb);
}
function bubLoop(b, t) {
  if (B !== b) return;
  const dt = b.last ? Math.min(.05, (t - b.last) / 1000) : 0; b.last = t;
  const F = $("bfield"), W = F.clientWidth, H = F.clientHeight;
  if (b.live && t >= b.next && b.bubs.filter(x => !x.done).length < 3 + b.r + (b.fast ? 1 : 0)) {
    spawnBubble(b, W, H); b.next = t + (1250 - b.r * 220) * (0.8 + Math.random() * .4) * (b.fast ? .75 : 1);
  }
  for (const x of b.bubs) {
    if (x.done) continue;
    x.y -= x.vy * dt;
    const px = x.x + Math.sin(t / 1000 * x.f + x.ph) * x.amp;
    x.cx = px; x.el.style.translate = (px - x.s / 2) + "px " + (x.y - x.s / 2) + "px";
    if (x.y < -x.s) { x.done = true; x.el.remove(); }
  }
  b.bubs = b.bubs.filter(x => !x.done || x.el.isConnected);
  requestAnimationFrame(tt => bubLoop(b, tt));
}
function bubLook(x, y) {
  const o = $("bfriend").querySelector(".orb"), r = o.getBoundingClientRect(); if (!r.width) return;
  const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * .35), d = Math.hypot(dx, dy) || 1;
  o.style.setProperty("--lx", (dx / d * 3).toFixed(2) + "cqw"); o.style.setProperty("--ly", (dy / d * 3).toFixed(2) + "cqw");
}
$("bfield").addEventListener("pointerdown", (e) => {
  bubLook(e.clientX, e.clientY);
  const el = e.target.closest(".bub"), b = B;
  if (!el || !b || !b.live) return;
  const bb = b.bubs.find(x => x.el === el); if (!bb || bb.done || bb.miss) return;
  const a = b.rounds[b.r], fr = $("bfriend");
  if (bb.w.article === a) {
    bb.done = true; b.got++; b.hits++; b.streak++; scoreWord(bb.w.id, true, b.scored);
    if (!b.popped.includes(bb.w)) b.popped.push(bb.w);
    tone([520 + Math.min(b.streak, 10) * 70], "sine", 0.12, 0.1, 0.18);
    // the picture flies into the friend's mouth, the bubble bursts
    const face = el.querySelector(".face");
    flyTo(face, fr.querySelector(".orb")); munch(fr, 650);
    el.classList.add("pop"); sparkle(el, 8);
    setTimeout(() => el.remove(), 320);
    say([W(bb.w)]);
    if (b.hits % 3 === 0) { addStars(); b.earned++; }
    if (b.streak > 0 && b.streak % 5 === 0) { const c = $("bcombo"); c.textContent = "★ " + b.streak; restart(c, "show"); confetti(); if (!state.progress.bubFast) { state.progress.bubFast = true; saveProgress(); } }
    if (b.fast && !b.sw && b.got === 3 && b.got < BUB_GOAL) {   // switch: the friend now wants another article
      const other = pick(ARTS.filter(x => x !== a && b.pool.some(w => w.article === x)));
      if (other) {
        b.sw = true; b.rounds[b.r] = other; b.live = false;
        fr.querySelector(".orb").className = "orb " + other; $("blabel").className = "blabel " + other; $("blabel").textContent = other;
        retrigger(fr, "nope", 400); sparkle(fr, 10);
        say([C("bl-wechsel"), ART(other)]).then(() => { if (B === b) b.live = true; });
      }
    }
    renderBDots();
    if (b.got >= BUB_GOAL) {
      b.live = false;
      setTimeout(() => {
        if (B !== b) return;
        b.bubs.forEach(x => { if (!x.done) { x.done = true; x.el.classList.add("pop"); setTimeout(() => x.el.remove(), 320); } });
        say([C(pick(PRAISE))]).then(() => { if (B === b) nextBubRound(); });
      }, 900);
    }
  } else {
    bb.miss = true; b.streak = 0; noteMiss(bb.w, a); scoreWord(bb.w.id, false, b.scored);
    el.classList.add("miss"); boop(); retrigger(fr, "nope", 550);
    say([W(bb.w)]);
  }
});
function finishBubbles() {
  const b = B; if (!b) return;
  b.bubs.forEach(x => x.el.remove());
  const rows = b.popped.slice(0, 12).map(w => ({ w, mark: "ok" }));
  if (b.fast) { addStars(2); b.earned += 2; }
  $("bubbles").classList.remove("fast");
  const earned = b.earned, grew = markDay(); logDay("g");
  B = null; lastActivity = "bubbles";
  state.progress.lastPlayed = today(); saveProgress();
  showDone(earned, rows, stickersNow(), quizDue(), grew);
}

/* ---------- "Stimmt das?": a grown-up answers (sometimes wrong on purpose), she judges ---------- */
function startJudge() {
  if (state.words.length < 3) return;
  J = { words: mixWords(Math.min(6, state.words.length + 2), 2), i: 0, earned: 0, res: {}, phase: "", claim: "" };
  renderStars(); show("judge"); nextJudge(true);
}
function renderJDots() { $("jdots").innerHTML = J.words.map((w, i) => '<span class="dot ' + (w.id in J.res ? (J.res[w.id] ? "ok" : "miss") : "") + (i === J.i ? " now" : "") + '"></span>').join(""); }
const jPicEl = () => $("jPic").hidden ? $("jEmoji") : $("jPic");
function jTurn(who) { $("whoBig").classList.toggle("on", who === "big"); $("whoKid").classList.toggle("on", who === "kid"); }
function nextJudge(first) {
  if (J.i >= J.words.length) return finishJudge();
  const w = J.words[J.i];
  J.phase = "big"; J.claim = "";
  setPicture($("jPic"), $("jEmoji"), w);
  $("jCaption").className = "caption"; $("jCaption").innerHTML = "";
  $("jClaim").hidden = true;
  $("jcard").className = "card"; restart($("jcard"), "enter");
  document.querySelectorAll("#jChoices .choice").forEach(b => { b.disabled = false; b.className = "choice orb " + b.dataset.a; });
  $("jChoices").hidden = false; restart($("jChoices"), "enter");
  $("jThumbs").hidden = true;
  jTurn("big"); renderJDots();
  if (first) say([C("f-grosse")]);
}
function jReveal(w, ok) {
  $("jcard").className = "card " + w.article;
  $("jCaption").innerHTML = '<span class="art ' + w.article + '">' + w.article + "</span> " + esc(w.noun);
  $("jCaption").className = "caption show";
  J.res[w.id] = ok; scoreWord(w.id, ok);
  if (ok) { J.earned++; addStars(); }
  renderJDots();
}
function jNext(spoken) { const my = J; spoken.then(() => sleep(900)).then(() => { if (J === my) { J.i++; nextJudge(false); } }); }
document.querySelectorAll("#jChoices .choice").forEach(btn => btn.addEventListener("click", () => {
  if (!J) return;
  const w = J.words[J.i], a = btn.dataset.a;
  if (J.phase === "big") {
    // grown-up's claim: shown as a coloured chip and said as a question; the right phrase always follows her judgement
    J.claim = a; J.phase = "kid";
    $("jClaim").className = "claim " + a;
    $("jClaim").innerHTML = '<span class="by">' + $("whoBig").innerHTML + '</span><svg class="sym" viewBox="0 0 20 20">' + SYMS[a] + "</svg>" + a;
    $("jClaim").hidden = false;
    $("jChoices").hidden = true;
    $("jThumbs").hidden = false; restart($("jThumbs"), "enter");
    jTurn("kid"); pop();
    say([Qs(w, a), C("f-stimmt")]);
  } else if (J.phase === "fix") {
    J.phase = "";
    document.querySelectorAll("#jChoices .choice").forEach(b => b.disabled = true);
    const ok = artOK(w, a);
    if (ok) { chime(); btn.classList.add("right"); cheer(a, btn); jReveal(w, true); jNext(say([C(pick(PRAISE)), W(w)])); }
    else { noteMiss(w, a); jReveal(w, false); jNext(oops(btn, document.querySelector('#jChoices .choice[data-a="' + w.article + '"]'), w, { pic: jPicEl() })); }
  }
}));
function judge(saysRight) {
  if (!J || J.phase !== "kid") return;
  const w = J.words[J.i], claimRight = artOK(w, J.claim);
  $("jThumbs").hidden = true;
  if (saysRight && claimRight) { J.phase = ""; chime(); cheer(w.article, $("jcard")); jReveal(w, true); jNext(say([C("f-jastimmt"), W(w)])); }
  else if (!saysRight && !claimRight) {
    // she caught the mistake: now she shows the right house
    J.phase = "fix"; chime(); sparkle($("jClaim"), 10);
    document.querySelectorAll("#jChoices .choice").forEach(b => { b.disabled = b.dataset.a === J.claim; b.className = "choice orb " + b.dataset.a + (b.dataset.a === J.claim ? " wrong" : ""); });
    $("jChoices").hidden = false; restart($("jChoices"), "enter");
    say([C("f-nein"), C("f-welche")]);
  } else {
    J.phase = ""; jReveal(w, false);
    document.querySelectorAll("#jChoices .choice").forEach(b => { b.disabled = true; b.className = "choice orb " + b.dataset.a; });
    $("jChoices").hidden = false; restart($("jChoices"), "enter");
    const orb = (x) => document.querySelector('#jChoices .choice[data-a="' + x + '"]');
    jNext(oops(saysRight ? orb(J.claim) : null, orb(w.article), w, { pic: jPicEl() }));
  }
}
$("jYes").addEventListener("click", () => judge(true));
$("jNo").addEventListener("click", () => judge(false));
$("jListen").addEventListener("click", () => {
  if (!J || !J.words[J.i]) return;
  const w = J.words[J.i];
  if (J.phase === "") say([W(w)]); else if (J.phase === "kid") say([Qs(w, J.claim), C("f-stimmt")]); else say([C("f-grosse")]);
});
function finishJudge() {
  const rows = J.words.map(w => ({ w, mark: J.res[w.id] ? "ok" : "miss" }));
  const earned = J.earned, grew = markDay(); logDay("g");
  J = null; lastActivity = "judge";
  state.progress.lastPlayed = today(); saveProgress();
  showDone(earned, rows, stickersNow(), quizDue(), grew);
}

/* ---------- Sätze: read picture sentences the way the school sheet does ---------- */
// A row is: [circle] picture  malt  [circle] picture.  Names (Mila, Mil, Mia, Max) have no circle.
// After "malt" the blue circle says "den" (den Mantel), red and yellow stay die and das – exactly like the sheet.
const SCHOOL_SENTS = [["mila", "messer"], ["mama", "mauer"], ["ameise", "murmel"], ["mil", "muschel"], ["mia", "milch"], ["mann", "maus"], ["maus", "mantel"]];
const NAMES = { mila: { name: "Mila", src: "img/who-mila.webp" }, mil: { name: "Mil", src: "img/who-mil.webp" }, mia: { name: "Mia", src: "img/who-mia.webp" }, max: { name: "Max", src: "img/who-max.webp" } };
const DEN_IDS = ["turm", "hut", "tiger", "tisch", "topf", "teller", "tee", "mann", "mond", "wurm", "mantel", "mund", "eimer", "helm", "igel", "indianer", "teppich", "pinsel", "laden", "loeffel", "ball", "bleistift", "apfel", "ast", "arm", "dackel", "arzt"];   // not Polizist or Affe: that one becomes "den Polizisten"
const PAINTERS = ["mila", "mil", "mia", "max", "mama", "mann", "maus", "ameise", "wurm", "igel", "loewe", "lama", "lehrerin", "affe"];
const NO_OBJ = new Set(["polizist", "loewe", "affe", "elefant"]);   // after "malt" these change shape (den Polizisten, den Löwen, den Affen)
// Every painter × object sentence is recorded in one go. Each painter's sentences share one file ("ssp-mama"):
// [start, length, seconds to "malt", seconds to the second article] within that file. The L sentences of the older painters
// sit in a file of their own, named as a fifth entry ("ssl-mama"), so the first files never had to be encoded twice.
const SENT_T = {"ss-ameise-ampel":[0.35,1.89,0.77,1.04],"ss-ameise-birne":[2.59,1.87,0.79,1.06],"ss-ameise-brille":[4.81,1.74,0.79,1.03],"ss-ameise-eimer":[6.9,1.9,0.78,1.02],"ss-ameise-helm":[9.15,1.75,0.8,1.03],"ss-ameise-igel":[11.25,1.94,0.8,1.03],"ss-ameise-iglu":[13.54,1.881,0.77,1.03],"ss-ameise-indianer":[15.771,2.15,0.85,1.07],"ss-ameise-insel":[18.271,1.94,0.84,1.14],"ss-ameise-kiste":[20.561,1.8,0.73,0.93],"ss-ameise-lineal":[22.711,1.93,0.78,0.99],"ss-ameise-mama":[24.991,1.81,0.84,1.09],"ss-ameise-mann":[27.151,1.78,0.87,1.12],"ss-ameise-mantel":[29.281,2.09,0.9,1.17],"ss-ameise-mauer":[31.721,2.04,0.94,1.23],"ss-ameise-maus":[34.111,1.88,0.79,1.04],"ss-ameise-messer":[36.341,1.85,0.79,1.02],"ss-ameise-milch":[38.541,1.798,0.86,1.09],"ss-ameise-mond":[40.689,1.881,0.87,1.16],"ss-ameise-mund":[42.92,1.75,0.84,1.08],"ss-ameise-murmel":[45.02,1.96,0.85,1.08],"ss-ameise-muschel":[47.33,1.78,0.76,1.0],"ss-ameise-pinsel":[49.46,2.04,0.83,1.08],"ss-ameise-radio":[54.33,2.12,0.87,1.13],"ss-ameise-taxi":[56.8,2.0,0.84,1.1],"ss-ameise-teppich":[59.15,2.06,0.85,1.11],"ss-ameise-wurm":[61.56,1.94,0.84,1.1],"ss-igel-ameise":[0.35,1.92,0.63,0.88],"ss-igel-ampel":[2.62,1.675,0.62,0.93],"ss-igel-birne":[4.645,1.82,0.7,0.95],"ss-igel-brille":[6.815,1.77,0.67,0.95],"ss-igel-eimer":[8.935,1.76,0.69,0.93],"ss-igel-helm":[11.045,1.556,0.65,0.92],"ss-igel-iglu":[12.951,1.91,0.7,0.98],"ss-igel-indianer":[15.211,2.16,0.76,1.07],"ss-igel-insel":[17.721,1.91,0.72,1.02],"ss-igel-kiste":[19.981,1.66,0.58,0.82],"ss-igel-lineal":[21.991,2.02,0.71,0.99],"ss-igel-mama":[24.361,1.778,0.63,0.94],"ss-igel-mann":[26.49,1.7,0.57,0.94],"ss-igel-mantel":[28.539,1.76,0.68,0.94],"ss-igel-mauer":[30.649,1.65,0.66,0.9],"ss-igel-maus":[32.649,1.79,0.62,0.94],"ss-igel-messer":[34.789,1.93,0.77,1.02],"ss-igel-milch":[37.069,1.81,0.66,1.0],"ss-igel-mond":[39.229,1.94,0.77,1.06],"ss-igel-mund":[41.519,1.639,0.7,0.97],"ss-igel-murmel":[43.508,1.79,0.65,0.95],"ss-igel-muschel":[45.648,1.59,0.6,0.87],"ss-igel-pinsel":[47.588,1.74,0.58,0.79],"ss-igel-radio":[52.178,1.97,0.72,0.98],"ss-igel-taxi":[54.498,1.76,0.62,0.89],"ss-igel-teppich":[56.608,1.74,0.64,0.87],"ss-igel-wurm":[58.698,1.62,0.59,0.84],"ss-mama-ameise":[0.35,1.86,0.54,0.8],"ss-mama-ampel":[2.56,1.71,0.59,0.84],"ss-mama-birne":[4.62,1.75,0.63,0.91],"ss-mama-brille":[6.72,1.62,0.57,0.84],"ss-mama-eimer":[8.69,1.695,0.55,0.83],"ss-mama-helm":[10.735,1.6,0.58,0.84],"ss-mama-igel":[12.685,1.63,0.61,0.86],"ss-mama-iglu":[14.665,1.76,0.61,0.88],"ss-mama-indianer":[16.775,1.85,0.59,0.86],"ss-mama-insel":[18.975,1.7,0.6,0.91],"ss-mama-kiste":[21.025,1.74,0.58,0.87],"ss-mama-lineal":[23.115,1.89,0.6,0.85],"ss-mama-mann":[25.355,1.57,0.57,0.9],"ss-mama-mantel":[27.275,1.71,0.61,0.85],"ss-mama-mauer":[29.335,1.675,0.66,0.91],"ss-mama-maus":[31.36,1.602,0.62,0.86],"ss-mama-messer":[33.313,1.73,0.6,0.85],"ss-mama-milch":[35.393,1.61,0.57,0.84],"ss-mama-mond":[37.353,1.86,0.65,0.97],"ss-mama-mund":[39.563,1.58,0.56,0.79],"ss-mama-murmel":[41.493,1.43,0.52,0.72],"ss-mama-muschel":[43.273,1.54,0.54,0.77],"ss-mama-pinsel":[45.163,1.86,0.64,0.93],"ss-mama-radio":[49.833,1.94,0.67,0.97],"ss-mama-taxi":[52.123,1.64,0.57,0.79],"ss-mama-teppich":[54.113,1.76,0.6,0.83],"ss-mama-wurm":[56.223,1.78,0.62,0.91],"ss-mann-ameise":[0.35,1.89,0.56,0.79],"ss-mann-ampel":[2.59,1.69,0.53,0.79],"ss-mann-birne":[4.63,1.68,0.56,0.84],"ss-mann-brille":[6.66,1.58,0.56,0.79],"ss-mann-eimer":[8.59,1.82,0.56,0.91],"ss-mann-helm":[10.76,1.54,0.54,0.78],"ss-mann-igel":[12.65,1.64,0.51,0.8],"ss-mann-iglu":[14.64,1.65,0.53,0.77],"ss-mann-indianer":[16.64,1.83,0.52,0.77],"ss-mann-insel":[18.82,1.64,0.57,0.84],"ss-mann-kiste":[20.81,1.7,0.57,0.85],"ss-mann-lineal":[22.86,1.8,0.48,0.74],"ss-mann-mama":[25.01,1.56,0.55,0.83],"ss-mann-mantel":[26.92,1.69,0.49,0.77],"ss-mann-mauer":[28.96,1.58,0.51,0.82],"ss-mann-maus":[30.89,1.675,0.6,0.93],"ss-mann-messer":[32.915,1.62,0.51,0.76],"ss-mann-milch":[34.885,1.546,0.55,0.8],"ss-mann-mond":[36.781,1.58,0.5,0.76],"ss-mann-mund":[38.711,1.57,0.54,0.79],"ss-mann-murmel":[40.631,1.51,0.46,0.7],"ss-mann-muschel":[42.491,1.61,0.52,0.78],"ss-mann-pinsel":[44.451,1.69,0.5,0.79],"ss-mann-radio":[48.841,1.64,0.5,0.69],"ss-mann-taxi":[50.831,1.62,0.45,0.67],"ss-mann-teppich":[52.801,1.81,0.61,0.87],"ss-mann-wurm":[54.961,1.62,0.52,0.79],"ss-maus-ameise":[0.35,1.73,0.57,0.81],"ss-maus-ampel":[2.43,1.82,0.62,0.91],"ss-maus-birne":[4.6,1.76,0.62,0.84],"ss-maus-brille":[6.71,1.68,0.68,0.92],"ss-maus-eimer":[8.74,1.83,0.64,0.88],"ss-maus-helm":[10.92,1.65,0.62,0.86],"ss-maus-igel":[12.92,1.79,0.62,0.86],"ss-maus-iglu":[15.06,1.881,0.68,0.94],"ss-maus-indianer":[17.291,2.11,0.7,1.01],"ss-maus-insel":[19.751,1.72,0.63,0.89],"ss-maus-kiste":[21.821,1.65,0.56,0.79],"ss-maus-lineal":[23.821,1.92,0.64,0.85],"ss-maus-mama":[26.091,1.66,0.64,0.87],"ss-maus-mann":[28.101,1.59,0.62,0.87],"ss-maus-mantel":[30.041,1.63,0.62,0.82],"ss-maus-mauer":[32.021,1.71,0.65,0.93],"ss-maus-messer":[34.081,1.65,0.56,0.79],"ss-maus-milch":[36.081,1.61,0.61,0.86],"ss-maus-mond":[38.041,1.86,0.72,1.04],"ss-maus-mund":[40.251,1.64,0.64,0.9],"ss-maus-murmel":[42.241,1.76,0.66,0.91],"ss-maus-muschel":[44.351,1.85,0.65,0.93],"ss-maus-pinsel":[46.551,1.64,0.59,0.8],"ss-maus-radio":[50.938,1.73,0.55,0.79],"ss-maus-taxi":[53.017,1.77,0.62,0.81],"ss-maus-teppich":[55.137,1.94,0.67,0.98],"ss-maus-wurm":[57.427,1.71,0.64,0.85],"ss-max-ameise":[0.35,1.84,0.48,0.75],"ss-max-ampel":[2.54,1.55,0.51,0.76],"ss-max-birne":[4.44,1.51,0.46,0.72],"ss-max-brille":[6.3,1.43,0.47,0.7],"ss-max-eimer":[8.08,1.65,0.45,0.72],"ss-max-helm":[10.079,1.54,0.51,0.76],"ss-max-igel":[11.969,1.72,0.55,0.87],"ss-max-iglu":[14.039,1.64,0.46,0.69],"ss-max-indianer":[16.029,1.89,0.53,0.83],"ss-max-insel":[18.269,1.46,0.46,0.7],"ss-max-kiste":[20.079,1.5,0.46,0.7],"ss-max-lineal":[21.929,1.88,0.49,0.79],"ss-max-mama":[24.159,1.42,0.45,0.68],"ss-max-mann":[25.929,1.57,0.52,0.85],"ss-max-mantel":[27.849,1.65,0.49,0.77],"ss-max-mauer":[29.849,1.6,0.53,0.82],"ss-max-maus":[31.799,1.5,0.48,0.73],"ss-max-messer":[33.649,1.62,0.48,0.73],"ss-max-milch":[35.619,1.457,0.56,0.82],"ss-max-mond":[37.426,1.55,0.53,0.79],"ss-max-mund":[39.326,1.59,0.53,0.81],"ss-max-murmel":[41.266,1.77,0.56,0.94],"ss-max-muschel":[43.386,1.52,0.49,0.7],"ss-max-pinsel":[45.256,1.59,0.45,0.68],"ss-max-radio":[49.366,1.65,0.48,0.74],"ss-max-taxi":[51.366,1.58,0.45,0.68],"ss-max-teppich":[53.296,1.7,0.51,0.79],"ss-max-wurm":[55.346,1.45,0.45,0.69],"ss-mia-ameise":[0.35,1.72,0.46,0.76],"ss-mia-ampel":[2.42,1.45,0.4,0.63],"ss-mia-birne":[4.22,1.57,0.46,0.72],"ss-mia-brille":[6.14,1.52,0.48,0.75],"ss-mia-eimer":[8.01,1.5,0.39,0.64],"ss-mia-helm":[9.86,1.38,0.43,0.66],"ss-mia-igel":[11.59,1.51,0.41,0.68],"ss-mia-iglu":[13.45,1.63,0.43,0.69],"ss-mia-indianer":[15.43,1.7,0.4,0.68],"ss-mia-insel":[17.48,1.54,0.45,0.72],"ss-mia-kiste":[19.37,1.68,0.45,0.76],"ss-mia-lineal":[21.4,1.76,0.44,0.69],"ss-mia-mama":[23.51,1.5,0.45,0.7],"ss-mia-mann":[25.36,1.45,0.41,0.75],"ss-mia-mantel":[27.16,1.45,0.38,0.59],"ss-mia-mauer":[28.96,1.44,0.42,0.65],"ss-mia-maus":[30.75,1.5,0.41,0.66],"ss-mia-messer":[32.6,1.66,0.45,0.73],"ss-mia-milch":[34.61,1.47,0.43,0.68],"ss-mia-mond":[36.43,1.54,0.43,0.68],"ss-mia-mund":[38.32,1.43,0.43,0.66],"ss-mia-murmel":[40.1,1.49,0.41,0.65],"ss-mia-muschel":[41.939,1.55,0.47,0.7],"ss-mia-pinsel":[43.839,1.6,0.44,0.69],"ss-mia-radio":[48.079,1.68,0.45,0.72],"ss-mia-taxi":[50.109,1.48,0.42,0.62],"ss-mia-teppich":[51.939,1.7,0.45,0.73],"ss-mia-wurm":[53.989,1.62,0.47,0.77],"ss-mil-ameise":[0.35,1.55,0.29,0.52],"ss-mil-ampel":[2.25,1.51,0.45,0.69],"ss-mil-birne":[4.11,1.54,0.41,0.7],"ss-mil-brille":[6.0,1.42,0.43,0.66],"ss-mil-eimer":[7.77,1.45,0.32,0.59],"ss-mil-helm":[9.57,1.642,0.54,0.89],"ss-mil-igel":[11.562,1.48,0.38,0.63],"ss-mil-iglu":[13.392,1.6,0.38,0.61],"ss-mil-indianer":[15.342,1.76,0.44,0.69],"ss-mil-insel":[17.452,1.457,0.4,0.67],"ss-mil-kiste":[19.259,1.5,0.38,0.62],"ss-mil-lineal":[21.109,1.71,0.44,0.72],"ss-mil-mama":[23.169,1.36,0.38,0.62],"ss-mil-mann":[24.879,1.44,0.44,0.74],"ss-mil-mantel":[26.669,1.55,0.43,0.67],"ss-mil-mauer":[28.569,1.47,0.44,0.72],"ss-mil-maus":[30.389,1.4,0.32,0.58],"ss-mil-messer":[32.139,1.642,0.41,0.68],"ss-mil-milch":[34.131,1.48,0.34,0.63],"ss-mil-mond":[35.961,1.44,0.43,0.69],"ss-mil-mund":[37.751,1.38,0.41,0.62],"ss-mil-murmel":[39.481,1.44,0.4,0.67],"ss-mil-muschel":[41.271,1.49,0.41,0.66],"ss-mil-pinsel":[43.111,1.72,0.41,0.73],"ss-mil-radio":[47.471,1.71,0.45,0.74],"ss-mil-taxi":[49.531,1.67,0.44,0.69],"ss-mil-teppich":[51.551,1.65,0.35,0.65],"ss-mil-wurm":[53.551,1.52,0.41,0.66],"ss-mila-ameise":[0.35,1.72,0.48,0.75],"ss-mila-ampel":[2.42,1.63,0.51,0.77],"ss-mila-birne":[4.4,1.42,0.4,0.65],"ss-mila-brille":[6.17,1.56,0.47,0.73],"ss-mila-eimer":[8.08,1.53,0.48,0.7],"ss-mila-helm":[9.96,1.51,0.51,0.76],"ss-mila-igel":[11.82,1.61,0.52,0.79],"ss-mila-iglu":[13.78,1.62,0.46,0.72],"ss-mila-indianer":[15.75,1.94,0.52,0.82],"ss-mila-insel":[18.04,1.64,0.51,0.77],"ss-mila-kiste":[20.03,1.57,0.51,0.74],"ss-mila-lineal":[21.95,1.81,0.52,0.78],"ss-mila-mama":[24.11,1.62,0.51,0.76],"ss-mila-mann":[26.08,1.51,0.47,0.77],"ss-mila-mantel":[27.94,1.62,0.48,0.7],"ss-mila-mauer":[29.91,1.55,0.49,0.76],"ss-mila-maus":[31.81,1.5,0.53,0.76],"ss-mila-messer":[33.66,1.54,0.47,0.7],"ss-mila-milch":[35.55,1.596,0.53,0.83],"ss-mila-mond":[37.496,1.54,0.45,0.73],"ss-mila-mund":[39.386,1.43,0.45,0.74],"ss-mila-murmel":[41.166,1.41,0.41,0.66],"ss-mila-muschel":[42.926,1.64,0.52,0.82],"ss-mila-pinsel":[44.916,1.72,0.51,0.75],"ss-mila-radio":[49.265,1.64,0.46,0.69],"ss-mila-taxi":[51.255,1.53,0.42,0.61],"ss-mila-teppich":[53.135,1.61,0.44,0.67],"ss-mila-wurm":[55.095,1.56,0.47,0.77],"ss-wurm-ameise":[0.35,1.97,0.61,0.9],"ss-wurm-ampel":[2.67,1.8,0.62,0.93],"ss-wurm-birne":[4.82,1.72,0.6,0.87],"ss-wurm-brille":[6.89,1.73,0.64,0.91],"ss-wurm-eimer":[8.97,1.73,0.63,0.87],"ss-wurm-helm":[11.05,1.67,0.62,0.87],"ss-wurm-igel":[13.07,1.908,0.66,0.97],"ss-wurm-iglu":[15.327,1.81,0.63,0.87],"ss-wurm-indianer":[17.487,1.95,0.61,0.9],"ss-wurm-insel":[19.787,1.75,0.62,0.9],"ss-wurm-kiste":[21.887,1.68,0.56,0.79],"ss-wurm-lineal":[23.917,1.95,0.65,0.91],"ss-wurm-mama":[26.217,1.85,0.68,1.0],"ss-wurm-mann":[28.417,1.74,0.69,1.01],"ss-wurm-mantel":[30.507,1.84,0.67,0.93],"ss-wurm-mauer":[32.697,1.69,0.6,0.88],"ss-wurm-maus":[34.737,1.91,0.7,1.01],"ss-wurm-messer":[36.997,1.88,0.64,0.97],"ss-wurm-milch":[39.227,1.74,0.62,0.95],"ss-wurm-mond":[41.317,1.71,0.61,0.87],"ss-wurm-mund":[43.377,1.55,0.51,0.78],"ss-wurm-murmel":[45.277,1.78,0.68,0.99],"ss-wurm-muschel":[47.407,1.64,0.54,0.79],"ss-wurm-pinsel":[49.397,1.871,0.65,0.93],"ss-wurm-radio":[54.248,1.77,0.57,0.82],"ss-wurm-taxi":[56.368,2.01,0.68,0.99],"ss-wurm-teppich":[58.729,1.82,0.62,0.85],"ss-mila-laden":[0.35,1.4,0.49,0.74,"ssl-mila"],"ss-mila-limonade":[2.1,1.72,0.49,0.78,"ssl-mila"],"ss-mila-lupe":[4.17,1.46,0.48,0.78,"ssl-mila"],"ss-mila-lehrerin":[5.98,1.68,0.51,0.8,"ssl-mila"],"ss-mila-lama":[8.01,1.46,0.45,0.7,"ssl-mila"],"ss-mila-leiter":[9.82,1.41,0.48,0.7,"ssl-mila"],"ss-mila-lampe":[11.58,1.48,0.48,0.82,"ssl-mila"],"ss-mila-loeffel":[13.41,1.34,0.42,0.69,"ssl-mila"],"ss-mila-ball":[15.1,1.35,0.52,0.8,"ssl-mila"],"ss-mila-seil":[16.8,1.22,0.44,0.66,"ssl-mila"],"ss-mila-blume":[18.37,1.33,0.43,0.72,"ssl-mila"],"ss-mila-salami":[20.05,1.46,0.44,0.69,"ssl-mila"],"ss-mila-bleistift":[21.86,1.69,0.49,0.74,"ssl-mila"],"ss-mila-schaukel":[23.9,1.55,0.52,0.79,"ssl-mila"],"ss-mil-laden":[0.35,1.26,0.34,0.6,"ssl-mil"],"ss-mil-limonade":[1.96,1.55,0.41,0.61,"ssl-mil"],"ss-mil-lupe":[3.86,1.16,0.34,0.58,"ssl-mil"],"ss-mil-lehrerin":[5.37,1.5,0.37,0.67,"ssl-mil"],"ss-mil-lama":[7.22,1.22,0.3,0.53,"ssl-mil"],"ss-mil-leiter":[8.79,1.36,0.38,0.65,"ssl-mil"],"ss-mil-lampe":[10.5,1.04,0.3,0.53,"ssl-mil"],"ss-mil-loeffel":[11.89,1.27,0.37,0.6,"ssl-mil"],"ss-mil-ball":[13.51,1.21,0.41,0.65,"ssl-mil"],"ss-mil-seil":[15.07,1.27,0.37,0.6,"ssl-mil"],"ss-mil-blume":[16.69,1.22,0.31,0.57,"ssl-mil"],"ss-mil-salami":[18.26,1.59,0.43,0.71,"ssl-mil"],"ss-mil-bleistift":[20.2,1.54,0.36,0.58,"ssl-mil"],"ss-mil-schaukel":[22.09,1.59,0.42,0.66,"ssl-mil"],"ss-mia-laden":[0.35,1.42,0.41,0.72,"ssl-mia"],"ss-mia-limonade":[2.12,1.46,0.36,0.57,"ssl-mia"],"ss-mia-lupe":[3.93,1.37,0.42,0.67,"ssl-mia"],"ss-mia-lehrerin":[5.65,1.54,0.41,0.76,"ssl-mia"],"ss-mia-lama":[7.54,1.27,0.36,0.59,"ssl-mia"],"ss-mia-leiter":[9.16,1.39,0.38,0.66,"ssl-mia"],"ss-mia-lampe":[10.9,1.27,0.37,0.61,"ssl-mia"],"ss-mia-loeffel":[12.52,1.29,0.38,0.63,"ssl-mia"],"ss-mia-ball":[14.16,1.17,0.38,0.61,"ssl-mia"],"ss-mia-seil":[15.68,1.25,0.42,0.67,"ssl-mia"],"ss-mia-blume":[17.28,1.27,0.37,0.61,"ssl-mia"],"ss-mia-salami":[18.9,1.43,0.36,0.61,"ssl-mia"],"ss-mia-bleistift":[20.68,1.59,0.4,0.63,"ssl-mia"],"ss-mia-schaukel":[22.62,1.37,0.43,0.67,"ssl-mia"],"ss-max-laden":[0.35,1.4,0.45,0.72,"ssl-max"],"ss-max-limonade":[2.1,1.58,0.43,0.66,"ssl-max"],"ss-max-lupe":[4.03,1.36,0.46,0.74,"ssl-max"],"ss-max-lehrerin":[5.74,1.49,0.46,0.72,"ssl-max"],"ss-max-lama":[7.58,1.63,0.49,0.76,"ssl-max"],"ss-max-leiter":[9.56,1.47,0.5,0.74,"ssl-max"],"ss-max-lampe":[11.38,1.26,0.42,0.66,"ssl-max"],"ss-max-loeffel":[12.99,1.39,0.51,0.74,"ssl-max"],"ss-max-ball":[14.73,1.29,0.46,0.74,"ssl-max"],"ss-max-seil":[16.37,1.347,0.48,0.73,"ssl-max"],"ss-max-blume":[18.067,1.32,0.45,0.7,"ssl-max"],"ss-max-salami":[19.737,1.45,0.44,0.71,"ssl-max"],"ss-max-bleistift":[21.537,1.56,0.44,0.61,"ssl-max"],"ss-max-schaukel":[23.447,1.53,0.52,0.81,"ssl-max"],"ss-mama-laden":[0.35,1.58,0.62,0.87,"ssl-mama"],"ss-mama-limonade":[2.28,1.84,0.61,0.86,"ssl-mama"],"ss-mama-lupe":[4.47,1.57,0.63,0.92,"ssl-mama"],"ss-mama-lehrerin":[6.39,1.6,0.56,0.82,"ssl-mama"],"ss-mama-lama":[8.34,1.77,0.66,0.96,"ssl-mama"],"ss-mama-leiter":[10.46,1.59,0.63,0.88,"ssl-mama"],"ss-mama-lampe":[12.4,1.39,0.53,0.74,"ssl-mama"],"ss-mama-loeffel":[14.14,1.55,0.63,0.9,"ssl-mama"],"ss-mama-ball":[16.04,1.46,0.61,0.87,"ssl-mama"],"ss-mama-seil":[17.85,1.39,0.56,0.82,"ssl-mama"],"ss-mama-blume":[19.59,1.59,0.6,0.91,"ssl-mama"],"ss-mama-salami":[21.53,1.69,0.63,0.89,"ssl-mama"],"ss-mama-bleistift":[23.57,1.82,0.62,0.86,"ssl-mama"],"ss-mama-schaukel":[25.74,1.7,0.65,0.9,"ssl-mama"],"ss-mann-laden":[0.35,1.42,0.52,0.79,"ssl-mann"],"ss-mann-limonade":[2.12,1.72,0.53,0.78,"ssl-mann"],"ss-mann-lupe":[4.19,1.5,0.53,0.8,"ssl-mann"],"ss-mann-lehrerin":[6.04,1.73,0.55,0.89,"ssl-mann"],"ss-mann-lama":[8.12,1.49,0.5,0.76,"ssl-mann"],"ss-mann-leiter":[9.96,1.48,0.54,0.81,"ssl-mann"],"ss-mann-lampe":[11.79,1.53,0.55,0.82,"ssl-mann"],"ss-mann-loeffel":[13.67,1.42,0.5,0.77,"ssl-mann"],"ss-mann-ball":[15.44,1.36,0.49,0.77,"ssl-mann"],"ss-mann-seil":[17.15,1.41,0.54,0.79,"ssl-mann"],"ss-mann-blume":[18.91,1.48,0.54,0.79,"ssl-mann"],"ss-mann-salami":[20.74,1.45,0.47,0.71,"ssl-mann"],"ss-mann-bleistift":[22.54,1.69,0.54,0.75,"ssl-mann"],"ss-mann-schaukel":[24.58,1.43,0.5,0.75,"ssl-mann"],"ss-maus-laden":[0.35,1.49,0.61,0.84,"ssl-maus"],"ss-maus-limonade":[2.19,1.86,0.62,0.9,"ssl-maus"],"ss-maus-lupe":[4.4,1.56,0.64,0.91,"ssl-maus"],"ss-maus-lehrerin":[6.31,1.72,0.66,0.93,"ssl-maus"],"ss-maus-lama":[8.38,1.72,0.68,0.93,"ssl-maus"],"ss-maus-leiter":[10.45,1.56,0.63,0.87,"ssl-maus"],"ss-maus-lampe":[12.36,1.54,0.62,0.86,"ssl-maus"],"ss-maus-loeffel":[14.25,1.44,0.58,0.8,"ssl-maus"],"ss-maus-ball":[16.04,1.36,0.62,0.82,"ssl-maus"],"ss-maus-seil":[17.75,1.4,0.58,0.82,"ssl-maus"],"ss-maus-blume":[19.5,1.58,0.65,0.88,"ssl-maus"],"ss-maus-salami":[21.43,1.69,0.64,0.92,"ssl-maus"],"ss-maus-bleistift":[23.47,1.79,0.63,0.84,"ssl-maus"],"ss-maus-schaukel":[25.61,1.84,0.72,0.99,"ssl-maus"],"ss-ameise-laden":[0.35,1.8,0.84,1.1,"ssl-ameise"],"ss-ameise-limonade":[2.5,2.04,0.9,1.12,"ssl-ameise"],"ss-ameise-lupe":[4.89,1.85,0.93,1.21,"ssl-ameise"],"ss-ameise-lehrerin":[7.09,2.0,0.86,1.1,"ssl-ameise"],"ss-ameise-lama":[9.44,1.69,0.77,0.99,"ssl-ameise"],"ss-ameise-leiter":[11.48,1.92,0.91,1.16,"ssl-ameise"],"ss-ameise-lampe":[13.75,1.6,0.79,0.99,"ssl-ameise"],"ss-ameise-loeffel":[15.7,1.69,0.78,1.02,"ssl-ameise"],"ss-ameise-ball":[17.74,1.81,0.92,1.24,"ssl-ameise"],"ss-ameise-seil":[19.9,1.49,0.72,0.96,"ssl-ameise"],"ss-ameise-blume":[21.74,1.9,0.9,1.2,"ssl-ameise"],"ss-ameise-salami":[23.99,1.77,0.78,1.03,"ssl-ameise"],"ss-ameise-bleistift":[26.11,1.92,0.77,0.98,"ssl-ameise"],"ss-ameise-schaukel":[28.38,1.81,0.81,1.08,"ssl-ameise"],"ss-wurm-laden":[0.35,1.63,0.63,0.88,"ssl-wurm"],"ss-wurm-limonade":[2.33,1.89,0.63,0.93,"ssl-wurm"],"ss-wurm-lupe":[4.57,1.54,0.6,0.86,"ssl-wurm"],"ss-wurm-lehrerin":[6.46,1.77,0.66,0.94,"ssl-wurm"],"ss-wurm-lama":[8.58,1.7,0.64,0.96,"ssl-wurm"],"ss-wurm-leiter":[10.63,1.79,0.69,1.02,"ssl-wurm"],"ss-wurm-lampe":[12.77,1.68,0.63,0.94,"ssl-wurm"],"ss-wurm-loeffel":[14.8,1.59,0.62,0.88,"ssl-wurm"],"ss-wurm-ball":[16.74,1.48,0.66,0.91,"ssl-wurm"],"ss-wurm-seil":[18.57,1.72,0.66,1.05,"ssl-wurm"],"ss-wurm-blume":[20.64,1.58,0.65,0.92,"ssl-wurm"],"ss-wurm-salami":[22.57,1.73,0.66,0.97,"ssl-wurm"],"ss-wurm-bleistift":[24.65,1.63,0.54,0.76,"ssl-wurm"],"ss-wurm-schaukel":[26.63,1.61,0.57,0.85,"ssl-wurm"],"ss-igel-laden":[0.35,1.6,0.64,0.94,"ssl-igel"],"ss-igel-limonade":[2.3,1.77,0.63,0.87,"ssl-igel"],"ss-igel-lupe":[4.42,1.47,0.59,0.85,"ssl-igel"],"ss-igel-lehrerin":[6.24,1.69,0.61,0.86,"ssl-igel"],"ss-igel-lama":[8.28,1.78,0.69,0.97,"ssl-igel"],"ss-igel-leiter":[10.41,1.67,0.68,0.94,"ssl-igel"],"ss-igel-lampe":[12.43,1.49,0.63,0.85,"ssl-igel"],"ss-igel-loeffel":[14.27,1.81,0.8,1.09,"ssl-igel"],"ss-igel-ball":[16.43,1.44,0.61,0.88,"ssl-igel"],"ss-igel-seil":[18.22,1.48,0.6,0.86,"ssl-igel"],"ss-igel-blume":[20.05,1.68,0.71,1.01,"ssl-igel"],"ss-igel-salami":[22.08,1.76,0.68,0.93,"ssl-igel"],"ss-igel-bleistift":[24.19,1.8,0.62,0.88,"ssl-igel"],"ss-igel-schaukel":[26.34,1.67,0.63,0.9,"ssl-igel"],"ss-loewe-maus":[0.35,1.652,0.69,0.94],"ss-loewe-mann":[2.352,1.58,0.7,1.02],"ss-loewe-mond":[4.282,1.6,0.66,0.93],"ss-loewe-mauer":[6.232,1.59,0.63,0.94],"ss-loewe-wurm":[8.172,1.61,0.65,0.9],"ss-loewe-mama":[10.132,1.55,0.67,0.94],"ss-loewe-messer":[12.032,1.68,0.65,0.91],"ss-loewe-mantel":[14.062,1.57,0.65,0.9],"ss-loewe-murmel":[15.982,1.39,0.63,0.84],"ss-loewe-mund":[17.722,1.55,0.63,0.87],"ss-loewe-milch":[19.622,1.64,0.7,1.02],"ss-loewe-ameise":[21.612,1.77,0.69,0.93],"ss-loewe-muschel":[23.732,1.62,0.66,1.0],"ss-loewe-eimer":[25.702,1.64,0.69,0.98],"ss-loewe-helm":[27.692,1.56,0.63,0.94],"ss-loewe-ampel":[29.602,1.53,0.61,0.86],"ss-loewe-igel":[31.482,1.63,0.68,0.94],"ss-loewe-taxi":[33.462,1.58,0.6,0.83],"ss-loewe-insel":[35.392,1.58,0.63,0.9],"ss-loewe-indianer":[37.322,1.72,0.61,0.9],"ss-loewe-kiste":[39.392,1.69,0.65,0.91],"ss-loewe-birne":[41.432,1.53,0.63,0.91],"ss-loewe-brille":[43.312,1.51,0.68,0.98],"ss-loewe-radio":[45.172,1.73,0.65,0.93],"ss-loewe-teppich":[47.252,1.57,0.63,0.85],"ss-loewe-pinsel":[49.172,1.48,0.57,0.82],"ss-loewe-lineal":[51.002,1.7,0.68,0.93],"ss-loewe-iglu":[53.052,1.76,0.7,1.0],"ss-loewe-laden":[55.162,1.55,0.64,0.91],"ss-loewe-limonade":[57.062,1.76,0.64,0.86],"ss-loewe-lupe":[59.172,1.54,0.63,0.89],"ss-loewe-lehrerin":[61.062,1.98,0.76,1.1],"ss-loewe-lama":[63.392,1.73,0.65,0.93],"ss-loewe-leiter":[65.472,1.735,0.71,1.0],"ss-loewe-lampe":[67.557,1.51,0.57,0.83],"ss-loewe-loeffel":[69.417,1.58,0.66,0.92],"ss-loewe-ball":[71.347,1.43,0.64,0.89],"ss-loewe-seil":[73.127,1.67,0.65,0.94],"ss-loewe-blume":[75.147,1.5,0.61,0.85],"ss-loewe-salami":[76.997,1.83,0.72,1.03],"ss-loewe-bleistift":[79.177,1.76,0.61,0.83],"ss-loewe-schaukel":[81.287,1.64,0.63,0.89],"ss-lama-maus":[0.35,1.53,0.71,0.93],"ss-lama-mann":[2.23,1.58,0.77,1.02],"ss-lama-mond":[4.16,1.64,0.71,0.96],"ss-lama-mauer":[6.15,1.58,0.72,0.98],"ss-lama-wurm":[8.08,1.67,0.75,1.04],"ss-lama-mama":[10.1,1.49,0.68,0.9],"ss-lama-messer":[11.94,1.73,0.76,1.01],"ss-lama-mantel":[14.02,1.74,0.77,1.02],"ss-lama-murmel":[16.11,1.69,0.72,0.98],"ss-lama-mund":[18.15,1.53,0.73,0.95],"ss-lama-milch":[20.03,1.57,0.72,0.95],"ss-lama-ameise":[21.95,2.32,0.91,1.24],"ss-lama-muschel":[24.62,1.54,0.69,0.9],"ss-lama-eimer":[26.51,1.7,0.76,1.01],"ss-lama-helm":[28.56,1.7,0.72,0.99],"ss-lama-ampel":[30.61,1.69,0.72,0.99],"ss-lama-igel":[32.65,1.65,0.68,0.94],"ss-lama-taxi":[34.65,1.78,0.74,0.97],"ss-lama-insel":[36.78,1.76,0.76,1.03],"ss-lama-indianer":[38.89,1.88,0.76,1.01],"ss-lama-kiste":[41.12,1.81,0.79,1.07],"ss-lama-birne":[43.28,1.56,0.71,0.97],"ss-lama-brille":[45.19,1.6,0.75,1.02],"ss-lama-radio":[47.14,1.77,0.72,0.98],"ss-lama-teppich":[49.26,1.76,0.73,0.98],"ss-lama-pinsel":[51.37,1.71,0.71,0.96],"ss-lama-lineal":[53.43,2.08,0.85,1.18],"ss-lama-iglu":[55.86,1.52,0.66,0.89],"ss-lama-laden":[57.73,1.7,0.79,1.03],"ss-lama-limonade":[59.78,2.05,0.84,1.12],"ss-lama-lupe":[62.18,1.76,0.79,1.1],"ss-lama-lehrerin":[64.29,1.91,0.79,1.05],"ss-lama-leiter":[66.55,2.0,0.87,1.19],"ss-lama-lampe":[68.9,1.67,0.73,0.96],"ss-lama-loeffel":[70.92,1.63,0.77,1.01],"ss-lama-ball":[72.9,1.52,0.72,0.98],"ss-lama-seil":[74.77,1.61,0.74,0.98],"ss-lama-blume":[76.73,1.42,0.66,0.84],"ss-lama-salami":[78.5,1.83,0.78,1.02],"ss-lama-bleistift":[80.68,1.89,0.74,0.97],"ss-lama-schaukel":[82.92,1.72,0.74,1.01],"ss-lehrerin-maus":[0.35,1.67,0.8,1.04],"ss-lehrerin-mann":[2.37,1.84,0.93,1.24],"ss-lehrerin-mond":[4.56,1.76,0.87,1.15],"ss-lehrerin-mauer":[6.67,1.51,0.76,0.98],"ss-lehrerin-wurm":[8.53,1.72,0.85,1.11],"ss-lehrerin-mama":[10.6,1.81,0.88,1.16],"ss-lehrerin-messer":[12.76,1.95,0.93,1.19],"ss-lehrerin-mantel":[15.06,1.78,0.82,1.08],"ss-lehrerin-murmel":[17.19,1.76,0.84,1.09],"ss-lehrerin-mund":[19.3,1.8,0.92,1.22],"ss-lehrerin-milch":[21.45,1.55,0.72,0.97],"ss-lehrerin-ameise":[23.35,1.98,0.8,1.07],"ss-lehrerin-muschel":[25.68,1.67,0.77,1.04],"ss-lehrerin-eimer":[27.7,1.59,0.72,0.99],"ss-lehrerin-helm":[29.64,1.69,0.84,1.08],"ss-lehrerin-ampel":[31.68,1.75,0.8,1.04],"ss-lehrerin-igel":[33.78,1.91,0.89,1.15],"ss-lehrerin-taxi":[36.04,1.72,0.75,0.98],"ss-lehrerin-insel":[38.11,1.61,0.81,1.04],"ss-lehrerin-indianer":[40.07,1.94,0.78,1.05],"ss-lehrerin-kiste":[42.36,1.76,0.79,1.05],"ss-lehrerin-birne":[44.47,1.76,0.85,1.12],"ss-lehrerin-brille":[46.58,1.66,0.84,1.11],"ss-lehrerin-radio":[48.59,1.84,0.81,1.06],"ss-lehrerin-teppich":[50.78,1.79,0.83,1.08],"ss-lehrerin-pinsel":[52.92,1.85,0.78,1.06],"ss-lehrerin-lineal":[55.12,2.01,0.83,1.12],"ss-lehrerin-iglu":[57.48,1.94,0.85,1.08],"ss-lehrerin-laden":[59.77,1.78,0.87,1.13],"ss-lehrerin-limonade":[61.9,2.02,0.83,1.08],"ss-lehrerin-lupe":[64.27,1.79,0.87,1.2],"ss-lehrerin-lama":[66.41,1.93,0.85,1.14],"ss-lehrerin-leiter":[68.69,1.85,0.84,1.09],"ss-lehrerin-lampe":[70.89,1.65,0.78,1.03],"ss-lehrerin-loeffel":[72.89,1.76,0.81,1.07],"ss-lehrerin-ball":[75.0,1.66,0.82,1.04],"ss-lehrerin-seil":[77.01,1.54,0.74,0.99],"ss-lehrerin-blume":[78.9,1.72,0.81,1.08],"ss-lehrerin-salami":[80.97,1.96,0.89,1.16],"ss-lehrerin-bleistift":[83.28,2.15,0.82,1.08],"ss-lehrerin-schaukel":[85.78,1.69,0.77,1.02],"ss-mila-apfel":[0.3,1.74,0.58,0.88,"ssa-mila"],"ss-mila-ast":[2.34,1.84,0.63,1.0,"ssa-mila"],"ss-mila-arm":[4.48,1.75,0.63,0.99,"ssa-mila"],"ss-mila-dackel":[6.53,1.72,0.57,0.9,"ssa-mila"],"ss-mila-hand":[8.55,1.64,0.61,0.95,"ssa-mila"],"ss-mila-lamm":[10.49,1.49,0.55,0.83,"ssa-mila"],"ss-mila-arzt":[12.28,1.77,0.57,0.89,"ssa-mila"],"ss-mila-gras":[14.35,1.82,0.58,0.89,"ssa-mila"],"ss-mila-banane":[16.47,1.93,0.62,0.93,"ssa-mila"],"ss-mil-apfel":[0.3,2.04,0.65,1.02,"ssa-mil"],"ss-mil-ast":[2.64,1.88,0.65,1.04,"ssa-mil"],"ss-mil-arm":[4.82,1.87,0.6,0.97,"ssa-mil"],"ss-mil-dackel":[6.99,1.75,0.58,0.9,"ssa-mil"],"ss-mil-hand":[9.04,1.63,0.57,0.9,"ssa-mil"],"ss-mil-lamm":[10.97,1.65,0.55,0.99,"ssa-mil"],"ss-mil-arzt":[12.92,1.69,0.46,0.83,"ssa-mil"],"ss-mil-gras":[14.91,1.75,0.49,0.89,"ssa-mil"],"ss-mil-banane":[16.96,1.73,0.49,0.89,"ssa-mil"],"ss-mia-apfel":[0.3,1.59,0.48,0.77,"ssa-mia"],"ss-mia-ast":[2.19,1.56,0.45,0.85,"ssa-mia"],"ss-mia-arm":[4.05,1.58,0.47,0.89,"ssa-mia"],"ss-mia-dackel":[5.93,1.68,0.5,0.91,"ssa-mia"],"ss-mia-hand":[7.91,1.75,0.56,1.02,"ssa-mia"],"ss-mia-lamm":[9.96,1.73,0.57,1.02,"ssa-mia"],"ss-mia-arzt":[11.99,1.94,0.57,1.02,"ssa-mia"],"ss-mia-gras":[14.23,2.08,0.53,0.98,"ssa-mia"],"ss-mia-banane":[16.61,1.98,0.57,1.08,"ssa-mia"],"ss-max-apfel":[0.3,1.93,0.58,1.04,"ssa-max"],"ss-max-ast":[2.53,1.52,0.53,0.79,"ssa-max"],"ss-max-arm":[4.35,1.43,0.46,0.68,"ssa-max"],"ss-max-dackel":[6.08,1.5,0.47,0.74,"ssa-max"],"ss-max-hand":[7.88,1.37,0.48,0.72,"ssa-max"],"ss-max-lamm":[9.55,1.35,0.44,0.68,"ssa-max"],"ss-max-arzt":[11.2,1.6,0.48,0.73,"ssa-max"],"ss-max-gras":[13.1,1.57,0.47,0.7,"ssa-max"],"ss-max-banane":[14.97,1.58,0.47,0.72,"ssa-max"],"ss-mama-apfel":[0.3,1.91,0.59,0.88,"ssa-mama"],"ss-mama-ast":[2.51,1.73,0.57,0.84,"ssa-mama"],"ss-mama-arm":[4.54,1.81,0.59,0.91,"ssa-mama"],"ss-mama-dackel":[6.65,1.82,0.58,0.85,"ssa-mama"],"ss-mama-hand":[8.77,1.68,0.58,0.86,"ssa-mama"],"ss-mama-lamm":[10.75,1.77,0.61,0.93,"ssa-mama"],"ss-mama-arzt":[12.82,1.85,0.6,1.03,"ssa-mama"],"ss-mama-gras":[14.97,1.89,0.64,1.07,"ssa-mama"],"ss-mama-banane":[17.16,2.0,0.63,1.05,"ssa-mama"],"ss-mann-apfel":[0.3,2.21,0.86,1.31,"ssa-mann"],"ss-mann-ast":[2.81,2.24,1.03,1.52,"ssa-mann"],"ss-mann-arm":[5.35,1.94,0.8,1.3,"ssa-mann"],"ss-mann-dackel":[7.59,2.26,0.86,1.36,"ssa-mann"],"ss-mann-hand":[10.15,2.38,0.98,1.57,"ssa-mann"],"ss-mann-lamm":[12.83,2.34,0.97,1.48,"ssa-mann"],"ss-mann-arzt":[15.47,2.34,0.85,1.35,"ssa-mann"],"ss-mann-gras":[18.11,2.44,0.93,1.47,"ssa-mann"],"ss-mann-banane":[20.85,2.56,0.97,1.49,"ssa-mann"],"ss-maus-apfel":[0.3,2.48,0.98,1.49,"ssa-maus"],"ss-maus-ast":[3.08,2.44,1.04,1.54,"ssa-maus"],"ss-maus-arm":[5.82,1.61,0.65,0.93,"ssa-maus"],"ss-maus-dackel":[7.73,1.65,0.65,0.92,"ssa-maus"],"ss-maus-hand":[9.68,1.74,0.7,0.98,"ssa-maus"],"ss-maus-lamm":[11.72,1.8,0.74,1.07,"ssa-maus"],"ss-maus-arzt":[13.82,1.86,0.72,0.99,"ssa-maus"],"ss-maus-gras":[15.98,2.02,0.71,1.04,"ssa-maus"],"ss-maus-banane":[18.3,2.16,0.74,1.06,"ssa-maus"],"ss-ameise-apfel":[0.3,2.46,1.14,1.52,"ssa-ameise"],"ss-ameise-ast":[3.06,2.31,1.05,1.39,"ssa-ameise"],"ss-ameise-arm":[5.67,2.26,1.07,1.44,"ssa-ameise"],"ss-ameise-dackel":[8.23,2.21,1.04,1.37,"ssa-ameise"],"ss-ameise-hand":[10.74,2.16,1.09,1.42,"ssa-ameise"],"ss-ameise-lamm":[13.2,2.13,1.12,1.43,"ssa-ameise"],"ss-ameise-arzt":[15.63,2.45,1.11,1.45,"ssa-ameise"],"ss-ameise-gras":[18.38,2.46,1.08,1.44,"ssa-ameise"],"ss-ameise-banane":[21.14,2.45,1.02,1.4,"ssa-ameise"],"ss-wurm-apfel":[0.3,2.36,0.98,1.37,"ssa-wurm"],"ss-wurm-ast":[2.96,2.07,0.79,1.17,"ssa-wurm"],"ss-wurm-arm":[5.33,1.92,0.81,1.17,"ssa-wurm"],"ss-wurm-dackel":[7.55,2.25,0.92,1.32,"ssa-wurm"],"ss-wurm-hand":[10.1,2.44,0.84,1.41,"ssa-wurm"],"ss-wurm-lamm":[12.84,2.7,1.05,1.63,"ssa-wurm"],"ss-wurm-arzt":[15.84,3.13,1.34,1.96,"ssa-wurm"],"ss-wurm-gras":[19.27,2.55,0.94,1.39,"ssa-wurm"],"ss-wurm-banane":[22.12,2.49,0.94,1.4,"ssa-wurm"],"ss-igel-apfel":[0.3,2.9,1.19,1.77,"ssa-igel"],"ss-igel-ast":[3.5,2.79,1.17,1.78,"ssa-igel"],"ss-igel-arm":[6.59,2.72,1.17,1.75,"ssa-igel"],"ss-igel-dackel":[9.61,2.04,0.85,1.25,"ssa-igel"],"ss-igel-hand":[11.95,1.71,0.79,1.09,"ssa-igel"],"ss-igel-lamm":[13.96,1.79,0.77,1.08,"ssa-igel"],"ss-igel-arzt":[16.05,2.02,0.8,1.11,"ssa-igel"],"ss-igel-gras":[18.37,2.06,0.77,1.1,"ssa-igel"],"ss-igel-banane":[20.73,2.09,0.83,1.15,"ssa-igel"],"ss-loewe-apfel":[0.3,2.4,1.0,1.45,"ssa-loewe"],"ss-loewe-ast":[3.0,2.53,1.16,1.57,"ssa-loewe"],"ss-loewe-arm":[5.83,2.38,1.18,1.59,"ssa-loewe"],"ss-loewe-dackel":[8.51,2.52,1.19,1.61,"ssa-loewe"],"ss-loewe-hand":[11.33,2.4,1.22,1.62,"ssa-loewe"],"ss-loewe-lamm":[14.03,2.36,1.19,1.61,"ssa-loewe"],"ss-loewe-arzt":[16.69,2.52,1.12,1.53,"ssa-loewe"],"ss-loewe-gras":[19.51,2.68,1.19,1.6,"ssa-loewe"],"ss-loewe-banane":[22.49,2.01,0.75,1.12,"ssa-loewe"],"ss-lama-apfel":[0.3,1.96,0.82,1.1,"ssa-lama"],"ss-lama-ast":[2.56,1.98,0.82,1.16,"ssa-lama"],"ss-lama-arm":[4.84,1.86,0.81,1.14,"ssa-lama"],"ss-lama-dackel":[7.0,1.9,0.82,1.12,"ssa-lama"],"ss-lama-hand":[9.2,1.86,0.82,1.14,"ssa-lama"],"ss-lama-lamm":[11.36,1.9,0.83,1.18,"ssa-lama"],"ss-lama-arzt":[13.56,2.1,0.85,1.15,"ssa-lama"],"ss-lama-gras":[15.96,2.19,0.88,1.24,"ssa-lama"],"ss-lama-banane":[18.45,2.09,0.92,1.23,"ssa-lama"],"ss-lehrerin-apfel":[0.3,2.08,0.9,1.19,"ssa-lehrerin"],"ss-lehrerin-ast":[2.68,2.04,0.91,1.23,"ssa-lehrerin"],"ss-lehrerin-arm":[5.02,2.03,0.96,1.29,"ssa-lehrerin"],"ss-lehrerin-dackel":[7.35,2.15,0.97,1.33,"ssa-lehrerin"],"ss-lehrerin-hand":[9.8,2.03,1.08,1.4,"ssa-lehrerin"],"ss-lehrerin-lamm":[12.13,2.13,1.07,1.38,"ssa-lehrerin"],"ss-lehrerin-arzt":[14.56,2.41,1.09,1.46,"ssa-lehrerin"],"ss-lehrerin-gras":[17.27,2.4,1.1,1.41,"ssa-lehrerin"],"ss-lehrerin-banane":[19.97,2.37,1.06,1.41,"ssa-lehrerin"],"ss-affe-maus":[0.3,2.31,1.0,1.37],"ss-affe-mann":[2.91,2.13,1.04,1.44],"ss-affe-mond":[5.34,2.38,1.07,1.48],"ss-affe-mauer":[8.02,2.31,1.09,1.48],"ss-affe-wurm":[10.63,2.26,0.96,1.35],"ss-affe-mama":[13.19,2.27,1.02,1.42],"ss-affe-messer":[15.76,2.26,0.97,1.35],"ss-affe-mantel":[18.32,2.43,1.11,1.49],"ss-affe-murmel":[21.05,2.34,1.07,1.47],"ss-affe-mund":[23.69,1.69,0.66,1.0],"ss-affe-milch":[25.68,1.74,0.68,1.01],"ss-affe-ameise":[27.72,1.93,0.66,0.97],"ss-affe-muschel":[29.95,1.7,0.62,0.93],"ss-affe-eimer":[31.95,1.85,0.64,0.97],"ss-affe-helm":[34.1,1.78,0.66,0.98],"ss-affe-ampel":[36.18,1.99,0.7,1.06],"ss-affe-igel":[38.47,2.16,0.8,1.17],"ss-affe-taxi":[40.93,2.18,0.73,1.09],"ss-affe-insel":[43.41,2.08,0.74,1.12],"ss-affe-indianer":[45.79,2.3,0.77,1.14],"ss-affe-kiste":[48.39,2.17,0.77,1.15],"ss-affe-birne":[50.86,2.14,0.82,1.22],"ss-affe-brille":[53.3,1.93,0.76,1.12],"ss-affe-radio":[55.53,1.86,0.65,0.94],"ss-affe-teppich":[57.69,1.89,0.74,1.01],"ss-affe-pinsel":[59.88,1.87,0.73,1.0],"ss-affe-lineal":[62.05,2.0,0.73,1.02],"ss-affe-iglu":[64.35,1.93,0.75,1.04],"ss-affe-laden":[66.58,1.71,0.7,0.94],"ss-affe-limonade":[68.59,2.56,0.97,1.32],"ss-affe-lupe":[71.45,2.19,1.01,1.35],"ss-affe-lehrerin":[73.94,2.36,1.01,1.37],"ss-affe-lama":[76.6,2.32,1.01,1.34],"ss-affe-leiter":[79.22,2.18,0.99,1.3],"ss-affe-lampe":[81.7,2.16,0.98,1.32],"ss-affe-loeffel":[84.16,2.19,1.02,1.38],"ss-affe-ball":[86.65,2.14,1.11,1.47],"ss-affe-seil":[89.09,1.71,0.67,0.93],"ss-affe-blume":[91.1,1.72,0.7,0.95],"ss-affe-salami":[93.12,1.78,0.6,0.82],"ss-affe-bleistift":[95.2,2.07,0.67,0.89],"ss-affe-schaukel":[97.57,1.65,0.61,0.83],"ss-affe-apfel":[99.52,1.78,0.71,0.93],"ss-affe-ast":[101.6,1.87,0.76,0.99],"ss-affe-arm":[103.77,1.79,0.76,1.0],"ss-affe-dackel":[105.86,1.86,0.76,0.99],"ss-affe-hand":[108.02,1.79,0.83,1.06],"ss-affe-lamm":[110.11,1.74,0.74,0.98],"ss-affe-arzt":[112.15,1.87,0.75,0.97],"ss-affe-gras":[114.32,1.95,0.7,0.93],"ss-affe-banane":[116.57,1.98,0.71,0.94]};
const sentFile = (k) => SENT_T[k][4] || "ssp-" + k.split("-")[1];
const sentWord = (id) => { const w = findWord(id); return w && NOUN_IDS.has(w.id) && norm(w.noun) === w.id && W(w).key ? w : null; };
function sentPart(id, obj) {
  if (NAMES[id]) return { id, name: NAMES[id].name, src: NAMES[id].src, art: "", say: C("st-" + id), noun: NAMES[id].name };
  const w = sentWord(id); if (!w || (obj && NO_OBJ.has(id))) return null;
  const art = obj && w.article === "der" ? "den" : w.article;
  return { id, w, art, noun: w.noun, say: art === "den" ? { key: "st-den-" + w.id, text: "den " + w.noun } : W(w) };
}
function makeSent(s, o) { const a = sentPart(s, false), b = sentPart(o, true); return a && b ? { s: a, o: b } : null; }
function sentList() {
  // two school sentences in turn, then three new ones: this week's words first, painted by anyone
  const pr = state.progress, out = [];
  let k = Number(pr.sentNext) || 0;
  for (let n = 0; n < 2; n++) { const t = makeSent(...SCHOOL_SENTS[(k + n) % SCHOOL_SENTS.length]); if (t) out.push(t); }
  pr.sentNext = (k + 2) % SCHOOL_SENTS.length;
  const week = new Set(state.words.map(w => w.id));
  const ids = [...NOUN_IDS].filter(id => !NO_OBJ.has(id));
  const objs = [...shuffle(ids.filter(id => week.has(id))), ...shuffle(ids.filter(id => !week.has(id)))];
  for (let tries = 0; out.length < 5 && tries < 40; tries++) {
    const s = pick(PAINTERS), o = objs[tries % objs.length];
    if (!SENT_T["ss-" + s + "-" + o]) continue;          // only sentences recorded in one go
    if (s === o || out.some(x => x.s.id === s && x.o.id === o)) continue;
    const t = makeSent(s, o); if (t) out.push(t);
  }
  return out;
}
const cap = (a) => a ? a[0].toUpperCase() + a.slice(1) : a;
function tChunks(t) {  // what Mila says, slot by slot
  return [{ slot: t.s.art ? [0, 1] : [1], say: t.s.say }, { slot: [2], say: C("st-malt") }, { slot: [3, 4], say: t.o.say }];
}
function picHTML(p) {
  if (p.w) return faceHTML(p.w);
  return '<img class="pic" src="' + p.src + '" alt="">';
}
function circleHTML(art, upper, state_) {
  if (!art) return '<div class="tsl circ none"></div>';
  if (state_ === "empty") return '<div class="tsl circ empty"></div>';
  const a = upper ? cap(art) : art;
  return '<div class="tsl circ filled"><span class="orb ' + art + '"><span class="ow">' + a + "</span></span></div>";
}
function renderSentRow(row = $("trow"), text = $("ttext"), t = T.list[T.i], f = T.filled, fill = T.phase === "fill") {
  row.innerHTML =
    circleHTML(t.s.art, true, f[0] ? "" : "empty").replace("<div", '<div data-i="0"') +
    '<div class="tsl tpic" data-i="1">' + picHTML(t.s) + "</div>" +
    '<div class="tsl verb" data-i="2"><img src="img/m-malt.webp" alt="malt"></div>' +
    circleHTML(t.o.art, false, f[1] ? "" : "empty").replace("<div", '<div data-i="3"') +
    '<div class="tsl tpic" data-i="4">' + picHTML(t.o) + "</div>" +
    '<span class="tdot">.</span>';
  const now = fill ? (t.s.art && !f[0] ? 0 : !f[1] ? 3 : -1) : -1;
  if (now >= 0) row.querySelector('[data-i="' + now + '"]').classList.add("now");
  // the sentence in words underneath; an article she still has to find is a gap
  const art = (a, up, done) => done ? '<span class="' + a + '">' + (up ? cap(a) : a) + "</span>" : '<span class="gap">' + a + "</span>";
  text.innerHTML =
    '<span class="w" data-c="0">' + (t.s.art ? art(t.s.art, true, f[0]) + " " : "") + esc(t.s.noun) + "</span> " +
    '<span class="w" data-c="1">malt</span> ' +
    '<span class="w" data-c="2">' + art(t.o.art, false, f[1]) + " " + esc(t.o.noun) + "</span>.";
}
function renderTDots() { $("tdots").innerHTML = T.list.map((_, i) => '<span class="dot ' + (i in T.res ? (T.res[i] ? "ok" : "miss") : "") + (i === T.i ? " now" : "") + '"></span>').join(""); }
// Mila reads a sentence while each part lights up (silent = she reads it herself, each part lights in turn).
async function sayLit(t, row, text, alive, silent) {
  const chunks = tChunks(t), tm = SENT_T["ss-" + t.s.id + "-" + t.o.id], key = tm ? sentFile("ss-" + t.s.id + "-" + t.o.id) : "";
  const light = (n, on) => { for (const i of chunks[n].slot) row.querySelector('[data-i="' + i + '"]')?.classList.toggle("lit", on); text.querySelector('[data-c="' + n + '"]')?.classList.toggle("lit", on); };
  if (!silent && tm) {
    // the whole sentence in one flowing recording; each part lights up as she reaches it
    const buf = await Promise.race([loadClip(key, true), sleep(4000).then(() => null)]); if (!alive()) return;
    if (buf) {
      const timers = [0, tm[2], tm[3]].map((sec, n) => setTimeout(() => { if (alive()) chunks.forEach((_, j) => light(j, j === n)); }, sec * 1000));
      await say([{ key, from: tm[0], dur: tm[1], text: (t.s.art ? cap(t.s.art) + " " : "") + t.s.noun + " malt " + t.o.art + " " + t.o.noun + "." }]);
      timers.forEach(clearTimeout); if (alive()) chunks.forEach((_, j) => light(j, false));
      return;
    }
  }
  for (let n = 0; n < chunks.length; n++) {
    if (!alive()) return;
    light(n, true);
    if (silent) await sleep(1100); else await say([chunks[n].say]);
    if (!alive()) return;
    light(n, false);
  }
}
function readAlong(silent) { const my = T; return sayLit(T.list[T.i], $("trow"), $("ttext"), () => T === my, silent); }
function startSent() {
  if (!state.wordsLoaded) return;
  const list = sentList(); if (!list.length) return;
  for (const t of list) if (SENT_T["ss-" + t.s.id + "-" + t.o.id]) loadClip(sentFile("ss-" + t.s.id + "-" + t.o.id));
  T = { list, i: 0, earned: 0, res: {}, phase: "", filled: [false, false], miss: false, denSaid: false };
  saveProgress(); renderStars(); show("sent"); nextSent(true);
}
async function nextSent(first) {
  if (T.i >= T.list.length) return finishSent();
  const my = T, t = T.list[T.i];
  T.phase = "listen"; T.filled = [true, true]; T.miss = T.missAny = false;
  $("tpick").hidden = true; $("tNext").hidden = true;
  renderSentRow(); renderTDots(); restart($("trow"), "enter");
  if (first) { await say([C("f-saetze")]); if (T !== my) return; await sleep(300); }
  if ((state.progress.sentRounds || 0) < 2) {   // after two rounds she reads it herself (Mila's button still reads it)
    await readAlong(false); if (T !== my) return;
    await sleep(600); if (T !== my) return;
  }
  // now the circles are empty: which colour goes here?
  T.phase = "fill"; T.filled = [!t.s.art, false];
  renderSentRow(); showPick();
  if (T.i < 2) say([C("f-welchefarbe")]);
}
function showPick() {
  const t = T.list[T.i], obj = T.filled[0];
  const arts = obj ? ["den", "die", "das"] : ARTS;
  $("tpick").innerHTML = arts.map(a => '<button class="choice orb ' + a + '" data-a="' + a + '"><span class="ow">' + (obj ? a : cap(a)) + "</span></button>").join("");
  $("tpick").hidden = false; restart($("tpick"), "enter");
}
$("tpick").addEventListener("click", async (e) => {
  const b = e.target.closest(".choice"); if (!b || !T || T.phase !== "fill" || b.disabled) return;
  const my = T, t = T.list[T.i], obj = T.filled[0], part = obj ? t.o : t.s, a = b.dataset.a;
  if (a !== part.art) {
    // gentle: that circle drops out, the right one glows, Mila says the right words
    T.miss = T.missAny = true; b.disabled = true; b.classList.add("wrong");
    if (!obj && part.w) noteMiss(part.w, a);
    $("tpick").querySelector('[data-a="' + part.art + '"]').classList.add("hint");
    say([C(pick(["f-upsi", "f-hoppla"])), part.say]);
    return;
  }
  T.phase = "busy"; chime(); b.classList.add("right"); sparkle(b, 10);
  if (!T.miss) { T.earned++; addStars(); }
  T.filled[obj ? 1 : 0] = true; T.miss = false;
  renderSentRow();
  const slot = $("trow").querySelector('[data-i="' + (obj ? 3 : 0) + '"]'); sparkle(slot, 12);
  const extra = part.art === "den" && !T.denSaid ? [C("f-denregel")] : [];
  if (extra.length) T.denSaid = true;
  await say([part.say, ...extra]); if (T !== my) return;
  if (!T.filled[1]) { T.phase = "fill"; renderSentRow(); showPick(); return; }
  // both circles are full: she reads the whole sentence herself, then Mila reads it to check
  T.res[T.i] = !T.missAny; renderTDots();
  $("tpick").hidden = true; T.phase = "read";
  await say([C("f-liesdu")]); if (T !== my) return;
  await readAlong(true); if (T !== my) return;
  await say([C("f-hoerobs")]); if (T !== my) return;
  await readAlong(false); if (T !== my) return;
  sparkle($("trow"), 20);
  await say([C("f-superlesen")]); if (T !== my) return;
  T.phase = "next"; $("tNext").hidden = false;
});
$("tNext").addEventListener("click", () => { if (!T || T.phase !== "next") return; pop(); T.i++; nextSent(false); });
$("tListen").addEventListener("click", () => {
  if (!T) return;
  if (T.phase === "fill") { const t = T.list[T.i], part = T.filled[0] ? t.o : t.s; say([part.say]); }
  else if (T.phase === "next") readAlong(false);
});
$("trow").addEventListener("click", (e) => {
  // tapping a picture says it (with its circle when that one is already filled)
  const el = e.target.closest(".tsl"); if (!el || !T || T.phase === "listen" || T.phase === "read") return;
  const t = T.list[T.i], i = Number(el.dataset.i);
  if (i === 2) say([C("st-malt")]);
  else if (i === 1 && (T.filled[0] || !t.s.art)) say([t.s.say]);
  else if (i === 4 && T.filled[1]) say([t.o.say]);
  else if (i === 1 || i === 4) { const part = i === 1 ? t.s : t.o; say([part.w ? N(part.w) : part.say]); }
});
function finishSent() {
  state.progress.sentRounds = (state.progress.sentRounds || 0) + 1;
  const rows = T.list.map((t, i) => ({ w: t.o.w, mark: T.res[i] ? "ok" : "miss" }));
  const earned = T.earned, grew = markDay(); logDay("g");
  T = null; lastActivity = "sent";
  state.progress.lastPlayed = today(); saveProgress();
  showDone(earned, rows, stickersNow(), quizDue(), grew);
}

/* ---------- Schreiben: trace capital and small letters on the school's writing lines ---------- */
// Each letter three times: on a grey track, on a dotted line, then with only the green start dot.
// Every letter is written the way it is written by hand at school: M goes up, down, up and down without lifting;
// m goes down, back up the same line and over each arch. The capital I is three lines: down, then the short bar on top
// and the one at the bottom, each from left to right. The i's dot is a separate tap.
// Units: the top line is y=0, the middle line y=50, the base line y=100, the bottom line y=150.
const arcPts = (cx, cy, rx, ry, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (a1 - a0) * i / n; return [cx + rx * Math.cos(t), cy - ry * Math.sin(t)]; });
const GLYPHS = {
  M: { w: 72, strokes: [[[0, 100], [0, 0], [36, 100], [72, 0], [72, 100]]] },   // the middle comes all the way down to the line, like at school
  m: { w: 56, strokes: [[[0, 50], [0, 100], ...arcPts(14, 64, 14, 14, Math.PI, 0), [28, 100], ...arcPts(42, 64, 14, 14, Math.PI, 0), [56, 100]]] },
  I: { w: 40, strokes: [[[20, 0], [20, 100]], [[0, 0], [40, 0]], [[0, 100], [40, 100]]] },   // like at school: down, then the bar on top, then the bar at the bottom
  i: { w: 0, strokes: [[[0, 50], [0, 100]], { dot: [0, 27] }] },
  L: { w: 50, strokes: [[[0, 0], [0, 100], [50, 100]]] },   // down, then along the line without lifting
  l: { w: 0, strokes: [[[0, 0], [0, 100]]] },
  A: { w: 60, strokes: [[[0, 100], [30, 0], [60, 100]], [[12, 60], [48, 60]]] },   // up and down without lifting, then the bar from left to right
  a: { w: 30, strokes: [[...arcPts(15, 75, 15, 25, Math.PI / 6, Math.PI / 6 + 2 * Math.PI, 28), [30, 50], [30, 100]]] },   // round the belly, then straight down on the right
  T: { w: 50, strokes: [[[25, 0], [25, 100]], [[0, 0], [50, 0]]] },   // down first, then the roof from left to right
  t: { w: 24, strokes: [[[6, 18], [6, 88], ...arcPts(16, 88, 10, 12, Math.PI, 1.5 * Math.PI, 8)], [[0, 50], [22, 50]]] },   // down with a little curl, then across
  // b, p and d (Neon round 2, she mixes them up): the stick first, then the round part (B, P, D and b), or the belly first (d)
  B: { w: 50, strokes: [[[0, 0], [0, 100]], [[0, 0], [24, 0], ...arcPts(24, 25, 20, 25, Math.PI / 2, -Math.PI / 2), [0, 50], [26, 50], ...arcPts(26, 75, 24, 25, Math.PI / 2, -Math.PI / 2), [0, 100]]] },
  b: { w: 32, strokes: [[[0, 0], [0, 100]], [...arcPts(16, 75, 16, 25, Math.PI, -Math.PI, 28)]] },
  P: { w: 46, strokes: [[[0, 0], [0, 100]], [[0, 0], [24, 0], ...arcPts(24, 25, 22, 25, Math.PI / 2, -Math.PI / 2), [0, 50]]] },
  p: { w: 32, strokes: [[[0, 50], [0, 150]], [...arcPts(16, 75, 16, 25, Math.PI, -Math.PI, 28)]] },
  D: { w: 54, strokes: [[[0, 0], [0, 100]], [[0, 0], [16, 0], ...arcPts(16, 50, 38, 50, Math.PI / 2, -Math.PI / 2, 20), [0, 100]]] },
  d: { w: 32, strokes: [[...arcPts(16, 75, 16, 25, Math.PI / 6, Math.PI / 6 + 2 * Math.PI, 28)], [[32, 0], [32, 100]]] },
  // u, o and e only for Silben-Schreiben words (Neon round 3): u down, round, up and a little stick down; o round from the top
  // to the left; e the bar first, then round over the top
  u: { w: 28, strokes: [[[0, 50], [0, 82], ...arcPts(14, 82, 14, 18, Math.PI, 2 * Math.PI, 14), [28, 50], [28, 100]]] },
  o: { w: 30, strokes: [[...arcPts(15, 75, 15, 25, Math.PI / 2, Math.PI / 2 + 2 * Math.PI, 28)]] },
  e: { w: 30, strokes: [[[1, 76], [30, 76], ...arcPts(15, 75, 15, 25, 0, 1.78 * Math.PI, 26)]] },
};
// Like at school, a letter ends right ON the line and never pokes over it: the strokes are drawn W_HALF thick on
// each side, so the centre of every stroke is moved in by W_HALF from the top line, the middle line and the base line
// (above the middle line everything moves down by W_HALF, between middle and base line it is squeezed in a little).
const W_HALF = 6;
const wy = (y) => y <= 50 ? y + W_HALF : y <= 100 ? 50 + W_HALF + (y - 50) * (50 - 2 * W_HALF) / 50 : y - W_HALF;
for (const g of Object.values(GLYPHS)) g.strokes = g.strokes.map(s => Array.isArray(s) ? s.map(([x, y]) => [x, wy(y)]) : s && s.dot ? { dot: [s.dot[0], wy(s.dot[1])] } : s);
GLYPHS.t.strokes[1] = [[0, 50], [22, 50]];   // the t's bar is written ON the middle line, like at school
// Silben-Schreiben (Neon round 3): a syllable or short word is its letters side by side on one line, written letter by letter
const W_GAP = 16;
function wordGlyph(txt) {
  if (GLYPHS[txt]) return txt;
  let x = 0; const strokes = [];
  for (const ch of txt) {
    const g = GLYPHS[ch];
    for (const st of g.strokes) strokes.push(Array.isArray(st) ? st.map(([a, b]) => [a + x, b]) : { dot: [st.dot[0] + x, st.dot[1]] });
    x += g.w + W_GAP + (ch === "i" || ch === "l" ? 4 : 0);
  }
  GLYPHS[txt] = { w: x - W_GAP, strokes, word: true };
  return txt;
}
// her rounds: the look-alikes side by side (ba, pa, da in one round), then the names and words from her first list
const WRITE_SETS = [
  { id: "s-bpd", label: "ba pa da", items: ["ba", "pa", "da"], word: "birne" },
  { id: "s-bpdu", label: "bu pu du", items: ["bu", "pu", "du"], word: "pinsel" },
  { id: "s-ml", label: "ma mi la", items: ["ma", "mi", "la"], word: "lama" },
  { id: "s-names", label: "Mila Mia", items: ["Mila", "Mia", "Mil"], word: null },
  { id: "s-words", label: "Mama Lama", items: ["Mama", "Lama", "Auto"], word: "auto" },
];
const LETTERS = [
  { id: "m", up: "M", low: "m", word: "maus" },
  { id: "i", up: "I", low: "i", word: "igel" },
  { id: "l", up: "L", low: "l", word: "loewe" },
  { id: "a", up: "A", low: "a", word: "apfel" },
  { id: "t", up: "T", low: "t", word: "tanne" },
  { id: "b", up: "B", low: "b", word: "birne" },
  { id: "p", up: "P", low: "p", word: "pinsel" },
  { id: "d", up: "D", low: "d", word: "dackel" },
];
// sounds that are only in the letter games (not written in Schreiben)
const LAUT_ONLY = [{ id: "sch", up: "Sch", low: "sch", word: "schal" }];
const W_R = 16, W_OFF = 34, W_START = 24, W_END = 6;   // units: on the line, too far off, near the green dot, near the end
function wPath(pts) {   // a point every 2 units, with the length so far
  const out = [{ x: pts[0][0], y: pts[0][1], s: 0 }];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(d / 2));
    for (let k = 1; k <= n; k++) out.push({ x: ax + (bx - ax) * k / n, y: ay + (by - ay) * k / n, s: out[out.length - 1].s + d / n });
  }
  return out;
}
// Where the movement turns sharply (the M's points, the bottom of each m leg): the demo pauses there and the arrow waits there.
function wCorners(raw, pts) {
  const out = []; let s = 0;
  for (let i = 1; i < raw.length - 1; i++) {
    s += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
    const a = Math.atan2(raw[i][1] - raw[i - 1][1], raw[i][0] - raw[i - 1][0]), b = Math.atan2(raw[i + 1][1] - raw[i][1], raw[i + 1][0] - raw[i][0]);
    let d = Math.abs(a - b); if (d > Math.PI) d = 2 * Math.PI - d;
    if (d > 0.8) out.push(pts.findIndex(p => p.s >= s - 0.01));
  }
  return out;
}
const dPath = (pts) => pts.map((p, i) => (i ? "L" : "M") + (p.x ?? p[0]).toFixed(1) + " " + (p.y ?? p[1]).toFixed(1)).join("");
const glyphStrokes = (g) => GLYPHS[g].strokes.map(st => { if (st.dot) return { dot: st.dot }; const pts = wPath(st); return { pts, len: pts[pts.length - 1].s, corners: wCorners(st, pts) }; });
const inkHTML = (s, cls = "") => s.dot ? '<circle class="inked ' + cls + '" cx="' + s.dot[0].toFixed(1) + '" cy="' + s.dot[1].toFixed(1) + '" r="7"/>' : '<path class="inked ' + cls + '" d="' + dPath(s.pts.length > 1 ? s.pts : [s.pts[0], s.pts[0]]) + '"/>';
let lastLetter = "", wTouch = null;   // wTouch: the finger on the paper { id, pts, off, dead }
/* ---------- Wo hörst du? Where in the word is the sound? (like "Wo hörst du M,m? Male das richtige Plättchen an!") ----------
   Each word is a row of puzzle tiles, one per sound (Laut), like on the school sheet: Mila is M-i-l-a, so the M is on the
   first tile; Lama is L-a-m-a, so the m is on the third. Mila says the word, she taps the tile where she hears the letter,
   and then the letters appear in the tiles. Only words where the letter is heard once, so there is one right tile.
   The letters are the ones she writes in Schreiben (LETTERS). */
const LAUT_WORDS = {
  m: [["maus", ["M", "au", "s"]], ["mond", ["M", "o", "n", "d"]], ["mund", ["M", "u", "n", "d"]], ["milch", ["M", "i", "l", "ch"]], ["messer", ["M", "e", "ss", "er"]],
    ["mila", ["M", "i", "l", "a"]], ["max", ["M", "a", "x"]], ["muschel", ["M", "u", "sch", "e", "l"]], ["lama", ["L", "a", "m", "a"]], ["ameise", ["A", "m", "ei", "s", "e"]],
    ["eimer", ["Ei", "m", "er"]], ["helm", ["H", "e", "l", "m"]], ["wurm", ["W", "u", "r", "m"]], ["lampe", ["L", "a", "m", "p", "e"]], ["blume", ["B", "l", "u", "m", "e"]],
    ["ampel", ["A", "m", "p", "e", "l"]], ["mantel", ["M", "a", "n", "t", "e", "l"]], ["salami", ["S", "a", "l", "a", "m", "i"]], ["limonade", ["L", "i", "m", "o", "n", "a", "d", "e"]], ["turm", ["T", "u", "r", "m"]], ["tomate", ["T", "o", "m", "a", "t", "e"]]],
  i: [["igel", ["I", "g", "e", "l"]], ["iglu", ["I", "g", "l", "u"]], ["insel", ["I", "n", "s", "e", "l"]], ["mia", ["M", "i", "a"]], ["mil", ["M", "i", "l"]], ["mila", ["M", "i", "l", "a"]],
    ["milch", ["M", "i", "l", "ch"]], ["kiste", ["K", "i", "s", "t", "e"]], ["birne", ["B", "i", "r", "n", "e"]], ["brille", ["B", "r", "i", "ll", "e"]], ["taxi", ["T", "a", "x", "i"]],
    ["radio", ["R", "a", "d", "i", "o"]], ["pinsel", ["P", "i", "n", "s", "e", "l"]], ["teppich", ["T", "e", "pp", "i", "ch"]], ["salami", ["S", "a", "l", "a", "m", "i"]],
    ["limonade", ["L", "i", "m", "o", "n", "a", "d", "e"]], ["tiger", ["T", "i", "g", "er"]], ["tinte", ["T", "i", "n", "t", "e"]]],
  l: [["lama", ["L", "a", "m", "a"]], ["lampe", ["L", "a", "m", "p", "e"]], ["loewe", ["L", "ö", "w", "e"]], ["lupe", ["L", "u", "p", "e"]], ["leiter", ["L", "ei", "t", "er"]],
    ["seil", ["S", "ei", "l"]], ["ball", ["B", "a", "ll"]], ["blume", ["B", "l", "u", "m", "e"]], ["helm", ["H", "e", "l", "m"]], ["igel", ["I", "g", "e", "l"]], ["iglu", ["I", "g", "l", "u"]],
    ["mila", ["M", "i", "l", "a"]], ["mil", ["M", "i", "l"]], ["milch", ["M", "i", "l", "ch"]], ["schaukel", ["Sch", "au", "k", "e", "l"]],
    ["mantel", ["M", "a", "n", "t", "e", "l"]], ["muschel", ["M", "u", "sch", "e", "l"]], ["ampel", ["A", "m", "p", "e", "l"]], ["insel", ["I", "n", "s", "e", "l"]],
    ["pinsel", ["P", "i", "n", "s", "e", "l"]], ["murmel", ["M", "u", "r", "m", "e", "l"]], ["salami", ["S", "a", "l", "a", "m", "i"]], ["limonade", ["L", "i", "m", "o", "n", "a", "d", "e"]], ["tafel", ["T", "a", "f", "e", "l"]], ["telefon", ["T", "e", "l", "e", "f", "o", "n"]], ["teller", ["T", "e", "ll", "er"]], ["tulpe", ["T", "u", "l", "p", "e"]], ["elefant", ["E", "l", "e", "f", "a", "n", "t"]]],
  a: [["apfel", ["A", "pf", "e", "l"]], ["ameise", ["A", "m", "ei", "s", "e"]], ["ampel", ["A", "m", "p", "e", "l"]], ["arzt", ["A", "r", "z", "t"]], ["affe", ["A", "ff", "e"]],
    ["gras", ["G", "r", "a", "s"]], ["ast", ["A", "s", "t"]], ["arm", ["A", "r", "m"]], ["dackel", ["D", "a", "ck", "e", "l"]], ["hand", ["H", "a", "n", "d"]], ["lamm", ["L", "a", "mm"]],
    ["max", ["M", "a", "x"]], ["mia", ["M", "i", "a"]], ["mila", ["M", "i", "l", "a"]], ["ball", ["B", "a", "ll"]], ["lampe", ["L", "a", "m", "p", "e"]], ["mantel", ["M", "a", "n", "t", "e", "l"]],
    ["taxi", ["T", "a", "x", "i"]], ["tafel", ["T", "a", "f", "e", "l"]], ["elefant", ["E", "l", "e", "f", "a", "n", "t"]]],
  t: [["tanne", ["T", "a", "nn", "e"]], ["tasse", ["T", "a", "ss", "e"]], ["tisch", ["T", "i", "sch"]], ["tuer", ["T", "ü", "r"]], ["taxi", ["T", "a", "x", "i"]], ["teppich", ["T", "e", "pp", "i", "ch"]],
    ["kiste", ["K", "i", "s", "t", "e"]], ["mantel", ["M", "a", "n", "t", "e", "l"]], ["leiter", ["L", "ei", "t", "er"]], ["ast", ["A", "s", "t"]], ["arzt", ["A", "r", "z", "t"]], ["hut", ["H", "u", "t"]],
    ["polizist", ["P", "o", "l", "i", "z", "i", "s", "t"]], ["tafel", ["T", "a", "f", "e", "l"]], ["turm", ["T", "u", "r", "m"]], ["telefon", ["T", "e", "l", "e", "f", "o", "n"]], ["tor", ["T", "o", "r"]], ["tiger", ["T", "i", "g", "er"]], ["topf", ["T", "o", "pf"]], ["teller", ["T", "e", "ll", "er"]], ["tee", ["T", "ee"]], ["treppe", ["T", "r", "e", "pp", "e"]], ["tulpe", ["T", "u", "l", "p", "e"]], ["auto", ["Au", "t", "o"]], ["ente", ["E", "n", "t", "e"]], ["bett", ["B", "e", "tt"]], ["elefant", ["E", "l", "e", "f", "a", "n", "t"]]],
  sch: [["schal", ["Sch", "a", "l"]], ["schuh", ["Sch", "uh"]], ["schlitten", ["Sch", "l", "i", "tt", "e", "n"]], ["schokolade", ["Sch", "o", "k", "o", "l", "a", "d", "e"]],
    ["schneemann", ["Sch", "n", "ee", "m", "a", "nn"]], ["schaukel", ["Sch", "au", "k", "e", "l"]], ["tasche", ["T", "a", "sch", "e"]], ["flasche", ["F", "l", "a", "sch", "e"]],
    ["geschenk", ["G", "e", "sch", "e", "n", "k"]], ["muschel", ["M", "u", "sch", "e", "l"]], ["fisch", ["F", "i", "sch"]], ["frosch", ["F", "r", "o", "sch"]], ["tisch", ["T", "i", "sch"]]],
};
// a word of the game: a picture word, or one of the names (Mila, Mia, Mil, Max) with its picture
function lautItem(id, parts, letter) {
  const hit = p => p.toLowerCase().startsWith(letter) && !(letter === "i" && /^ei/i.test(p)) && !(letter === "a" && /^au/i.test(p));
  if (parts.filter(hit).length !== 1) return null;   // the letter only once (no Mama for M, no Lineal for L)
  const at = parts.findIndex(hit), pos = at === 0 ? 0 : at === parts.length - 1 ? 2 : 1;
  const word = parts.map((p, k) => k === at ? "<b>" + esc(p) + "</b>" : esc(p)).join("");
  if (NAMES[id]) return { id, parts, at, pos, word, html: '<span class="tile"><img class="pic" src="' + NAMES[id].src + '" alt=""></span>', say: C("st-" + id) };
  const w = findWord(id); if (!w) return null;
  return { id, parts, at, pos, word, w, html: faceHTML(w), say: N(w).key ? N(w) : { key: null, text: w.noun } };
}
const POS_SAY = ["lp-anfang", "lp-mitte", "lp-ende"];
// mode "laut": one tile per sound; mode "pos": three boxes, beginning / middle / end
function startLaut(id, mode = "laut") {
  stopAudio();
  H = { phase: "pick", mode };
  show("laut"); renderStars();
  if (id && LAUT_WORDS[id]) return pickLaut(id);
  $("hstage").hidden = true; $("hpick").hidden = false; $("hdots").innerHTML = "";
  $("hpick").innerHTML = [...LETTERS, ...LAUT_ONLY].filter(l => LAUT_WORDS[l.id]).map(l => {
    const w = findWord(l.word);
    return '<button class="wtile" data-id="' + l.id + '" aria-label="' + l.up + " " + l.low + '"><span class="pair">' + l.up + " " + l.low + "</span>" + (w ? faceHTML(w) : "") + "</button>";
  }).join("");
  say([C("lh-welcher")]);
}
$("hpick").addEventListener("click", (e) => { const b = e.target.closest(".wtile"); if (b && H && H.phase === "pick") { pop(); pickLaut(b.dataset.id); } });
function pickLaut(id) {
  const l = [...LETTERS, ...LAUT_ONLY].find(x => x.id === id);
  // six words: the letter at the start, in the middle and at the end, mixed
  const items = shuffle(LAUT_WORDS[id].map(([w, parts]) => lautItem(w, parts, id)).filter(Boolean));
  const first = items.filter(t => t.at === 0), later = items.filter(t => t.at > 0);
  const mode = H && H.mode || "laut";
  let list;
  if (mode === "pos") {
    // two at the beginning, two in the middle, two at the end (topped up when a letter has fewer)
    const by = [0, 1, 2].map(k => items.filter(t => t.pos === k)), take = by.flatMap(g => g.slice(0, 2));
    list = shuffle([...take, ...items.filter(t => !take.includes(t))].slice(0, 6));
  } else list = shuffle([...first.slice(0, 3), ...later.slice(0, 6 - Math.min(3, first.length))]).slice(0, 6);
  H = { l, list, mode, i: 0, earned: 0, res: {}, phase: "", tries: 0 };
  $("hpick").hidden = true; $("hstage").hidden = false;
  $("hLetter").textContent = l.up + " " + l.low;
  lautNext(true);
}
function renderHDots() { $("hdots").innerHTML = H.list.map((_, i) => '<span class="dot ' + (i in H.res ? (H.res[i] ? "ok" : "miss") : "") + (i === H.i ? " now" : "") + '"></span>').join(""); }
async function lautNext(first) {
  if (H.i >= H.list.length) return finishLaut();
  const t = H.list[H.i];
  H.phase = "listen"; H.tries = 0; $("hNext").hidden = true;
  $("hPic").innerHTML = t.html; restart($("hPic"), "enter");
  const pos = H.mode === "pos";
  $("hTiles").classList.toggle("pos", pos); $("hWord").classList.remove("show"); $("hWord").innerHTML = "";
  $("hTiles").innerHTML = pos
    ? ["Anfang", "Mitte", "Ende"].map((n, k) => '<button class="htile" data-k="' + k + '" aria-label="' + n + '"><span class="ch">' + (k === t.pos ? esc(t.parts[t.at]) : "") + "</span></button>").join("")
    : t.parts.map((p, k) => '<button class="htile" data-k="' + k + '" aria-label="Laut ' + (k + 1) + '"><span class="ch">' + esc(p) + "</span></button>").join("");
  renderHDots();
  H.phase = "tap";   // she can tap while Mila is still talking
  const ask = pos ? [C("lh-wo-" + H.l.id), C("lp-frage")] : [C("lh-wo-" + H.l.id)];
  say(first ? [...ask, C(pos ? "lp-tipp" : "lh-tipp"), t.say] : [...ask, t.say]);
}
$("hTiles").addEventListener("click", async (e) => {
  const b = e.target.closest(".htile"); if (!b || !H || H.phase !== "tap" || b.classList.contains("miss")) return;
  const my = H, t = H.list[H.i], k = Number(b.dataset.k), want = H.mode === "pos" ? t.pos : t.at;
  if (k !== want) {
    // not this one: a red line through it (like the teacher's), and she hears the word again
    boop(); b.classList.add("miss"); H.tries++; if (H.tries === 1) phonLog(H.l.id, false);
    if (H.tries >= 2) $("hTiles").querySelector('[data-k="' + want + '"]').classList.add("hint");
    H.phase = "busy"; await say([C(H.tries === 1 ? "lh-nochmal" : pick(["f-upsi", "f-hoppla"])), t.say]); if (H === my) H.phase = "tap";
    return;
  }
  H.phase = "busy"; chime(); sparkle(b, 14);
  $("hTiles").querySelectorAll(".htile").forEach(x => { x.classList.remove("hint"); x.classList.add("show"); });
  b.classList.add("ok");
  H.res[H.i] = H.tries === 0; if (H.tries === 0) { H.earned++; addStars(); phonLog(H.l.id, true); }
  renderHDots();
  if (H.mode === "pos") { $("hWord").innerHTML = t.word; $("hWord").classList.add("show"); }
  await say(H.mode === "pos" ? [C(pick(PRAISE)), t.say, C(POS_SAY[t.pos])] : [C(pick(PRAISE)), t.say]); if (H !== my) return;
  H.phase = "next"; $("hNext").hidden = false; bump($("hNext"));
});
$("hNext").addEventListener("click", () => { if (!H || H.phase !== "next") return; pop(); H.i++; lautNext(false); });
const lautSay = () => { if (!H || !H.list) return; const t = H.list[H.i]; say(H.phase === "next" ? [t.say] : H.mode === "pos" ? [C("lh-wo-" + H.l.id), C("lp-frage"), t.say] : [C("lh-wo-" + H.l.id), t.say]); };
$("hListen").addEventListener("click", lautSay);
$("hPic").addEventListener("click", () => { if (H && H.list) say([H.list[H.i].say]); });
function finishLaut() {
  const rows = H.list.map((t, i) => ({ html: t.html, mark: H.res[i] ? "ok" : "miss" }));
  const earned = H.earned, grew = markDay(), id = H.l.id, mode = H.mode; logDay("g");
  H = null; lastActivity = mode === "pos" ? "pos" : "laut"; lastLaut = id;
  state.progress.lastPlayed = today(); saveProgress();
  showDone(earned, rows, stickersNow(), quizDue(), grew);
}
let lastLaut = null;
$("lautBtn").addEventListener("click", () => { pop(); startLaut(); });
$("posBtn").addEventListener("click", () => { pop(); startLaut(null, "pos"); });

function startWrite(id) {
  stopAudio(); wTouch = null;
  L = { phase: "pick" };
  show("write"); renderStars();
  if (id && (LETTERS.some(l => l.id === id) || WRITE_SETS.some(l => l.id === id))) return pickLetter(id);
  $("wstage").hidden = true; $("wpick").hidden = false; $("wdots").innerHTML = "";
  const done = state.progress.letters || {};
  $("wpick").innerHTML = LETTERS.map(l => {
    const w = findWord(l.word);
    return '<button class="wtile" data-id="' + l.id + '" aria-label="' + l.up + " " + l.low + '"><span class="pair">' + l.up + " " + l.low + "</span>" +
      (w ? faceHTML(w) : "") + ((done[l.id] || {}).n ? '<span class="mark">✓</span>' : "") + "</button>";
  }).join("") + '<div class="wsets">' + WRITE_SETS.map(l => '<button class="wtile wset" data-id="' + l.id + '" aria-label="' + esc(l.label) + '"><span class="pair">' +
    esc(l.label) + "</span>" + ((done[l.id] || {}).n ? '<span class="mark">✓</span>' : "") + "</button>").join("") + "</div>";
  say([C("wr-welcher")]);
}
// what Mila says for a syllable or word she writes
const NAME_CLIP = { Mila: "st-mila", Mia: "st-mia", Mil: "st-mil", Mama: "ws-mama" };
const itemSay = (x) => SIL_OK.has(x) ? C("sil-" + x) : NAME_CLIP[x] ? C(NAME_CLIP[x]) : findWord(x.toLowerCase()) ? N(findWord(x.toLowerCase())) : { key: null, text: x };
function pickLetter(id) {
  const set = WRITE_SETS.find(x => x.id === id), l = set || LETTERS.find(x => x.id === id); lastLetter = id;
  const steps = [];
  if (set) for (const mode of ["full", "dots"]) for (const x of set.items) steps.push({ g: wordGlyph(x), mode, item: x });
  else for (const g of [l.up, l.low]) for (const mode of ["full", "dots", "free"]) steps.push({ g, mode });
  L = { l, w: findWord(l.word), steps, i: 0, earned: 0, res: {}, kept: [], phase: "" };
  $("wpick").hidden = true; $("wstage").hidden = false;
  $("wWord").innerHTML = L.w ? faceHTML(L.w) : ""; $("wWord").hidden = !L.w;
  nextWrite();
}
function renderWDots() { $("wdots").innerHTML = L.steps.map((_, i) => '<span class="dot ' + (i in L.res ? (L.res[i] ? "ok" : "miss") : "") + (i === L.i ? " now" : "") + '"></span>').join(""); }
async function nextWrite() {
  if (L.i >= L.steps.length) return finishWrite();
  const my = L, st = L.steps[L.i];
  L.strokes = glyphStrokes(st.g); L.k = 0; L.at = 0; L.miss = false; L.trails = []; L.phase = "intro"; wTouch = null;
  $("wcard").classList.remove("yay");
  wLayout(); renderWDots();
  if (st.item) {
    await say([C(/^[A-Z]/.test(st.item) ? "wr-wort" : "wr-silbe"), itemSay(st.item)]); if (L !== my) return;
    if (st.mode === "full") { await wDemo(); if (L !== my) return; say([C("wr-jetztdu")]); }
  } else if (st.mode === "full") {
    await say([C((st.g === L.l.up ? "wr-gross-" : "wr-klein-") + L.l.id)]); if (L !== my) return;
    await wDemo(); if (L !== my) return;
    say([C("wr-jetztdu")]);
  } else say([C(st.mode === "dots" ? "wr-punkte" : "wr-allein")]);
  L.phase = "trace"; wMarks();
}
// The paper fills the card; the letter sits in the middle of the lines.
function wLayout() {
  if (!L || !L.steps) return;
  const svg = $("wsvg"), st = L.steps[L.i], g = GLYPHS[st.g], r = svg.getBoundingClientRect(), H = 190;
  const Wd = Math.max(g.w + 90, H * (r.height ? r.width / r.height : 1)), x0 = (g.w - Wd) / 2, x1 = x0 + Wd;
  svg.setAttribute("viewBox", x0.toFixed(1) + " -20 " + Wd.toFixed(1) + " " + H);
  $("wLines").innerHTML = '<rect class="band" x="' + x0 + '" y="50" width="' + Wd + '" height="50"/>' +
    [0, 50, 100, 150].map(y => '<line class="ln' + (y === 100 ? " base" : "") + '" x1="' + x0 + '" x2="' + x1 + '" y1="' + y + '" y2="' + y + '"/>').join("");
  const cls = st.mode === "full" ? "track" : "dotted";
  $("wGuide").innerHTML = st.mode === "free" ? "" : L.strokes.map(s => s.dot
    ? '<circle class="' + cls + ' dot" cx="' + s.dot[0] + '" cy="' + s.dot[1] + '" r="' + (st.mode === "full" ? 11 : 4) + '"/>'
    : '<path class="' + cls + '" d="' + dPath(s.pts) + '"/>').join("");
  $("wInk").setAttribute("d", "");
  wDraw(); wMarks();
}
// The letter fills in along its line as far as she has written it.
function wDraw() {
  const parts = L.strokes.slice(0, L.k).map(s => inkHTML(s)), s = L.strokes[L.k];
  if (s && !s.dot && L.at > 0) parts.push(inkHTML({ pts: s.pts.slice(0, L.at + 1) }));
  $("wDone").innerHTML = parts.join("");
}
// A green dot shows where to put the finger (the start, or where she stopped); a green arrow just ahead shows which way to go.
// The arrow never runs past the next turn, so at the bottom of an m leg it points down until she is there, then up.
function wMarks() {
  const m = $("wMarks"); m.innerHTML = "";
  if (!L || L.phase !== "trace") return;
  const s = L.strokes[L.k]; if (!s) return;
  const num = L.strokes.length > 1 ? '<text x="X" y="Y">' + (L.k + 1) + "</text>" : "";
  const dot = (x, y) => '<g class="start now" id="wStart"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="10"/>' + num.replace("X", x.toFixed(1)).replace("Y", y.toFixed(1)) + "</g>";
  if (s.dot) { m.innerHTML = dot(s.dot[0], s.dot[1]); return; }
  let html = "";
  if (!wTouch) { const p = s.pts[L.at]; html += dot(p.x, p.y); }
  if (L.steps[L.i].mode !== "free") {
    // right at a turn the arrow already shows the new direction
    const last = s.pts.length - 1, turn = s.corners.find(c => c > L.at) ?? last;
    const j = Math.max(1, turn - L.at <= 4 && turn < last ? Math.min(turn + 7, last) : Math.min(L.at + 9, turn));
    const a = s.pts[j - 1], b = s.pts[j], ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    html += '<path class="arrow" d="M-11 -2.5 L1 -2.5 L1 -7.5 L11 0 L1 7.5 L1 2.5 L-11 2.5 Z" transform="translate(' + b.x.toFixed(1) + " " + b.y.toFixed(1) + ") rotate(" + ang.toFixed(0) + ')"/>';
  }
  m.innerHTML = html;
}
// Mila's pencil writes the letter once in one movement, stopping for a moment at each turn.
async function wDemo() {
  const my = L, alive = () => L === my, pen = $("wPen");
  L.phase = "demo"; L.k = 0; L.at = 0; wDraw(); wMarks(); $("wInk").setAttribute("d", "");
  await say([C("f-schau")]); if (!alive()) return;
  pen.removeAttribute("hidden");
  const glide = (s, to) => new Promise(res => {
    const from = s.pts[L.at].s, t0 = performance.now(), dur = Math.max(250, (s.pts[to].s - from) / 0.1);   // 100 units a second
    const step = (t) => {
      if (!alive()) return res();
      const want = from + Math.min(1, (t - t0) / dur) * (s.pts[to].s - from);
      while (L.at < to && s.pts[L.at + 1].s <= want) L.at++;
      wDraw(); pen.setAttribute("cx", s.pts[L.at].x); pen.setAttribute("cy", s.pts[L.at].y);
      if (L.at < to) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
  for (const s of L.strokes) {
    if (s.dot) {
      pen.setAttribute("cx", s.dot[0]); pen.setAttribute("cy", s.dot[1]);
      await sleep(400); if (!alive()) break;
      L.k++; wDraw(); pop();
    } else {
      pen.setAttribute("cx", s.pts[0].x); pen.setAttribute("cy", s.pts[0].y);
      await sleep(300);
      for (const to of [...s.corners, s.pts.length - 1]) {
        await glide(s, to); if (!alive()) break;
        if (to < s.pts.length - 1) await sleep(280);
      }
      if (!alive()) break;
      L.k++; L.at = 0; wDraw();
    }
    await sleep(350); if (!alive()) break;
  }
  await sleep(700);
  pen.setAttribute("hidden", "");
  if (alive()) { L.k = 0; L.at = 0; wDraw(); }
}
const wPt = (e) => { const m = $("wsvg").getScreenCTM(); if (!m) return null; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; };
function wCallStart() {
  wMarks();
  const g = $("wStart");
  if (g) { g.classList.remove("call"); void g.getBoundingClientRect(); g.classList.add("call"); setTimeout(() => g.classList.remove("call"), 1600); }
  const now = Date.now();
  if (!L.saidStart || now - L.saidStart > 5000) { L.saidStart = now; say([C("wr-gruen")]); }
}
// Follow the finger along the line. The letter only fills forward, a little at a time, so she has to make
// the whole movement (down to the bottom before going back up); far off the line for a moment is a slip.
function wFollow(t, p) {
  const s = L.strokes[L.k], free = L.steps[L.i].mode === "free", R = W_R + (free ? 5 : 0), OFF = W_OFF + (free ? 8 : 0);
  const q = t.pts[t.pts.length - 1], d = Math.hypot(p[0] - q[0], p[1] - q[1]), n = Math.max(1, Math.ceil(d / 3));
  t.pts.push(p);
  for (let k = 1; k <= n; k++) {
    const x = q[0] + (p[0] - q[0]) * k / n, y = q[1] + (p[1] - q[1]) * k / n;
    const lo = Math.max(0, L.at - 8), hi = Math.min(s.pts.length - 1, L.at + 3);   // 16 units back, 6 ahead
    let best = L.at, score = Infinity, near = Infinity;
    for (let j = lo; j <= hi; j++) {
      const dd = Math.hypot(x - s.pts[j].x, y - s.pts[j].y); if (dd < near) near = dd;
      if (j >= L.at && dd <= R && dd - 0.2 * (j - L.at) < score) { score = dd - 0.2 * (j - L.at); best = j; }
    }
    L.at = best;
    if (near > OFF) { t.off += d / n; if (t.off > 14) return wSlip(t); } else t.off = 0;
    if (s.pts[L.at].s >= s.len - W_END) return wStrokeDone(t);
  }
}
function wSlip(t) {
  t.dead = true; L.miss = true;
  $("wInk").setAttribute("d", "");
  $("wDone").insertAdjacentHTML("beforeend", inkHTML({ pts: t.pts }, "oops"));
  const el = $("wDone").lastElementChild; setTimeout(() => el.remove(), 1000);
  const now = Date.now();
  if (!L.saidOops || now - L.saidOops > 4000) { L.saidOops = L.saidStart = now; say([C(pick(["f-upsi", "f-hoppla"]))]); }
  wTouch = null; wCallStart();   // the letter keeps what she wrote; she goes on from the green dot
}
async function wStrokeDone(t) {
  if (t) { t.dead = true; if (t.pts.length > 1) L.trails.push({ pts: t.pts.slice() }); }
  wTouch = null; $("wInk").setAttribute("d", "");
  L.k++; L.at = 0; wDraw(); pop();
  if (L.k < L.strokes.length) { wMarks(); if (L.strokes[L.k].dot) say([C("wr-punkt")]); return; }
  // the whole letter is written
  const my = L; L.phase = "busy"; wMarks();
  L.res[L.i] = !L.miss; L.kept.push({ g: L.steps[L.i].g, ink: L.trails.slice(), ok: !L.miss });
  if (!L.miss) { L.earned++; addStars(); }
  renderWDots(); chime(); $("wcard").classList.add("yay"); sparkle($("wcard"), 16);
  await say([C(pick(PRAISE))]); if (L !== my) return;
  await sleep(700); if (L !== my) return;
  L.i++; nextWrite();
}
$("wsvg").addEventListener("pointerdown", (e) => {
  if (!L || L.phase !== "trace" || wTouch) return;
  const p = wPt(e); if (!p) return;
  e.preventDefault();
  const s = L.strokes[L.k], [sx, sy] = s.dot || [s.pts[L.at].x, s.pts[L.at].y];
  const reach = W_START + (s.dot ? 6 : 0) + (L.steps[L.i].mode === "free" ? 6 : 0);
  if (Math.hypot(p[0] - sx, p[1] - sy) > reach) return wCallStart();
  if (s.dot) { L.trails.push({ dot: p }); return wStrokeDone(null); }
  wTouch = { id: e.pointerId, pts: [p], off: 0, dead: false };
  try { $("wsvg").setPointerCapture(e.pointerId); } catch {}
  $("wInk").setAttribute("d", dPath([p, p])); wMarks();
});
$("wsvg").addEventListener("pointermove", (e) => {
  const t = wTouch; if (!t || e.pointerId !== t.id || t.dead || !L || L.phase !== "trace") return;
  const k = L.k, evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
  for (const ev of evs.length ? evs : [e]) { const p = wPt(ev); if (p) wFollow(t, p); if (t.dead) return; }
  if (L.k !== k) return;
  $("wInk").setAttribute("d", dPath(t.pts)); wDraw(); wMarks();
});
// Lifting the finger is fine: what she wrote stays, and the green dot shows where to go on.
const wUp = (e) => {
  const t = wTouch; if (!t || e.pointerId !== t.id) return;
  wTouch = null; $("wInk").setAttribute("d", "");
  if (t.dead || !L || L.phase !== "trace") return;
  if (t.pts.length > 3) L.trails.push({ pts: t.pts.slice() });
  wMarks();
};
$("wsvg").addEventListener("pointerup", wUp);
$("wsvg").addEventListener("pointercancel", wUp);
$("wpick").addEventListener("click", (e) => { const b = e.target.closest(".wtile"); if (b && L && L.phase === "pick") { pop(); pickLetter(b.dataset.id); } });
$("wWord").addEventListener("click", () => { if (L && L.w) say([N(L.w)]); });
$("wShow").addEventListener("click", async () => {
  if (!L || !L.steps || L.phase !== "trace") return;
  const my = L; wTouch = null; L.trails = []; await wDemo(); if (L !== my) return;
  L.phase = "trace"; wMarks();
});
addEventListener("resize", () => { if (L && L.steps && !$("write").hidden && L.phase !== "demo") { wTouch = null; wLayout(); } });
function inkThumb(k) {
  const g = GLYPHS[k.g], w = Math.max(g.w + 48, 124), x0 = (g.w - w) / 2;
  return '<svg class="wthumb" viewBox="' + x0 + ' -12 ' + w + ' 124" aria-label="' + k.g + '">' +
    [0, 50, 100].map(y => '<line class="ln" x1="' + x0 + '" x2="' + (x0 + w) + '" y1="' + y + '" y2="' + y + '"/>').join("") + k.ink.map(s => inkHTML(s)).join("") + "</svg>";
}
function finishWrite() {
  const pr = state.progress, all = pr.letters || (pr.letters = {}), rec = all[L.l.id] || (all[L.l.id] = { n: 0, ok: 0 });
  rec.n++; rec.ok += L.kept.filter(k => k.ok).length; rec.last = today();
  const rows = L.kept.map(k => ({ html: inkThumb(k), mark: k.ok ? "ok" : "miss" }));
  const earned = L.earned, grew = markDay(); logDay("g");
  L = null; lastActivity = "write";
  pr.lastPlayed = today(); saveProgress();
  showDone(earned, rows, stickersNow(), quizDue(), grew);
}
function lettersReport() {
  const ls = state.progress.letters || {}, done = LETTERS.filter(l => (ls[l.id] || {}).n);
  return done.length ? "<p>Letters written: " + done.map(l => "<b>" + l.up + " " + l.low + "</b> " + ls[l.id].n + "×").join(", ") + ".</p>" : "";
}

/* ---------- two circle games ---------- */
// max:  Max says a word with an article – sometimes the wrong one. Thumbs up or down; if he got it wrong she shows him the right circle.
// hear: she sees the picture and Mila says only the word (no article). She picks the circle, then hears it with its article.
const tricky = (w) => { const p = prog(w.id); return (needsPractice(w) ? 5 : 0) + ARTS.reduce((n, a) => n + ((p.mix || {})[a] || 0), 0); };
// A couple of her tricky words always come along, the rest at random.
const trickyFirst = (ws, n) => { const t = shuffle(ws).sort((a, b) => tricky(b) - tricky(a)); return [...t.slice(0, 2), ...shuffle(t.slice(2))].slice(0, n); };
function gameWords(mode) {
  // Max says only words he has a recording for; Hörspiel prefers words whose noun alone is recorded.
  if (mode === "max") return mixWords(6, 2, (w) => MAX_CLAIMS[w.id] && MAX_CLAIMS[w.id][0] === w.article && norm(w.noun) === w.id);
  const rec = (w) => !!N(w).key;
  return mixWords(6, 2, state.words.filter(rec).length >= 3 ? rec : undefined);
}
const gPicEl = () => $("gPic").hidden ? $("gEmoji") : $("gPic");
const gOrb = (a) => document.querySelector('#gChoices .choice[data-a="' + a + '"]');
function gOrbsReset(disabled) { document.querySelectorAll("#gChoices .choice").forEach(b => { b.disabled = !!disabled; b.className = "choice orb " + b.dataset.a; }); }
function startCircleGame(mode) {
  const words = gameWords(mode);
  if (words.length < 3) return;
  G = { mode, words, i: 0, earned: 0, res: {}, phase: "intro", claim: "" };
  $("gMax").hidden = true; $("gThumbs").hidden = true;
  $("gPic").hidden = true; $("gEmoji").hidden = false; $("gEmoji").className = "emoji";
  $("gEmoji").textContent = mode === "max" ? "" : "👂";
  $("gCaption").className = "caption"; $("gCaption").innerHTML = "";
  $("gcard").className = "card";
  gOrbsReset(true); $("gChoices").hidden = mode === "max";
  renderStars(); renderGDots(); show("cgame");
  const my = G;
  const intro = async () => {
    await sleep(300);
    if (mode === "max") { if (G === my) { $("gMax").hidden = false; restart($("gMax"), "enter"); } return say([C("f-maxsagt")]); }
    return say([C("f-hoerspiel")]);
  };
  intro().then(() => { if (G === my) nextG(); });
}
function renderGDots() { $("gdots").innerHTML = G.words.map((w, i) => '<span class="dot ' + (w.id in G.res ? (G.res[w.id] ? "ok" : "miss") : "") + (i === G.i ? " now" : "") + '"></span>').join(""); }
function gPrompt() {
  const w = G && G.words[G.i]; if (!w) return;
  if (G.mode === "max") return say([maxSays(w, G.claim), C("f-stimmt")]);
  return say([N(w)]);
}
function nextG() {
  if (G.i >= G.words.length) return finishG();
  const w = G.words[G.i], my = G;
  G.phase = "listen";
  $("gCaption").className = "caption"; $("gCaption").innerHTML = "";
  $("gcard").className = "card"; restart($("gcard"), "enter");
  $("gThumbs").hidden = true;
  gOrbsReset(true);
  renderGDots();
  if (G.mode === "max") {
    setPicture($("gPic"), $("gEmoji"), w);
    G.claim = Math.random() < 0.5 ? w.article : MAX_CLAIMS[w.id][1];
    $("gChoices").hidden = true;
    $("gBubble").className = "bubble " + G.claim; $("gBubble").textContent = G.claim + " " + w.noun + "!";
    $("gMax").hidden = false; restart($("gMax"), "talk");
    gPrompt().then(() => { if (G === my && G.words[G.i] === w && G.phase === "listen") { G.phase = "judge"; $("gThumbs").hidden = false; restart($("gThumbs"), "enter"); } });
  } else {
    setPicture($("gPic"), $("gEmoji"), w);
    $("gChoices").hidden = false; restart($("gChoices"), "enter");
    gPrompt().then(() => { if (G === my && G.words[G.i] === w && G.phase === "listen") { G.phase = "pick"; gOrbsReset(false); } });
  }
}
function gReveal(w, ok) {
  setPicture($("gPic"), $("gEmoji"), w);
  $("gcard").className = "card " + w.article;
  $("gCaption").innerHTML = '<span class="art ' + w.article + '">' + w.article + "</span> " + esc(w.noun);
  $("gCaption").className = "caption show";
  G.res[w.id] = ok; scoreWord(w.id, ok);
  if (ok) { G.earned++; addStars(); }
  renderGDots();
}
function gNext(spoken) { const my = G; spoken.then(() => sleep(900)).then(() => { if (G === my) { G.i++; nextG(); } }); }
function gPick(btn) {
  if (!G || (G.phase !== "pick" && G.phase !== "fix")) return;
  const w = G.words[G.i], a = btn.dataset.a, fix = G.phase === "fix";
  G.phase = "";
  document.querySelectorAll("#gChoices .choice").forEach(b => b.disabled = true);
  if (artOK(w, a)) {
    chime(); btn.classList.add("right"); cheer(a, btn); sparkle(btn, 10); gReveal(w, true);
    if (fix) { restart($("gMax"), "talk"); gNext(say([C("k-max-danke"), W(w)])); }
    else gNext(say([C(pick(PRAISE)), W(w)]));
  } else {
    noteMiss(w, a); gReveal(w, false);
    const rb = gOrb(w.article), fixed = oops(btn, rb, w, { pic: gPicEl() });
    if (fix) gNext(fixed.then(() => { restart($("gMax"), "talk"); return say([C("k-max-danke")]); }));
    else gNext(fixed);
  }
}
function gJudge(yes) {
  if (!G || G.phase !== "judge") return;
  const w = G.words[G.i], right = artOK(w, G.claim);
  $("gThumbs").hidden = true;
  if (yes && right) { G.phase = ""; chime(); cheer(w.article, $("gcard")); gReveal(w, true); gNext(say([C("k-max-c1"), W(w)])); }
  else if (!yes && !right) {
    // she caught Max's mistake: now she shows him the right circle
    G.phase = "fix"; chime(); sparkle($("gBubble"), 10);
    gOrbsReset(false); const cb = gOrb(G.claim); cb.disabled = true; cb.classList.add("wrong");
    $("gChoices").hidden = false; restart($("gChoices"), "enter");
    say([C("f-nein"), C("f-welche")]);
  } else {
    // she agreed with Max's mistake, or said "no" when he was right: show the right circle and she taps it
    G.phase = ""; if (yes) noteMiss(w, G.claim); gReveal(w, false);
    gOrbsReset(true); $("gChoices").hidden = false; restart($("gChoices"), "enter");
    gNext(oops(yes ? gOrb(G.claim) : null, gOrb(w.article), w, { pic: gPicEl() }));
  }
}
document.querySelectorAll("#gChoices .choice").forEach(b => b.addEventListener("click", () => gPick(b)));
$("gYes").addEventListener("click", () => gJudge(true));
$("gNo").addEventListener("click", () => gJudge(false));
$("gListen").addEventListener("click", () => {
  if (!G) return;
  const w = G.words[G.i]; if (!w) return;
  if (G.phase === "fix") say([C("f-welche")]); else if (G.phase === "") say([W(w)]); else gPrompt();
});
function finishG() {
  const rows = G.words.map(w => ({ w, mark: G.res[w.id] ? "ok" : "miss" }));
  const earned = G.earned, grew = markDay(); logDay("g");
  lastActivity = G.mode; G = null;
  state.progress.lastPlayed = today(); saveProgress();
  showDone(earned, rows, stickersNow(), quizDue(), grew);
}
$("maxBtn").addEventListener("click", () => { pop(); startCircleGame("max"); });
$("hearBtn").addEventListener("click", () => { pop(); startCircleGame("hear"); });

/* ---------- printable word cards (grown-ups) ---------- */
// The iPad app can't print, so there the button opens this page in Safari, which prints straight away.
const PRINT_URL = "https://ohadnissim.github.io/DerDieDas/";
const inApp = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
function openPrint(pairs) {
  if (inApp()) { window.open(PRINT_URL + "#print" + (pairs ? "-pairs" : ""), "_blank"); return; }
  const words = state.words.length ? state.words : allWords();
  const cards = (pairs ? words.flatMap(w => [w, w]) : words).map(w => {
    const src = picSrc(w);
    return '<div class="pcard"><div class="pin ' + w.article + '">' +
      (src ? '<img src="' + esc(src) + '" alt="">' : '<span class="pemo">' + esc(w.emoji || "") + "</span>") +
      '<span class="pword ' + w.article + '"><i></i>' + w.article + " " + esc(w.noun) + "</span></div></div>";
  }).join("");
  $("printSheet").innerHTML = '<div class="ptools"><button class="btn primary" id="pGo">Print</button><button class="btn" id="pClose">Close</button>' +
    '<span class="small">' + words.length + " words" + (pairs ? " · 2 of each for Memory" : "") + '. If nothing happens, use Share → Print.</span></div><div class="pcards">' + cards + "</div>";
  $("printSheet").hidden = false;
  $("pGo").addEventListener("click", () => { try { window.print(); } catch {} });
  $("pClose").addEventListener("click", () => { $("printSheet").hidden = true; });
  if (grownOpen) $("grown").hidden = true;
  const imgs = [...$("printSheet").querySelectorAll("img")];
  Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))).then(() => sleep(200)).then(() => { try { window.print(); } catch {} });
}
$("printSheet").addEventListener("click", (e) => { if (e.target.id === "pClose") { if (grownOpen) $("grown").hidden = false; } });

/* ---------- story of the week ---------- */
// Articles are coloured, and kept on the same line as their noun ("die" never waits alone at the end of a line).
function colourText(t) {
  const toks = esc(t).split(/(\s+)/), out = [];
  for (let i = 0; i < toks.length; i++) {
    const tok = toks[i], a = tok.toLowerCase().replace(/[^a-zäöüß]/g, "");
    if (!ARTS.includes(a) && a !== "den") { out.push(tok); continue; }
    const art = '<span class="wd ' + a + '">' + tok + "</span>";
    if (i + 2 < toks.length && /^\s+$/.test(toks[i + 1])) { out.push('<span class="nb">' + art + " " + toks[i + 2] + "</span>"); i += 2; }
    else out.push(art);
  }
  return out.join("");
}
// The stories shelf: her own books (Mein Buch) and a cover card for each story (newest first, "Neu!" until she has finished it).
const storyDone = (st) => (state.progress.storiesSeen || []).includes(st.id) || state.progress.storySeen === st.id;
let lastStoryId = "";
function openStories() {
  // always the shelf now: it has her own books and the "Mein Buch" card besides the stories
  for (const st of state.stories) if (st.sprite) loadClip(st.sprite.file, true);
  const books = (state.progress.books || []).map((b, i) => ({ b, i })).reverse();
  $("shelfList").innerHTML = '<button class="scard mbnew" data-mk="new"><span class="mbplus">+</span><span class="stitle">Mein Buch</span></button>' +
    books.map(({ b, i }) => { const h = sentPart(b.h, false), o = sentPart(b.o[0], true);
      return '<button class="scard mbook" data-bk="' + i + '"><span class="mbcov">' + (h ? picHTML(h) : "") + (o ? picHTML(o) : "") + '</span><span class="stitle">' + esc(h ? (/[sxzß]$/i.test(h.noun) ? h.noun + "’" : h.noun + "s") : "") + " Buch</span></button>"; }).join("") +
    state.stories.slice().reverse().map(st =>
    '<button class="scard" data-id="' + esc(st.id) + '"><img src="' + esc(st.cover || st.pages[0].img) + '" alt="">' +
    '<span class="stitle">' + colourText(st.title || "") + "</span>" + (storyDone(st) ? "" : '<span class="snew">Neu!</span>') + "</button>").join("");
  renderStars(); show("shelf"); $("shelfList").scrollTop = 0;
  say([C("f-welchegeschichte")]);
}
$("shelfList").addEventListener("click", (e) => {
  const b = e.target.closest(".scard"); if (!b) return;
  if (b.dataset.mk) { pop(); return startBook(); }
  if (b.dataset.bk != null) { const bk = (state.progress.books || [])[Number(b.dataset.bk)]; if (bk) { pop(); show("mybookScreen"); renderStars(); bookRead(bk.h, bk.o, true, bk.d); } return; }
  const st = state.stories.find(x => x.id === b.dataset.id); if (!st) return;
  pop(); bump(b); sparkle(b, 10);
  const go = () => { if (!$("shelf").hidden) startStory(st); };
  if (st.titleAudio) say([{ key: st.titleAudio, text: st.title }]).then(go); else go();
});
function startStory(pick) {
  const st = pick || state.stories[state.stories.length - 1];
  if (!st) return;
  lastStoryId = st.id;
  const seen = storyDone(st);   // "Ich lese selbst" is for stories she has heard before
  // The "!" on the story button means "a story she hasn't opened yet": opening it is enough, she doesn't have to finish it.
  if (!storyDone(st)) { (state.progress.storiesSeen || (state.progress.storiesSeen = [])).push(st.id); state.progress.storySeen = st.id; saveProgress(); }
  if (st.sprite) loadClip(st.sprite.file, true);
  ST = { st, i: 0, done: {}, step: null, self: false };
  $("sSelf").hidden = !seen; $("sSelf").classList.remove("on"); $("sSelf").setAttribute("aria-pressed", "false");
  renderStars(); show("story"); showPage();
}
// A page: Mila reads, then the kids say their own lines, then (sometimes) something to do:
//   satz – fill the circles of the page's picture sentence, find – tap the thing in the picture, ask – a kid asks her "der, die oder das?", q – pick the right picture,
//   laut – tap the tile (one per sound) where she hears the letter, pos – the letter at the beginning, in the middle or at the end (the two letter games).
const pageLines = (pg) => pg.lines || (pg.kid ? [pg.kid] : []);
const STEPS = ["satz", "find", "ask", "q", "laut", "pos"];
function showPage() {
  const pg = ST.st.pages[ST.i];
  $("sdots").innerHTML = ST.st.pages.map((_, i) => '<span class="dot' + (i < ST.i ? " ok" : "") + (i === ST.i ? " now" : "") + '"></span>').join("");
  $("spage").innerHTML = '<img src="' + esc(pg.img) + '" alt="">';
  restart($("spage"), "turn-in");
  $("stext").classList.remove("finding");
  $("stext").innerHTML = '<span class="snarr">' + colourText(pg.text) + "</span>" +
    (pageLines(pg).length ? '<span class="slines">' + pageLines(pg).map((l, k) => '<span class="skid" data-k="' + k + '"><b>' + esc(KID_NAMES[l.who] || "") + ":</b> " + colourText(l.text) + "</span>").join("") + "</span>" : "");
  $("sPrev").disabled = ST.i === 0;
  ST.step = null;
  $("squiz").hidden = true; $("snav").hidden = false;
  $("stext").classList.toggle("self", !!ST.self);
  if (ST.self) { sylDots($("stext").querySelector(".snarr")); return; }   // she reads; Mila waits to be tapped
  const my = ST, idx = ST.i, here = () => ST === my && ST.i === idx;
  readPage().then(async () => {
    for (const s of STEPS) {
      if (!here()) return;
      if (!pg[s] || ST.done[idx + s]) continue;
      await runStep(s, pg[s]);
      if (!here()) return;
      ST.done[idx + s] = true;
      await sleep(350);
    }
  });
}
function readPage() {
  const pg = ST.st.pages[ST.i], my = ST, idx = ST.i, here = () => ST === my && ST.i === idx;
  const words = [...$("stext").querySelectorAll(".snarr .wd")];
  words.forEach((el, k) => setTimeout(() => { if (here()) { el.classList.add("hi"); setTimeout(() => el.classList.remove("hi"), 500); } }, 300 + k * 900));
  return say([{ key: pg.audio, text: pg.text }], 0.8).then(async () => {
    const lines = pageLines(pg);
    for (let k = 0; k < lines.length; k++) {
      await sleep(250); if (!here()) return;
      const el = $("stext").querySelector('.skid[data-k="' + k + '"]');
      if (el) el.classList.add("on");
      kidPop(lines[k].who);
      await say([{ key: lines[k].audio, text: lines[k].text }]);
      if (el) el.classList.remove("on");
      if (!here()) return;
    }
  });
}
// Each step shows its own controls instead of the arrows and resolves when she is done.
function runStep(type, data) {
  return new Promise((resolve) => {
    ST.step = { type, data, resolve, tries: 0 };
    $("snav").hidden = true;
    if (type === "satz") startSatz(data); else if (type === "find") startFind(data); else if (type === "ask") startAsk(data);
    else if (type === "laut" || type === "pos") startLautStep(data, type); else askStory(data);
  });
}
function endStep(delay = 400) {
  const my = ST, step = ST && ST.step;
  if (!step) return;
  step.type = "";                                   // no more taps count
  sleep(delay).then(() => {
    if (ST !== my || ST.step !== step) return;
    ST.step = null;
    $("squiz").hidden = true; $("story").classList.remove("rebus"); $("snav").hidden = false; bump($("sNext"));
    step.resolve();
  });
}
function stepPrompt() {
  const s = ST && ST.step; if (!s) return;
  if (s.type === "find") say([{ key: s.data.audio, text: s.data.text }]);
  else if (s.type === "ask") say([C("f-welche")]);
  else if (s.type === "q") say([{ key: s.data.audio, text: s.data.text }]);
  else if (s.type === "satz") say([(s.f[0] ? s.t.o : s.t.s).say]);
  else if (s.type === "laut" || s.type === "pos") say(lautAsk(s.t, s.type));
}

// satz: the page's sentence as a picture row like the school sheet. She fills the empty circles, then Mila reads it all.
const satzEl = (c) => $("squiz").querySelector(c);
function startSatz(d) {
  const t = makeSent(d.s, d.o);
  if (!t) { endStep(0); return; }
  const s = ST.step; s.t = t; s.f = [!t.s.art, false]; s.miss = false;
  if (SENT_T["ss-" + t.s.id + "-" + t.o.id]) loadClip(sentFile("ss-" + t.s.id + "-" + t.o.id));
  $("squiz").innerHTML = '<div class="trow srow"></div><div class="ttext stt"></div><div class="tpick spick"></div>';
  $("squiz").className = "squiz rebus"; $("squiz").hidden = false;
  $("story").classList.add("rebus");
  satzShow(); restart(satzEl(".srow"), "enter");
  const first = !ST.satzSaid; ST.satzSaid = true;
  say([C(first ? "f-satzmit" : "f-welchefarbe")]);
}
function satzShow() {
  const s = ST.step, obj = s.f[0];
  renderSentRow(satzEl(".srow"), satzEl(".stt"), s.t, s.f, true);
  satzEl(".spick").innerHTML = (obj ? ["den", "die", "das"] : ARTS).map(a => '<button class="choice orb ' + a + '" data-a="' + a + '"><span class="ow">' + (obj ? a : cap(a)) + "</span></button>").join("");
  restart(satzEl(".spick"), "enter");
}
async function satzTap(b) {
  const s = ST.step, my = ST, t = s.t, obj = s.f[0], part = obj ? t.o : t.s, a = b.dataset.a;
  if (b.disabled) return;
  if (a !== part.art) {
    // gentle, like the Sätze game: that circle drops out, the right one glows, Mila says the right words
    s.miss = true; b.disabled = true; b.classList.add("wrong");
    if (!obj && part.w) noteMiss(part.w, a);
    satzEl('.spick [data-a="' + part.art + '"]').classList.add("hint");
    say([C(pick(["f-upsi", "f-hoppla"])), part.say]);
    return;
  }
  s.type = "busy";
  chime(); b.classList.add("right"); sparkle(b, 10);
  if (!s.miss) addStars();
  s.f[obj ? 1 : 0] = true; s.miss = false;
  renderSentRow(satzEl(".srow"), satzEl(".stt"), t, s.f, false);
  satzEl(".spick").querySelectorAll(".choice").forEach(x => x.disabled = true);
  sparkle(satzEl('.srow [data-i="' + (obj ? 3 : 0) + '"]'), 12);
  const alive = () => ST === my && ST.step === s;
  const extra = part.art === "den" && !ST.denSaid ? [C("f-denregel")] : [];
  if (extra.length) ST.denSaid = true;
  await say([part.say, ...extra]); if (!alive()) return;
  if (!s.f[1]) { s.type = "satz"; satzShow(); return; }
  // both circles are full: Mila reads the whole sentence while each part lights up
  satzEl(".spick").innerHTML = "";
  await sleep(250); if (!alive()) return;
  await sayLit(t, satzEl(".srow"), satzEl(".stt"), alive, false); if (!alive()) return;
  sparkle(satzEl(".srow"), 20);
  await say([C(pick(PRAISE))]); if (!alive()) return;
  endStep(300);
}

// find: she taps the thing in the picture itself
function startFind(f) {
  $("spage").classList.add("finding");
  $("stext").classList.add("finding");
  $("stext").insertAdjacentHTML("beforeend", '<span class="sfind">👆 ' + colourText(f.text) + "</span>");
  say([{ key: f.audio, text: f.text }]);
}
function findTap(e) {
  const s = ST.step, f = s.data, img = $("spage").querySelector("img");
  const r = img.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
  const w = findWord(f.answer);
  const ring = document.createElement("span");
  ring.className = "fring"; ring.style.left = f.x + "%"; ring.style.top = f.y + "%"; ring.style.width = (f.r * 2) + "%";
  if (Math.hypot(x - f.x, (y - f.y) * 9 / 16) <= f.r * 1.15) {
    $("spage").classList.remove("finding");
    $("stext").classList.remove("finding"); $("stext").querySelector(".sfind")?.remove();
    $("spage").querySelectorAll(".fring").forEach(n => n.remove());
    ring.classList.add("got"); $("spage").appendChild(ring);
    chime(); sparkle(ring, 14); addStars();
    if (w) cheer(w.article, ring);
    s.type = "";
    say([C(pick(PRAISE)), w && W(w)]).then(() => endStep(300));
  } else {
    boop(); s.tries++;
    const miss = document.createElement("span");
    miss.className = "fmiss"; miss.style.left = x + "%"; miss.style.top = y + "%";
    $("spage").appendChild(miss); setTimeout(() => miss.remove(), 700);
    if (s.tries >= 2 && !$("spage").querySelector(".fring")) { ring.classList.add("hint"); $("spage").appendChild(ring); }
    if (s.tries === 2) say([C("f-schau")]);
  }
}

// ask: Mia, Mil or Max asks for help – which circle does this word live in?
function startAsk(a) {
  const w = findWord(a.word);
  if (!w) { endStep(0); return; }
  $("squiz").innerHTML = '<div class="sq askpic">' + faceHTML(w) + "</div>" +
    ARTS.map(x => '<button class="choice orb ' + x + '" data-a="' + x + '"><span class="ow">' + x + "</span></button>").join("");
  $("squiz").className = "squiz asking small"; $("squiz").hidden = false;
  kidPop(a.who);
  say([C("k-" + a.who + "-hilf"), C("f-welche")]);
}
function askTap(b) {
  const s = ST.step, a = s.data, w = findWord(a.word), ok = artOK(w, b.dataset.a);
  s.type = "";
  $("squiz").querySelectorAll(".choice").forEach(x => x.disabled = true);
  const thanks = () => { kidPop(a.who); return say([C("k-" + a.who + "-danke")]); };
  if (w && allWords().some(x => x.id === w.id)) scoreWord(w.id, ok);   // the T and Sch picture words stay out of her list
  if (ok) {
    chime(); b.classList.add("right"); cheer(w.article, b); sparkle(b, 12); addStars();
    say([W(w)]).then(() => sleep(200)).then(thanks).then(() => endStep(300));
  } else {
    if (allWords().some(x => x.id === w.id)) noteMiss(w, b.dataset.a);
    const rb = $("squiz").querySelector('.choice[data-a="' + w.article + '"]');
    oops(b, rb, w, { pic: $("squiz").querySelector(".askpic") }).then(() => sleep(200)).then(thanks).then(() => endStep(300));
  }
}

// q: she taps the right picture and hears it with its article
const findWord = (id) => allWords().find(w => w.id === id) || KNOWN_WORDS().find(w => w.id === id);
function askStory(q) {
  const choices = shuffle(q.choices.map(findWord).filter(Boolean));
  if (!choices.length) { endStep(0); return; }
  $("squiz").innerHTML = choices.map(w => '<button class="sq" data-id="' + esc(w.id) + '" aria-label="' + esc(w.noun) + '">' + faceHTML(w) + "</button>").join("");
  $("squiz").className = "squiz"; $("squiz").hidden = false;
  say([{ key: q.audio, text: q.text }]);
}
function qTap(b) {
  const q = ST.step.data, right = findWord(q.answer), ok = b.dataset.id === q.answer;
  ST.step.type = "";
  if (ok) { chime(); b.classList.add("right"); cheer(right.article, b); sparkle(b, 12); addStars(); say([C(pick(PRAISE)), W(right)]).then(() => endStep(300)); }
  else {
    const rb = $("squiz").querySelector('[data-id="' + q.answer + '"]');
    oops(b, rb, right).then(() => endStep(400));
  }
}
// laut / pos: the letter games inside a story, on a word that is in the picture
const lautAsk = (t, mode, first) => [C("lh-wo-" + t.letter), mode === "pos" && C("lp-frage"), first && C(mode === "pos" ? "lp-tipp" : "lh-tipp"), t.say];
function startLautStep(d, mode) {
  const e = (LAUT_WORDS[d.letter] || []).find(([id]) => id === d.word), t = e && lautItem(e[0], e[1], d.letter);
  if (!t) { endStep(0); return; }
  t.letter = d.letter;
  const s = ST.step; s.t = t; s.want = mode === "pos" ? t.pos : t.at;
  $("squiz").innerHTML = '<div class="sq askpic">' + t.html + '</div><div class="htiles' + (mode === "pos" ? " pos" : "") + '">' +
    (mode === "pos"
      ? ["Anfang", "Mitte", "Ende"].map((n, k) => '<button class="htile" data-k="' + k + '" aria-label="' + n + '"><span class="ch">' + (k === t.pos ? esc(t.parts[t.at]) : "") + "</span></button>").join("")
      : t.parts.map((p, k) => '<button class="htile" data-k="' + k + '" aria-label="Laut ' + (k + 1) + '"><span class="ch">' + esc(p) + "</span></button>").join("")) +
    '</div><div class="hword" aria-hidden="true"></div>';
  $("squiz").className = "squiz lautq"; $("squiz").hidden = false;
  const first = !(ST.lautSaid || (ST.lautSaid = {}))[mode]; ST.lautSaid[mode] = true;
  say(lautAsk(t, mode, first));
}
async function lautStepTap(b) {
  const s = ST.step, my = ST, t = s.t, mode = s.type, k = Number(b.dataset.k);
  if (b.classList.contains("miss")) return;
  if (k !== s.want) {
    boop(); b.classList.add("miss"); s.tries++;
    if (s.tries >= 2) $("squiz").querySelector('.htile[data-k="' + s.want + '"]').classList.add("hint");
    say([C(s.tries === 1 ? "lh-nochmal" : pick(["f-upsi", "f-hoppla"])), t.say]);
    return;
  }
  s.type = "busy"; chime(); sparkle(b, 14);
  $("squiz").querySelectorAll(".htile").forEach(x => { x.classList.remove("hint"); x.classList.add("show"); x.disabled = true; });
  b.classList.add("ok");
  if (!s.tries) addStars();
  if (mode === "pos") { const w = $("squiz").querySelector(".hword"); w.innerHTML = t.word; w.classList.add("show"); }
  await say(mode === "pos" ? [C(pick(PRAISE)), t.say, C(POS_SAY[t.pos])] : [C(pick(PRAISE)), t.say]);
  if (ST === my && ST.step === s) endStep(300);
}
$("squiz").addEventListener("click", (e) => {
  if (!ST || !ST.step) return;
  if (ST.step.type === "laut" || ST.step.type === "pos") { const b = e.target.closest(".htile"); if (b) lautStepTap(b); return; }
  if (ST.step.type === "ask") { const b = e.target.closest(".choice"); if (b) askTap(b); }
  else if (ST.step.type === "q") { const b = e.target.closest(".sq"); if (b) qTap(b); }
  else if (ST.step.type === "satz") { const b = e.target.closest(".spick .choice"); if (b) satzTap(b); }
});
function leavePage() { if (ST) { ST.step = null; $("spage").classList.remove("finding"); $("stext").classList.remove("finding"); $("story").classList.remove("rebus"); } }
$("sNext").addEventListener("click", () => {
  if (!ST) return; pop();
  if (ST.i < ST.st.pages.length - 1) { leavePage(); ST.i++; showPage(); return; }
  const st = ST.st; ST = null; lastActivity = "story";
  state.progress.storySeen = st.id;
  if (!(state.progress.storiesSeen || (state.progress.storiesSeen = [])).includes(st.id)) state.progress.storiesSeen.push(st.id);
  addStars(2); logDay("g");
  const grew = markDay(); state.progress.lastPlayed = today(); saveProgress();
  showDone(2, [], stickersNow(), false, grew);
});
$("sPrev").addEventListener("click", () => { if (ST && ST.i > 0) { pop(); leavePage(); ST.i--; showPage(); } });
$("sListen").addEventListener("click", () => { if (!ST) return; if (ST.step) stepPrompt(); else readPage(); });
$("spage").addEventListener("click", (e) => {
  if (!ST) return;
  if (ST.step && ST.step.type === "find") findTap(e);
  else if (!ST.step) readPage();
});


/* ---------- the Laden: the Lion and the Llama sell special things for her stars ---------- */
const applyFarbe = () => { const f = state.progress.farbe || ""; if (f) document.documentElement.dataset.farbe = f.replace("farbe-", ""); else delete document.documentElement.dataset.farbe; hwDress(); };
// Halloween: from 15 October to 2 November everyone dresses up (unless she picked another colour); the Kürbisnacht colour keeps it all year.
// ?halloween=1 / ?halloween=0 forces it on or off for testing.
const HW_SEASON = (() => {
  try { const q = new URLSearchParams(location.search).get("halloween"); if (q != null) return q !== "0"; } catch (e) {}
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  return (m === 10 && day >= 15) || (m === 11 && day <= 2);
})();
// Christmas: from 24 November to 6 January everyone dresses up for Christmas and it snows; the Winterwunder colour keeps it all year.
// ?weihnachten=1 / ?weihnachten=0 forces it on or off, ?tag=2026-12-05 pretends it is that day (for testing the advent calendar).
const XM_NOW = (() => { try { const q = new URLSearchParams(location.search).get("tag"); if (q && /^\d{4}-\d\d-\d\d$/.test(q)) return new Date(q + "T09:00:00"); } catch (e) {} return null; })();
const xmDate = () => XM_NOW || new Date();
const XM_SEASON = (() => {
  try { const q = new URLSearchParams(location.search).get("weihnachten"); if (q != null) return q !== "0"; } catch (e) {}
  const d = xmDate(), m = d.getMonth() + 1, day = d.getDate();
  return (m === 11 && day >= 24) || m === 12 || (m === 1 && day <= 6);
})();
const xmOn = () => state.progress.farbe === "farbe-weihnachten" || XM_SEASON;
const hwOn = () => !xmOn() && (state.progress.farbe === "farbe-halloween" || (HW_SEASON && !state.progress.farbe));
const costume = () => xmOn() ? "xm" : hwOn() ? "hw" : "";
// Pictures that have costume versions img/hw-<name>.webp (Halloween) and img/xm-<name>.webp (Christmas).
const HW_IMG = ["mila", "mila-2", "mila-3", "mila-4", "mila-5", "mila-face", "kid-mia", "kid-mil", "kid-max", "laden-loewe", "laden-lama"];
// Pictures with only a Christmas costume (img/xm-<name>.webp): Mila's mouths, the zoo animals and the new home icons
// (added 2026-11-25); at Halloween they stay as they are.
const XM_ONLY = ["karte", "ic-karte", "ic-echo", "mund-sch", "mund-s", "mund-ich", "mund-ach", "zoo-katze", "zoo-drache", "zoo-fuchs", "ic-detektiv", "ic-zoo"];
function hwFix(el, kind) {
  const m = /^img\/(?:(hw|xm)-)?([a-z0-9-]+)\.webp$/.exec((el.getAttribute && el.getAttribute("src")) || "");
  if (!m) return;
  const k = XM_ONLY.includes(m[2]) ? (kind === "xm" ? "xm" : "") : HW_IMG.includes(m[2]) ? kind : null;
  if (k !== null && (m[1] || "") !== k) el.setAttribute("src", "img/" + (k ? k + "-" : "") + m[2] + ".webp");
}
function hwOrb(o, kind) {
  for (const k of ["hw", "xm"]) {
    const h = o.querySelector(":scope > ." + k);
    if (k === kind && !h) o.insertAdjacentHTML("beforeend", '<span class="' + k + '" aria-hidden="true"></span>'); else if (k !== kind && h) h.remove();
  }
}
function hwSky(kind) {
  const bg = document.querySelector(".bg"); if (!bg) return;
  bg.querySelectorAll(".hwfly,.snow").forEach(e => e.remove());
  if (!kind || RM()) return;
  if (kind === "xm") {
    // two depths of round snow (small, slow and soft far away; bigger and crisp close by) over a quiet starfield
    const flakes = Array.from({ length: 26 }, (_, i) => { const near = i % 3 === 0;
      return '<span class="snow ' + (near ? "near" : "far") + '" style="--x:' + ((i * 37) % 100) + "%;--fs:" + (near ? 7 + (i * 7) % 5 : 3 + (i * 5) % 3) + "px;--d:" + (near ? 12 + (i * 5) % 7 : 20 + (i * 5) % 10) + "s;--dl:" + (-(i * 1.7) % 20).toFixed(1) + "s;--dx:" + ((i % 2 ? 1 : -1) * (2 + i % 4)) + 'vw"></span>'; }).join("");
    bg.insertAdjacentHTML("beforeend", '<span class="snow starsky"></span>' + flakes);
    return;
  }
  const F = [["🦇", "bat", 8, 12, 30, 0], ["🎃", "", 84, 74, 36, -4], ["🦇", "bat", 66, 16, 24, -9], ["👻", "", 10, 80, 30, -7], ["🦇", "bat", 38, 6, 20, -3], ["🍬", "", 90, 34, 24, -11]];
  bg.insertAdjacentHTML("beforeend", F.map(([e, c, x, y, fs, dl]) => '<span class="hwfly ' + c + '" style="--x:' + x + "%;--y:" + y + "%;--fs:" + fs + "px;--dl:" + dl + "s;--d:" + (14 + x % 7) + 's">' + e + "</span>").join(""));
}
let hwObs = null;
function hwDress() {
  const kind = costume(), root = document.documentElement;
  if (kind === (root.dataset.costume || "") && hwObs) return;
  if (kind === "hw") root.dataset.hw = "1"; else delete root.dataset.hw;
  if (kind === "xm") root.dataset.xm = "1"; else delete root.dataset.xm;
  if (kind) root.dataset.costume = kind; else delete root.dataset.costume;
  document.querySelectorAll("img").forEach(i => hwFix(i, kind));
  document.querySelectorAll(".orb").forEach(o => hwOrb(o, kind));
  hwSky(kind);
  if (hwObs) return;
  // pictures and circles that appear later get dressed too
  hwObs = new MutationObserver(ms => {
    const kind = document.documentElement.dataset.costume || "";
    for (const m of ms) {
      if (m.type === "attributes") { hwFix(m.target, kind); continue; }
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (n.tagName === "IMG") hwFix(n, kind); else n.querySelectorAll("img").forEach(i => hwFix(i, kind));
        if (n.classList.contains("orb")) hwOrb(n, kind); else n.querySelectorAll(".orb").forEach(o => hwOrb(o, kind));
      }
    }
  });
  hwObs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["src"] });
}
let ldSaid = 0, ldOpen = null;
const keeperEl = (who) => $(who === "lw" ? "kLoewe" : "kLama");
// a shopkeeper speaks: they sway while the voice plays
function keeperSay(who, keys) {
  const el = keeperEl(who); el.classList.add("talk");
  return say(keys.map(k => C(k))).finally(() => el.classList.remove("talk"));
}
function ladenArt(it) {
  if (it.kind === "welt") return '<img src="img/cut-' + it.id + '.webp" alt="" draggable="false">';
  if (it.kind === "insel") return '<img src="img/zucker-icon.webp" alt="" draggable="false">';
  if (it.kind === "farbe") return '<span class="sw ' + it.id.replace("farbe-", "") + '"></span>';
  if (it.kind === "schmuck") return '<span class="kiste"><img src="img/o-kugel-rot.webp" alt=""><img src="img/o-stern.webp" alt=""><img src="img/o-kugel-blau.webp" alt=""></span>';
  if (it.id === "baum-spitze") return '<img src="img/o-spitze.webp" alt="" draggable="false">';
  if (it.id === "baum-lichterkette") return '<span class="boom lights">✨</span>';
  return '<span class="boom">' + it.boom + "</span>";
}
const ladenOn = (it) => (it.kind === "farbe" && state.progress.farbe === it.id) || (it.kind === "konfetti" && state.progress.konfetti === it.id);
function renderLaden() {
  renderStars();
  // in the Christmas weeks the Christmas things hang first; after Christmas only the ones she bought stay
  const wall = LADEN.filter(it => !it.extra && (!it.xm || XM_SEASON || (owns(it.id) && it.kind !== "schmuck")));
  $("ldGrid").innerHTML = (XM_SEASON ? [...wall.filter(it => it.xm), ...wall.filter(it => !it.xm)] : wall).map(it => {
    const own = owns(it.id), poor = !own && state.progress.stars < it.price;
    return '<button class="lcard' + (own ? " own" : "") + (poor ? " poor" : "") + (ladenOn(it) ? " on" : "") + '" data-id="' + it.id + '" aria-label="' + esc(it.noun) + '">' +
      '<span class="art">' + ladenArt(it) + '</span><span class="price"><span class="s">★</span>' + it.price + '</span><span class="mine">✓</span></button>';
  }).join("");
}
function openLaden() {
  stopAudio(); show("laden"); closeLadenPanel(); renderLaden();
  $("ldGrid").parentElement.scrollTop = 0;
  // the first time both say hello, then one of them in turn
  const n = ldSaid++, hi = costume() || "hallo";
  setTimeout(() => { if ($("laden").hidden) return; if (n === 0) keeperSay("lw", ["lw-" + hi]).then(() => !$("laden").hidden && keeperSay("la", ["la-" + hi])); else keeperSay(n % 2 ? "la" : "lw", [(n % 2 ? "la-" : "lw-") + hi]); }, 350);
}
function closeLadenPanel() { ldOpen = null; $("ldPanel").hidden = true; $("ldPanel").innerHTML = ""; }
const CART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.5l2.2 10.5h10.6L20.5 7H7"/><circle cx="9.5" cy="19" r="1.6" fill="currentColor"/><circle cx="17" cy="19" r="1.6" fill="currentColor"/></svg>';
function ladenPanel(it) {
  ldOpen = it.id;
  const own = owns(it.id), have = state.progress.stars, can = have >= it.price;
  let act;
  if (own) {
    act = it.kind === "farbe" || it.kind === "konfetti"
      ? '<button class="buy ok" data-act="wear">' + (ladenOn(it) ? "Aus" : "An") + "</button>"
      : '<button class="buy ok" data-act="go">' + (it.kind === "insel" ? "Hinfliegen" : it.kind === "baum" ? "🎄 Zum Baum" : "Zu den Inseln") + "</button>";
  } else act = can ? '<button class="buy ok" data-act="buy">' + CART + "Kaufen</button>"
    : '<div class="ldbar" aria-label="' + have + " von " + it.price + '"><i style="width:' + Math.round(have / it.price * 100) + '%"></i></div><button class="buy need" data-act="need">★ ' + have + " / " + it.price + "</button>";
  $("ldPanel").innerHTML = '<div class="ldbox"><button class="icon-btn x" data-act="close" aria-label="Zu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '<div class="big">' + ladenArt(it) + '</div><div class="nm">' + esc((it.art ? it.art + " " : "") + it.noun) + "</div>" +
    (own ? '<div class="pr" style="color:#2F9A5E">✓ Deins!</div>' : '<div class="pr"><span class="s">★</span>' + it.price + "</div>") + '<div class="row">' + act + "</div></div>";
  $("ldPanel").hidden = false;
}
$("ldGrid").addEventListener("click", (e) => {
  const b = e.target.closest(".lcard"); if (!b) return;
  const it = ladenItem(b.dataset.id); pop();
  ladenPanel(it);
  if (owns(it.id)) keeperSay("la", ["la-hast"]);
  else keeperSay(it.who, [it.line || "ld-" + it.id.replace("laden-", "")]).then(() => {
    if (ldOpen === it.id && !owns(it.id) && state.progress.stars < it.price && !$("laden").hidden) keeperSay("la", ["la-mehr"]);
  });
});
$("ldPanel").addEventListener("click", (e) => {
  const act = e.target.closest("[data-act]")?.dataset.act, it = ladenItem(ldOpen);
  if (!act && e.target === $("ldPanel")) { closeLadenPanel(); return; }
  if (!act || !it) return;
  if (act === "close") { pop(); closeLadenPanel(); return; }
  if (act === "need") { boop(); keeperSay("la", ["la-mehr"]); return; }
  if (act === "buy") return buyLaden(it);
  if (act === "wear") {
    pop(); const key = it.kind === "farbe" ? "farbe" : "konfetti";
    state.progress[key] = state.progress[key] === it.id ? "" : it.id; saveProgress(); applyFarbe();
    if (state.progress[key]) { if (key === "konfetti") confetti(); keeperSay("la", [key === "farbe" ? "la-farbe" : "la-konfetti"]); }
    renderLaden(); ladenPanel(it); return;
  }
  if (act === "go") { pop(); stopAudio(); if (it.kind === "insel") openGarden("zucker"); else if (it.kind === "baum" || it.kind === "schmuck") openXmTree(); else openGarden(); }
});
let ldBoughtAt = 0;
function buyLaden(it) {
  if (owns(it.id) || state.progress.stars < it.price || Date.now() - ldBoughtAt < 1200) return;   // a double tap buys once
  ldBoughtAt = Date.now();
  state.progress.stars -= it.price;
  if (it.kind === "schmuck") return buySchmuck(it);
  (state.progress.owned || (state.progress.owned = [])).push(it.id);
  if (it.gift && !owns(it.gift)) state.progress.owned.push(it.gift);
  if (it.kind === "farbe") state.progress.farbe = it.id;
  if (it.kind === "konfetti") state.progress.konfetti = it.id;
  saveProgress(); applyFarbe(); renderLaden();
  chime(); fanfare(); confetti();
  keeperEl("lw").classList.add("hop"); keeperEl("la").classList.add("hop");
  setTimeout(() => { keeperEl("lw").classList.remove("hop"); keeperEl("la").classList.remove("hop"); }, 700);
  ladenPanel(it); sparkle($("ldPanel").querySelector(".big"), 18);
  const then = it.kind === "welt" ? ["lw", "lw-insel"] : it.kind === "farbe" ? ["la", "la-farbe"] : it.kind === "konfetti" ? ["la", "la-konfetti"] : it.kind === "baum" ? ["lw", "lw-baum"] : null;
  keeperSay("lw", ["lw-danke"]).then(() => !$("laden").hidden && keeperSay("la", ["la-juhu"])).then(() => { if (then && !$("laden").hidden) return keeperSay(then[0], [then[1]]); })
    .then(() => { if (it.gift && !$("laden").hidden) keeperSay("lw", ["lw-insel"]); });
}
// a box of ornaments: three things for her Christmas tree, as often as she likes
function buySchmuck(it) {
  const got = [giveOrnament(), giveOrnament(), giveOrnament()];
  saveProgress(); renderLaden(); chime(); fanfare(); confetti();
  ladenPanel(it);
  $("ldPanel").querySelector(".big").innerHTML = '<span class="kiste">' + got.map(o => '<img src="' + ornImg(o) + '" alt="">').join("") + "</span>";
  $("ldPanel").querySelector(".row").innerHTML = '<button class="buy ok" data-act="go">🎄 Zum Baum</button>';
  sparkle($("ldPanel").querySelector(".big"), 18);
  keeperSay("lw", ["lw-danke"]).then(() => !$("laden").hidden && keeperSay("la", ["la-juhu"])).then(() => !$("laden").hidden && keeperSay("lw", ["lw-baum"]));
}
// tap the Lion or the Llama: they say something funny
const KEEPER_TAPS = { lw: ["lw-tap1", "lw-tap2", "lw-tap3"], la: ["la-tap1", "la-tap2", "la-tap3"] };
for (const who of ["lw", "la"]) keeperEl(who).addEventListener("click", () => { pop(); retrigger(keeperEl(who), "hop", 600); keeperSay(who, [pick(KEEPER_TAPS[who])]); });

/* ---------- speak to the app: she says it, gets gentle feedback and hears herself ---------- */
// Needs the microphone, so it runs in the GitHub version only (the Claude page blocks it).
// Speech recognition on children is imperfect, so feedback is always kind: great / almost / didn't hear.
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let micStream = null, recorder = null, micBroken = false, srConflict = false, listening = false;
// What the last recording did, shown in the grown-ups panel so a problem on one device can be pinned down.
const micStat = { tries: 0, err: "", last: "" };
const micAllowed = () => !micBroken && state.settings.record !== false && !window.claude && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
// Turn the microphone fully off after each recording, otherwise the iPad stays in "call mode" and plays sound very quietly.
function releaseMic() {
  try { micStream && micStream.getTracks().forEach(tr => tr.stop()); } catch {}
  micStream = null; recorder = null;
  audioMode("playback");
  try { ctx().resume(); } catch {}
  soundSuspect = true;
}
function stopRecording() { try { recorder && recorder.state === "recording" && recorder.stop(); } catch {} }
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function listenFor(ms) {                     // resolves to heard phrases, [] when silent, null when unavailable
  return new Promise((resolve) => {
    if (!SR) return resolve(null);
    let r; try { r = new SR(); } catch { return resolve(null); }
    r.lang = "de-DE"; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    const out = []; let done = false;
    const fin = (v) => { if (done) return; done = true; try { r.stop(); } catch {} resolve(v); };
    r.onresult = (e) => { for (const res of e.results) for (const alt of res) out.push(String(alt.transcript).toLowerCase()); fin(out); };
    r.onerror = (e) => {
      const off = ["audio-capture", "not-allowed", "service-not-allowed"].includes(e.error);   // this device won't recognise: stop asking
      if (off) srConflict = true;
      fin(e.error === "no-speech" ? [] : (off ? null : out));
    };
    r.onend = () => fin(out);
    try { r.start(); } catch { fin(null); }
    setTimeout(() => fin(out), ms);
  });
}
function judgeSpeech(alts, w) {
  const noun = norm(w.noun);
  let heardNoun = false, heardArt = false;
  for (const t of alts) {
    const toks = t.split(/[^a-zäöüß]+/).filter(Boolean).map(norm);
    toks.forEach((x, i) => {
      if (x === noun || lev(x, noun) <= (noun.length > 4 ? 2 : 1)) { heardNoun = true; if (artOK(w, toks[i - 1])) heardArt = true; }
    });
  }
  return heardArt ? "great" : heardNoun ? "almost" : "none";
}
// Watches the microphone level while she records: true once she has made a clear sound, null when it can't measure.
function voiceMeter(stream) {
  let spoke = false, loud = 0, peak = 0, timer = 0, src = null;
  try {
    const ac = ctx(); src = ac.createMediaStreamSource(stream);
    const an = ac.createAnalyser(); an.fftSize = 1024; src.connect(an);
    const buf = new Float32Array(an.fftSize);
    timer = setInterval(() => {
      an.getFloatTimeDomainData(buf);
      let s = 0; for (const v of buf) s += v * v;
      const rms = Math.sqrt(s / buf.length); peak = Math.max(peak, rms);
      if (rms > 0.02) { if (++loud >= 3) spoke = true; } else loud = Math.max(0, loud - 1);
    }, 50);
  } catch { return { stop: () => null, peak: () => null }; }
  // a meter that saw pure digital silence isn't hearing the mic at all: report "don't know" instead of "silent"
  return { stop: () => { clearInterval(timer); try { src.disconnect(); } catch {} return peak === 0 ? null : spoke; }, peak: () => peak };
}
function unlockNext() {
  if (!S || !S.card || !$("nextBtn").disabled) return;
  $("nextBtn").disabled = false; bump($("nextBtn"));
}
async function recordHer(w) {
  if (listening) return;
  listening = true;
  const btn = $("micBtn");
  let her = null, verdict = null, spoke = null;
  try {
    stopAudio();
    btn.classList.add("rec"); btn.classList.remove("invite"); tone([880], "sine", .08);
    audioMode("play-and-record");
    try { await ctx().resume(); } catch {}
    // The recording and the voice meter always run for the full time; they decide whether she spoke.
    let recDone = Promise.resolve(null), meter = null;
    const t0 = Date.now();
    try {
      const tr = micStream && micStream.getAudioTracks()[0];
      if (!tr || tr.readyState === "ended") micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      meter = voiceMeter(micStream);
      if (typeof MediaRecorder !== "undefined") {
        const chunks = [];
        recorder = new MediaRecorder(micStream);
        recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        recDone = new Promise(r => recorder.onstop = () => r(chunks));
        recorder.start();
      }
    } catch (e) { recDone = Promise.resolve(null); micStat.err = (e && (e.name ? e.name + ": " : "") + (e.message || "")) || String(e); }
    micStat.tries++;
    // Speech recognition is only a bonus for "Super gesagt!"; on some iPads it fails at once or can't share the mic.
    const heard = srConflict ? null : await listenFor(3000);
    const left = 3000 - (Date.now() - t0);
    if (left > 0) await sleep(left);                // never cut her short, even when recognition gave up early
    stopRecording();
    spoke = meter ? meter.stop() : null;
    const chunks = await Promise.race([recDone, sleep(1500).then(() => null)]);
    const mime = (recorder && recorder.mimeType) || "audio/mp4";
    micStat.last = "level " + (meter && meter.peak != null ? meter.peak().toFixed(3) : "–") + ", " + (chunks ? chunks.length : 0) + " pieces, " + mime;
    releaseMic();
    btn.classList.remove("rec");
    if (chunks && chunks.length) {
      const data = await new Blob(chunks, { type: mime }).arrayBuffer();
      her = await Promise.race([sleep(2500).then(() => null),
        new Promise((res) => { const pr = ctx().decodeAudioData(data, res, () => res(null)); if (pr && pr.catch) pr.catch(() => res(null)); })]);
      if (!her) micStat.last += ", couldn't play it back";
    }
    verdict = heard === null ? null : judgeSpeech(heard, w);
  } catch (e) {
    console.warn("mic", e); micStat.err = "after recording: " + ((e && e.message) || e);
    releaseMic();
    btn.classList.remove("rec");
    if (!her && verdict === null) { micBroken = true; btn.hidden = true; listening = false; unlockNext(); return; }
  }
  const p = prog(w.id);
  if (S && S.card) S.card.tries++;
  // she spoke (the recogniser caught the word, or the mic heard her voice): let her go on; after 3 tries, don't keep her stuck
  const saidIt = verdict === "great" || verdict === "almost" || spoke === true || (spoke === null && !!her);
  if (saidIt || (S && S.card && S.card.tries >= 3)) unlockNext();
  if (verdict === "great") {
    chime(); cheer(w.article, btn); sparkle(btn, 14);
    if (S && S.card && !S.card.spoke) { S.card.spoke = true; addStars(); }
    logDay("s");
    setProg(w.id, { said: (p.said || 0) + 1 }); saveProgress();
    if (her) { await playBuffer(her); await sleep(200); }
    await say([C("f-supergesagt")]);
  } else if (verdict === "almost") {
    if (her) { await playBuffer(her); await sleep(200); }
    await say([C("f-fast"), W(w)]);
    btn.classList.add("invite");
  } else if (!saidIt) {
    await say([C("f-nichtgehoert")]);
    btn.classList.add("invite");
  } else {
    // she spoke but the recogniser missed the word: play her voice back next to Mila's
    await say([C("f-hoer")]);
    if (her) { await playBuffer(her); await sleep(250); }
    await say([W(w)]);
  }
  listening = false;
}

/* ---------- Weihnachten: the Christmas tree, the advent calendar and the Sch-Lok ---------- */
// Her Christmas tree: ornaments come from the advent calendar, from finished rounds (three a day) and from the Laden.
// They wait in her box (progress.xmBox, { id: count }) until she drags them onto the tree (progress.xmTree, [{ o, x, y }] in %).
const ORNAMENTS = [["kugel-rot", "die", "rote Kugel"], ["kugel-blau", "die", "blaue Kugel"], ["kugel-gold", "die", "goldene Kugel"], ["kugel-lila", "die", "lila Kugel"],
  ["stern", "der", "Stern"], ["glocke", "die", "Glocke"], ["zuckerstange", "die", "Zuckerstange"], ["lebkuchenmann", "der", "Lebkuchenmann"],
  ["engel", "der", "Engel"], ["schneeflocke", "die", "Schneeflocke"], ["tannenzapfen", "der", "Tannenzapfen"], ["herz", "das", "Herz"]];
const ornImg = (id) => "img/o-" + id + ".webp";
const xmBox = () => state.progress.xmBox || (state.progress.xmBox = {});
const xmTree = () => state.progress.xmTree || (state.progress.xmTree = []);
const ORN_PER_DAY = 3, TREE_MAX = 80;
// The tree in img/xm-baum.webp: its tip and the two ends of its lowest branches, in % of the picture.
const TREE = { tip: [50, 9], left: [30, 72], right: [71, 72] };   // the green part of img/xm-baum.webp, in % of the picture
function onTree(x, y) {
  const [tx, ty] = TREE.tip, [lx, ly] = TREE.left, [rx] = TREE.right;
  if (y < ty || y > ly) return false;
  const k = (y - ty) / (ly - ty), half = (rx - lx) / 2 * k;
  return Math.abs(x - tx) <= half + 2;
}
// a new ornament: one she has the fewest of
function giveOrnament(id) {
  if (!id) {
    const have = (o) => (xmBox()[o] || 0) + xmTree().filter(t => t.o === o).length;
    const least = Math.min(...ORNAMENTS.map(o => have(o[0])));
    id = pick(ORNAMENTS.filter(o => have(o[0]) === least))[0];
  }
  xmBox()[id] = (xmBox()[id] || 0) + 1;
  return id;
}
// A finished round in the Christmas weeks brings an ornament (three a day).
function xmWinOrnament() {
  if (!XM_SEASON) return null;
  let g = state.progress.xmWin;
  if (!g || g.d !== xmToday()) g = state.progress.xmWin = { d: xmToday(), n: 0 };
  if (g.n >= ORN_PER_DAY) return null;
  g.n++;
  return giveOrnament();
}

let xtDrag = null;
function openXmTree() {
  stopAudio(); show("xmTreeScreen"); renderStars(); renderTree();
  const n = Object.values(xmBox()).reduce((a, b) => a + b, 0);
  say([C(n ? "xb-hallo" : xmTree().length ? "xb-schoen" : "xb-leer")]);
}
function renderTree() {
  $("xTop").hidden = !owns("baum-spitze");
  $("xLights").innerHTML = owns("baum-lichterkette") ? treeLights() : "";
  $("xOrns").innerHTML = xmTree().map((t, i) => '<img class="xorn" data-i="' + i + '" src="' + ornImg(t.o) + '" alt="" draggable="false" style="left:' + t.x + "%;top:" + t.y + '%">').join("");
  const box = ORNAMENTS.filter(o => xmBox()[o[0]] > 0);
  $("xBox").innerHTML = box.length
    ? box.map(o => '<button class="xbi" data-o="' + o[0] + '" aria-label="' + esc(o[1] + " " + o[2]) + '"><img src="' + ornImg(o[0]) + '" alt="" draggable="false"><span class="n">' + xmBox()[o[0]] + "</span></button>").join("")
    : '<div class="xempty">🎁 ' + (XM_SEASON ? "Spiel eine Runde, öffne ein Türchen oder kauf Schmuck im Laden!" : "Bald ist wieder Weihnachten!") + "</div>";
}
// a garland of little lights on the tree: five rows, each a gentle curve from side to side
function treeLights() {
  const [tx, ty] = TREE.tip, [lx, ly] = TREE.left, [rx] = TREE.right, cols = ["#FF4D4D", "#FFD43B", "#4CC66B", "#3FA7F5", "#FF8CC2"];
  let out = "", k = 0;
  for (let r = 1; r <= 5; r++) {
    const y0 = ty + (ly - ty) * (r / 5.6), half = (rx - lx) / 2 * ((y0 - ty) / (ly - ty)) * 0.92, n = 3 + r * 2;
    for (let j = 0; j <= n; j++) {
      const f = j / n, x = tx - half + 2 * half * f, y = y0 + (r % 2 ? 1 : -1) * 2.2 * f + 2.4 * Math.sin(Math.PI * f);
      out += '<span class="xl" style="left:' + x.toFixed(1) + "%;top:" + y.toFixed(1) + "%;--c:" + cols[k++ % cols.length] + ";animation-delay:" + (-(k * 0.37) % 2).toFixed(2) + 's"></span>';
    }
  }
  return out;
}
function treePos(e) { const r = $("xtree").getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 }; }
$("xBox").addEventListener("pointerdown", (e) => {
  const b = e.target.closest(".xbi"); if (!b) return;
  e.preventDefault();
  const o = b.dataset.o, g = document.createElement("img");
  g.className = "xghost"; g.src = ornImg(o); g.style.left = e.clientX + "px"; g.style.top = e.clientY + "px";
  document.body.appendChild(g);
  xtDrag = { kind: "new", o, g, sx: e.clientX, sy: e.clientY };
  say([C("o-" + o)]);
});
$("xOrns").addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".xorn"); if (!el) return;
  e.preventDefault();
  xtDrag = { kind: "move", i: Number(el.dataset.i), el, sx: e.clientX, sy: e.clientY, moved: false };
  el.classList.add("lift");
});
window.addEventListener("pointermove", (e) => {
  if (!xtDrag) return;
  if (xtDrag.kind === "new") { xtDrag.g.style.left = e.clientX + "px"; xtDrag.g.style.top = e.clientY + "px"; return; }
  if (Math.hypot(e.clientX - xtDrag.sx, e.clientY - xtDrag.sy) > 6) xtDrag.moved = true;
  if (!xtDrag.moved) return;
  const p = treePos(e); xtDrag.el.style.left = p.x + "%"; xtDrag.el.style.top = p.y + "%";
  xtDrag.el.classList.toggle("off", !onTree(p.x, p.y));
});
function xtDrop(e) {
  const d = xtDrag; xtDrag = null; if (!d) return;
  const p = treePos(e), on = onTree(p.x, p.y);
  if (d.kind === "new") {
    d.g.remove();
    if (!on || !(xmBox()[d.o] > 0)) return;
    if (xmTree().length >= TREE_MAX) { boop(); return; }
    xmBox()[d.o]--; xmTree().push({ o: d.o, x: +p.x.toFixed(1), y: +p.y.toFixed(1) });
    saveProgress(); renderTree(); chime();
    const el = $("xOrns").lastElementChild; if (el) { restart(el, "hang"); sparkle(el, 10); }
    if (xmTree().length % 10 === 0) say([C("xb-schoen")]);
    return;
  }
  d.el.classList.remove("lift", "off");
  const t = xmTree()[d.i]; if (!t) return;
  if (!d.moved) { retrigger(d.el, "swing", 900); pop(); say([C("o-" + t.o)]); return; }
  if (on) { t.x = +p.x.toFixed(1); t.y = +p.y.toFixed(1); pop(); }
  else { xmTree().splice(d.i, 1); xmBox()[t.o] = (xmBox()[t.o] || 0) + 1; pop(); }   // pulled off the tree: back into the box
  saveProgress(); renderTree();
}
window.addEventListener("pointerup", xtDrop);
window.addEventListener("pointercancel", () => { if (xtDrag && xtDrag.g) xtDrag.g.remove(); if (xtDrag && xtDrag.el) xtDrag.el.classList.remove("lift", "off"); xtDrag = null; if (!$("xmTreeScreen").hidden) renderTree(); });
$("xtree").addEventListener("click", (e) => {
  if (e.target.closest(".xorn")) return;
  const p = treePos(e); if (!onTree(p.x, p.y)) return;
  retrigger($("xtree"), "twinkle", 1200); sparkle($("xtree"), 16);
  say([C(xmTree().length >= 5 ? "xb-schoen" : "xb-tipp")]);
});

// The advent calendar: from 1 to 24 December one door a day (missed days can still be opened), each with a gift.
// It opens by itself the first time she starts the app on a day with a closed door.
const advDay = () => { const d = xmDate(), m = d.getMonth() + 1; return m === 12 ? Math.min(24, d.getDate()) : m === 1 && XM_SEASON ? 24 : 0; };
const advYear = () => { const d = xmDate(); return d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear(); };
const advOpened = () => { const a = state.progress.xmAdvent; return a && a.y === advYear() ? a.days : []; };
const advDue = () => { const d = advDay(); return d > 0 && !advOpened().includes(d); };
const ADV_ORDER = [7, 15, 1, 20, 11, 4, 23, 9, 17, 2, 13, 6, 19, 10, 24, 3, 16, 8, 21, 12, 5, 18, 14, 22];
const ADV_GIFT = { 1: { o: "kugel-rot" }, 2: { o: "stern" }, 3: { stars: 20 }, 4: { o: "glocke" }, 5: { o: "kugel-blau" }, 6: { sticker: 1, say: "adv-nikolaus" },
  7: { o: "zuckerstange" }, 8: { o: "kugel-gold" }, 9: { stars: 30 }, 10: { o: "lebkuchenmann" }, 11: { o: "engel" }, 12: { lichter: 1 },
  13: { o: "schneeflocke" }, 14: { sticker: 1 }, 15: { o: "kugel-lila" }, 16: { o: "tannenzapfen" }, 17: { stars: 40 }, 18: { o: "herz" },
  19: { o: "kugel-rot" }, 20: { sticker: 1 }, 21: { o: "glocke" }, 22: { o: "stern" }, 23: { stars: 50 }, 24: { spitze: 1 } };
let ADV = null;
function openAdvent(auto) {
  stopAudio(); show("xmAdvScreen"); renderStars(); ADV = { busy: false };
  $("advGift").hidden = true; renderAdvent();
  const d = advDay();
  say([C(!d ? "adv-bald" : advDue() ? (auto ? "adv-hallo" : "adv-heute") : "adv-morgen")]);
}
function advGiftArt(d) {
  const g = ADV_GIFT[d];
  if (g.o) return '<img src="' + ornImg(g.o) + '" alt="">';
  if (g.sticker) return '<span class="ag">🎁</span>';
  if (g.lichter) return '<span class="ag">✨</span>';
  if (g.spitze) return '<img src="' + ornImg("spitze") + '" alt="">';
  return '<span class="ag">⭐</span>';
}
// every door is a little clay present (img/adv-<art>.webp), a bit tilted and sized differently, like a real calendar;
// 24 is the big gingerbread house in the middle, and Mila and two Christmas things fill the free spots
const ADV_ARTS = ["rot", "gruen", "haus", "blau", "socke", "stern", "lila"];
const advArt = (n) => n === 24 ? "lebkuchen" : ADV_ARTS[(n * 3) % ADV_ARTS.length];
function renderAdvent() {
  const d = advDay(), open = advOpened();
  $("advCount").textContent = !d ? "Am 1. Dezember geht es los! ❄️" : xmDate().getMonth() === 0 ? "Frohe Weihnachten! 🎄"
    : d === 24 ? "Heute ist Heiligabend! 🎄" : "Noch " + (24 - d) + "-mal schlafen bis Weihnachten 🌙";
  $("advGrid").innerHTML = ADV_ORDER.map(n => {
    const st = open.includes(n) ? "open" : n <= d ? (n === d ? "ready today" : "ready") : "locked";
    const look = "--r:" + (((n * 37) % 11) - 5) * 1.2 + "deg;--s:" + (n === 24 ? 0.94 : (0.84 + ((n * 13) % 5) * 0.04).toFixed(2)) + ";--dl:" + (-((n * 7) % 30) / 10) + "s";
    return '<button class="adoor ' + st + (n === 24 ? " big" : "") + '" data-d="' + n + '" style="' + look + '" aria-label="Türchen ' + n + '">' +
      (st === "open" ? '<span class="in">' + advGiftArt(n) + "</span>" : '<img class="box" src="img/adv-' + advArt(n) + '.webp" alt="" draggable="false">') +
      '<span class="num">' + n + "</span></button>";
  }).join("") +
    '<span class="adeco mila" aria-hidden="true"><img src="img/mila-face.webp" alt=""></span>' +
    '<span class="adeco d2" aria-hidden="true"><img src="img/cut-weihnachten-tannenbaum.webp" alt=""></span>' +
    '<span class="adeco d3" aria-hidden="true"><img src="img/cut-weihnachten-rentier.webp" alt=""></span>';
}
$("advGrid").addEventListener("click", async (e) => {
  const b = e.target.closest(".adoor"); if (!b || !ADV || ADV.busy || !$("advGift").hidden) return;
  const n = Number(b.dataset.d);
  if (b.classList.contains("open")) { pop(); retrigger(b, "wiggle", 600); return; }
  if (b.classList.contains("locked")) { boop(); retrigger(b, "wiggle", 600); say([C(advDay() ? "adv-warte" : "adv-bald")]); return; }
  ADV.busy = true;
  const a = state.progress.xmAdvent && state.progress.xmAdvent.y === advYear() ? state.progress.xmAdvent : (state.progress.xmAdvent = { y: advYear(), days: [] });
  a.days.push(n);
  const parts = advGive(n);
  saveProgress();
  const from = b.getBoundingClientRect();
  b.classList.remove("ready", "today"); b.classList.add("opening");
  tone([523, 659, 784], "triangle", .09); sparkle(b, 10);
  await sleep(620); if (!ADV) return;
  chime(); sparkle(b, 26); pop();
  await sleep(300); if (!ADV) return;
  renderAdvent(); showAdvGift(n, from);
  ADV.busy = false;   // the gift card covers the doors; she can tap on as soon as she closes it
  if (n === 24 || ADV_GIFT[n].lichter) { fanfare(); confetti(); }
  await say([C("adv-" + n), ...parts]);
});
// what's behind door n: put it where it belongs and say it
function advGive(n) {
  let g = ADV_GIFT[n];
  if (g.lichter && owns("baum-lichterkette")) g = { stars: 30 };
  if (g.spitze && owns("baum-spitze")) g = { stars: 50, schnee: 1 };
  if (g.sticker && !nextStickerId()) g = { stars: 30 };
  ADV.gift = g;
  if (g.o) { giveOrnament(g.o); return [C("o-" + g.o), C("adv-baum")]; }
  if (g.stars) { state.progress.stars += g.stars; renderStars(); return [C("adv-sterne-" + g.stars)]; }
  if (g.sticker) {
    const id = nextStickerId(); state.progress.stickers.push(id); state.progress.nextStk = ""; ADV.sticker = id;
    return [C(g.say || "adv-sticker"), stickerSay(id)];
  }
  if (g.lichter) { (state.progress.owned || (state.progress.owned = [])).push("baum-lichterkette"); return [C("adv-lichter")]; }
  if (g.spitze) {
    (state.progress.owned || (state.progress.owned = [])).push("baum-spitze");
    if (!owns("konfetti-schnee")) state.progress.owned.push("konfetti-schnee");
    return [C("adv-spitze")];
  }
  return [];
}
function showAdvGift(n, from) {
  const g = ADV.gift || ADV_GIFT[n];
  const art = g.o ? '<img src="' + ornImg(g.o) + '" alt="">' : g.sticker && ADV.sticker ? stickerImg(ADV.sticker)
    : g.lichter ? '<span class="ag">✨</span>' : g.spitze ? '<img src="' + ornImg("spitze") + '" alt="">' : '<span class="ag">⭐</span><b class="plus">+' + g.stars + "</b>";
  const tree = g.o || g.lichter || g.spitze;
  $("advGift").innerHTML = '<div class="agbox"><div class="agnum">' + n + '</div><div class="agart">' + art + '</div><div class="row">' +
    (tree ? '<button class="buy ok" data-act="tree">🎄 Zum Baum</button>' : "") + '<button class="buy ok" data-act="ok">Super!</button></div></div>';
  $("advGift").hidden = false;
  const box = $("advGift").querySelector(".agart");
  if (from) {   // the present flies out of its door into the middle
    const r = box.getBoundingClientRect();
    box.style.setProperty("--fx", (from.left + from.width / 2 - r.left - r.width / 2) + "px");
    box.style.setProperty("--fy", (from.top + from.height / 2 - r.top - r.height / 2) + "px");
  }
  confetti();
  setTimeout(() => sparkle(box, 22), 450);
}
$("advGift").addEventListener("click", (e) => {
  const act = e.target.closest("[data-act]")?.dataset.act; if (!act) return;
  pop(); $("advGift").hidden = true;
  if (act === "tree") openXmTree();
});
// the first visit on a day with a closed door: the calendar opens by itself
const xmToday = () => fmt(xmDate());
function xmAuto() {
  // never before her saved progress is loaded: saving then would write an empty progress over hers
  if (!state.progressLoaded || !XM_SEASON || !advDue() || busy() || $("home").hidden || grownOpen) return;
  if (state.progress.xmAdvSeen === xmToday()) return;
  state.progress.xmAdvSeen = xmToday(); saveProgress();
  openAdvent(true);
}

/* ---------- Die Sch-Lok: Sch or S? She hears a word and taps the Lok (sch, sch, sch) or the sun (sss).
   Every word she gets rides along in a new wagon, and at the end she blows the Lok off: "Schhhhh!" ---------- */
const SCH_WORDS = ["schal", "schuh", "schlitten", "schokolade", "schneemann", "schaukel", "tasche", "flasche", "geschenk", "fisch", "frosch", "tisch", "muschel"];
const S_WORDS = ["sonne", "sofa", "socke", "suppe", "salami", "seil", "maus", "gras"];
// St and Sp at the start of a word sound Schht / Schhp, so they ride on the Lok too, and she says them with a real Schhh
const ST_WORDS = ["stern", "stuhl", "stiefel", "stift"], SP_WORDS = ["spinne", "spiegel", "spaten", "spatz"];
const slSay = (t) => N(t.w).key ? N(t.w) : W(t.w);
/* The Aussprache-Helfer (phon.js): when a grown-up has switched it on, the Sch-Lok also records the word she says and asks the
   speech-sound model how well "Schal" fits her voice compared with "Sal" (every Sch made an S). Above her line = a real Schhh.
   The Sch-Meter stays as it was and decides whenever the model isn't there (switched off, still downloading, no network).
   Every score is kept (progress.phonLog, the last 40) so the line can be set from her own voice. IPA from espeak-ng (de). */
const PHON_IPA = {schal:"ʃɑːl",schuh:"ʃuː",schlitten:"ʃlɪtən",schokolade:"ʃoːkoːlɑːdə",schneemann:"ʃneːman",schaukel:"ʃaʊkəl",tasche:"taʃə",flasche:"flaʃə",
  geschenk:"ɡəʃɛŋk",fisch:"fɪʃ",frosch:"frɔʃ",tisch:"tɪʃ",muschel:"mʊʃəl",stern:"ʃtɛɾn",stuhl:"ʃtuːl",stiefel:"ʃtiːfəl",stift:"ʃtɪft",spinne:"ʃpɪnə",
  spiegel:"ʃpiːɡəl",spaten:"ʃpɑːtən",spatz:"ʃpats"};
let PH = null;   // { m: the phon.js module, ok, err, pct }
/* Her voice book: the last VB_KEEP words she said in the speaking games, kept on this device only (IndexedDB), as small
   16 kHz WAV clips with what the Aussprache-Helfer scored. Grown-ups play them in the Sounds tab and mark each one right or
   wrong; those marks set the checker's line for her voice (progress.phonCal.line), so it judges her, not a textbook. */
const VB_KEEP = 40;
const phonLine = () => (state.progress.phonCal && Number.isFinite(state.progress.phonCal.line)) ? state.progress.phonCal.line : 0;
let vbDb = null;
function vbOpen() {
  if (vbDb) return vbDb;
  vbDb = new Promise((res, rej) => {
    try {
      const r = indexedDB.open("derdiedas.voicebook", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("clips", { keyPath: "k", autoIncrement: true });
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  }).catch(() => null);
  return vbDb;
}
async function vbStore(fn) {
  const db = await vbOpen(); if (!db) return null;
  return new Promise(res => { try { const tx = db.transaction("clips", "readwrite"), st = tx.objectStore("clips"); const out = fn(st); tx.oncomplete = () => res(out && out.result !== undefined ? out.result : out); tx.onerror = () => res(null); } catch (e) { res(null); } });
}
// 16 kHz mono WAV of what the microphone heard
async function vbWav(buf) {
  const oc = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000), src = oc.createBufferSource();
  src.buffer = buf; src.connect(oc.destination); src.start();
  const d = (await oc.startRendering()).getChannelData(0), out = new DataView(new ArrayBuffer(44 + d.length * 2));
  const w = (o, t) => { for (let i = 0; i < t.length; i++) out.setUint8(o + i, t.charCodeAt(i)); };
  w(0, "RIFF"); out.setUint32(4, 36 + d.length * 2, true); w(8, "WAVEfmt "); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
  out.setUint32(24, 16000, true); out.setUint32(28, 32000, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); w(36, "data"); out.setUint32(40, d.length * 2, true);
  for (let i = 0; i < d.length; i++) out.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
  return new Blob([out], { type: "audio/wav" });
}
async function vbKeep(id, buf, margin) {
  if (!buf) return;
  try {
    const wav = await vbWav(buf);
    await vbStore(st => st.add({ w: id, d: today(), m: margin == null ? null : Math.round(margin * 100) / 100, wav, mark: null }));
    const all = await vbAll(); if (all.length > VB_KEEP) await vbStore(st => { for (const c of all.slice(0, all.length - VB_KEEP)) st.delete(c.k); });
  } catch (e) { micStat.err = "Voice book: " + (e && e.message || e); }
}
const vbAll = () => vbStore(st => st.getAll()).then(x => x || []);
// the line from the grown-ups' marks: between her lowest "right" and her highest "wrong" score
function vbLine(clips) {
  const R = clips.filter(c => c.mark === "ok" && c.m != null).map(c => c.m), W = clips.filter(c => c.mark === "no" && c.m != null).map(c => c.m);
  if (!R.length && !W.length) return null;
  if (R.length && W.length) {
    const cands = [...new Set([...R, ...W])].sort((a, b) => a - b), cuts = [cands[0] - 0.5, ...cands.slice(1).map((v, i) => (v + cands[i]) / 2), cands[cands.length - 1] + 0.5];
    let best = cuts[0], err = Infinity;
    for (const c of cuts) { const e = R.filter(v => v < c).length + W.filter(v => v >= c).length; if (e < err || (e === err && Math.abs(c) < Math.abs(best))) { err = e; best = c; } }
    return Math.round(best * 100) / 100;
  }
  return R.length ? Math.round(Math.min(0, Math.min(...R) - 0.5) * 100) / 100 : Math.round(Math.max(0, Math.max(...W) + 0.5) * 100) / 100;
}
let vbPlaying = null;
async function vbRender() {
  const box = document.getElementById("vbList"); if (!box) return;
  const all = (await vbAll()).reverse();
  if (!all.length) { box.innerHTML = '<p class="small">No words kept yet. They appear here after she speaks in the Sch-Lok, the Ch-Zoo or Echo.</p>'; return; }
  const line = phonLine(), cal = state.progress.phonCal;
  box.innerHTML = '<p class="small">Line: <b>' + line + "</b>" + (cal && cal.t ? " (set from your marks on " + esc(cal.t) + ")" : " (not set yet: mark a few words)") + '. Scores above the line count as said right.</p><ul class="list vb">' +
    all.map(c => { const w = findWord(c.w);
      return '<li data-k="' + c.k + '"><button class="btn" data-vb="play" aria-label="Play">▶</button><span class="vbw">' + esc(w ? w.noun : c.w) + '</span><span class="small">' + esc(c.d) + "</span>" +
        '<span class="vbm ' + (c.m == null ? "" : c.m >= line ? "ok" : "no") + '">' + (c.m == null ? "–" : (c.m >= line ? "✓ " : "✗ ") + c.m) + "</span>" +
        '<span class="vbmark"><button class="btn' + (c.mark === "ok" ? " on" : "") + '" data-vb="ok" aria-label="Said right">✓</button><button class="btn' + (c.mark === "no" ? " on" : "") + '" data-vb="no" aria-label="Said wrong">✗</button></span></li>'; }).join("") + "</ul>";
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest && e.target.closest("[data-vb]"); if (!b) return;
  const k = Number(b.closest("li").dataset.k), all = await vbAll(), c = all.find(x => x.k === k); if (!c) return;
  if (b.dataset.vb === "play") {
    try { if (vbPlaying) vbPlaying.pause(); vbPlaying = new Audio(URL.createObjectURL(c.wav)); vbPlaying.play(); } catch (err) {}
    return;
  }
  c.mark = c.mark === b.dataset.vb ? null : b.dataset.vb;
  await vbStore(st => st.put(c));
  const line = vbLine(await vbAll());
  if (line == null) delete state.progress.phonCal; else state.progress.phonCal = { line, t: today() };
  saveProgress(); vbRender();
});
const phonStatText = () => !state.settings.phon ? "off. Switching it on downloads about 240 MB once (Wi-Fi), then works without the internet." :
  PH && PH.ok ? "on, ready (" + esc(PH.device) + ")." : PH && PH.busy ? "on, downloading " + (PH.pct || 0) + " %." : PH && PH.err ? "on, but it could not load: " + esc(PH.err) : "on; it loads when she opens the Sch-Lok.";
const phonStatShow = () => { const el = document.getElementById("phonStat"); if (el) el.innerHTML = phonStatText(); };
function phonStart() {
  if (!state.settings.phon || (PH && (PH.ok || PH.busy))) return;
  PH = { busy: true, pct: 0 };
  import("../phon.js").then(m => m.loadPhon((e) => { if (e.status === "progress" && e.file && /\.onnx$/.test(e.file)) { PH.pct = Math.round(e.progress); phonStatShow(); } })
    .then(p => { PH = { m, ok: true, device: p.device }; phonStatShow(); }))
    .catch(e => { PH = { ok: false, err: String(e && e.message || e) }; micStat.err = "Aussprache-Helfer: " + PH.err; phonStatShow(); });
}
// records what the microphone hears for ms, as an AudioBuffer (for the model)
function slRecord(ms) { return recordStream(slMic && slMic.stream, ms); }
function recordStream(stream, ms) {
  // Two recorders at once (2026-12-08: in the iPad app she shouted through a whole Echo game and got 0 stars, because the
  // Web Audio tap gave silence there). The Web Audio tap is used when it heard something; otherwise the MediaRecorder copy,
  // decoded. What each one heard goes to the grown-ups panel (micStat) so a device problem shows up there.
  return new Promise(res => {
    if (!stream) { micStat.last = "rec: no stream"; return res(null); }
    const ac = ctx(), parts = [];
    let src = null, sp = null, mute = null;
    try {
      src = ac.createMediaStreamSource(stream); sp = ac.createScriptProcessor(4096, 1, 1); mute = ac.createGain(); mute.gain.value = 0;
      sp.onaudioprocess = (e) => parts.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      src.connect(sp); sp.connect(mute); mute.connect(ac.destination);
    } catch (e) { micStat.err = "rec tap: " + (e && e.message || e); }
    let mr = null, chunks = [], mrDone = Promise.resolve();
    try {
      if (typeof MediaRecorder !== "undefined") {
        mr = new MediaRecorder(stream);
        mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        mrDone = new Promise(r => { mr.onstop = r; });
        mr.start();
      }
    } catch (e) { mr = null; micStat.err = "rec copy: " + (e && e.message || e); }
    const peakOf = (b) => { if (!b) return 0; let m = 0; const d = b.getChannelData(0); for (let i = 0; i < d.length; i += 16) m = Math.max(m, Math.abs(d[i])); return m; };
    setTimeout(async () => {
      try { src && src.disconnect(); sp && sp.disconnect(); mute && mute.disconnect(); } catch (e) {}
      try { if (mr && mr.state !== "inactive") mr.stop(); } catch (e) {}
      let tap = null;
      const n = parts.reduce((a, p) => a + p.length, 0);
      if (n) { tap = ac.createBuffer(1, n, ac.sampleRate); let o = 0; for (const p of parts) { tap.copyToChannel(p, 0, o); o += p.length; } }
      const tp = peakOf(tap);
      micStat.tries++;
      micStat.last = "rec: tap " + n + " samples, peak " + tp.toFixed(3) + ", " + ac.state + " " + ac.sampleRate + " Hz";
      if (tap && tp >= 0.005) return res(tap);
      // the tap heard nothing: decode the MediaRecorder copy
      await Promise.race([mrDone, sleep(1200)]);
      if (!chunks.length) { micStat.last += "; copy: none"; return res(tap); }
      try {
        const type = (mr && mr.mimeType) || "audio/mp4", data = await new Blob(chunks, { type }).arrayBuffer();
        const buf = await Promise.race([sleep(2500).then(() => null),
          new Promise((ok) => { const pr = ac.decodeAudioData(data, ok, () => ok(null)); if (pr && pr.catch) pr.catch(() => ok(null)); })]);
        micStat.last += "; copy: " + data.byteLength + " bytes, peak " + peakOf(buf).toFixed(3);
        res(buf && peakOf(buf) > tp ? buf : tap);
      } catch (e) { micStat.last += "; copy failed " + (e && e.message || e); res(tap); }
    }, ms);
  });
}
// the model's verdict on her word: "sch" / "s", or null when it can't judge
async function phonJudge(t, buf) {
  const ipa = PHON_IPA[t.id]; if (!buf || !ipa || !PH || !PH.ok) return null;
  try {
    const w = await PH.m.to16k(buf), rows = await PH.m.phonFrames(w);
    const margin = PH.m.phonMargin(rows, ipa, ipa.replace(/ʃ/g, "s")), heard = PH.m.phonHeard(rows);
    const line = phonLine();
    const log = state.progress.phonLog = state.progress.phonLog || [];
    log.push({ d: today(), w: t.id, m: Math.round(margin * 100) / 100, h: heard }); if (log.length > 40) log.splice(0, log.length - 40);
    vbKeep(t.id, buf, margin);
    return margin >= line ? "sch" : "s";
  } catch (e) { micStat.err = "Aussprache-Helfer: " + (e && e.message || e); return null; }
}
// the word written out with its Sch / St / Sp in colour (shown once she has put it on the right side)
const slSpell = (t) => { const n = t.w.noun, m = n.match(/sch|st|sp/i); if (!m || t.kind === "s") return esc(n); const i = m.index; return esc(n.slice(0, i)) + "<b>" + esc(n.slice(i, i + m[0].length)) + "</b>" + esc(n.slice(i + m[0].length)); };
async function startSch() {
  stopAudio(); slMicStop(); show("schScreen"); renderStars();
  phonStart();
  // St and Sp words are new: one of each may be met today (within the daily two), then only the ones she knows play
  const fresh = [...canMeet(shuffle(ST_WORDS), 1), ...canMeet(shuffle(SP_WORDS), 1)].slice(0, newPerDay() - newToday());
  if (fresh.length) await meetWords(fresh);
  const pick = (ids, n, kind) => shuffle(ids.filter(isKnown)).slice(0, n).map(id => ({ id, sch: kind !== "s", kind }));
  const st = pick(ST_WORDS, 2, "st"), sp = pick(SP_WORDS, 2, "sp");
  const list = shuffle([...pick(SCH_WORDS, 7 - st.length - sp.length, "sch"), ...st, ...sp, ...pick(S_WORDS, 2, "s")]).map(t => ({ ...t, w: findWord(t.id) })).filter(t => t.w);
  SL = { list, i: 0, res: {}, earned: 0, tries: 0, phase: "", x: 0 };
  $("slTrain").innerHTML = '<img class="sllok" src="img/sl-lok.webp" alt="" draggable="false"><span class="steam"></span>';
  $("slTrain").style.translate = ""; $("slPuste").hidden = true; $("slBtns").hidden = false; $("slPic").hidden = false;
  slNext(true);
}
function slDots() { $("slDots").innerHTML = SL.list.map((_, i) => '<span class="dot ' + (i in SL.res ? (SL.res[i] ? "ok" : "miss") : "") + (i === SL.i ? " now" : "") + '"></span>').join(""); }
function slNext(first) {
  if (SL.i >= SL.list.length) return slFinale();
  const t = SL.list[SL.i];
  SL.tries = 0; SL.phase = "tap"; $("slNext").hidden = true; $("slMund").hidden = true; $("slWord").hidden = true;
  $("slPic").innerHTML = faceHTML(t.w); restart($("slPic"), "enter");
  for (const b of [$("slSch"), $("slS")]) b.classList.remove("hint", "right", "miss");
  slDots();
  say(first ? [C("sl-intro"), C("sl-frage"), slSay(t)] : [C("sl-frage"), slSay(t)]);
}
async function slTap(isSch, btn) {
  if (!SL || SL.phase !== "tap") return;
  const my = SL, t = SL.list[SL.i];
  if (isSch !== t.sch) {
    boop(); retrigger(btn, "miss", 500); SL.tries++;
    if (SL.tries >= 2) (t.sch ? $("slSch") : $("slS")).classList.add("hint");
    SL.phase = "busy"; await say([C("sl-nein"), slSay(t)]); if (SL === my) SL.phase = "tap";
    return;
  }
  SL.phase = "busy"; chime(); sparkle(btn, 14); btn.classList.add("right");
  SL.res[SL.i] = SL.tries === 0; if (SL.tries === 0) { SL.earned++; addStars(); }
  slDots();
  // the picture gets on the train: a new wagon behind the Lok (a little sun on it for the S words)
  const wag = document.createElement("span");
  wag.className = "slwagon"; wag.innerHTML = '<img class="wg" src="img/sl-wagen.webp" alt="" draggable="false"><span class="load">' + faceHTML(t.w) + "</span>" + (t.sch ? "" : '<img class="sun" src="img/sl-sonne.webp" alt="">');
  $("slTrain").appendChild(wag); restart(wag, "pop"); slFit();
  $("slTrack").scrollLeft = 0;
  $("slWord").innerHTML = slSpell(t); $("slWord").hidden = false; restart($("slWord"), "enter");
  // St / Sp: Mila points out that the S at the start is said Schhh
  await say(t.kind === "st" || t.kind === "sp" ? [C("sl-sch"), C("sl-stsp"), slSay(t)] : [C(t.sch ? "sl-sch" : "sl-s"), slSay(t)]); if (SL !== my) return;
  // she says every word herself (Ohad: "she needs to say also S not just SCH"): round lips for Sch, the snake's smile for S
  $("slMund").innerHTML = t.sch ? MUND.sch + "Schhh…" : MUND.s + "Sss…";
  slMund(true);
  const mic = slMicOpen();   // opens while Mila talks (only the first time; it stays open until the train has left)
  await say([C(t.sch ? "sl-sag" : "sl-sag-s"), slSay(t)]); if (SL !== my) return;
  if (await mic && SL === my) await slSayCheck(t); if (SL !== my) return;
  SL.phase = "next"; $("slNext").hidden = false; bump($("slNext"));
}
// she says the word herself and the meter listens for its hiss: a real Schhh gets a cheer, a Sss gets the round-lips tip
// Mila's mouth for each sound (img/mund-*.webp): round lips Sch, snake smile S, flat cat smile ich, open dragon mouth ach
const MUND = Object.fromEntries(["sch", "s", "ich", "ach"].map(k => [k, '<img class="mund" src="img/mund-' + k + '.webp" alt="" draggable="false">']));
async function slSayCheck(t) {
  const my = SL, m = $("slMund"), want = t.sch ? "sch" : "s", other = t.sch ? "s" : "sch";
  const look = () => MUND[want] + (t.sch ? "Schhh…" : "Sss…");
  await say([C("sm-du")]); if (SL !== my) return;
  m.classList.add("listen"); m.innerHTML = look() + ' <span class="sldot idle"></span>';
  const rec = slRecord(3500);   // kept in her voice book; judged by the Aussprache-Helfer when it is on
  let heard = await slListenHiss(3500, m.querySelector(".sldot")); if (SL !== my) return;
  const buf = await rec; if (SL !== my) return;
  // the model hears which sound it was (Sch words); the meter only judged the hiss and stays the judge without the model
  if (heard !== null) {
    const v = PH && PH.ok && t.sch ? await phonJudge(t, buf) : null; if (SL !== my) return;
    if (v) heard = v; else vbKeep(t.id, buf, null);
  }
  m.classList.remove("listen"); m.innerHTML = look();
  SL.said = SL.said || { sch: 0, s: 0, none: 0 }; SL.said[heard || "none"]++;
  if (heard === want) { chime(); sparkle(m, 12); await say([C(t.sch ? "sm-gut" : "sm-gut-s")]); }
  else if (heard === other) {
    // the mouth she made and the one this sound needs, side by side while Mila explains
    boop(); m.innerHTML = '<span class="was">' + MUND[other] + '</span><span class="to">→</span>' + MUND[want]; restart(m, "enter");
    await say([C(t.sch ? "sl-lippen" : "sl-zaehne")]); if (SL !== my) return;
    m.innerHTML = look();
  } else if (!t.sch && buf) {
    // an S at the start of a word is a soft buzzing z the meter can't always judge: she said it, so a plain well done
    let loud = 0; const d = buf.getChannelData(0); for (let i = 0; i < d.length; i += 64) loud = Math.max(loud, Math.abs(d[i]));
    if (loud >= 0.02) { chime(); await say([C(pick(PRAISE))]); }
  }
}
$("slSch").addEventListener("click", () => slTap(true, $("slSch")));
$("slS").addEventListener("click", () => slTap(false, $("slS")));
$("slNext").addEventListener("click", () => { if (!SL || SL.phase !== "next") return; pop(); SL.i++; slNext(false); });
$("slListen").addEventListener("click", () => { if (SL && SL.list[SL.i] && SL.phase !== "puste") say([slSay(SL.list[SL.i])]); });
$("slPic").addEventListener("click", () => { if (SL && SL.list[SL.i]) say([slSay(SL.list[SL.i])]); });
// the end: she says a long "Schhhh" (the microphone hears it) or holds the button, and the train puffs away.
// The first time (and every 30 days) the meter first learns her own "Sss" and "Schhh" (slTune).
let slMic = null, slHold = false;
async function slFinale() {
  SL.phase = "puste"; slDots();
  const my = SL;
  $("slBtns").hidden = true; $("slPic").hidden = true; $("slMund").hidden = true; $("slNext").hidden = true;
  $("slPuste").hidden = false; $("slBlow").hidden = true;
  if (await slMicOpen() && !schCalFresh()) { SL.phase = "tune"; await slTune(); if (SL !== my) return; SL.phase = "puste"; }
  $("slTune").hidden = true; $("slBlow").hidden = false; bump($("slBlow"));
  if (slMic) $("slMeter").hidden = false;
  say([C("sl-puste")]);
  (function go() {
    if (SL !== my) return;
    // with the microphone only a real "Schhh" pushes the train (the button still helps, a little); without it the button does it all
    let push = slHold ? (slMic ? 0.35 : 0.9) : 0;
    if (slMic) {
      const v = slMic.m.frame();
      slMeterShow(v);
      if (v.kind === "sch") { push = Math.max(push, 1.1); SL.sTime = 0; }
      else if (v.kind === "s") { SL.sTime = (SL.sTime || 0) + 1; if (SL.sTime === 30 && !SL.sHint) { SL.sHint = 1; slMund(true); say([C("sl-lippen")]).then(() => slMund(false)); } }
      else SL.sTime = Math.max(0, (SL.sTime || 0) - 1);
    }
    if (push) { SL.x += push; $("slTrain").style.translate = SL.x + "vw 0"; $("slTrain").classList.add("puff"); } else $("slTrain").classList.remove("puff");
    if (SL.x > 110) return slDone();
    requestAnimationFrame(go);
  })();
}
// a long train gets smaller so the Lok always stays on the track
// "Schhh…" with round lips, just above the buttons (or above the push button at the end)
function slMund(on) {
  const m = $("slMund"); m.hidden = !on; if (!on) return;
  const ref = !$("slBtns").hidden ? $("slBtns") : $("slPuste");
  m.style.top = Math.max(8, ref.getBoundingClientRect().top - m.offsetHeight - 10) + "px";
  restart(m, "enter");
}
function slFit() {
  const tr = $("slTrain"), tk = $("slTrack"); tr.style.scale = "";
  const room = tk.clientWidth * 0.94, w = tr.scrollWidth;
  if (w > room) { tr.style.scale = (room / w).toFixed(3); tr.style.transformOrigin = "0 100%"; }
}
/* The Sch-Meter: tells a "Schhh" from a "Sss" by the shape of the hiss. In children's speech /ʃ/ peaks around
   4.5–5.5 kHz and /s/ around 6.5–7.5 kHz (Wong & Munson 2025; children 9–11: centroid 5.5 vs 7.6 kHz), and Sch has
   more of its energy low (2.5–5 kHz) than S. Three numbers per frame: where the hiss is loudest (3–9 kHz), its centre
   (2.5–11 kHz) and the low-to-high balance in dB. Only frames that are a clear hiss count: loud enough over the
   room's own noise, and much more energy above 2 kHz than below 1 kHz (no voice in it).
   Every child and every microphone puts these somewhere else, so she tunes it with her own "Sss" and "Schhh"
   (progress.schCal: the mean of each number for each sound, and their spread); until then the textbook values below count.
   One frame never decides: the score is smoothed over about a fifth of a second, with a grey zone in between. */
const SCH_F = ["pk", "cen", "tilt"], SCH_MINSD = { pk: 250, cen: 200, tilt: 2 };
const SCH_TEXTBOOK = { sch: { pk: 4800, cen: 5300, tilt: 4 }, s: { pk: 6800, cen: 7000, tilt: -6 }, sd: { pk: 700, cen: 650, tilt: 5 } };
const SCH_TUNE_MS = 700, SCH_DAYS = 30;
const schCalFresh = () => { const c = state.progress.schCal; return !!(c && c.t && c.t > addDays(today(), -SCH_DAYS)); };
// a score per frame: below 0 sounds like Sch, above 0 like S, in spreads (a clear sound is ±1 or more)
function schScorer(cal) {
  const c = cal && cal.sch && cal.s && cal.sd ? cal : SCH_TEXTBOOK;
  const f = SCH_F.map(k => {
    const sd = Math.max(c.sd[k] || 0, SCH_MINSD[k]), d = (c.s[k] - c.sch[k]) / sd;
    return { k, mid: (c.s[k] + c.sch[k]) / 2, sd, dir: d < 0 ? -1 : 1, w: Math.min(3, Math.abs(d)) };
  });
  const W = f.reduce((a, q) => a + q.w, 0) || 1;
  return (x) => f.reduce((a, q) => a + q.w * q.dir * (x[q.k] - q.mid) / q.sd, 0) / W;
}
// her tuning from the hiss frames of her "Sss" and her "Schhh"; null when the two don't sound different enough
function schFit(s, sch) {
  const mean = (a, k) => a.reduce((t, x) => t + x[k], 0) / a.length;
  const vr = (a, k, m) => a.reduce((t, x) => t + (x[k] - m) ** 2, 0) / Math.max(1, a.length - 1);
  const cal = { t: today(), sch: {}, s: {}, sd: {} };
  for (const k of SCH_F) {
    cal.sch[k] = Math.round(mean(sch, k) * 10) / 10; cal.s[k] = Math.round(mean(s, k) * 10) / 10;
    cal.sd[k] = Math.round(Math.sqrt((vr(sch, k, cal.sch[k]) + vr(s, k, cal.s[k])) / 2) * 10) / 10;
  }
  // the S must be the higher, brighter hiss, and the two clouds must sit apart (otherwise she said the same sound twice)
  if (!(cal.s.cen > cal.sch.cen && cal.s.tilt < cal.sch.tilt)) return null;
  const sc = schScorer(cal), avg = (a) => a.reduce((t, x) => t + sc(x), 0) / a.length;
  cal.gap = Math.round((avg(s) - avg(sch)) * 100) / 100;
  return cal.gap >= 1.2 ? cal : null;
}
function schMeter(stream) {
  const ac = ctx(), src = ac.createMediaStreamSource(stream), an = ac.createAnalyser();
  an.fftSize = 2048; an.smoothingTimeConstant = 0.5; src.connect(an);
  const db = new Float32Array(an.frequencyBinCount), hz = ac.sampleRate / an.fftSize, top = db.length - 1;
  const bin = (f) => Math.min(top, Math.round(f / hz));
  const p = new Float32Array(db.length);
  const band = (lo, hi) => { let s = 0, n = 0; for (let i = bin(lo); i <= bin(hi); i++) { s += p[i]; n++; } return n ? s / n : 0; };
  let floor = null, n = 0, ema = 0, kind = "grey", hissMs = 0, quietMs = 0, last = 0;
  let score = schScorer(state.progress.schCal);
  const fms = [], scs = [];
  return {
    // one look at the microphone: { kind: quiet | grey | sch | s, hiss (a clear hiss frame), x (its numbers), fm, score }
    frame() {
      const now = performance.now(), dt = last ? Math.min(100, now - last) : 16; last = now;
      an.getFloatFrequencyData(db);
      for (let i = 0; i < db.length; i++) p[i] = Math.pow(10, db[i] / 10);
      const lo = band(80, 1000), mid = band(2000, 10000), all = band(80, 10000);
      if (n++ < 12) { floor = floor == null ? all : Math.min(floor, all); return { kind: "quiet" }; }   // the first fifth of a second: how loud the room is
      floor = Math.min(floor * 1.002 + 1e-12, Math.max(floor, all));
      if (!(all > floor * 12 && mid > lo * 3)) {
        // a short gap (a breath, a dip) keeps the verdict; a real pause starts over
        quietMs += dt; if (quietMs > 150) { hissMs = 0; ema = 0; kind = "grey"; }
        return { kind: "quiet" };
      }
      quietMs = 0;
      let best = -Infinity, fm = 0;
      for (let i = bin(3000); i <= bin(9000); i++) { const v = (db[i - 1] + db[i] + db[i + 1]) / 3; if (v > best) { best = v; fm = i * hz; } }
      let ws = 0, wt = 0; for (let i = bin(2500); i <= bin(11000); i++) { ws += p[i] * i * hz; wt += p[i]; }
      const x = { pk: fm, cen: wt ? ws / wt : fm, tilt: 10 * Math.log10((band(2500, 5000) + 1e-20) / (band(5500, 11000) + 1e-20)) };
      const sc = score(x);
      ema = hissMs ? ema + (1 - Math.exp(-dt / 90)) * (sc - ema) : sc;
      hissMs += dt;
      // a verdict only after a tenth of a second of hiss, and it sticks a little (no flicker at the line)
      if (hissMs < 100) kind = "grey";
      else if (ema < -0.4 || (kind === "sch" && ema < -0.1)) kind = "sch";
      else if (ema > 0.4 || (kind === "s" && ema > 0.1)) kind = "s";
      else kind = "grey";
      fms.push(fm); scs.push(sc); if (fms.length > 400) { fms.shift(); scs.shift(); }
      return { kind, hiss: true, x, fm, score: ema };
    },
    retune() { score = schScorer(state.progress.schCal); ema = 0; hissMs = 0; kind = "grey"; },
    stats() {
      const med = (a) => { const s = [...a].sort((u, v) => u - v); return s[s.length >> 1]; };
      return fms.length ? "loudest " + Math.round(med(fms)) + " Hz, score " + med(scs).toFixed(2) + " (" + fms.length + " frames, " + (schCalFresh() ? "tuned" : "textbook") + ")" : "–";
    },
    stop() { try { src.disconnect(); } catch (e) {} }
  };
}
// the dot on the meter: left the snake (Sss), right the train (Schhh)
function slMeterShow(v, dot) {
  const d = dot || $("slDot"); if (!d) return;
  if (v.kind === "quiet") { d.classList.add("idle"); return; }
  d.classList.remove("idle");
  const p = Math.max(0, Math.min(1, (1.6 - v.score) / 3.2));
  d.style.left = (4 + p * 92) + "%";
  d.className = "sldot " + v.kind;
}
// the microphone stays open from the first time she is asked to say a word until the train has left
async function slMicOpen() {
  if (slMic) return true;
  if (!micAllowed()) return false;
  const my = SL;
  try {
    audioMode("play-and-record");
    // no echo cancelling or noise suppression: they smear exactly the hissing sounds the meter listens to
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (!SL || SL !== my || slMic) { stream.getTracks().forEach(t => t.stop()); if (!slMic) audioMode("playback"); return !!slMic; }
    try { await ctx().resume(); } catch (e) {}
    slMic = { stream, m: schMeter(stream) };
    // the first fifth of a second tells the meter how loud the room is, before anyone is asked to hiss
    for (let i = 0; i < 14 && slMic; i++) { slMic.m.frame(); await new Promise(r => requestAnimationFrame(r)); }
    return !!slMic;
  } catch (e) { slMic = null; audioMode("playback"); micStat.err = "Sch-Meter: " + ((e && (e.name ? e.name + ": " : "") + (e.message || "")) || e); return false; }
}
function slMicStop() {
  if (!slMic) return;
  micStat.last = "Sch-Meter: " + slMic.m.stats(); micStat.tries++;
  try { slMic.m.stop(); slMic.stream.getTracks().forEach(t => t.stop()); } catch (e) {}
  slMic = null; audioMode("playback");
}
// listens for up to ms: what kind of hiss was the longest one she made ("sch", "s", or null when there was none)
function slListenHiss(ms, dot, need = 140) {
  const my = SL, t0 = performance.now();
  let run = [], best = [];
  return new Promise(res => {
    (function go() {
      if (SL !== my || !slMic) return res(null);
      const v = slMic.m.frame();
      if (dot) slMeterShow(v, dot);
      if (v.hiss) run.push(v.score); else if (v.kind === "quiet" && run.length) { if (run.length > best.length) best = run; run = []; }
      const el = performance.now() - t0;
      // stop early once she has finished a clear hiss (a little quiet after it), so she doesn't wait
      if (el > ms || (best.length && !run.length && el > 900)) {
        if (run.length > best.length) best = run;
        const frames = Math.round(need / 16.7);
        if (best.length < frames) return res(null);
        const tail = best.slice(Math.floor(best.length / 4));   // the start of a hiss is still forming
        const m = tail.reduce((a, b) => a + b, 0) / tail.length;
        return res(m < -0.25 ? "sch" : m > 0.25 ? "s" : null);
      }
      requestAnimationFrame(go);
    })();
  });
}
// collects the numbers of her hiss until she has hissed for SCH_TUNE_MS, or ms have passed
function slCollect(ms, fill) {
  const my = SL, t0 = performance.now(), xs = [];
  let got = 0, last = t0;
  return new Promise(res => {
    (function go() {
      if (SL !== my || !slMic) return res(null);
      const now = performance.now(), v = slMic.m.frame();
      if (v.hiss) { xs.push(v.x); got += now - last; }
      last = now;
      fill.style.setProperty("--p", Math.min(1, got / SCH_TUNE_MS).toFixed(3));
      if (got >= SCH_TUNE_MS) return res(xs);
      if (now - t0 > ms) return res(xs.length ? xs : null);
      requestAnimationFrame(go);
    })();
  });
}
// the warm-up: Mila asks for the snake's "Sss" and the train's "Schhh", and the meter learns where hers are
async function slTune() {
  const my = SL, box = $("slTune"), fill = $("slTuneFill"), got = {};
  box.hidden = false;
  for (const [kind, line] of [["s", "sm-schlange"], ["sch", "sm-lok"]]) {
    box.dataset.kind = kind; fill.style.setProperty("--p", 0); restart(box, "enter");
    for (let i = 0; i < 2 && !got[kind]; i++) {
      await say([C(i ? "sm-nochmal" : line)]); if (SL !== my) return;
      box.classList.add("listen");
      const xs = await slCollect(5000, fill); if (SL !== my) return;
      box.classList.remove("listen");
      if (xs && xs.length >= 20) { got[kind] = xs; chime(); sparkle(fill, 10); await sleep(400); }
    }
  }
  box.hidden = true;
  const cal = got.s && got.sch ? schFit(got.s, got.sch) : null;
  if (cal) {
    state.progress.schCal = cal; saveProgress(); slMic.m.retune();
    await say([C("sm-kenne")]);
  } else micStat.last = "Sch-Meter tuning didn't take (" + (got.s && got.sch ? "the two sounded alike" : "not enough hiss") + "): textbook values";
}
$("slBlow").addEventListener("pointerdown", (e) => { e.preventDefault(); slHold = true; });
for (const ev of ["pointerup", "pointerleave", "pointercancel"]) $("slBlow").addEventListener(ev, () => { slHold = false; });
async function slDone() {
  if (SL && SL.said) micStat.err = "";
  slMicStop(); slHold = false;
  if (SL && SL.said) micStat.last += "; words: " + SL.said.sch + " Schhh, " + SL.said.s + " Sss, " + SL.said.none + " not heard";
  const my = SL; fanfare();
  await say([C("sl-fertig")]); if (SL !== my) return;
  const rows = SL.list.map((t, i) => ({ w: t.w, mark: SL.res[i] ? "ok" : "miss" }));
  const earned = SL.earned, grew = markDay(); logDay("g");
  SL = null; lastActivity = "sch"; bumpPlayed("sch"); state.progress.lastPlayed = today(); saveProgress();
  showDone(earned, rows, stickersNow(), quizDue(), grew);
}
$("schBtn").addEventListener("click", () => { pop(); startSch(); });
$("xmTreeBtn").addEventListener("click", () => { pop(); openXmTree(); });
$("xmAdvBtn").addEventListener("click", () => { pop(); openAdvent(false); });
$("doneOrn").addEventListener("click", () => { pop(); openXmTree(); });

// Picture words split into their sound tiles (M | au | s). Lesen used them first (removed 2026-11-25: Ohad, "remove LESEN,
// it's not working well"); the Lautdetektiv still finds its words here.
const LESEN_WORDS = [["maus",["M","au","s"]],["mond",["M","o","n","d"]],["mund",["M","u","n","d"]],["milch",["M","i","l","ch"]],["messer",["M","e","ss","er"]],["muschel",["M","u","sch","e","l"]],["lama",["L","a","m","a"]],["ameise",["A","m","ei","s","e"]],["eimer",["Ei","m","er"]],["helm",["H","e","l","m"]],["wurm",["W","u","r","m"]],["lampe",["L","a","m","p","e"]],["blume",["B","l","u","m","e"]],["ampel",["A","m","p","e","l"]],["igel",["I","g","e","l"]],["iglu",["I","g","l","u"]],["insel",["I","n","s","e","l"]],["kiste",["K","i","s","t","e"]],["birne",["B","i","r","n","e"]],["brille",["B","r","i","ll","e"]],["taxi",["T","a","x","i"]],["radio",["R","a","d","i","o"]],["teppich",["T","e","pp","i","ch"]],["loewe",["L","ö","w","e"]],["lupe",["L","u","p","e"]],["leiter",["L","ei","t","er"]],["seil",["S","ei","l"]],["ball",["B","a","ll"]],["schaukel",["Sch","au","k","e","l"]],["apfel",["A","pf","e","l"]],["arzt",["A","r","z","t"]],["affe",["A","ff","e"]],["gras",["G","r","a","s"]],["ast",["A","s","t"]],["arm",["A","r","m"]],["dackel",["D","a","ck","e","l"]],["hand",["H","a","n","d"]],["lamm",["L","a","mm"]],["tanne",["T","a","nn","e"]],["tasse",["T","a","ss","e"]],["tisch",["T","i","sch"]],["tuer",["T","ü","r"]],["hut",["H","u","t"]],["schal",["Sch","a","l"]],["schuh",["Sch","uh"]],["tasche",["T","a","sch","e"]],["flasche",["F","l","a","sch","e"]],["fisch",["F","i","sch"]],["frosch",["F","r","o","sch"]],["stern",["St","e","r","n"]],["stuhl",["St","uh","l"]],["stift",["St","i","f","t"]],["spinne",["Sp","i","nn","e"]]];

/* ---------- Lautdetektiv: listening before reading. She picks a sound (M, I, L, A, T, Sch). Mila says one word at a time,
   and the picture stays hidden: does she hear the sound in it? The magnifier says yes, the hand says no. Then the card turns
   over and shows the word, its sound in red. For Sch the "no" words are mostly S words (Sonne, Socke), and St / Sp words
   count as Sch, because that is how they are said. Words and their sounds come from LAUT_WORDS and LESEN_WORDS. ---------- */
const DET_EXTRA = [["sonne", ["S", "o", "nn", "e"]], ["sofa", ["S", "o", "f", "a"]], ["socke", ["S", "o", "ck", "e"]], ["suppe", ["S", "u", "pp", "e"]],
  ["stiefel", ["St", "ie", "f", "e", "l"]], ["spiegel", ["Sp", "ie", "g", "e", "l"]], ["spaten", ["Sp", "a", "t", "e", "n"]], ["spatz", ["Sp", "a", "tz"]]];
const S_SOUND = ["sonne", "sofa", "socke", "suppe", "salami", "seil", "gras", "maus"];
function detPool() {
  const seen = new Map();
  for (const arr of Object.values(LAUT_WORDS)) for (const [id, parts] of arr) if (!seen.has(id)) seen.set(id, parts);
  for (const [id, parts] of [...LESEN_WORDS, ...DET_EXTRA]) if (!seen.has(id)) seen.set(id, parts);
  return [...seen].map(([id, parts]) => ({ id, parts, w: findWord(id) })).filter(t => isKnown(t.id) && t.w && N(t.w).key);
}
// is this tile the sound? (St / Sp at the start are said Schht / Schhp; au is not an a, tz is not a t)
function detHit(p, k, id) {
  const q = p.toLowerCase();
  if (id === "sch") return q === "sch" || (k === 0 && (q === "st" || q === "sp"));
  if (id === "a") return q.startsWith("a") && q !== "au";
  if (id === "t") return (q.startsWith("t") && q !== "tz") || (k === 0 && q.startsWith("st"));
  if (id === "p") return q.startsWith("p") || (k === 0 && q.startsWith("sp"));
  return q.startsWith(id);
}
function startDet(id) {
  stopAudio(); show("detScreen"); renderStars();
  DT = { phase: "pick" };
  if (id) return detPick(id);
  $("detStage").hidden = true; $("detPickBox").hidden = false; $("detDots").innerHTML = "";
  $("detPickBox").innerHTML = [...LETTERS, ...LAUT_ONLY].filter(l => CLIP_TEXT["ld-" + l.id]).map(l => {
    const w = findWord(l.word);
    return '<button class="wtile" data-id="' + l.id + '" aria-label="' + l.up + " " + l.low + '"><span class="pair">' + l.up + " " + l.low + "</span>" + (w ? faceHTML(w) : "") + "</button>";
  }).join("");
  say([C("lh-welcher")]);
}
function detPick(id) {
  const l = [...LETTERS, ...LAUT_ONLY].find(x => x.id === id); lastDet = id;
  const pool = detPool().map(t => ({ ...t, yes: t.parts.some((p, k) => detHit(p, k, id)) }));
  const yes = shuffle(pool.filter(t => t.yes)), no = pool.filter(t => !t.yes);
  const tricky = id === "sch" ? shuffle(no.filter(t => S_SOUND.includes(t.id))).slice(0, 3) : [];
  const nos = [...tricky, ...shuffle(no.filter(t => !tricky.includes(t)))].slice(0, 4);
  DT = { l, list: shuffle([...yes.slice(0, 4), ...nos]), i: 0, res: {}, earned: 0, tries: 0, phase: "" };
  $("detPickBox").hidden = true; $("detStage").hidden = false;
  $("detLetter").textContent = l.up + " " + l.low;
  detNext(true);
}
function detDotsDraw() { $("detDots").innerHTML = DT.list.map((_, i) => '<span class="dot ' + (i in DT.res ? (DT.res[i] ? "ok" : "miss") : "") + (i === DT.i ? " now" : "") + '"></span>').join(""); }
const detWord = (t) => t.parts.map((p, k) => detHit(p, k, DT.l.id) ? "<b>" + esc(p) + "</b>" : esc(p)).join("");
function detNext(first) {
  if (DT.i >= DT.list.length) return detDone();
  const t = DT.list[DT.i];
  DT.tries = 0; DT.phase = "ask";
  const card = $("detCard"); card.classList.remove("open"); card.innerHTML = '<span class="detq">👂</span>';
  restart(card, "enter");
  $("detWord").innerHTML = ""; $("detNext").hidden = true; $("detBtns").hidden = false;
  for (const b of [$("detYes"), $("detNo")]) b.classList.remove("right", "miss", "hint");
  detDotsDraw();
  say(first ? [C("ld-intro"), C("ld-" + DT.l.id), N(t.w)] : [N(t.w)]);
}
async function detAnswer(yes, btn) {
  if (!DT || DT.phase !== "ask") return;
  const my = DT, t = DT.list[DT.i];
  if (yes !== t.yes) {
    boop(); retrigger(btn, "miss", 500); DT.tries++; if (DT.tries === 1) phonLog(DT.l.id, false);
    if (DT.tries >= 2) (t.yes ? $("detYes") : $("detNo")).classList.add("hint");
    DT.phase = "busy"; await say([C(t.yes ? "ld-doch" : "ld-keins"), N(t.w)]); if (DT === my) DT.phase = "ask";
    return;
  }
  DT.phase = "busy"; chime(); sparkle(btn, 14); btn.classList.add("right");
  DT.res[DT.i] = DT.tries === 0; if (DT.tries === 0) { DT.earned++; addStars(); phonLog(DT.l.id, true); }
  detDotsDraw();
  const card = $("detCard"); card.innerHTML = faceHTML(t.w); card.classList.add("open"); restart(card, "flip");
  $("detWord").innerHTML = detWord(t);
  await say([C(t.yes ? "ld-jaes" : "ld-keins-gut"), N(t.w)]); if (DT !== my) return;
  DT.phase = "next"; $("detBtns").hidden = true; $("detNext").hidden = false; bump($("detNext"));
}
function detDone() {
  const rows = DT.list.map((t, i) => ({ w: t.w, mark: DT.res[i] ? "ok" : "miss" }));
  const earned = DT.earned, grew = markDay(); logDay("g");
  DT = null; lastActivity = "det"; state.progress.lastPlayed = today(); saveProgress();
  fanfare(); showDone(earned, rows, stickersNow(), quizDue(), grew);
}
let lastDet = null;
$("detPickBox").addEventListener("click", (e) => { const b = e.target.closest(".wtile"); if (b && DT && DT.phase === "pick") { pop(); detPick(b.dataset.id); } });
$("detYes").addEventListener("click", () => detAnswer(true, $("detYes")));
$("detNo").addEventListener("click", () => detAnswer(false, $("detNo")));
$("detNext").addEventListener("click", () => { if (!DT || DT.phase !== "next") return; pop(); DT.i++; detNext(false); });
$("detCard").addEventListener("click", () => { if (DT && DT.list && DT.list[DT.i]) say([N(DT.list[DT.i].w)]); });
$("detListen").addEventListener("click", () => { if (DT && DT.list && DT.list[DT.i]) say([C("ld-" + DT.l.id), N(DT.list[DT.i].w)]); });
$("detBtn").addEventListener("click", () => { pop(); startDet(); });
/* Welcher Satz passt zum Bild? (Ohad, 2026-12-08, from her worksheet "Welcher Text passt zum Bild? Kreuze an!"):
   a picture and three short sentences; the place is a little picture (like the sheet), the names are red. The wrong ones
   differ in im / am or in who it is. She reads them herself; the ear reads one out (Mila, pk-sb). Pictures img/sb-<id>.webp. */
const SB_PLACE = { Auto: "auto", Bett: "bett", Tor: "tor", Turm: "turm", Apfel: "apfel", Haus: "haus", Topf: "topf", Mauer: "mauer", Birne: "birne", Laden: "laden",
  Sofa: "sofa", Schaukel: "schaukel", Dach: "dach", Leiter: "leiter", Tisch: "tisch", Hut: "hut" };
const SB_NAMES = ["Mia", "Mil", "Max", "Mila"];
const SB_SCENES = [
  ["mia-auto", "Mia ist im Auto.", ["Mia ist am Auto.", "Mil ist im Auto."]],
  ["katze-bett", "Die Katze ist im Bett.", ["Die Katze ist am Bett.", "Der Hund ist im Bett."]],
  ["ball-tor", "Der Ball ist im Tor.", ["Der Ball ist am Tor.", "Max ist im Tor."]],
  ["mil-turm", "Mil ist am Turm.", ["Mil ist im Turm.", "Mia ist am Turm."]],
  ["mila-apfel", "Mila ist im Apfel.", ["Mila ist am Apfel.", "Die Maus ist im Apfel."]],
  ["hund-haus", "Der Hund ist am Haus.", ["Der Hund ist im Haus.", "Die Katze ist am Haus."]],
  ["tiger-bett", "Der Tiger ist am Bett.", ["Der Tiger ist im Bett.", "Der Elefant ist am Bett."]],
  ["ente-topf", "Die Ente ist im Topf.", ["Die Ente ist am Topf.", "Die Maus ist im Topf."]],
  ["max-bett", "Max ist im Bett.", ["Max ist am Bett.", "Mila ist im Bett."]],
  ["elefant-auto", "Der Elefant ist am Auto.", ["Der Elefant ist im Auto.", "Der Tiger ist am Auto."]],
  ["mia-tor", "Mia ist am Tor.", ["Mia ist im Tor.", "Max ist am Tor."]],
  ["maus-haus", "Die Maus ist im Haus.", ["Die Maus ist am Haus.", "Die Ente ist im Haus."]],
  // Neon round 3: 13 more scenes from story pictures, each checked by eye against its sentence (2026-12-08); the 4th item is the picture
  ["hund-auto", "Der Hund ist im Auto.", ["Der Hund ist am Auto.", "Die Maus ist im Auto."], "img/story2-4.webp"],
  ["mia-bett", "Mia ist im Bett.", ["Mia ist am Bett.", "Max ist im Bett."], "img/story3-9.webp"],
  ["maus-mauer", "Die Maus ist in der Mauer.", ["Die Maus ist an der Mauer.", "Der Igel ist in der Mauer."], "img/story3-4.webp"],
  ["igel-birne", "Der Igel ist an der Birne.", ["Der Igel ist in der Birne.", "Die Maus ist an der Birne."], "img/story6-10.webp"],
  ["loewe-laden", "Der Löwe ist am Laden.", ["Der Löwe ist im Laden.", "Der Tiger ist am Laden."], "img/story7-4.webp"],
  ["loewe-sofa", "Der Löwe ist auf dem Sofa.", ["Der Löwe ist unter dem Sofa.", "Das Lama ist auf dem Sofa."], "img/story7-9.webp"],
  ["mia-schaukel", "Mia ist auf der Schaukel.", ["Mia ist unter der Schaukel.", "Mil ist auf der Schaukel."], "img/story8-5.webp"],
  ["ball-dach", "Der Ball ist auf dem Dach.", ["Der Ball ist unter dem Dach.", "Der Hut ist auf dem Dach."], "img/story8-7.webp"],
  ["mil-leiter", "Mil ist auf der Leiter.", ["Mil ist unter der Leiter.", "Max ist auf der Leiter."], "img/story9-2.webp"],
  ["elefant-bett", "Der Elefant ist auf dem Bett.", ["Der Elefant ist unter dem Bett.", "Der Tiger ist auf dem Bett."], "img/story17-7.webp"],
  ["tiger-tisch", "Der Tiger ist am Tisch.", ["Der Tiger ist auf dem Tisch.", "Der Elefant ist am Tisch."], "img/story17-9.webp"],
  ["ente-auto", "Die Ente ist im Auto.", ["Die Ente ist am Auto.", "Max ist im Auto."], "img/story18-4.webp"],
  ["tomate-hut", "Die Tomate ist auf dem Hut.", ["Die Tomate ist unter dem Hut.", "Der Apfel ist auf dem Hut."], "img/story18-8.webp"],
];
const sbKey = (t) => "sb-" + norm(t.replace(/ /g, "-").replace(/\./g, ""));
const sbWho = (t) => t.split(" ist ")[0];
function sbHTML(t, pro) {
  return t.replace(/\.$/, "").split(" ").map((x, i, arr) => {
    if (SB_PLACE[x] && pro) return '<span class="reb word">' + esc(x) + (i === arr.length - 1 ? "." : "") + "</span>";
    if (SB_PLACE[x]) { const w = findWord(SB_PLACE[x]); return '<span class="reb" aria-label="' + esc(x) + '">' + (w ? faceHTML(w) : esc(x)) + "</span>"; }
    return SB_NAMES.includes(x) ? '<span class="nm">' + esc(x) + "</span>" : "<span>" + esc(x) + "</span>";
  }).join("") + (pro && SB_PLACE[t.replace(/\.$/, "").split(" ").pop()] ? "" : "<span>.</span>");
}
function startSb() {
  stopAudio(); show("sbScreen"); renderStars(); bumpPlayed("sb");
  // Profi-Modus (Neon round 2): after a round with 5 of 6 right, the places are written words and the ears wait for a miss
  // scenes she hasn't had lately first (progress.sbSeen keeps the last 12), and only scenes whose sentences are recorded
  const seen = state.progress.sbSeen || [], ready = SB_SCENES.filter(sc => [sc[1], ...sc[2]].every(t => CLIPS.has(sbKey(t))));
  const list = shuffle(ready).sort((a, b) => seen.includes(a[0]) - seen.includes(b[0])).slice(0, 6);
  state.progress.sbSeen = [...seen.filter(id => !list.some(sc => sc[0] === id)), ...list.map(sc => sc[0])].slice(-12);
  SB = { list, i: 0, res: {}, earned: 0, phase: "", pro: !!state.progress.sbPro };
  sbNext(true);
}
function sbDotsDraw() { $("sbDots").innerHTML = SB.list.map((_, i) => '<span class="dot ' + (i in SB.res ? (SB.res[i] ? "ok" : "miss") : "") + (i === SB.i ? " now" : "") + '"></span>').join(""); }
function sbNext(first) {
  if (SB.i >= SB.list.length) return sbDone();
  const [id, right, wrong, pic] = SB.list[SB.i];
  SB.tries = 0; SB.phase = "ask";
  SB.rows = shuffle([right, ...wrong]);
  $("sbPic").innerHTML = '<img src="' + (pic || "img/sb-" + id + ".webp") + '" alt="" draggable="false">'; restart($("sbPic"), "enter");
  $("sbRows").innerHTML = SB.rows.map((t, k) => '<div class="sbrow enter" style="--d:' + (k * 0.08) + 's" data-k="' + k + '"><button class="sbbox" aria-label="Ankreuzen"></button><span class="sbtxt">' + sbHTML(t, SB.pro) +
    '</span><button class="sbear" aria-label="Vorlesen">👂</button></div>').join("");
  $("sbRows").classList.toggle("pro", SB.pro);
  $("sbNext").hidden = true; sbDotsDraw();
  if (first) say([C(SB.pro ? "sb-profi" : "sb-intro")]);
}
async function sbRead(k) {
  const row = $("sbRows").children[k]; if (!row) return;
  for (const r of $("sbRows").children) r.classList.remove("saying");
  row.classList.add("saying"); await say([C(sbKey(SB.rows[k]))]); row.classList.remove("saying");
}
async function sbAnswer(k, box) {
  if (!SB || SB.phase !== "ask") return;
  const my = SB, t = SB.rows[k], [, right] = SB.list[SB.i];
  if (t !== right) {
    boop(); box.textContent = "✗"; box.classList.add("miss"); setTimeout(() => { if (box.isConnected) { box.textContent = ""; box.classList.remove("miss"); } }, 900);
    SB.tries++; $("sbRows").classList.remove("pro");
    const place = sbWho(t) === sbWho(right);   // same who: im / am is wrong
    const hint = place ? [C("sb-ort"), C(/ im /.test(right) ? "sb-im" : "sb-am")] : [C("sb-wer")];
    if (SB.tries >= 2) $("sbRows").children[SB.rows.indexOf(right)].querySelector(".sbbox").classList.add("hint");
    SB.phase = "busy"; await say(SB.tries >= 2 ? hint : [C("sb-nein"), ...hint]); if (SB === my) SB.phase = "ask";
    return;
  }
  SB.phase = "busy"; chime(); sparkle(box, 14); box.textContent = "✓"; box.classList.remove("hint");
  const row = box.closest(".sbrow"); row.classList.add("right");
  SB.res[SB.i] = SB.tries === 0; if (SB.tries === 0) { SB.earned++; addStars(); }
  sbDotsDraw();
  await say([C("sb-ja"), C(sbKey(right))]); if (SB !== my) return;
  SB.phase = "next"; $("sbNext").hidden = false; bump($("sbNext"));
}
function sbDone() {
  const rows = SB.list.map(([id], i) => ({ html: '<span class="tile"><img class="pic" src="img/sb-' + id + '.webp" alt="" style="object-fit:cover"></span>', mark: SB.res[i] ? "ok" : "miss" }));
  const nRight = Object.values(SB.res).filter(Boolean).length;
  if (nRight >= 5) state.progress.sbPro = true; else if (SB.pro && nRight < 3) state.progress.sbPro = false;
  const earned = SB.earned, grew = markDay(); logDay("g");
  SB = null; lastActivity = "sb"; state.progress.lastPlayed = today(); saveProgress();
  fanfare(); showDone(earned, rows, stickersNow(), quizDue(), grew);
}
$("sbRows").addEventListener("click", (e) => {
  const row = e.target.closest(".sbrow"); if (!row || !SB) return;
  const k = +row.dataset.k;
  if (e.target.closest(".sbear")) { pop(); if (SB.phase === "ask" || SB.phase === "next") sbRead(k); return; }
  if (e.target.closest(".sbbox, .sbtxt")) sbAnswer(k, row.querySelector(".sbbox"));
});
$("sbNext").addEventListener("click", () => { if (SB && SB.phase === "next") { pop(); SB.i++; sbNext(); } });
$("sbListen").addEventListener("click", () => { if (SB) say([C("sb-intro")]); });
$("sbBtn").addEventListener("click", () => { pop(); startSb(); });

/* Laute & Silben (Ohad, 2026-12-08, from her Leseverstehen test of 1.12.: Anlaute all right, Silben "Be" read as Pe and "Ba" as
   Pa / Da). Silben: Mila says a syllable, she taps the card; half the round is b / p / d with the same vowel side by side, with a
   mouth tip after a miss; the second half is written small (b and d look alike). Anlaute: Mila says a word she knows, she taps
   its first sound (Ei, Au, Sch … as on the test). Mila's syllables and lines are in pk-sil. */
// only syllables the Aussprache-Helfer heard right in Mila's recording (2026-12-08: consonant and vowel checked). Round 3 added
// Pi, Ta, Te, To, Le, Ne, Pe (pk-sil2, cut from "Pi." carrier takes and scored against the round-2 syllables). Be, Bo, Po, Me, Se,
// R and F are still not clear enough, so they wait for a better take.
const SIL_OK = new Set(["ba", "bi", "bu", "da", "de", "di", "do", "du", "ga", "go", "gu", "ha", "ka", "ki", "ku", "la", "le", "li", "lo", "lu", "ma", "mi", "na", "ne", "ni", "no", "nu", "pa", "pe", "pi", "pu", "sa", "si", "so", "su", "ta", "te", "ti", "to", "tu", "wa", "wi", "wo"]);
const SIL_BPD = "bpd", SIL_OTHER = [..."gktmnlwsh"];
const silCap = (x) => x[0].toUpperCase() + x.slice(1);
let lastSil = null;
function phonLog(k, ok) { k = String(k || "").toLowerCase(); if (!/^[a-zäöüß]{1,3}$/.test(k)) return; const m = state.progress.phon = state.progress.phon || {}; const r = m[k] = m[k] || [0, 0]; r[ok ? 0 : 1]++; saveProgress(); }
function silLog(x, ok) { const m = state.progress.sil = state.progress.sil || {}; const r = m[x] = m[x] || [0, 0]; r[ok ? 0 : 1]++; saveProgress(); }
function startSil(mode) {
  if (RD_MODES.includes(mode)) return startRd(mode);
  stopAudio(); show("silScreen"); renderStars(); RD = null;
  $("bauStage").hidden = $("liesStage").hidden = true;
  SY = { phase: "pick" };
  if (mode) return silPick(mode);
  $("silStage").hidden = true; $("silPickBox").hidden = false; $("silDots").innerHTML = "";
  say([C("sil-intro")]);
}
// her misses per syllable (progress.sil = { ba: [right, wrong] }): the ones she finds hard come first
function silHard(c, v) { const r = (state.progress.sil || {})[c + v]; return r ? r[1] * 2 - r[0] : 0; }
function silRound() {
  // easy first, then two cards (b / p, then b / d), then all three; the last ones are written small (b and d look alike).
  // Every card is a syllable Mila recorded clearly (SIL_OK), so a tapped wrong card can be played back to her too.
  const okV = (cs) => [..."aeiou"].filter(v => cs.every(c => SIL_OK.has(c + v)));
  const byHard = (cs, vs) => shuffle(vs).sort((x, y) => Math.max(...cs.map(c => silHard(c, y))) - Math.max(...cs.map(c => silHard(c, x))));
  const easy = () => {
    for (let n = 0; n < 40; n++) {
      const v = "aeiou"[Math.floor(Math.random() * 5)], cs = shuffle(SIL_OTHER.filter(c => SIL_OK.has(c + v))).slice(0, 3);
      if (cs.length === 3) return { c: cs[0], v, opts: cs };
    }
    return { c: "m", v: "a", opts: ["m", "n", "l"] };
  };
  const pair = (two) => { const v = byHard(two, okV(two))[0], c = shuffle(two)[0]; return { c, v, opts: two }; };
  const three = () => { const v = byHard([..."bpd"], okV([..."bpd"]))[0]; const c = [..."bpd"].sort((x, y) => silHard(y, v) - silHard(x, v) || Math.random() - .5)[0]; return { c, v, opts: [..."bpd"] }; };
  const plan = [easy(), easy(), easy(), pair(["b", "p"]), pair(["b", "d"]), three(), three(), easy(), three(), pair(["b", "d"])];
  return plan.map((q, i) => ({ say: "sil-" + q.c + q.v, ans: q.c + q.v, opts: shuffle(q.opts.map(x => x + q.v)), c: q.c, small: i >= 7 }));
}
function anlRound() {
  const pool = shuffle(detPool()).filter(t => t.parts[0]);
  const first = (t) => { const p = t.parts[0]; return /^s[tp]$/i.test(p) ? "Sch" : silCap(p.toLowerCase()); };
  const sounds = [...new Set(pool.map(first))];
  const seen = new Set(), list = [];
  for (const t of pool) { const f = first(t); if (seen.has(f)) continue; seen.add(f); list.push(t); if (list.length >= 8) break; }
  return list.map(t => { const f = first(t); return { w: t.w, parts: t.parts, ans: f, opts: shuffle([f, ...shuffle(sounds.filter(x => x !== f)).slice(0, 2)]) }; });
}
function silPick(mode) {
  lastSil = mode; bumpPlayed(mode === "anl" ? "anl" : "sil");
  SY = { mode, list: mode === "anl" ? anlRound() : silRound(), i: 0, res: {}, earned: 0, phase: "" };
  $("silPickBox").hidden = true; $("silStage").hidden = false;
  silNext(true);
}
function silDotsDraw() { $("silDots").innerHTML = SY.list.map((_, i) => '<span class="dot ' + (i in SY.res ? (SY.res[i] ? "ok" : "miss") : "") + (i === SY.i ? " now" : "") + '"></span>').join(""); }
const silShow = (q, x) => SY.mode === "anl" ? x : q.small ? x : silCap(x);
const silSay = (q) => SY.mode === "anl" ? [N(q.w)] : [C(q.say)];
function silNext(first) {
  if (SY.i >= SY.list.length) return silDone();
  const q = SY.list[SY.i];
  SY.tries = 0; SY.phase = "ask";
  const card = $("silCard"); card.classList.remove("open"); card.innerHTML = '<span class="detq">👂</span>'; restart(card, "enter");
  $("silWord").innerHTML = ""; $("silNext").hidden = true;
  $("silBtns").innerHTML = q.opts.map(x => '<button class="silbtn enter" data-x="' + esc(x) + '">' + esc(silShow(q, x)) + "</button>").join("");
  silDotsDraw();
  say(first ? [C(SY.mode === "anl" ? "sil-anl" : "sil-intro"), ...silSay(q)] : silSay(q));
}
async function silAnswer(btn) {
  if (!SY || SY.phase !== "ask") return;
  const my = SY, q = SY.list[SY.i];
  if (btn.dataset.x !== q.ans) {
    boop(); retrigger(btn, "miss", 500); SY.tries++;
    if (SY.tries >= 2) $("silBtns").querySelector('[data-x="' + q.ans + '"]').classList.add("hint");
    if (SY.tries === 1) { if (SY.mode !== "anl") silLog(q.ans, false); else phonLog(q.ans, false); }
    // she hears what she tapped, then the tip, then the right one again ("Pa … beim B brummen die Lippen … Ba")
    const tip = SY.mode !== "anl" && SIL_BPD.includes(q.c) && SIL_BPD.includes(btn.dataset.x[0]) ? [C("sil-" + btn.dataset.x), C("sil-hint-" + q.c)] : [C("sil-nochmal")];
    SY.phase = "busy"; await say([...tip, ...silSay(q)]); if (SY === my) SY.phase = "ask";
    return;
  }
  SY.phase = "busy"; chime(); sparkle(btn, 14); btn.classList.add("right");
  SY.res[SY.i] = SY.tries === 0; if (SY.tries === 0) { SY.earned++; addStars(); if (SY.mode !== "anl") silLog(q.ans, true); else phonLog(q.ans, true); }
  silDotsDraw();
  if (SY.mode === "anl") {
    const card = $("silCard"); card.innerHTML = faceHTML(q.w); card.classList.add("open"); restart(card, "flip");
    $("silWord").innerHTML = q.parts.map((p, k) => k === 0 ? "<b>" + esc(p) + "</b>" : esc(p)).join("");
  }
  await say([C("sil-ja"), ...silSay(q)]); if (SY !== my) return;
  SY.phase = "next"; $("silNext").hidden = false; bump($("silNext"));
}
function silDone() {
  const rows = SY.list.map((q, i) => ({ html: SY.mode === "anl" ? faceHTML(q.w) : '<span class="txt">' + esc(silShow(q, q.ans)) + "</span>", mark: SY.res[i] ? "ok" : "miss" }));
  const earned = SY.earned, grew = markDay(); logDay("g");
  SY = null; lastActivity = "sil"; state.progress.lastPlayed = today(); saveProgress();
  fanfare(); showDone(earned, rows, stickersNow(), quizDue(), grew);
}
$("silPickBox").addEventListener("click", (e) => { const b = e.target.closest(".wtile"); if (!b) return; if (RD_MODES.includes(b.dataset.mode)) { pop(); return startRd(b.dataset.mode); } if (SY && SY.phase === "pick") { pop(); silPick(b.dataset.mode); } });
$("silBtns").addEventListener("click", (e) => { const b = e.target.closest(".silbtn"); if (b) silAnswer(b); });
$("silCard").addEventListener("click", () => { if (SY && SY.list && SY.list[SY.i]) say(silSay(SY.list[SY.i])); });
$("silListen").addEventListener("click", () => { if (SY && SY.list && SY.list[SY.i]) say(silSay(SY.list[SY.i])); else if (SY) say([C("sil-intro")]); });
$("silNext").addEventListener("click", () => { if (SY && SY.phase === "next") { pop(); SY.i++; silNext(); } });
$("silBtn").addEventListener("click", () => { pop(); startSil(); });

/* ---------- Home: three doors and "Heute mit Mila" (Neon's review, Ohad 2026-12-08: "go with all of NEON ideas") ----------
   Home has two things only: the daily trail of three steps (a der/die/das round, today's reading or sound game, a story or
   Satz & Bild) ending in a treasure chest, and three doors (Wörter, Lesen & Laute, Meine Welt) that open a room of tiles.
   A finished round in any game also gives Mila a leaf (state.progress.gift); she eats them when her tree is opened. */
let ROOM = null;   // the room she came from: the home buttons take her back there
const ROOM_SAY = { woerter: "door-woerter", lesen: "door-lesen", welt: "door-welt", laute: "door-laute" };
const ROOM_NAME = { woerter: "Wörter", lesen: "Lesen & Laute", welt: "Meine Welt", laute: "Laute hören" };
function openRoom(r) {
  ROOM = r; $("plBtn").hidden = !plOpen() || plPool().length < 4; $("wkBtn").hidden = !wkOpen(); $("eqBtn").hidden = !eqOpen();
  for (const el of document.querySelectorAll("#roomScreen .room")) el.hidden = el.dataset.room !== r;
  $("roomTitle").textContent = ROOM_NAME[r]; $("roomScreen").dataset.room = r;
  renderHome(); renderStars(); show("roomScreen");
}
function goHome() {
  renderHome();
  if (ROOM && ROOM_NAME[ROOM]) { openRoom(ROOM); return; }
  show("home");
}
function renderDoors() {
  for (const d of document.querySelectorAll(".door")) {
    const room = document.querySelector('#roomScreen .room[data-room="' + d.dataset.room + '"]');
    d.querySelector(".due").hidden = !(room && [...room.querySelectorAll(".due")].some(x => !x.hidden && !x.closest("[hidden]")));
  }
}
document.querySelectorAll(".door").forEach(d => d.addEventListener("click", () => { pop(); bump(d); openRoom(d.dataset.room); say([C(ROOM_SAY[d.dataset.room])]); }));
$("roomBack").addEventListener("click", () => { pop(); if (ROOM === "laute") return openRoom("lesen"); ROOM = null; stopAudio(); renderHome(); show("home"); });
$("roomTitle").addEventListener("click", () => { if (ROOM) say([C(ROOM_SAY[ROOM])]); });
$("lauteBtn").addEventListener("click", () => { pop(); openRoom("laute"); say([C("door-laute")]); });

// The daily trail. Step 2 follows the grown-ups' "this week's focus" (auto: Silben, Anlaute and Wo hörst du take turns,
// Silben more often while she still mixes up b, p and d).
const TODAY_WORDS = ["practice", "quiz", "bubbles", "memory", "max", "hear", "judge"];
const TODAY_FOCUS = {
  sil: { acts: ["sil"], img: "img/ic-silben.webp", go: () => startSil("sil") },
  anl: { acts: ["sil"], img: "img/ic-laute.webp", go: () => startSil("anl") },
  bau: { acts: ["sil"], img: "img/ic-silben.webp", go: () => startRd("bau") },
  lies: { acts: ["sil"], img: "img/ic-lesen.webp", go: () => startRd("lies") },
  laut: { acts: ["laut", "pos", "det"], img: "img/ic-wohoer.webp", go: () => $("lautBtn").click() },
  write: { acts: ["write"], img: "img/ic-schreiben.webp", go: () => $("writeBtn").click() },
  sent: { acts: ["sent"], img: "img/ic-saetze.webp", go: () => $("sentBtn").click() },
  sch: { acts: ["sch"], img: "img/ic-schlok.webp", go: () => $("schBtn").click() },
  echo: { acts: ["echo"], img: "img/ic-echo.webp", go: () => $("echoBtn").click() }
};
function silTricky() { return Object.values(state.progress.sil || {}).reduce((n, r) => n + (r[1] > r[0] ? 1 : 0), 0); }
function todayFocus() {
  const f = state.settings.focus;
  if (f && TODAY_FOCUS[f]) return f;
  const day = Math.floor(Date.parse(today()) / 864e5);
  const turn = silTricky() >= 2 ? ["sil", "bau", "sil", "lies", "anl", "laut"] : ["sil", "bau", "anl", "lies", "laut"];
  return turn[day % turn.length];
}
// Step 1 takes turns (Neon round 3): Üben, Memory, Blasen, Üben, Stimmt das?, Hör mal. Any words game still ticks it.
const TODAY_WORDS_TURN = [["practice", "img/ic-woerter.webp", "playBtn"], ["memory", "img/ic-memory.webp", "memBtn"], ["bubbles", "img/ic-blasen.webp", "bubbleBtn"],
  ["practice", "img/ic-woerter.webp", "playBtn"], ["judge", "img/ic-stimmt.webp", "judgeBtn"], ["hear", "img/ic-hoer.webp", "hearBtn"]];
function todayWordsStep() {
  const day = Math.floor(Date.parse(today()) / 864e5), t = TODAY_WORDS_TURN[day % TODAY_WORDS_TURN.length];
  return t[0] === "practice" ? "words" : "words:" + t[0];
}
function todayPlan() {
  const pr = state.progress;
  if (pr.today && pr.today.d === today() && Array.isArray(pr.today.s)) return pr.today;
  const story = state.stories.slice().reverse().find(st => !storyDone(st));
  const third = story ? "story:" + story.id : (Math.floor(Date.parse(today()) / 864e5) % 2 ? "sb" : "story");
  pr.today = { d: today(), s: [todayWordsStep(), todayFocus(), third], done: [false, false, false], chest: false };
  saveProgress();
  return pr.today;
}
function todayStep(k) {
  if (k === "words") return { acts: TODAY_WORDS, img: "img/ic-woerter.webp", go: () => $("playBtn").click() };
  const wt = k.startsWith("words:") && TODAY_WORDS_TURN.find(x => x[0] === k.slice(6));
  if (wt) return { acts: TODAY_WORDS, img: wt[1], go: () => { const b = $(wt[2]); if (b.disabled) $("playBtn").click(); else b.click(); } };
  if (TODAY_FOCUS[k]) return TODAY_FOCUS[k];
  if (k === "sb") return { acts: ["sb"], img: "img/ic-satzbild.webp", go: () => $("sbBtn").click() };
  const id = k.startsWith("story:") ? k.slice(6) : null;
  return { acts: ["story"], img: "img/ic-geschichte.webp", go: () => { const st = id && state.stories.find(x => x.id === id); if (st) startStory(st); else openStories(); } };
}
function renderToday() {
  const t = todayPlan(), now = t.done.indexOf(false);
  $("trail").innerHTML = t.s.map((k, i) => (i ? '<i class="tpath' + (t.done[i - 1] ? " lit" : "") + '"></i>' : "") +
    '<button class="stone ' + (t.done[i] ? "done" : i === now ? "now" : "next") + '" data-i="' + i + '" aria-label="Schritt ' + (i + 1) + '">' +
    '<img src="' + todayStep(k).img + '" alt="" draggable="false">' + (t.done[i] ? '<span class="chk">✓</span>' : "") + "</button>").join("") +
    '<i class="tpath' + (now < 0 ? " lit" : "") + '"></i>';
  const c = $("todayChest");
  c.className = "chest" + (now < 0 && !t.chest ? " ready" : "") + (t.chest ? " open" : "");
}
let todayGoing = false;   // the round was started from the trail: afterwards she comes back to Home, not to a room
$("trail").addEventListener("click", (e) => {
  const b = e.target.closest(".stone"); if (!b) return;
  const t = todayPlan(), i = Number(b.dataset.i);
  pop(); bump(b);
  if (t.done[i]) { say([C("hm-weiter")]); return; }
  ROOM = null; todayGoing = true;
  todayStep(t.s[i]).go();
});
$("todayChest").addEventListener("click", async () => {
  const t = todayPlan(), c = $("todayChest");
  if (t.done.includes(false)) { bump(c); say([C(t.done.some(Boolean) ? "hm-weiter" : "hm-hallo")]); return; }
  if (t.chest) { bump(c); say([C("hm-schon")]); return; }
  t.chest = true; state.progress.gift = (state.progress.gift || 0) + 3; saveProgress();
  renderToday(); renderMilaHome();
  confetti(); fanfare(); sparkle(c, 26); setTimeout(() => sparkle($("milaBtn"), 18), 500);
  await say([C("hm-fertig")]);
});
// Called by showDone: a finished round ticks its step on the trail and gives Mila a leaf.
function todayAfterDone() {
  const t = todayPlan(), act = lastActivity;
  const i = t.s.findIndex((k, j) => !t.done[j] && todayStep(k).acts.includes(act));
  state.progress.gift = (state.progress.gift || 0) + 1;
  let stepped = false;
  if (i >= 0) { t.done[i] = true; stepped = true; }
  saveProgress();
  const next = t.done.indexOf(false);
  $("doneToday").hidden = !stepped;
  if (stepped) $("doneToday").innerHTML = t.s.map((k, j) => '<span class="mstone' + (t.done[j] ? " done" : "") + '"><img src="' + todayStep(k).img + '" alt=""></span>').join("") +
    (next < 0 ? '<img class="mchest" src="img/ic-schatz.webp" alt="">' : "");
  $("doneNext").hidden = !(stepped && todayGoing && next >= 0);
  $("doneGift").hidden = false;
  $("againSessionBtn").hidden = !$("doneNext").hidden;
  if (!stepped) todayGoing = false;
  return stepped ? (next < 0 ? "hm-schatz" : "hm-weiter") : null;
}
$("doneNext").addEventListener("click", () => {
  const t = todayPlan(), i = t.done.indexOf(false); if (i < 0) return goHome();
  pop(); todayGoing = true; ROOM = null; todayStep(t.s[i]).go();
});
// Mila's leaves from every game: she eats them the next time her tree is opened.
async function feedGifts() {
  const g = state.progress.gift || 0; if (!g) return;
  const before = milaStage(), m = $("tMila");
  state.progress.gift = 0; state.progress.leaves = leafCount() + g; saveProgress();
  for (let k = 0; k < Math.min(g, 5); k++) {
    const lf = document.createElement("img"); lf.src = "img/leaf.webp"; lf.className = "giftfly"; lf.alt = "";
    lf.style.animationDelay = (k * .18) + "s"; $("milaScreen").appendChild(lf); setTimeout(() => lf.remove(), 1600 + k * 180);
  }
  await sleep(900); if ($("milaScreen").hidden) return;
  nom(); retrigger(m, "chomp", 750); sparkle(m, 14); renderGrowBar(); renderMilaHome();
  await say([C("gl-danke")]);
  const now = milaStage();
  if (now !== before && !$("milaScreen").hidden) { placeMila(true); confetti(); fanfare(); sparkle(m, 24); }
}


/* ---------- ich · ach (was the Ch-Zoo; Ohad 2026-11-25: "in the zoo i dont get the cat dragon … whats the point?" → "Simplify"):
   three buttons, each the picture of a word with that sound (Milch, Buch, Fuchs: she can't read yet), and she matches by ear;
   Mila's mouth still shows when she says it wrong. The data-a names katze/drache/fuchs stay inside the code.
   The soft ch
   (ich, Milch, Licht), the Drache the rough ch (Buch, Dach, Kuchen), the Fuchs ch-with-s said "ks" (Fuchs, Dachs, Ochse).
   Mila says a word, she feeds it to the right animal, then she says it herself. When the Aussprache-Helfer is on it hears
   whether she made the right sound (ich, not isch; Buch, not Buk; Fuchs, not Fuchhs), and a miss shows Mila's mouth for it.
   Without the helper it only listens that she said something. ---------- */
// Milch (a word she knows) stays in; its sound is not judged yet: on Mila's own older recording the model put it at -0.09
const ZOO = { katze: ["milch", "teppich", "licht", "becher", "broetchen", "kirche", "maedchen"], drache: ["buch", "dach", "bauch", "kuchen", "koch", "drache"], fuchs: ["fuchs", "dachs", "ochse"] };
const ZOO_MUND = { katze: "ich", drache: "ach" };
// she can't read yet, so each button is the picture of a word with that sound; she matches by ear
const ZOO_ANCHOR = { katze: "milch", drache: "buch", fuchs: "fuchs" };
// [right, likely mistake], sounds spaced so "t ç" never merges into the one sound tʃ. The soft ch counts as ç or ɕ (the model
// hears Mila's ç as ɕ on Becher and Kirche); the child's isch is ʃ. ach words: x vs k. Fuchs, Dachs, Ochse by hand (espeak says x).
const ICH = (w) => [w, w.replace("ç", "ɕ")];
const ZOO_IPA = { milch: [ICH("m ɪ l ç"), "m ɪ l ʃ"], teppich: [ICH("t ɛ p ɪ ç"), "t ɛ p ɪ ʃ"], licht: [ICH("l ɪ ç t"), "l ɪ ʃ t"], becher: [ICH("b ɛ ç ɐ"), "b ɛ ʃ ɐ"],
  broetchen: [ICH("b ɾ øː t ç ə n"), "b ɾ øː t ʃ ə n"], kirche: [ICH("k ɪ ɾ ç ə"), "k ɪ ɾ ʃ ə"], maedchen: [ICH("m ɛː d ç ə n"), "m ɛː d ʃ ə n"],
  buch: ["buːx", "buːk"], dach: ["dax", "dak"], bauch: ["baʊx", "baʊk"], kuchen: ["kuːxən", "kuːkən"], koch: ["kɔx", "kɔk"], drache: ["dɾaxə", "dɾakə"],
  fuchs: ["fʊks", "fʊxs"], dachs: ["daks", "daxs"], ochse: ["ɔksə", "ɔxsə"] };
let zooMic = null;
async function startZoo() {
  stopAudio(); zooMicStop(); show("zooScreen"); renderStars(); phonStart();
  // most zoo words are new: Mila shows up to today's two first (an animal with no known word yet goes first), then the round
  // uses only words she knows, at most 3 per animal (a short round while there are few)
  const known = (a) => ZOO[a].filter(isKnown);
  const order = ["drache", "fuchs", "katze"].sort((x, y) => known(x).length - known(y).length);
  // the button pictures (Buch, Fuchs) are met first, then one more word per animal while today's two last
  const fresh = canMeet(["buch", "fuchs"], newPerDay() - newToday());
  for (const a of order) { const f = canMeet(shuffle(ZOO[a]).filter(x => !fresh.includes(x)), 1); if (f.length && fresh.length < newPerDay() - newToday()) fresh.push(f[0]); }
  if (fresh.length) await meetWords(fresh);
  // each button shows the same picture the game uses for its word (some words have more than one picture in the app)
  for (const b of $("zooAnimals").children) { const w = findWord(ZOO_ANCHOR[b.dataset.a]); if (w) b.innerHTML = faceHTML(w); }
  const take = (a, n) => shuffle(known(a)).map(id => ({ id, a, w: findWord(id) })).filter(t => t.w).slice(0, n);
  const list = shuffle([...take("katze", 3), ...take("drache", 3), ...take("fuchs", 3)]);
  ZO = { list, i: 0, res: {}, earned: 0, tries: 0, phase: "" };
  zooNext(true);
}
function zooDots() { $("zooDots").innerHTML = ZO.list.map((_, i) => '<span class="dot ' + (i in ZO.res ? (ZO.res[i] ? "ok" : "miss") : "") + (i === ZO.i ? " now" : "") + '"></span>').join(""); }
function zooNext(first) {
  if (ZO.i >= ZO.list.length) return zooDone();
  const t = ZO.list[ZO.i];
  ZO.tries = 0; ZO.phase = "tap";
  const c = $("zooCard"); c.className = "zoocard"; c.innerHTML = faceHTML(t.w); restart(c, "enter");
  $("zooMund").hidden = true; $("zooNext").hidden = true;
  for (const b of $("zooAnimals").children) b.classList.remove("right", "miss", "hint");
  zooDots();
  if (first) zooIntro(t); else say([C("cz-frage"), N(t.w)]);
}
// the buttons introduce themselves: each one lights up while Mila says its word (Milch … Buch … Fuchs), then the question
async function zooIntro(t) {
  const my = ZO;
  await say([C("cz-intro")]); if (ZO !== my) return;
  for (const b of $("zooAnimals").children) {
    const w = findWord(ZOO_ANCHOR[b.dataset.a]); if (!w) continue;
    b.classList.add("lit"); await say([N(w)]); b.classList.remove("lit"); if (ZO !== my) return;
  }
  await say([N(t.w)]);
}
async function zooTap(btn) {
  if (!ZO || ZO.phase !== "tap") return;
  const my = ZO, t = ZO.list[ZO.i], a = btn.dataset.a;
  if (a !== t.a) {
    boop(); retrigger(btn, "miss", 500); ZO.tries++;
    if (ZO.tries >= 2) $("zooAnimals").querySelector('[data-a="' + t.a + '"]').classList.add("hint");
    ZO.phase = "busy"; await say([C("cz-nein"), N(t.w)]); if (ZO === my) ZO.phase = "tap";
    return;
  }
  ZO.phase = "busy"; chime(); sparkle(btn, 14); btn.classList.add("right");
  ZO.res[ZO.i] = ZO.tries === 0; if (ZO.tries === 0) { ZO.earned++; addStars(); }
  zooDots();
  const c = $("zooCard"); c.classList.add("fed", "to-" + a);
  await say([C("cz-" + a), N(t.w)]); if (ZO !== my) return;
  await zooSpeak(t); if (ZO !== my) return;
  ZO.phase = "next"; $("zooNext").hidden = false; bump($("zooNext"));
}
// she says the word; with the helper on, the model judges the sound (and a miss shows the mouth and Mila's tip, once)
async function zooSpeak(t) {
  const my = ZO;
  if (!micAllowed()) return;
  if (ZO !== my) return;
  const m = $("zooMund");
  for (let round = 0; round < 2; round++) {
    await say([C("cz-sag")]); if (ZO !== my) return;
    m.hidden = false; m.className = "zoomund listen"; m.innerHTML = (ZOO_MUND[t.a] ? MUND[ZOO_MUND[t.a]] : "") + '<span class="lbl">' + esc(t.w.noun) + '</span><span class="sldot"></span>';
    if (!await talkMicOpen("Ch-Zoo")) { m.hidden = true; return; }
    const buf = await recordStream(zooMic, 2800); zooMicStop(); if (ZO !== my) return;   // mic off again: Mila stays loud
    m.classList.remove("listen");
    const res = await judgeSaid(t.id, buf); if (ZO !== my) return;
    if (!res.said) { m.hidden = true; return; }   // she didn't say it: no judgement either way
    const ok = res.ok !== false;
    if (ZO !== my) return;
    if (ok) { chime(); sparkle(m, 12); await say([C("cz-gut")]); m.hidden = true; return; }
    boop(); m.classList.add("tip");
    await say(ZOO_MUND[t.a] ? [C("cz-" + ZOO_MUND[t.a] + "-tipp"), N(t.w)] : [N(t.w)]); if (ZO !== my) return;
  }
  m.hidden = true;
}
// the microphone for the speaking games (Ch-Zoo, Echo): on only while she speaks, then off again. While it is on, iOS puts the
// iPad in "play-and-record" and plays everything much quieter, so leaving it on made Mila drop in volume halfway through a game.
async function talkMicOpen(who) {
  if (zooMic) return true;
  try {
    audioMode("play-and-record");
    zooMic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    try { await ctx().resume(); } catch (e) {}
    return true;
  } catch (e) { zooMic = null; audioMode("playback"); micStat.err = who + ": " + (e && e.message || e); return false; }
}
function zooMicStop() { if (zooMic) { try { zooMic.getTracks().forEach(t => t.stop()); } catch (e) {} zooMic = null; audioMode("playback"); } }
// the right way and the likely mistake for a word, when the Aussprache-Helfer knows one (Sch, St, Sp and the Ch words)
const sayIpa = (id) => ZOO_IPA[id] && id !== "milch" ? ZOO_IPA[id] : PHON_IPA[id] ? [PHON_IPA[id], PHON_IPA[id].replace(/ʃ/g, "s")] : null;
// how she said it: { said: false } when it was too quiet; { said: true, ok } where ok is null when nothing could judge the sound
async function judgeSaid(id, buf) {
  let loud = 0; if (buf) { const d = buf.getChannelData(0); for (let i = 0; i < d.length; i += 64) loud = Math.max(loud, Math.abs(d[i])); }
  if (loud < 0.015) return { said: false };
  const ipa = sayIpa(id);
  if (!ipa || !PH || !PH.ok) { vbKeep(id, buf, null); return { said: true, ok: null }; }
  try {
    const rows = await PH.m.phonFrames(await PH.m.to16k(buf)), margin = PH.m.phonMargin(rows, ipa[0], ipa[1]);
    const log = state.progress.phonLog = state.progress.phonLog || [];
    log.push({ d: today(), w: id, m: Math.round(margin * 100) / 100, h: PH.m.phonHeard(rows) }); if (log.length > 40) log.splice(0, log.length - 40);
    const line = phonLine();
    vbKeep(id, buf, margin);
    return { said: true, ok: margin >= line };
  } catch (e) { micStat.err = "Aussprache-Helfer: " + (e && e.message || e); return { said: true, ok: null }; }
}
async function zooDone() {
  zooMicStop();
  const my = ZO; fanfare(); await say([C("cz-fertig")]); if (ZO !== my) return;
  const rows = ZO.list.map((t, i) => ({ w: t.w, mark: ZO.res[i] ? "ok" : "miss" }));
  const earned = ZO.earned, grew = markDay(); logDay("g");
  ZO = null; lastActivity = "zoo"; bumpPlayed("zoo"); state.progress.lastPlayed = today(); saveProgress();
  showDone(earned, rows, stickersNow(), quizDue(), grew);
}
$("zooAnimals").addEventListener("click", (e) => { const b = e.target.closest(".zooani"); if (b) zooTap(b); });
$("zooNext").addEventListener("click", () => { if (!ZO || ZO.phase !== "next") return; pop(); ZO.i++; zooNext(false); });
$("zooCard").addEventListener("click", () => { if (ZO && ZO.list[ZO.i]) say([N(ZO.list[ZO.i].w)]); });
$("zooListen").addEventListener("click", () => { if (ZO && ZO.list[ZO.i]) say([C("cz-frage"), N(ZO.list[ZO.i].w)]); });
$("zooBtn").addEventListener("click", () => { pop(); startZoo(); });
for (const b of document.querySelectorAll("[data-home]")) b.addEventListener("click", zooMicStop);

/* ---------- Echo: Mila says a word she knows, she says it back, and it gets faster. Mostly words with the sounds she is
   working on (Sch, St, Sp, the two Ch, Chs), the rest from her lists. With the Aussprache-Helfer on, those sounds are judged
   (Schal not Sal, ich not isch) and a miss gets the mouth and one more go together with Mila. ---------- */
const ECHO_SOUND = () => [...SCH_WORDS, ...ST_WORDS, ...SP_WORDS, ...ZOO.katze, ...ZOO.drache, ...ZOO.fuchs];
function echoMouth(id) { if (ZOO.katze.includes(id)) return "ich"; if (ZOO.drache.includes(id)) return "ach"; return PHON_IPA[id] ? "sch" : null; }
async function startEcho() {
  stopAudio(); zooMicStop(); show("echoScreen"); renderStars(); phonStart();
  const ok = (id) => isKnown(id) && findWord(id) && N(findWord(id)).key;
  const sound = shuffle(ECHO_SOUND().filter(ok)).slice(0, 5);
  const other = shuffle(allWords().map(w => w.id).filter(id => ok(id) && !sound.includes(id))).slice(0, 8 - sound.length);
  EC = { list: shuffle([...sound, ...other]).map(id => ({ id, w: findWord(id) })), i: 0, res: {}, earned: 0, phase: "" };
  await say([C("ec-intro")]); if (!EC) return;
  echoNext();
}
function echoDots() { $("ecDots").innerHTML = EC.list.map((_, i) => '<span class="dot ' + (i in EC.res ? (EC.res[i] ? "ok" : "miss") : "") + (i === EC.i ? " now" : "") + '"></span>').join(""); }
async function echoNext() {
  const my = EC;
  if (EC.i >= EC.list.length) return echoDone();
  const t = EC.list[EC.i], fast = EC.i >= EC.list.length / 2;
  if (EC.i === Math.ceil(EC.list.length / 2)) { await say([C("ec-schneller")]); if (EC !== my) return; }
  $("ecCard").innerHTML = faceHTML(t.w); restart($("ecCard"), "enter"); echoDots();
  const m = $("ecMund"); m.hidden = true;
  await say([N(t.w)]); if (EC !== my) return;
  let res = { said: false };
  if (micAllowed() && await talkMicOpen("Echo")) {
    for (let go = 0; go < 2; go++) {
      if (go && !await talkMicOpen("Echo")) break;
      $("ecEar").classList.add("listen");
      const buf = await recordStream(zooMic, fast ? 1900 : 2600); zooMicStop(); if (EC !== my) return;   // mic off again: Mila stays loud
      $("ecEar").classList.remove("listen");
      res = await judgeSaid(t.id, buf); if (EC !== my) return;
      if (res.said && res.ok === false && go === 0) {
        // the sound wasn't right: Mila's mouth for it, and once more together
        const k = echoMouth(t.id); boop();
        if (k) { m.innerHTML = MUND[k]; m.hidden = false; restart(m, "enter"); }
        await say([C("ec-nochmal"), N(t.w)]); if (EC !== my) return;
        continue;
      }
      break;
    }
  } else { await sleep(fast ? 900 : 1400); res = { said: true, ok: null }; }   // no microphone: Mila waits for her echo
  m.hidden = true;
  const good = res.said && res.ok !== false;
  EC.res[EC.i] = good; if (good) { EC.earned++; addStars(); chime(); sparkle($("ecCard"), 10); }
  echoDots(); EC.i++;
  await sleep(fast ? 250 : 500); if (EC !== my) return;
  echoNext();
}
async function echoDone() {
  zooMicStop();
  const my = EC; fanfare(); await say([C("ec-fertig")]); if (EC !== my) return;
  const rows = EC.list.map((t, i) => ({ w: t.w, mark: EC.res[i] ? "ok" : "miss" }));
  const earned = EC.earned, grew = markDay(); logDay("g");
  EC = null; lastActivity = "echo"; state.progress.lastPlayed = today(); saveProgress();
  showDone(earned, rows, stickersNow(), quizDue(), grew);
}
$("ecCard").addEventListener("click", () => { if (EC && EC.list[EC.i]) say([N(EC.list[EC.i].w)]); });
$("echoBtn").addEventListener("click", () => { pop(); startEcho(); });
for (const b of document.querySelectorAll("#echoScreen [data-home]")) b.addEventListener("click", () => { EC = null; zooMicStop(); });

// every tile, animal and circle friend breathes a little out of step with its neighbours, and a tapped home tile wiggles
document.querySelectorAll(".ptile, .zooani").forEach((el, i) => el.style.setProperty("--d", (-((i * 0.73) % 3.4)).toFixed(2) + "s"));
document.addEventListener("pointerdown", (e) => { const t = e.target.closest && e.target.closest(".ptile"); if (t && !RM()) restart(t, "m-tap"); }, { capture: true });
/* ---------- Die Karte: her island map. Every sound she learns opens a place (Mühle M, Iglu I, Leuchtturm L, Apfelbaum A,
   Tannenwald T, Bahnhof Sch, Sternturm St, Spinnengarten Sp, Zoo Ch). A letter's place opens once she has written it in
   Schreiben; the Bahnhof after a Sch-Lok round; Sternturm and Spinnengarten once she has met an St / Sp word; the Zoo after a
   Ch-Zoo round. An open place says its line and takes her to its game; a newly opened one celebrates. Positions are % of
   img/karte.webp (img/xm-karte.webp, the snowy one, keeps every place in the same spot). ---------- */
const KARTE = [
  { id: "m", x: 33.5, y: 29.5, go: () => startWrite("m") }, { id: "i", x: 51, y: 30, go: () => startWrite("i") }, { id: "l", x: 68.5, y: 27, go: () => startWrite("l") },
  { id: "a", x: 23, y: 43, go: () => startWrite("a") }, { id: "t", x: 50.5, y: 45, go: () => startWrite("t") }, { id: "sch", x: 75.5, y: 45, go: () => startSch() },
  { id: "st", x: 31.5, y: 56, go: () => startSch() }, { id: "sp", x: 50.5, y: 66, go: () => startSch() }, { id: "ch", x: 69.5, y: 62, go: () => startZoo() }];
function karteOpen(id) {
  const p = state.progress, played = p.played || {};
  if (["m", "i", "l", "a", "t"].includes(id)) return !!((p.letters || {})[id] || {}).n;
  if (id === "sch") return (played.sch || 0) > 0;
  if (id === "st") return ST_WORDS.some(w => isKnown(w));
  if (id === "sp") return SP_WORDS.some(w => isKnown(w));
  if (id === "ch") return (played.zoo || 0) > 0;
  return false;
}
function bumpPlayed(name) { const p = state.progress.played = state.progress.played || {}; p[name] = (p[name] || 0) + 1; }
async function startKarte() {
  stopAudio(); show("karteScreen"); renderStars();
  const seen = state.progress.mapSeen || [], fresh = [];
  $("karteSpots").innerHTML = KARTE.map(k => {
    const open = karteOpen(k.id); if (open && !seen.includes(k.id)) fresh.push(k.id);
    return '<button class="kspot' + (open ? " open" : " zu") + '" data-k="' + k.id + '" style="left:' + k.x + "%;top:" + k.y + '%" aria-label="' + k.id + '">' + (open ? "" : '<span class="lock">🔒</span>') + "</button>";
  }).join("");
  const my = $("karteSpots").innerHTML;
  if (!seen.length && !fresh.length) await say([C("mk-intro")]);
  for (const id of fresh) {
    const b = $("karteSpots").querySelector('[data-k="' + id + '"]'); if (!b) continue;
    b.classList.add("neu"); chime(); sparkle(b, 18);
    await say([C("mk-neu"), C("mk-" + id)]);
    if ($("karteSpots").innerHTML !== my && !document.body.contains(b)) return;
    b.classList.remove("neu");
  }
  if (fresh.length) { state.progress.mapSeen = [...new Set([...seen, ...fresh])]; saveProgress(); }
  else if (seen.length) say([C("mk-intro")]);
}
$("karteSpots").addEventListener("click", async (e) => {
  const b = e.target.closest(".kspot"); if (!b) return;
  const k = KARTE.find(x => x.id === b.dataset.k);
  if (!b.classList.contains("open")) { boop(); retrigger(b, "miss", 500); say([C("mk-zu")]); return; }
  pop(); sparkle(b, 10);
  await say([C("mk-" + k.id)]);
  if (!$("karteScreen").hidden) k.go();
});
$("karteBtn").addEventListener("click", () => { pop(); startKarte(); });
$("ecListen").addEventListener("click", () => { if (EC && EC.list[EC.i]) say([N(EC.list[EC.i].w)]); });
$("mbListen").addEventListener("click", () => { if (!MB) return; if (MB.step === "read") { const my = MB; sayLit(MB.list[MB.i], $("mbRow"), $("mbText"), () => MB === my, false); } else say([C(MB.step === "hero" ? "bk-wer" : "bk-was")]); });
$("karteListen").addEventListener("click", () => say([C("mk-intro")]));


/* ---------- Mein Buch: she makes her own little book. She picks a hero and three things she knows, and every page is one of
   the Sätze sentences recorded in one go ("Mia malt den Apfel."), so no new voices and nothing generated while she plays.
   On each page the parts light up for HER to read first, then Mila reads it. Finished books stand on the stories shelf
   (progress.books) and can be read again. ---------- */
const BOOK_HEROES = ["mia", "mil", "max", "mila", "igel", "loewe", "lama", "affe", "maus", "wurm"];
const bookObjs = (h) => [...NOUN_IDS].filter(o => o !== h && SENT_T["ss-" + h + "-" + o] && isKnown(o) && makeSent(h, o));
function startBook() {
  stopAudio(); show("mybookScreen"); renderStars();
  const heroes = BOOK_HEROES.filter(h => sentPart(h, false) && bookObjs(h).length >= 3);
  MB = { step: "hero" };
  $("mbTitle").textContent = "Wer ist in deinem Buch?";
  $("mbPage").hidden = true; $("mbNext").hidden = true; $("mbPick").hidden = false;
  $("mbPick").innerHTML = heroes.map(h => '<button class="mbopt" data-h="' + h + '">' + picHTML(sentPart(h, false)) + "</button>").join("");
  restart($("mbPick"), "enter");
  say([C("bk-wer")]);
}
function bookThings(h) {
  MB = { step: "things", h, objs: [] };
  $("mbTitle").textContent = "Such drei Sachen aus!";
  const opts = shuffle(bookObjs(h)).slice(0, 9);
  $("mbPick").innerHTML = opts.map(o => '<button class="mbopt" data-o="' + o + '">' + picHTML(sentPart(o, true)) + "</button>").join("");
  restart($("mbPick"), "enter");
  say([C("bk-was")]);
}
function bookRead(h, objs, saved, d) {
  MB = { step: "read", h, list: objs.map(o => makeSent(h, o)).filter(Boolean), i: 0, saved, d: d || today() };
  $("mbPick").hidden = true; $("mbPage").hidden = false;
  for (const t of MB.list) if (SENT_T["ss-" + t.s.id + "-" + t.o.id]) loadClip(sentFile("ss-" + t.s.id + "-" + t.o.id));
  bookPage(true);
}
async function bookPage(first) {
  const my = MB, t = MB.list[MB.i];
  $("mbTitle").textContent = "Seite " + (MB.i + 1) + " von " + MB.list.length;
  $("mbNext").hidden = true; $("mbMic").hidden = true;
  $("mbBig").innerHTML = picHTML(t.o); restart($("mbPage"), "enter");
  renderSentRow($("mbRow"), $("mbText"), t, [true, true], false);
  const alive = () => MB === my && !$("mybookScreen").hidden;
  if (first) { await say([C("bk-lies")]); if (!alive()) return; }
  await sayLit(t, $("mbRow"), $("mbText"), alive, true); if (!alive()) return;   // her turn: each part lights up
  await sleep(500); if (!alive()) return;
  const hers = MB.saved ? await mbGet(mbKey()) : null; if (!alive()) return;
  if (hers) await mbPlay(hers);   // a page she read in herself: her own voice
  else await sayLit(t, $("mbRow"), $("mbText"), alive, false);   // then Mila reads it
  if (!alive()) return;
  $("mbNext").hidden = false; bump($("mbNext"));
  if (state.settings.record !== false && typeof MediaRecorder !== "undefined" && navigator.mediaDevices) {
    $("mbMic").hidden = false; if (MB.i === 0 && !hers) say([C("mb-dran")]);
  }
}
async function bookDone() {
  const my = MB;
  if (!MB.saved) {
    const b = state.progress.books = state.progress.books || [];
    b.push({ h: MB.h, o: MB.list.map(t => t.o.id), d: today() }); if (b.length > 30) b.splice(0, b.length - 30);
    addStars(); markDay(); logDay("g");
  }
  state.progress.lastPlayed = today(); saveProgress();
  fanfare(); sparkle($("mbBig"), 24);
  await say([C(MB.saved ? "bk-ende" : "bk-fertig")]); if (MB !== my) return;
  MB = null; openStories();
}
$("mbPick").addEventListener("click", (e) => {
  const b = e.target.closest(".mbopt"); if (!b || !MB) return;
  pop(); bump(b);
  if (MB.step === "hero") { const p = sentPart(b.dataset.h, false); say([p.say]); return bookThings(b.dataset.h); }
  if (MB.step === "things" && !b.classList.contains("on")) {
    b.classList.add("on"); MB.objs.push(b.dataset.o); say([sentPart(b.dataset.o, true).say]);
    if (MB.objs.length === 3) setTimeout(() => { if (MB && MB.step === "things") bookRead(MB.h, MB.objs, false); }, 900);
  }
});
$("mbNext").addEventListener("click", () => { if (!MB || MB.step !== "read") return; pop(); MB.i++; if (MB.i >= MB.list.length) bookDone(); else bookPage(false); });
$("mbBig").addEventListener("click", () => { if (MB && MB.step === "read") { const my = MB; sayLit(MB.list[MB.i], $("mbRow"), $("mbText"), () => MB === my, false); } });


/* ---------- Neon round 2 (Ohad, 2026-12-08: "All six") ----------
   The reading ladder lives in the Silben screen as four more modes:
   - Silben-Bau: a picture word she knows, Mila says it, she taps its syllables in order (one card is extra). The syllables are
     coloured blue and red in turn, like the Silbenmethode at school.
   - Lies das Wort: one written word with its syllables coloured, three pictures. Mila stays quiet; the ear is the backup
     (no star then). A right tap: Mila says the word with its article.
   - Wort-Werkstatt: a picture and its sounds as tiles (from LAUT_WORDS / LESEN_WORDS) plus one tricky extra (b for p, ei for ie);
     she taps them into the slots in order.
   - Eins & Viele: one thing or three of them; Mila says "die Ente" or "die Enten" and she taps the picture. The plural is
     always die. It opens once she has learned 25 words. */
const SYL = { lama: "La-ma", lupe: "Lu-pe", sofa: "So-fa", taxi: "Ta-xi", igel: "I-gel", tafel: "Ta-fel", tiger: "Ti-ger", auto: "Au-to", ente: "En-te",
  tulpe: "Tul-pe", tasse: "Tas-se", teller: "Tel-ler", treppe: "Trep-pe", tinte: "Tin-te", tanne: "Tan-ne", lampe: "Lam-pe", ampel: "Am-pel", insel: "In-sel",
  kiste: "Kis-te", birne: "Bir-ne", blume: "Blu-me", leiter: "Lei-ter", eimer: "Ei-mer", affe: "Af-fe", tasche: "Ta-sche", apfel: "Ap-fel", sonne: "Son-ne",
  socke: "So-cke", suppe: "Sup-pe", schaukel: "Schau-kel", muschel: "Mu-schel", messer: "Mes-ser", iglu: "Ig-lu", mantel: "Man-tel", pinsel: "Pin-sel",
  dackel: "Da-ckel", brille: "Bril-le", ameise: "A-mei-se", tomate: "To-ma-te", telefon: "Te-le-fon", elefant: "E-le-fant", banane: "Ba-na-ne", loewe: "Lö-we",
  salami: "Sa-la-mi", murmel: "Mur-mel", flasche: "Fla-sche", teppich: "Tep-pich", schlitten: "Schlit-ten", spinne: "Spin-ne", spiegel: "Spie-gel",
  spaten: "Spa-ten", stiefel: "Stie-fel", radio: "Ra-di-o",
  hut: "Hut", tor: "Tor", tee: "Tee", tisch: "Tisch", topf: "Topf", turm: "Turm", bett: "Bett", maus: "Maus", ball: "Ball", mond: "Mond", fisch: "Fisch",
  hand: "Hand", arm: "Arm", tuer: "Tür", helm: "Helm", wurm: "Wurm", schal: "Schal", schuh: "Schuh", stern: "Stern", stuhl: "Stuhl", stift: "Stift",
  lamm: "Lamm", gras: "Gras", ast: "Ast", seil: "Seil", frosch: "Frosch", milch: "Milch", mund: "Mund" };
const RD_MODES = ["bau", "lies", "ww", "pl"];
const sylOf = (id) => { const s = SYL[id], w = findWord(id); return s && w && s.replace(/-/g, "") === w.noun ? s.split("-") : null; };
const rdPool = (min) => Object.keys(SYL).map(id => ({ id, syl: sylOf(id), w: findWord(id) })).filter(t => t.syl && t.syl.length >= min && isKnown(t.id) && N(t.w).key);
const sylHTML = (syl) => syl.map((s, k) => '<span class="sy s' + (k % 2 + 1) + '">' + esc(s) + "</span>").join("");
const PLURALS = [["ente", "Enten"], ["tomate", "Tomaten"], ["tulpe", "Tulpen"], ["tasse", "Tassen"], ["hut", "Hüte"], ["auto", "Autos"], ["topf", "Töpfe"],
  ["tiger", "Tiger"], ["elefant", "Elefanten"], ["teller", "Teller"], ["tisch", "Tische"], ["turm", "Türme"]];
// the "many" pictures that were checked against their words (count three, same thing as the card)
const PL_READY = new Set(["ente", "tomate", "tulpe", "tasse", "hut", "auto", "topf", "elefant", "teller", "tisch", "turm"]);
function plOpen() { return allWords().filter(learned).length >= 25; }
const plPool = () => PLURALS.filter(([id]) => PL_READY.has(id) && isKnown(id) && findWord(id) && N(findWord(id)).key);
// the tricky extra tile in the Wort-Werkstatt: a sound that looks or sounds close to one in the word
const WW_TRICK = { b: "p", p: "b", d: "t", t: "d", m: "n", n: "m", e: "i", i: "e", a: "o", o: "a", u: "o", au: "eu", ei: "ie", ie: "ei", sch: "s", s: "sch",
  l: "r", r: "l", f: "w", w: "f", k: "g", g: "k", ll: "l", ss: "s", mm: "m", nn: "n", tt: "t", ü: "u", ö: "o", ä: "a" };
const keepCase = (src, x) => src[0] === src[0].toUpperCase() && src[0] !== src[0].toLowerCase() ? x[0].toUpperCase() + x.slice(1) : x;
let RD = null;
/* Neon round 3: what she reads is remembered (progress.read = { id: [right first time, missed] }). Words she missed come
   first; words she has read right 3 times go last; long words (3 and more syllables) open once she has mastered 5. */
function readLog(id, ok) { const m = state.progress.read = state.progress.read || {}; const r = m[id] = m[id] || [0, 0]; r[ok ? 0 : 1]++; }
const readMastered = (id) => { const r = (state.progress.read || {})[id]; return !!r && r[0] >= 3 && r[0] >= r[1] * 3; };
const readHard = (id) => { const r = (state.progress.read || {})[id]; return !!r && r[1] * 2 > r[0]; };
function rdOrder(pool, len) {
  const done = Object.keys(state.progress.read || {}).filter(readMastered).length, cap = done >= 12 ? 9 : done >= 5 ? 3 : 2;
  const tier = (t) => readHard(t.id) ? 0 : readMastered(t.id) ? 3 : len(t) <= cap ? 1 : 2;
  return shuffle(pool).sort((a, b) => tier(a) - tier(b));
}
// b, p and d look alike: a syllable or word that starts with one of them gets a look-alike as the wrong choice
const BPD_SWAP = { b: ["p", "d"], p: ["b", "d"], d: ["b", "p"] };
const bpdTwin = (x) => { const c = x[0].toLowerCase(); return BPD_SWAP[c] ? keepCase(x, shuffle(BPD_SWAP[c])[0] + x.slice(1).toLowerCase()) : null; };
function rdList(mode, words) {
  if (mode === "bau") {
    const pool = rdOrder(rdPool(2), t => t.syl.length), all = pool.flatMap(t => t.syl.slice(1));
    return pool.slice(0, 6).map(t => {
      const low = t.syl.map(s => s.toLowerCase()), twin = t.syl.map(bpdTwin).find(x => x && !low.includes(x.toLowerCase()));
      const d = twin || shuffle(all).find(s => !low.includes(s.toLowerCase())) || "ka";
      return { w: t.w, parts: t.syl, opts: shuffle([...t.syl, d]) };
    });
  }
  if (mode === "ww") {
    const pool = shuffle(detPool().filter(t => t.parts.length >= 3 && t.parts.length <= 5));
    return pool.slice(0, 6).map(t => {
      const low = t.parts.map(p => p.toLowerCase());
      const src = shuffle(t.parts.filter(p => WW_TRICK[p.toLowerCase()] && !low.includes(WW_TRICK[p.toLowerCase()]))).sort((a, b) => ("bpd".includes(b.toLowerCase()) ? 1 : 0) - ("bpd".includes(a.toLowerCase()) ? 1 : 0))[0];
      const d = src ? keepCase(src, WW_TRICK[src.toLowerCase()]) : "e";
      return { w: t.w, parts: t.parts, opts: shuffle([...t.parts, d]) };
    });
  }
  if (mode === "lies") {
    const pool = words ? shuffle(words.map(w => ({ id: w.id, w, syl: stkSyl(w.stk) }))) : rdOrder(rdPool(1), t => t.syl.length);
    return pool.slice(0, 8).map(t => {
      const others = pool.filter(o => o.id !== t.id), c = t.w.noun[0].toLowerCase();
      // a b / p / d word gets a look-alike (Birne next to Pinsel), else one picture that starts like it, so she has to read on
      const twins = BPD_SWAP[c] ? others.filter(o => BPD_SWAP[c].includes(o.w.noun[0].toLowerCase())) : [];
      const same = twins.length ? twins : others.filter(o => o.w.noun[0] === t.w.noun[0]);
      const d1 = shuffle(same)[0] || others[0], d2 = shuffle(others.filter(o => o !== d1))[0];
      return { w: t.w, syl: t.syl, opts: shuffle([t.w, d1.w, d2.w]) };
    });
  }
  const pl = shuffle(plPool()).slice(0, 6);
  const many = shuffle(pl.map((_, i) => i % 2 === 0));
  return pl.map(([id, noun], i) => ({ w: findWord(id), id, noun, many: many[i], opts: shuffle(["one", "many"]) }));
}
const rdSay = (q) => RD.mode === "pl" ? [q.many ? C("pl-" + q.id) : W(q.w)] : RD.mode === "lies" ? [] : [N(q.w)];
const RD_INTRO = { bau: "rd-bau", lies: "rd-lies", ww: "rd-ww", pl: "rd-pl" };
function startRd(mode, words) {
  if (!words) irKind = null;
  stopAudio(); show("silScreen"); renderStars(); SY = null;
  const list = rdList(mode, words);
  if (list.length < 3) { RD = null; $("silPickBox").hidden = false; $("silStage").hidden = $("bauStage").hidden = $("liesStage").hidden = true; return; }
  lastSil = mode; bumpPlayed(mode);
  RD = { mode, list, i: 0, res: {}, earned: 0, phase: "" };
  $("silPickBox").hidden = true; $("silStage").hidden = true;
  rdNext(true);
}
function rdDots() { $("silDots").innerHTML = RD.list.map((_, i) => '<span class="dot ' + (i in RD.res ? (RD.res[i] ? "ok" : "miss") : "") + (i === RD.i ? " now" : "") + '"></span>').join(""); }
function rdNext(first) {
  if (RD.i >= RD.list.length) return rdDone();
  const q = RD.list[RD.i], build = RD.mode === "bau" || RD.mode === "ww";
  q.tries = 0; q.at = 0; q.heard = false; RD.phase = "ask";
  $("bauStage").hidden = !build; $("liesStage").hidden = build;
  if (build) {
    $("bauStage").classList.toggle("ww", RD.mode === "ww");
    $("bauPic").innerHTML = faceHTML(q.w); restart($("bauPic"), "enter");
    $("bauSlots").innerHTML = q.parts.map(() => '<span class="bslot"></span>').join("");
    $("bauCards").innerHTML = q.opts.map((o, k) => '<button class="bcard enter" style="--d:' + (k * 0.06) + 's" data-k="' + k + '">' + esc(o) + "</button>").join("");
    $("bauNext").hidden = true;
  } else {
    const pl = RD.mode === "pl";
    $("liesStage").classList.toggle("pl", pl);
    $("liesWord").innerHTML = pl ? '<span class="detq">👂</span>' : '<span class="lw">' + sylHTML(q.syl) + "</span>";
    restart($("liesWord"), "enter");
    $("liesPics").innerHTML = q.opts.map((o, k) => {
      const inner = pl ? (o === "many" ? '<span class="tile"><img class="pic" src="img/pl-' + q.id + '.webp" alt=""></span>' : faceHTML(q.w)) : faceHTML(o);
      return '<button class="lpic enter" style="--d:' + (k * 0.08) + 's" data-o="' + esc(pl ? o : o.id) + '">' + inner + "</button>";
    }).join("");
    $("liesNext").hidden = true;
  }
  rdDots();
  const s = rdSay(q);
  if (first) say([C(RD_INTRO[RD.mode]), ...s]); else if (s.length) say(s);
}
async function rdRight(q, el) {
  const my = RD;
  RD.phase = "busy"; chime(); sparkle(el, 14);
  RD.res[RD.i] = q.tries === 0 && !q.heard; if (RD.res[RD.i]) { RD.earned++; addStars(); }
  if (RD.mode !== "pl" && q.w && !q.w.stk) readLog(q.w.id, RD.res[RD.i]);
  rdDots();
  await say(RD.mode === "lies" ? [W(q.w)] : RD.mode === "pl" ? [C("sil-ja"), ...rdSay(q)] : [C("sil-ja"), N(q.w)]); if (RD !== my) return;
  RD.phase = "next"; const nx = $(RD.mode === "bau" || RD.mode === "ww" ? "bauNext" : "liesNext"); nx.hidden = false; bump(nx);
}
async function rdMiss(q, el, again) {
  const my = RD;
  boop(); retrigger(el, "miss", 500); q.tries++;
  RD.phase = "busy"; await say([C("sil-nochmal"), ...again]); if (RD === my) RD.phase = "ask";
}
$("bauCards").addEventListener("click", (e) => {
  const b = e.target.closest(".bcard"); if (!b || !RD || RD.phase !== "ask" || b.disabled) return;
  const q = RD.list[RD.i], need = q.parts[q.at];
  if (b.textContent !== need) {
    if (q.tries >= 1) [...$("bauCards").children].find(c => !c.disabled && c.textContent === need)?.classList.add("hint");
    return rdMiss(q, b, [N(q.w)]);
  }
  pop(); b.disabled = true; b.classList.remove("hint"); b.classList.add("used");
  const slot = $("bauSlots").children[q.at];
  slot.textContent = need; slot.className = "bslot full" + (RD.mode === "bau" ? " sy s" + (q.at % 2 + 1) : ""); restart(slot, "pop");
  if (RD.mode === "bau" && SIL_OK.has(need.toLowerCase())) say([C("sil-" + need.toLowerCase())]);
  q.at++;
  if (q.at >= q.parts.length) rdRight(q, $("bauSlots"));
});
$("liesPics").addEventListener("click", (e) => {
  const b = e.target.closest(".lpic"); if (!b || !RD || RD.phase !== "ask") return;
  const q = RD.list[RD.i], ok = RD.mode === "pl" ? (b.dataset.o === "many") === q.many : b.dataset.o === q.w.id;
  if (!ok) {
    if (q.tries >= 1) [...$("liesPics").children].find(c => RD.mode === "pl" ? (c.dataset.o === "many") === q.many : c.dataset.o === q.w.id)?.classList.add("hint");
    return rdMiss(q, b, rdSay(q));
  }
  b.classList.add("right");
  if (RD.mode === "pl") { const art = q.many ? "die" : q.w.article; $("liesWord").innerHTML = '<span class="lw"><span class="art ' + art + '">' + art + "</span> " + esc(q.many ? q.noun : q.w.noun) + "</span>"; }
  rdRight(q, b);
});
const rdAgain = () => { if (!RD || !RD.list[RD.i]) return; const q = RD.list[RD.i]; if (RD.mode === "lies") { q.heard = true; say([N(q.w)]); } else say(rdSay(q)); };
$("bauPic").addEventListener("click", rdAgain);
$("bauListen").addEventListener("click", rdAgain);
$("liesEar").addEventListener("click", () => { pop(); rdAgain(); });
$("liesWord").addEventListener("click", () => { if (RD && RD.mode === "pl") rdAgain(); });
for (const id of ["bauNext", "liesNext"]) $(id).addEventListener("click", () => { if (RD && RD.phase === "next") { pop(); RD.i++; rdNext(); } });
function rdDone() {
  const rows = RD.list.map((q, i) => ({ html: RD.mode === "pl" && q.many ? '<span class="tile"><img class="pic" src="img/pl-' + q.id + '.webp" alt=""></span>' : faceHTML(q.w), mark: RD.res[i] ? "ok" : "miss" }));
  const earned = RD.earned, grew = markDay(); logDay("g");
  RD = null; lastActivity = "sil"; state.progress.lastPlayed = today(); saveProgress();
  fanfare(); showDone(earned, rows, stickersNow(), quizDue(), grew);
}
$("plBtn").addEventListener("click", () => { pop(); startRd("pl"); });

/* Memory level 2 (Neon: fewer hints): from her fourth Memory on, every other game pairs a picture with its written word
   (the article in its colour). Flipping a word card stays quiet: she reads it. */
function startMemory2(list) {
  if (!list) irKind = null;
  const ws = shuffle(list || mixWords(Math.max(12, state.words.length), 4)).filter((w, i, a) => N(w).key && a.findIndex(x => x.id === w.id) === i).slice(0, 6);
  if (ws.length < 4) return false;
  const cards = shuffle(ws.flatMap(w => [{ w, kind: "pic" }, { w, kind: "txt" }]));
  M = { cards, open: [], matched: new Set(), pairs: ws.length, found: 0, earned: 0, lock: false, lv2: true };
  const cols = 4, rows = Math.ceil(cards.length / cols);
  $("mgrid").style.gridTemplateColumns = "repeat(" + cols + ",minmax(0,1fr))";
  $("mgrid").style.width = "min(100%, 760px, calc((100vh - 170px) * " + (cols / rows).toFixed(2) + "))";
  $("mgrid").innerHTML = cards.map((c, i) => '<button class="mcard deal lv2" data-i="' + i + '" style="animation-delay:' + (i * 0.05) + 's"><span class="in"><span class="f back">★</span><span class="f front">' +
    (c.kind === "pic" ? faceHTML(c.w) : '<span class="mword"><span class="art ' + c.w.article + '">' + c.w.article + "</span><span>" + esc(c.w.noun) + "</span></span>") + "</span></span></button>").join("");
  renderMDots(); renderStars(); show("memory");
  say([C("mem-lesen")]);
  return true;
}

/* Insel-Runde (Neon round 3, idea 5): on an island where she has won 6 or more of its stickers, a play button starts a round with
   those sticker words: Lesen (read the word, tap its sticker), Test (der, die or das) or Memory (sticker and written word). Only
   stickers she has won, so every word is one she has heard Mila say. They don't count as school words in her progress. */
const STK_SYL = Object.fromEntries(("Tan-nen-baum Stern Schlit-ten Nuss-kna-cker Ker-ze Glo-cke Zu-cker-stan-ge Schnee-flo-cke Ge-schenk Ren-tier " +
  "Plätz-chen Leb-ku-chen-haus Weih-nachts-mann Schnee-mann En-gel Eis-bär Müt-ze Ku-gel Man-da-ri-ne Schau-kel-pferd Leb-ku-chen-herz " +
  "Kür-bis Geist Be-sen Kes-sel Fle-der-maus He-xe Spin-ne La-ter-ne Bon-bon Spin-nen-netz Mons-ter Ske-lett " +
  "Wal Del-fin See-stern Fisch Schild-krö-te Qual-le Krab-be Mö-we Rob-be See-pferd-chen Schiff Wal-ross " +
  "Dra-che Zau-ber-stab Pilz Fuchs Fee Eu-le Prin-zes-sin Kut-sche Ein-horn Schloss Glüh-würm-chen Zau-ber-buch " +
  "Trak-tor Hahn E-sel Kuh En-te Zie-ge Scheu-ne Schwein Pferd Schaf Kü-ken Huhn " +
  "As-tro-naut Pla-net Mond Ko-met Ra-ke-te Son-ne Er-de Stern-schnup-pe U-fo Te-le-skop A-li-en Mond-au-to " +
  "Vul-kan Kno-chen Di-no-sau-ri-er Flug-sau-ri-er Höh-le Pal-me Fuß-spur Li-bel-le Ei Fos-sil Nest Mam-mut " +
  "Lö-we Af-fe E-le-fant Pa-pa-gei Gi-raf-fe Schlan-ge Ga-zel-le Ko-kos-nuss Ze-bra Nas-horn Nil-pferd Kro-ko-dil").split(" ").map(x => [x.replace(/-/g, ""), x.split("-")]));
const stkSyl = (id) => { const i = stickerInfo(id); return (i && STK_SYL[i.noun]) || [i ? i.noun : id]; };
const stkWord = (id) => { const i = stickerInfo(id); return i ? { id: "stk-" + id, stk: id, article: i.art, noun: i.noun, pic: "img/stk-" + id + ".webp" } : null; };
const IR_MIN = 6;
let irKind = null;   // the Insel-Runde game she is in, so "again" plays it again
function islandWords(isl) {
  const t = isl && isl.set && themedSets().find(x => x.id === isl.set); if (!t) return [];
  return t.ids.filter(id => state.progress.stickers.includes(id)).map(stkWord).filter(Boolean);
}
function irStart(kind) {
  const ws = islandWords(islandById(curIsland)); $("irPick").hidden = true;
  if (ws.length < IR_MIN) return;
  irKind = kind;
  if (kind === "quiz") return startQuiz(shuffle(ws).slice(0, 8));
  if (kind === "mem") return startMemory2(shuffle(ws).slice(0, 6));
  // Lesen: short words first (up to three syllables), longer ones only to fill the round
  const short = ws.filter(w => stkSyl(w.stk).length <= 3), list = short.length >= 4 ? short : ws;
  startRd("lies", list);
}
$("irBtn").addEventListener("click", () => { pop(); $("irPick").hidden = false; say([C("ir-intro")]); });
$("irPick").addEventListener("click", (e) => {
  const b = e.target.closest("[data-ir]");
  if (b) { pop(); irStart(b.dataset.ir); } else if (e.target === $("irPick") || e.target.closest(".irx")) $("irPick").hidden = true;
});

/* ---------- Wort-Kombis (Neon round 3, idea 3): two words she knows snap into one, and the LAST word picks der, die or das.
   Only real compounds whose two parts are both words she knows; the new word shows as its emoji (no picture needed). ---------- */
const WK_LIST = [
  ["sonnenblume", "sonne", "blume", "die", "Sonnenblume", "🌻"], ["tintenfisch", "tinte", "fisch", "der", "Tintenfisch", "🐙"],
  ["spiegelei", "spiegel", "ei", "das", "Spiegelei", "🍳"], ["blumentopf", "blume", "topf", "der", "Blumentopf", "🪴"],
  ["mondauto", "mond", "auto", "das", "Mondauto", "", "img/stk-weltraum-mondauto.webp"], ["sonnenhut", "sonne", "hut", "der", "Sonnenhut", "👒"],
  ["haustuer", "haus", "tuer", "die", "Haustür", "🚪"], ["handschuh", "hand", "schuh", "der", "Handschuh", "🧤"],
  ["sonnenbrille", "sonne", "brille", "die", "Sonnenbrille", "🕶️"], ["apfelkuchen", "apfel", "kuchen", "der", "Apfelkuchen", "🥧"],
  ["handtasche", "hand", "tasche", "die", "Handtasche", "👜"], ["teeloeffel", "tee", "loeffel", "der", "Teelöffel", "🥄"],
  ["milchflasche", "milch", "flasche", "die", "Milchflasche", "🍼"]
];
let WK = null;
// both parts must be words she knows (and has heard), and the first part's article differs from the new word's where we can
function wkPool() {
  return WK_LIST.map(([id, a, b, art, noun, emoji, pic]) => ({ id, a: findWord(a), b: findWord(b), art, noun, emoji, pic }))
    .filter(k => k.a && k.b && isKnown(k.a.id) && isKnown(k.b.id) && W(k.a).key && W(k.b).key);
}
const wkOpen = () => wkPool().length >= 4;
function startWk() {
  const pool = wkPool(); if (pool.length < 4) return;
  const tricky = shuffle(pool.filter(k => k.a.article !== k.art)), same = shuffle(pool.filter(k => k.a.article === k.art));
  const list = shuffle([...tricky.slice(0, 4), ...same].slice(0, 6));
  stopAudio(); WK = { list, i: 0, res: {}, earned: 0, phase: "" };
  renderStars(); show("wkScreen"); wkNext(true);
}
const wkCard = (w) => '<span class="wkpic">' + faceHTML(w) + '</span><span class="wkw"><span class="art ' + w.article + '">' + w.article + "</span> " + esc(w.noun) + "</span>";
function wkDots() { $("wkDots").innerHTML = WK.list.map((_, i) => '<span class="dot ' + (i in WK.res ? (WK.res[i] ? "ok" : "miss") : "") + (i === WK.i ? " now" : "") + '"></span>').join(""); }
function wkNext(first) {
  if (WK.i >= WK.list.length) return wkDone();
  const k = WK.list[WK.i], my = WK; WK.phase = "join";
  $("wkA").innerHTML = wkCard(k.a); $("wkB").innerHTML = wkCard(k.b);
  $("wkRow").className = "wkrow"; restart($("wkRow"), "enter");
  $("wkRes").hidden = true; $("wkArts").hidden = true; $("wkPlus").disabled = false;
  document.querySelectorAll("#wkArts .choice").forEach(b => { b.disabled = false; b.className = "choice orb " + b.dataset.a; });
  wkDots();
  say([...(first ? [C("wk-intro")] : []), W(k.a), W(k.b)]);
}
function wkJoin() {
  if (!WK || WK.phase !== "join") return;
  const k = WK.list[WK.i], my = WK; WK.phase = "art"; pop(); $("wkPlus").disabled = true;
  $("wkRow").classList.add("join");
  const head = k.noun.slice(0, k.noun.length - k.b.noun.length), tail = k.noun.slice(head.length);
  $("wkRes").innerHTML = '<span class="wkbig">' + (k.pic ? '<img class="pic" src="' + k.pic + '" alt="">' : esc(k.emoji)) + '</span><span class="wkword"><span class="h">' + esc(head) + '</span><span class="t">' + esc(tail) + "</span></span>";
  sleep(450).then(() => {
    if (WK !== my) return;
    $("wkRes").hidden = false; restart($("wkRes"), "enter"); sparkle($("wkRes"), 10);
    $("wkArts").hidden = false; restart($("wkArts"), "enter");
    say([C("wk-n-" + k.id), ...(WK.i < 2 ? [C("wk-regel")] : [])]);
  });
}
function wkAnswer(a, btn) {
  if (!WK || WK.phase !== "art") return;
  const k = WK.list[WK.i], ok = a === k.art, my = WK;
  if (!(WK.i in WK.res)) WK.res[WK.i] = ok;
  if (!ok) {
    btn.disabled = true; boop(); retrigger(btn, "oops", 600);
    $("wkB").classList.add("hint"); setTimeout(() => $("wkB").classList.remove("hint"), 1600);
    say([C("wk-nein"), W(k.b)]);
    return;
  }
  WK.phase = "done"; chime(); btn.classList.add("right"); cheer(a, btn);
  if (WK.res[WK.i]) { WK.earned++; earnStar("wkStars"); }
  $("wkRes").classList.add(a); wkDots();
  say([C("wk-ja"), C("wk-w-" + k.id)]).then(() => sleep(700)).then(() => { if (WK === my) { $("wkRes").classList.remove(a); WK.i++; wkNext(false); } });
}
function wkDone() {
  const rows = WK.list.map((k, i) => ({ html: '<span class="tile wkt">' + (k.pic ? '<img class="pic" src="' + k.pic + '" alt="">' : esc(k.emoji)) + "</span>", mark: WK.res[i] ? "ok" : "miss" }));
  const earned = WK.earned, grew = markDay(); logDay("g");
  WK = null; lastActivity = "wk"; bumpPlayed("wk"); state.progress.lastPlayed = today(); saveProgress();
  fanfare(); showDone(earned, rows, stickersNow(), quizDue(), grew);
}
$("wkPlus").addEventListener("click", wkJoin);
$("wkRow").addEventListener("click", (e) => { if (e.target.closest(".wkcard")) wkJoin(); });
document.querySelectorAll("#wkArts .choice").forEach(b => b.addEventListener("click", () => wkAnswer(b.dataset.a, b)));
$("wkListen").addEventListener("click", () => { if (!WK) return; const k = WK.list[WK.i]; say(WK.phase === "join" ? [W(k.a), W(k.b)] : [C("wk-n-" + k.id), C("wk-regel")]); });
$("wkBtn").addEventListener("click", () => { pop(); startWk(); });

/* ---------- Echt oder Quatsch? (Neon round 3, idea 2): she reads a short sentence with no picture, taps Stimmt or Quatsch, and only
   then the word's card shows and Mila reads it. Every sentence uses one word she knows and an easy verb. ---------- */
const EQ_LIST = [
  ["fisch-schwimmt", "fisch", "Der Fisch schwimmt.", true], ["hund-bellt", "hund", "Der Hund bellt.", true], ["sonne-scheint", "sonne", "Die Sonne scheint.", true],
  ["ente-schwimmt", "ente", "Die Ente schwimmt.", true], ["auto-faehrt", "auto", "Das Auto fährt.", true], ["ball-rollt", "ball", "Der Ball rollt.", true],
  ["milch-weiss", "milch", "Die Milch ist weiß.", true], ["banane-gelb", "banane", "Die Banane ist gelb.", true],
  ["tisch-schwimmt", "tisch", "Der Tisch schwimmt.", false], ["tasse-bellt", "tasse", "Die Tasse bellt.", false], ["hut-singt", "hut", "Der Hut singt.", false],
  ["tomate-blau", "tomate", "Die Tomate ist blau.", false], ["teller-tanzt", "teller", "Der Teller tanzt.", false], ["stuhl-lacht", "stuhl", "Der Stuhl lacht.", false],
  ["sofa-fliegt", "sofa", "Das Sofa fliegt.", false], ["loeffel-schlaeft", "loeffel", "Der Löffel schläft.", false]
];
let EQ = null;
const eqPool = () => EQ_LIST.map(([id, wid, txt, ok]) => ({ id, w: findWord(wid), txt, ok })).filter(q => q.w && isKnown(q.w.id));
const eqOpen = () => { const p = eqPool(); return p.filter(q => q.ok).length >= 3 && p.filter(q => !q.ok).length >= 3; };
function startEq() {
  if (!eqOpen()) return;
  const p = eqPool(), list = shuffle([...shuffle(p.filter(q => q.ok)).slice(0, 3), ...shuffle(p.filter(q => !q.ok)).slice(0, 3)]);
  stopAudio(); EQ = { list, i: 0, res: {}, earned: 0, phase: "" };
  renderStars(); show("eqScreen"); eqNext(true);
}
function eqDots() { $("eqDots").innerHTML = EQ.list.map((_, i) => '<span class="dot ' + (i in EQ.res ? (EQ.res[i] ? "ok" : "miss") : "") + (i === EQ.i ? " now" : "") + '"></span>').join(""); }
// the sentence as she reads it: the article in its colour, the rest plain
const eqHTML = (q) => esc(q.txt).replace(/^(Der|Die|Das) /, (m, a) => '<span class="art ' + a.toLowerCase() + '">' + a + "</span> ");
function eqNext(first) {
  if (EQ.i >= EQ.list.length) return eqDone();
  const q = EQ.list[EQ.i]; EQ.phase = "read"; EQ.asked = 0;
  $("eqSent").innerHTML = eqHTML(q); $("eqSent").className = "eqsent"; restart($("eqSent"), "enter");
  $("eqCard").hidden = true; $("eqCard").innerHTML = "";
  document.querySelectorAll("#eqBtns button").forEach(b => { b.disabled = false; b.classList.remove("right", "oops"); });
  eqDots();
  if (first) say([C("eq-intro")]);
}
function eqAnswer(yes, btn) {
  if (!EQ || EQ.phase !== "read") return;
  const q = EQ.list[EQ.i], ok = yes === q.ok, my = EQ;
  if (!ok) { EQ.res[EQ.i] = false; boop(); btn.disabled = true; retrigger(btn, "oops", 600); eqDots(); say([C("eq-nein"), C("eq-s-" + q.id)]); return; }
  if (!(EQ.i in EQ.res)) { EQ.res[EQ.i] = true; EQ.earned++; earnStar("eqStars"); }
  EQ.phase = "done"; chime(); btn.classList.add("right"); sparkle(btn, 10);
  $("eqSent").classList.add(q.ok ? "echt" : "quatsch");
  $("eqCard").innerHTML = '<span class="eqpic' + (q.ok ? "" : " silly") + '">' + faceHTML(q.w) + '</span><span class="wkw"><span class="art ' + q.w.article + '">' + q.w.article + "</span> " + esc(q.w.noun) + "</span>";
  $("eqCard").hidden = false; restart($("eqCard"), "enter"); eqDots();
  say([C(q.ok ? "eq-echt" : "eq-quatsch"), C("eq-s-" + q.id)]).then(() => sleep(800)).then(() => { if (EQ === my) { EQ.i++; eqNext(false); } });
}
function eqDone() {
  const rows = EQ.list.map((q, i) => ({ w: q.w, mark: EQ.res[i] ? "ok" : "miss" }));
  const earned = EQ.earned, grew = markDay(); logDay("g");
  EQ = null; lastActivity = "eq"; bumpPlayed("eq"); state.progress.lastPlayed = today(); saveProgress();
  fanfare(); showDone(earned, rows, stickersNow(), quizDue(), grew);
}
$("eqYes").addEventListener("click", () => eqAnswer(true, $("eqYes")));
$("eqNo").addEventListener("click", () => eqAnswer(false, $("eqNo")));
// Mila only reads the sentence for her after she has tried (or when she asks twice)
$("eqListen").addEventListener("click", () => { if (!EQ) return; const q = EQ.list[EQ.i]; EQ.asked = (EQ.asked || 0) + 1; say(EQ.phase === "read" && EQ.asked < 2 ? [C("eq-lies")] : [C("eq-s-" + q.id)]); });
$("eqBtn").addEventListener("click", () => { pop(); startEq(); });

/* Glitzer stickers: once a set is complete, its stickers can turn gold. A Glitzer comes on the same 30-star track when there is
   no sticker left to win, for a quiz with no mistakes, and as the thank-you for a friend's wish (Wunsch-Auftrag). */
function isGlitzer(id) { return (state.progress.glitzer || []).includes(id); }
function glitzerUp(pref) {
  const got = state.progress.stickers, g = state.progress.glitzer || (state.progress.glitzer = []);
  const done = allSets().filter(t => t.ids.every(id => got.includes(id))).flatMap(t => t.ids);
  const cand = (pref && pref.length ? pref : done).filter(id => got.includes(id) && !g.includes(id));
  if (!cand.length) return null;
  const id = pick(cand); g.push(id); return id;
}
function glitzerToast(id) {
  document.querySelector(".stoast")?.remove();
  const t = document.createElement("div");
  t.className = "stoast glitzer"; t.innerHTML = '<img src="img/stk-' + id + '.webp" alt=""><span>Glitzer!</span>';
  document.body.appendChild(t);
  chime(); setTimeout(() => sparkle(t, 18), 350); say([C("gl-neu"), stickerSay(id)]);
  setTimeout(() => t.remove(), 3000);
}
// a friend's wish: three stickers with the same article, from this island or the tray
function questFor(isl) {
  const here = islandData(isl.id).s, tray = new Set(trayIds());
  const mine = state.progress.stickers.concat(ownedWelt()).filter(id => here[id] || tray.has(id));
  const arts = ARTS.filter(a => mine.filter(id => (stickerInfo(id) || {}).art === a).length >= 3);
  return arts.length ? pick(arts) : null;
}

/* Ich lese selbst: a story she has seen before, without Mila reading. Dots sit under the vowels (one dot, one syllable);
   tapping a word with its article says it, tapping Mila reads the page. */
function sylDots(el) {
  if (!el) return;
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
  while (tw.nextNode()) nodes.push(tw.currentNode);
  for (const n of nodes) {
    const t = n.nodeValue; if (!/[aeiouäöüy]/i.test(t)) continue;
    // each word in its own unbreakable span: lines break only at spaces, never inside a word
    const dots = (w) => w.split(/(qu|ie|ei|ai|au|eu|äu|aa|ee|oo|[aeiouäöüy])/i).map((p, k) => k % 2 && !/^qu$/i.test(p) ? '<span class="sk">' + esc(p) + "</span>" : esc(p)).join("");
    const f = document.createElement("span"); f.className = "sylw";
    f.innerHTML = t.split(/(\s+)/).map((w, k) => k % 2 || !w ? esc(w) : '<span class="syw">' + dots(w) + "</span>").join("");
    n.replaceWith(f);
  }
}
$("sSelf").addEventListener("click", () => {
  if (!ST) return;
  pop(); stopAudio(); ST.self = !ST.self; $("sSelf").classList.toggle("on", ST.self); $("sSelf").setAttribute("aria-pressed", String(ST.self));
  showPage();
  if (ST.self) say([C("st-selbst")]);
});
$("stext").addEventListener("click", (e) => {
  if (!ST || !ST.self) return;
  const nb = e.target.closest(".nb"); if (!nb) return;
  const noun = nb.textContent.trim().split(/\s+/).slice(1).join(" ").replace(/[^A-Za-zÄÖÜäöüß-]/g, "");
  const w = findWord(norm(noun));
  if (w && W(w).key) { nb.classList.add("hi"); setTimeout(() => nb.classList.remove("hi"), 700); say([W(w)]); }
});

/* Mein Buch in her own voice: after Mila reads a page she can record herself (the mic, tap again to stop). Her pages are kept
   on this device (IndexedDB "derdiedas.mybook"); opening the book from the shelf plays her voice instead of Mila's. */
let mbDb = null, mbAudio = null;
function mbOpen() {
  if (mbDb) return mbDb;
  mbDb = new Promise((res, rej) => {
    try { const r = indexedDB.open("derdiedas.mybook", 1); r.onupgradeneeded = () => r.result.createObjectStore("pages", { keyPath: "k" }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }
    catch (e) { rej(e); }
  }).catch(() => null);
  return mbDb;
}
async function mbGet(k) {
  const db = await mbOpen(); if (!db) return null;
  return new Promise(res => { try { const r = db.transaction("pages").objectStore("pages").get(k); r.onsuccess = () => res(r.result ? r.result.blob : null); r.onerror = () => res(null); } catch (e) { res(null); } });
}
async function mbPut(k, blob) {
  const db = await mbOpen(); if (!db) return;
  return new Promise(res => { try { const tx = db.transaction("pages", "readwrite"); tx.objectStore("pages").put({ k, blob, d: today() }); tx.oncomplete = () => res(); tx.onerror = () => res(); } catch (e) { res(); } });
}
function mbPlay(blob) {
  return new Promise(res => {
    try {
      if (mbAudio) mbAudio.pause();
      const a = mbAudio = new Audio(URL.createObjectURL(blob)), end = () => { clearTimeout(t); res(); };
      const t = setTimeout(end, 15000); a.onended = end; a.onerror = end; a.play().catch(end);
    } catch (e) { res(); }
  });
}
const mbKey = () => MB.h + "|" + MB.list.map(t => t.o.id).join(",") + "|" + MB.d + "#" + MB.i;
async function mbRecord() {
  if (!MB || MB.step !== "read") return;
  if (MB.rec) { if (MB.stopRec) MB.stopRec(); return; }
  const my = MB, key = mbKey(), btn = $("mbMic");
  MB.rec = true; stopAudio(); btn.classList.add("rec"); tone([880], "sine", .08);
  try {
    audioMode("play-and-record");
    const tr = micStream && micStream.getAudioTracks()[0];
    if (!tr || tr.readyState === "ended") micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [], rec = new MediaRecorder(micStream);
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise(r => rec.onstop = r);
    rec.start(); my.stopRec = () => { try { if (rec.state !== "inactive") rec.stop(); } catch (e) {} };
    setTimeout(my.stopRec, 9000);
    await done; releaseMic();
    const blob = new Blob(chunks, { type: rec.mimeType || "audio/mp4" });
    btn.classList.remove("rec");
    if (blob.size > 800) { await mbPut(key, blob); chime(); sparkle(btn, 12); await mbPlay(blob); if (MB === my) await say([C("mb-toll")]); }
  } catch (e) { micStat.err = "Mein Buch: " + ((e && e.message) || e); releaseMic(); btn.classList.remove("rec"); }
  my.rec = false; my.stopRec = null;
}
$("mbMic").addEventListener("click", () => { pop(); mbRecord(); });

/* Save backup: everything she has (progress, settings, word lists) as one JSON text, to download or copy, and to paste back. */
function backupJSON() { return JSON.stringify({ app: "derdiedas", v: 1, saved: new Date().toISOString(), words: state.words, bank: state.bank, settings: state.settings, progress: state.progress }); }

/* ---------- this week's list (data/words.json) and stories (data/stories.json) ---------- */
// Claude updates these files when you send a photo of the school list; a newer version replaces the word list once.
let dataApplied = false;
async function applyDataFiles() {
  if (dataApplied || !state.wordsLoaded) return;
  dataApplied = true;
  try {
    const r = await fetch("data/stories.json", { cache: "no-cache" });
    if (r.ok) { const d = await r.json(); if (Array.isArray(d.stories) && d.stories.length) state.stories = d.stories; }
  } catch {}
  try {
    const r = await fetch("data/words.json", { cache: "no-cache" });
    if (r.ok) {
      const d = await r.json();
      if (Number(d.version) > (Number(state.settings.listVersion) || 0) && Array.isArray(d.words) && d.words.length) {
        const old = state.words;
        state.words = normalizeWords(d.words);
        // "replace": this list is the only focus now, so earlier words are dropped instead of kept for review.
        if (d.replace) state.bank = []; else archiveWords(old);
        state.settings.listVersion = Number(d.version);
        state.sample = false;
        await saveWords();
      }
    }
  } catch {}
  registerClips();
  if (!busy()) renderHome();
  // opened from the iPad app's "Print word cards" button
  if (/^#print/.test(location.hash)) { const pairs = location.hash === "#print-pairs"; history.replaceState(null, "", location.pathname); openPrint(pairs); }
}

/* ---------- grown-ups panel ---------- */
let grownOpen = false, gateOk = false, addArt = "der", armed = "";
function openGrown() { grownOpen = true; gateOk = false; armed = ""; $("grown").hidden = false; renderGrown(); }
function closeGrown() { grownOpen = false; $("grown").hidden = true; renderHome(); }
function renderGate() {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), ans = a * b;
  const opts = shuffle([ans, ans + a, ans - b]);
  $("sheet").innerHTML =
    '<header><h2>Grown-ups only</h2><button class="btn" data-act="close">Back</button></header>' +
    '<div class="gate"><p>Tap the answer to open the word list.</p><div class="q">' + a + " × " + b + ' = ?</div><div class="opts">' +
    opts.map(o => '<button class="btn" data-act="gate" data-v="' + o + '" data-ok="' + (o === ans ? 1 : 0) + '">' + o + "</button>").join("") +
    "</div></div>";
}
function wordRow(w, reason) {
  const p = prog(w.id), q = p.q;
  return '<li class="row"><span class="e">' + (picSrc(w) || w.emoji ? faceHTML(w) : "·") + '</span><span class="chip ' + w.article + '">' + w.article +
    '</span><span class="n">' + esc(w.noun) + (reason ? '<span class="flag">practise</span>' : "") +
    (reason ? "<small>" + esc(reason) + "</small>" : "") + "</span>" +
    '<span class="stat"><span class="pips" title="Progress">' + Array.from({ length: MASTERED }, (_, i) => '<span class="pip' + (p.box > i ? " on" : "") + '"></span>').join("") + "</span>" +
    "<span>" + (q ? "quiz " + q.r + "/" + (q.r + q.w) : "no quiz yet") + (p.said ? " · said ✓" + p.said : "") + (p.mix ? " · wrong picks: " + esc(mixText(p)) : "") + "</span></span>" +
    '<button class="mini" data-act="hear" data-id="' + esc(w.id) + '" aria-label="Hear ' + esc(w.article + " " + w.noun) + '"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 5 6 9H3v6h3l5 4V5z"/></svg></button>' +
    '<button class="mini" data-act="del" data-id="' + esc(w.id) + '" aria-label="Remove ' + esc(w.noun) + '">✕</button></li>';
}
// the grown-ups' tabs; the last one opened is remembered on this device
const GROWN_TABS = [["week", "This week"], ["words", "Words"], ["sounds", "Sounds"], ["settings", "Settings"], ["help", "Help"]];
let grownTab = (() => { try { const t = localStorage.getItem("derdiedas.grownTab"); return GROWN_TABS.some(x => x[0] === t) ? t : "week"; } catch (e) { return "week"; } })();
function renderGrown() {
  if (!gateOk) return renderGate();
  const modeNote = state.mode === "online"
    ? "Words and progress are saved online, so this list is the same on every device that opens this page. You can also send Claude a photo of the school list and ask it to update this list."
    : state.mode === "local" ? "Words and progress are saved on this device only. Use the same device and the same browser each time." : "Connecting…";
  const weak = allWords().map(w => ({ w, r: needsPractice(w) })).filter(x => x.r);
  const mastered = state.words.filter(w => prog(w.id).box >= MASTERED).length;
  // Five tabs instead of one long page; every tab is built (the controls keep their ids), only the chosen one shows.
  const tab = (id, html) => '<div class="gtab" data-tab="' + id + '"' + (grownTab === id ? "" : " hidden") + ">" + html + "</div>";
  const met = Object.entries(state.progress.met || {}).sort((a, b) => b[1].localeCompare(a[1]));
  const waiting = [...NEW_WORDS].filter(id => !isKnown(id)).map(findWord).filter(Boolean);
  $("sheet").innerHTML =
    '<header><h2>Grown-ups</h2><button class="btn primary" data-act="close">Done</button></header>' +
    '<nav class="gtabs" role="tablist">' + GROWN_TABS.map(([id, name]) => '<button role="tab" data-act="gtab" data-tab="' + id + '" aria-selected="' + (grownTab === id) + '">' + name + "</button>").join("") + "</nav>" +
    tab("week",
    weeklyReport() +
    readingReport() +
    soundReport() +
    '<section><h3>Needs practice (' + weak.length + ')</h3>' +
      (weak.length ? '<ul class="list">' + weak.map(x => wordRow(x.w, x.r)).join("") + "</ul>" +
      '<div class="settings" style="margin-top:10px"><button class="btn primary" data-act="drill">Practise these now</button></div>' +
      '<p class="small" style="margin-top:8px">These words come first in her next practice rounds. “Wrong picks” shows which circle she tapped instead, so you know what gets mixed up.</p>'
      : '<p class="small">Nothing flagged yet. Every ' + (Number(state.settings.quizEvery) || 2) + ' practice rounds the pink quiz button gets a “!”: the quiz shows only the picture, no hints, one try per word. Missed words show up here and go back into practice.</p>') + "</section>" +
    '<section><h3>Progress</h3><div class="stats">' +
    "<div><b>" + state.progress.stars + "</b>stars</div><div><b>" + state.progress.stickers.length + " / " + ALL_STICKERS().length + "</b>stickers</div><div><b>" + Math.max(0, state.progress.points - (state.progress.pointsUsed || 0)) + " / " + perSticker() + "</b>stars to next sticker</div>" +
    "<div><b>" + state.progress.sessions + "</b>practice rounds</div><div><b>" + state.progress.quizzes + "</b>quizzes</div>" +
    "<div><b>" + mastered + " / " + state.words.length + "</b>words starred</div><div><b>" + esc(state.progress.lastPlayed || "–") + "</b>last played</div></div>" +
    "</div></section>") +
    tab("words",
    '<p class="note">' + esc(modeNote) + (state.dbError ? "<br><strong>" + esc(state.dbError) + "</strong>" : "") + "</p>" +
    '<p class="note hot"><b>New school words each week:</b> send Claude a photo of the list. It adds the words with pictures, recordings and a new story, and the app picks them up automatically.</p>' +
    (state.sample ? '<p class="note">These are example words. Tap <b>Start a new list</b> below and paste the words from school.</p>' : "") +
    '<section><h3>All words (' + state.words.length + ')</h3>' +
    (state.words.length ? '<ul class="list">' + state.words.map(w => wordRow(w, "")).join("") + "</ul>" : '<p class="small">No words yet. Add some below.</p>') +
    '<p class="small" style="margin-top:8px">Yellow dots count her right answers in a row for each word, in every game (the first answer to a word in each round counts). After ' + MASTERED + ' in a row the word is learned: it gets a star on the home screen and stops repeating, and comes back for a quick check after 4 days, then 7, 14 and 30. A mistake starts the count again. You can change the number under Progress.</p></section>' +
    (state.bank.length ? '<section><h3>Older words (' + state.bank.length + ')</h3><ul class="list">' + state.bank.map(w => wordRow(w, "")).join("").replace(/data-act="del"/g, 'data-act="delbank"') + '</ul><p class="small" style="margin-top:8px">Words from earlier weeks. Up to ' + REVIEW_SLOTS + ' come back in every practice round: the ones she missed first, the ones she knows only now and then.</p></section>' : "") +
    '<section><h3>New words (' + met.length + " met, " + waiting.length + " still to come)</h3>" +
      '<p class="small">Picture words that are not from her school lists come slowly: Mila shows one on a “Neue Wörter!” card first, at most ' + newPerDay() + " a day, and only then is it used in the games.</p>" +
      (met.length ? '<p style="margin-top:8px">' + met.map(([id]) => { const w = findWord(id); return w ? '<span class="chip ' + w.article + '" style="display:inline-block;padding:2px 10px;margin:2px">' + w.article + " " + esc(w.noun) + "</span>" : ""; }).join(" ") + "</p>" : "") +
      (waiting.length ? '<p class="small" style="margin-top:6px">Still to come: ' + waiting.map(w => esc(w.noun)).join(", ") + ".</p>" : "") + "</section>" +
    '<section><h3>Add a word</h3><div class="addrow">' +
    '<div class="seg" role="group" aria-label="Article">' + ARTS.map(a => '<button data-act="art" data-a="' + a + '" aria-pressed="' + (a === addArt) + '">' + a + "</button>").join("") + "</div>" +
    '<input type="text" id="addNoun" placeholder="Hund" autocomplete="off" autocapitalize="words" spellcheck="false">' +
    '<input type="text" id="addEmoji" placeholder="🐶" autocomplete="off" aria-label="Picture (emoji)">' +
    '<button class="btn primary" data-act="add">Add</button></div>' +
    '<p class="small" style="margin-top:6px">New words show their emoji until Claude makes a picture and a recording for them.</p></section>' +
    '<section><h3>Paste a list</h3><textarea id="bulk" placeholder="der Hund 🐶&#10;die Katze&#10;das Haus 🏠"></textarea>' +
    '<div class="addrow" style="margin-top:8px"><button class="btn primary" data-act="bulk">Add these words</button>' +
    '<button class="btn danger' + (armed === "newlist" ? " armed" : "") + '" data-act="newlist">' + (armed === "newlist" ? "Tap again: replace the whole list" : "Start a new list") + "</button></div>" +
    '<p class="small" style="margin-top:6px">One word per line: article, word and an optional emoji. <b>Start a new list</b> replaces all words with the ones in the box (stars, stickers and progress are kept).</p>' +
    '<p class="msg" id="msg"></p></section>' +
    '<section><h3>Print word cards</h3><p class="small">Cards with the picture, the coloured circle and the word, for Memory or snap at the table. Cut along the dashed lines.</p>' +
    '<div class="settings" style="margin-top:10px"><button class="btn" data-act="print" data-pairs="0">One card per word</button><button class="btn" data-act="print" data-pairs="1">Memory set (pairs)</button></div></section>') +
    tab("sounds", voiceSection()) +
    tab("settings",
    '<section><h3>Rounds</h3><div class="settings">' +
      '<label for="lenSel">Words per round</label><select id="lenSel">' +
      [5, 6, 8, 10, 12].map(n => '<option value="' + n + '"' + (Number(state.settings.sessionLength) === n ? " selected" : "") + ">" + n + "</option>").join("") +
      '</select>' +
      '<label for="quizSel">Quiz after</label><select id="quizSel">' +
      [1, 2, 3, 4].map(n => '<option value="' + n + '"' + ((Number(state.settings.quizEvery) || 2) === n ? " selected" : "") + ">" + n + " round" + (n > 1 ? "s" : "") + "</option>").join("") +
      '</select>' +
      '<label for="stkSel">Sticker every</label><select id="stkSel">' +
      [15, 20, 30, 40, 50].map(n => '<option value="' + n + '"' + (perSticker() === n ? " selected" : "") + ">" + n + " stars</option>").join("") +
      '</select>' +
    "</div></section>" +
    '<section><h3>Learning</h3><div class="settings">' +
      '<label for="learnSel">A word is learned after</label><select id="learnSel">' +
      [3, 4, 5].map(n => '<option value="' + n + '"' + (MASTERED === n ? " selected" : "") + ">" + n + " right answers in a row</option>").join("") +
      '</select>' +
      '<label for="firstSel">Say the answer first</label><select id="firstSel">' +
      '<option value="smart"' + (state.settings.sayFirst === "smart" ? " selected" : "") + '>Only while a word is new, then just the word (she picks der, die or das)</option>' +
      '<option value="always"' + (state.settings.sayFirst === "always" ? " selected" : "") + '>Always</option>' +
      '<option value="new"' + (state.settings.sayFirst === "new" ? " selected" : "") + '>Only for new words, then she remembers it herself</option>' +
      '</select>' +
      '<label for="newSel">New picture words a day</label><select id="newSel">' + [2, 4, 6].map(n => '<option value="' + n + '"' + (newPerDay() === n ? " selected" : "") + ">" + n + "</option>").join("") + "</select>" +
      '<label for="focusSel">This week\'s focus (the middle game on Mila\'s path)</label><select id="focusSel">' +
      [["", "Mila picks (Silben, Silben-Bau, Anlaute, Lies das Wort, Wo hörst du?)"], ["sil", "Silben"], ["bau", "Silben-Bau"], ["lies", "Lies das Wort"], ["anl", "Anlaute"], ["laut", "Wo hörst du?"], ["write", "Schreiben"], ["sent", "Sätze"], ["sch", "Sch-Lok"], ["echo", "Echo"]].map(([v, n]) => '<option value="' + v + '"' + ((state.settings.focus || "") === v ? " selected" : "") + ">" + n + "</option>").join("") +
      '</select>' +
      '<label for="warmSel">Colour warm-up before practice</label><select id="warmSel"><option value="on"' + (state.settings.warmup === true ? " selected" : "") + '>On (6 quick taps on blue/red/yellow)</option><option value="off"' + (state.settings.warmup !== true ? " selected" : "") + '>Off</option>' +
      '</select>' +
    "</div></section>" +
    '<section><h3>Speaking</h3><div class="settings">' +
      '<label for="recSel">Speaking</label><select id="recSel"><option value="on"' + (state.settings.record !== false ? " selected" : "") + '>On: she speaks, gets feedback, hears herself</option><option value="off"' + (state.settings.record === false ? " selected" : "") + '>Off</option>' +
      '</select>' +
      '<label for="mustSel">Must speak before next word</label><select id="mustSel"><option value="on"' + (state.settings.mustSpeak !== false ? " selected" : "") + '>Yes</option><option value="off"' + (state.settings.mustSpeak === false ? " selected" : "") + '>No</option>' +
      '</select>' +
    "</div></section>" +
    '<section><h3>Save a backup</h3><p class="small">Keeps her stars, stickers, books and progress safe. Download the file (or copy the text) and keep it. To bring it back, paste it below.</p><div class="settings" style="margin-top:10px">' +
      '<button class="btn" data-act="export">Download backup</button><button class="btn" data-act="copybk">Copy backup</button>' +
      '<textarea id="impBox" rows="3" placeholder="Paste a backup here"></textarea>' +
      '<button class="btn' + (armed === "import" ? " armed" : "") + '" data-act="import">' + (armed === "import" ? "Tap again: replace her progress with this backup" : "Load backup") + "</button></div>" +
      '<h3 style="margin-top:16px">Saved copies on this device</h3><p class="small">A copy of her progress is kept every day she plays (the last 7 days). Tap one to bring it back.</p><div class="settings" style="margin-top:10px">' +
      (snapGet().map((sn, i) => { let p = null; try { p = JSON.parse(sn.j).progress || {}; } catch { p = {}; }
        const learnedN = Object.values(p.words || {}).filter(x => (x && x.box || 0) >= MASTERED).length;
        const label = sn.d + ": " + (p.stars || 0) + " stars, " + (p.stickers || []).length + " stickers, " + learnedN + " words learned";
        return '<button class="btn' + (armed === "snap" + i ? " armed" : "") + '" data-act="snap" data-i="' + i + '">' + (armed === "snap" + i ? "Tap again: go back to " + esc(sn.d) : esc(label)) + "</button>"; }).reverse().join("") || '<p class="small">None yet.</p>') +
      "</div></section>" +
    '<section class="danger-zone"><h3>Start over</h3><p class="small">Clears her stars, stickers and progress on this device. The word lists stay.</p><div class="settings" style="margin-top:10px">' +
      '<button class="btn danger' + (armed === "reset" ? " armed" : "") + '" data-act="reset">' + (armed === "reset" ? "Tap again: clear stars, stickers and progress" : "Reset progress") + "</button></div>" + "</section>") +
    tab("help",
    '<section><h3>The home screen</h3><p><b>Heute mit Mila</b> is the path at the top: three stones for today, then a treasure chest. Stone 1 is a word game, stone 2 is a reading or sound game (Mila picks it, or set <i>This week\'s focus</i> in Settings), stone 3 is a story or Satz &amp; Bild. Tap the glowing stone to play it; after each game the <b>Weiter</b> button takes her to the next stone. The chest gives three leaves for Mila\'s tree.</p>' +
    '<p style="margin-top:6px">Below are three doors: <b>Wörter</b> (der, die, das games), <b>Lesen</b> (Silben, Satz &amp; Bild, Schreiben, Sätze, sound games under <i>Laute hören</i>) and <b>Welt</b> (stories, garden, Laden, map, Christmas). A dot on a door means something inside is waiting. Every finished game also gives Mila a leaf; tap Mila to open her tree and feed them to her.</p></section>' +
    '<section><h3>Hand signs &amp; circle friends</h3><p>The voice is Mila, the teacher from her school book: tap her face to hear a word again. The three circle friends are called DER (blue), DIE (red) and DAS (yellow), the same colours as at school. A practice round can start with a short colour warm-up: Mila says der, die or das and she taps the matching circle (off unless you switch it on below). Show her once: she makes the sign while saying the word out loud. <b>der</b> = fist ✊, <b>die</b> = one finger pointing up ☝️, <b>das</b> = flat hand ✋. The peace sign ✌️ pops up when she gets one right. If her teacher uses different signs, follow the teacher.</p></section>' +
    '<section><h3>New school words each week</h3><p>Send Claude a photo of the school list. It adds the words with pictures, recordings and a new story, and the app picks them up by itself.</p></section>');
  const nounIn = $("addNoun"), emoIn = $("addEmoji");
  nounIn.addEventListener("input", () => { if (!emoIn.dataset.touched) emoIn.value = guessEmoji(nounIn.value); });
  emoIn.addEventListener("input", () => { emoIn.dataset.touched = emoIn.value ? "1" : ""; });
  nounIn.addEventListener("keydown", (e) => { if (e.key === "Enter") addOne(); });
  $("lenSel").addEventListener("change", (e) => { state.settings.sessionLength = Number(e.target.value); saveWords(); });
  $("warmSel").addEventListener("change", (e) => { state.settings.warmup = e.target.value === "on"; saveWords(); });
  $("mustSel").addEventListener("change", (e) => { state.settings.mustSpeak = e.target.value === "on"; saveWords(); });
  $("recSel").addEventListener("change", (e) => { state.settings.record = e.target.value === "on"; saveWords(); });
  $("stkSel").addEventListener("change", (e) => { state.settings.perSticker = Number(e.target.value); saveWords(); });
  $("quizSel").addEventListener("change", (e) => { state.settings.quizEvery = Number(e.target.value); saveWords(); });
  $("learnSel").addEventListener("change", (e) => { state.settings.learnAfter = Number(e.target.value); syncLearn(); saveWords(); const y = $("grown").scrollTop; renderGrown(); $("grown").scrollTop = y; renderHome(); });
  $("voiceSel")?.addEventListener("change", (e) => { try { localStorage.setItem(LS_VOICE, e.target.value); } catch {} pickVoice(); say("der Hund"); });
  $("firstSel").addEventListener("change", (e) => { state.settings.sayFirst = e.target.value; saveWords(); });
  $("newSel").addEventListener("change", (e) => { state.settings.newPerDay = Number(e.target.value); saveWords(); });
  $("focusSel").addEventListener("change", (e) => {
    state.settings.focus = e.target.value || null; saveWords();
    const t = state.progress.today; if (t && t.d === today() && !t.done[1]) { t.s[1] = todayFocus(); saveProgress(); renderToday(); }
  });
}
function voiceSection() {
  const de = germanVoices();
  const fix = "On the iPad: Settings → Accessibility → Spoken Content → Voices → German. Download a voice (Anna sounds natural), then reload this page.";
  let body = '<p>The built-in words and all praise use a recorded voice (Mila). Words you add yourself use the iPad’s German voice until Claude records them.</p>';
  if (!hasTTS) body += '<p class="note">This browser cannot speak added words. Open the page in Safari on the iPad.</p>';
  else if (!de.length) body += '<p class="note hot"><strong>No German iPad voice found' + (voiceStatus === "unknown" ? " yet" : "") + ".</strong> Added words would be read in English. " + esc(fix) + "</p>";
  else body += '<div class="settings" style="margin-top:10px"><label for="voiceSel">iPad voice for added words</label><select id="voiceSel">' +
      de.map(v => '<option value="' + esc(v.voiceURI) + '"' + (deVoice && v.voiceURI === deVoice.voiceURI ? " selected" : "") + ">" + esc(v.name + " (" + v.lang + ")") + "</option>").join("") +
      '</select></div>';
  body += '<p class="small" style="margin-top:8px">Recorded voice check (version ' + AUDIO_V + "): " + clipStat.ok + " clips loaded" +
    (clipStat.el ? ", " + clipStat.el + " played directly" : "") + (clipStat.fail ? ", " + clipStat.fail + " failed" : "") +
    (soundStat.fresh ? ", sound restarted " + soundStat.fresh + "× (last: " + esc(soundStat.why) + ")" : "") +
    (clipStat.err ? '<br><span style="word-break:break-all">Last problem: ' + esc(clipStat.err) + "</span>" : "") + "</p>";
  body += '<p class="small" style="margin-top:4px">Microphone check: ' +
    (navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? "microphone available" : "<b>no microphone access in this app</b>") +
    ", recorder " + (typeof MediaRecorder !== "undefined" ? "yes" : "no") + ", word check " + (SR ? "yes" : "no") +
    (micBroken ? ", <b>switched off after an error</b>" : "") + (state.settings.record === false ? ", <b>Speaking is set to Off</b>" : "") +
    (micStat.tries ? "<br>Last recording: " + esc(micStat.last || "none") : "") +
    (micStat.err ? '<br><span style="word-break:break-all">Last problem: ' + esc(micStat.err) + "</span>" : "") + "</p>";
  const sc = state.progress.schCal;
  body += '<p class="small" style="margin-top:4px">Sch-Meter (Sch-Lok): ' + (sc ? "tuned to her voice on " + esc(sc.t) + " (her Schhh around " + Math.round(sc.sch.cen) + " Hz, her Sss around " + Math.round(sc.s.cen) + " Hz" + (schCalFresh() ? "" : ", due again") + ")" : "not tuned yet, so it uses textbook values") +
    '. She tunes it with a short warm-up before the train leaves, every ' + SCH_DAYS + " days.</p>";
  const pl = state.progress.phonLog || [];
  body += '<p class="small" style="margin-top:4px">Aussprache-Helfer (hears which sound she made, in the Sch-Lok): ' +
    '<span id="phonStat">' + phonStatText() + "</span>" +
    (pl.length ? "<br>Her last words (score above 0 = a real Schhh): " + pl.slice(-10).map(x => esc(x.w) + " " + x.m).join(", ") : "") + "</p>";
  setTimeout(vbRender, 0);
  return '<section><h3>Her voice book</h3><p class="small">The last words she said in the Sch-Lok, the Ch-Zoo and Echo, kept on this iPad only. Play one and mark it ✓ if she said it right or ✗ if not: your marks teach the Aussprache-Helfer where right ends for her voice.</p><div id="vbList"></div></section>' +
  '<section><h3>Voice</h3>' + body +
    '<div class="settings" style="margin-top:10px"><button class="btn" data-act="testclip">Test recorded voice</button>' +
    (hasTTS ? '<button class="btn" data-act="testvoice">Test iPad voice</button>' : "") +
    (state.progress.schCal ? '<button class="btn" data-act="schretune">Tune the Sch-Meter again</button>' : "") +
    '<button class="btn" data-act="phon">' + (state.settings.phon ? "Switch the Aussprache-Helfer off" : "Switch the Aussprache-Helfer on") + "</button></div></section>";
}
// The grown-ups' voice report: for each sound she is working on, how often the Aussprache-Helfer heard it right in the last
// 7 days (from progress.phonLog, judged by her current line), with a bar, and a way to the clips in the voice book.
const SOUND_OF = (id) => ST_WORDS.includes(id) ? "St" : SP_WORDS.includes(id) ? "Sp" : ZOO.katze.includes(id) ? "ich" : ZOO.drache.includes(id) ? "ach" : ZOO.fuchs.includes(id) ? "chs" : PHON_IPA[id] ? "Sch" : null;
// Reading & sounds: which first sounds and syllables she finds easy or hard (progress.phon / progress.sil = { key: [right, wrong] })
function readingReport() {
  const sort = m => Object.entries(m || {}).filter(([, r]) => r[0] + r[1] >= 2);
  const up = k => k.charAt(0).toUpperCase() + k.slice(1);
  const strong = (m) => sort(m).filter(([, r]) => r[0] >= 3 && r[0] >= r[1] * 3).sort((a, b) => b[1][0] - a[1][0]).slice(0, 8).map(([k]) => k);
  const tricky = (m) => sort(m).filter(([, r]) => r[1] > 0 && r[1] * 2 >= r[0]).sort((a, b) => (b[1][1] - b[1][0]) - (a[1][1] - a[1][0])).slice(0, 8).map(([k]) => k);
  const ph = state.progress.phon, sy = state.progress.sil, rw = state.progress.read, nounOf = (id) => (findWord(id) || { noun: id }).noun;
  const row = (label, keys, cls) => keys.length ? '<p style="margin-top:6px"><b>' + label + ':</b> ' + keys.map(k => '<span class="chip ' + cls + '" style="display:inline-block;padding:2px 10px;margin:2px">' + esc(up(k)) + "</span>").join("") + "</p>" : "";
  const body = row("Sounds she knows", strong(ph), "das") + row("Sounds still tricky", tricky(ph), "die") + row("Syllables she reads well", strong(sy), "das") + row("Syllables still tricky", tricky(sy), "die") +
    row("Words she reads well", strong(rw).map(nounOf), "das") + row("Words still tricky to read", tricky(rw).map(nounOf), "die");
  const f = todayFocus(), fname = { sil: "Silben", anl: "Anlaute", laut: "Wo hörst du?", write: "Schreiben", sent: "Sätze", sch: "Sch-Lok", echo: "Echo", bau: "Silben-Bau", lies: "Lies das Wort" }[f] || f;
  return '<section><h3>Reading &amp; sounds</h3>' + (body || '<p class="small">Nothing yet. This fills in as she plays Silben, Anlaute, Wo hörst du? and Lautdetektiv.</p>') +
    '<p class="small" style="margin-top:8px">Today\'s game on Mila\'s path: <b>' + fname + '</b>' + (state.settings.focus ? " (set by you in Settings)" : " (Mila picks; tricky syllables come up more often)") + ".</p></section>";
}
function soundReport() {
  const since = addDays(today(), -6), line = phonLine(), rows = {};
  for (const x of state.progress.phonLog || []) {
    if (!x.d || x.d < since) continue;
    const k = SOUND_OF(x.w); if (!k) continue;
    const r = rows[k] = rows[k] || { ok: 0, n: 0, miss: {} };
    r.n++; if (x.m >= line) r.ok++; else r.miss[x.w] = (r.miss[x.w] || 0) + 1;
  }
  const order = ["Sch", "St", "Sp", "ich", "ach", "chs"].filter(k => rows[k]);
  if (!order.length) return '<section><h3>Her sounds this week</h3><p class="small">' + (state.settings.phon ? "No words checked this week yet. They show up here after she speaks in the Sch-Lok, the Ch-Zoo or Echo." : "Switch on the Aussprache-Helfer (Sounds tab) to see which sounds she says right.") + "</p></section>";
  return '<section><h3>Her sounds this week</h3><div class="sndrep">' + order.map(k => {
    const r = rows[k], pc = Math.round(r.ok / r.n * 100), miss = Object.entries(r.miss).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([w]) => { const f = findWord(w); return esc(f ? f.noun : w); });
    return '<div class="sndrow"><b>' + k + '</b><span class="sndbar"><i style="width:' + pc + '%"></i></span><span>' + r.ok + " of " + r.n + " right</span>" + (miss.length ? '<span class="small">still tricky: ' + miss.join(", ") + "</span>" : "") + "</div>";
  }).join("") + '</div><p class="small" style="margin-top:8px">Judged by the line set in her voice book (now ' + line + '). <button class="btn" data-act="gtab" data-tab="sounds">Listen to her words</button></p></section>';
}
// The grown-ups' weekly summary: last 7 days from the daily log.
function weeklyReport() {
  const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  const log = state.progress.log || {};
  const rows = days.map(d => ({ d, ...(log[d] || { st: 0, r: 0, q: 0, g: 0, s: 0 }) }));
  const sum = (k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
  const played = rows.filter(r => r.st || r.r || r.q || r.g).length;
  const max = Math.max(4, ...rows.map(r => r.st || 0));
  const wd = (d) => new Date(d + "T12:00").toLocaleDateString("en-GB", { weekday: "short" });
  const all = allWords(), known = all.filter(w => (prog(w.id).box || 0) >= MASTERED).length;
  const weak = all.filter(w => needsPractice(w)).slice(0, 8);
  const bars = rows.map(r => '<div class="wk-col"><div class="wk-bar" style="height:' + Math.round((r.st || 0) / max * 100) + '%" data-v="' + (r.st || 0) + ' ★"></div><span>' + (r.d === today() ? "Today" : wd(r.d)) + "</span></div>").join("");
  return '<section class="report"><h3>This week</h3>' +
    '<div class="stats wk-stats"><div><b>' + played + ' / 7</b>days played</div><div><b>' + sum("st") + '</b>stars</div><div><b>' + sum("r") + '</b>practice rounds</div><div><b>' + sum("q") + '</b>quizzes</div><div><b>' + sum("g") + '</b>games &amp; stories</div><div><b>' + sum("s") + '</b>words said right</div></div>' +
    '<div class="wk-chart" role="img" aria-label="Stars per day, last 7 days: ' + rows.map(r => wd(r.d) + " " + (r.st || 0)).join(", ") + '"><div class="wk-title">Stars per day</div><div class="wk-plot">' + bars + "</div></div>" +
    '<p style="margin-top:12px"><b>' + known + " of " + all.length + "</b> words known well." +
    (weak.length ? " Still tricky: " + weak.map(w => '<span class="chip ' + w.article + '" style="display:inline-block;padding:2px 10px;margin:2px">' + w.article + " " + esc(w.noun) + "</span>").join(" ") : " Nothing tricky right now.") + "</p>" + lettersReport() + "</section>";
}
function flash(text, err) { const m = $("msg"); if (m) { m.textContent = text; m.className = "msg" + (err ? " err" : ""); } }
function parseLines(text) {
  const out = [], bad = [];
  for (const raw of text.split(/\n+/)) {
    const line = raw.trim(); if (!line) continue;
    const [main, sent] = line.split("|");
    const m = main.trim().match(/^(der|die|das)\s+([A-Za-zÄÖÜäöüß-]+)\s*(.*)$/i);
    if (!m) { bad.push(line); continue; }
    const w = { article: m[1].toLowerCase(), noun: capNoun(m[2]), emoji: m[3].trim() || guessEmoji(m[2]) };
    if (sent && sent.trim()) w.s = sent.trim();
    out.push(w);
  }
  return { out, bad };
}
async function commitWords(msg) {
  state.words = normalizeWords(state.words);
  renderGrown();
  const ok = await saveWords();
  flash(ok ? msg : "Couldn't save. Check the connection and try again.", !ok);
}
function addOne() {
  const noun = ($("addNoun").value || "").trim();
  if (!/^[A-Za-zÄÖÜäöüß-]+$/.test(noun)) { flash("Type one word, like Hund.", true); return; }
  const w = { id: norm(noun), noun: capNoun(noun), article: addArt, emoji: ($("addEmoji").value || "").trim() || guessEmoji(noun) };
  const i = state.words.findIndex(x => x.id === w.id);
  if (i >= 0) state.words[i] = w; else state.words.push(w);
  state.sample = false;
  commitWords("Added " + w.article + " " + w.noun + ".");
}
$("sheet").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act;
  if (act !== "newlist" && act !== "reset" && act !== "import" && act !== "snap") armed = "";
  if (act === "close") return closeGrown();
  if (act === "gate") { if (b.dataset.ok === "1") { gateOk = true; renderGrown(); } else renderGate(); return; }
  if (act === "art") { addArt = b.dataset.a; document.querySelectorAll(".seg button").forEach(x => x.setAttribute("aria-pressed", x.dataset.a === addArt)); return; }
  if (act === "add") return addOne();
  if (act === "drill") { const ws = allWords().filter(w => needsPractice(w)); closeGrown(); if (ws.length) startSession(ws); return; }
  if (act === "print") { openPrint(b.dataset.pairs === "1"); return; }
  if (act === "phon") { state.settings.phon = !state.settings.phon; saveWords(); if (state.settings.phon) phonStart(); const y = $("grown").scrollTop; renderGrown(); $("grown").scrollTop = y; return; }
  if (act === "gtab") { grownTab = b.dataset.tab; try { localStorage.setItem("derdiedas.grownTab", grownTab); } catch (e) {}
    for (const x of document.querySelectorAll("#sheet .gtab")) x.hidden = x.dataset.tab !== grownTab;
    for (const x of document.querySelectorAll("#sheet .gtabs button")) x.setAttribute("aria-selected", String(x.dataset.tab === grownTab));
    $("grown").scrollTop = 0; return; }
  if (act === "schretune") { delete state.progress.schCal; saveProgress(); b.remove(); return; }
  if (act === "testclip") { say([C("p-super"), { key: "w-hund", text: "der Hund" }]); return; }
  if (act === "testvoice") { say("der Hund, die Katze, das Haus"); return; }
  if (act === "hear") { const w = state.words.find(x => x.id === b.dataset.id); if (w) say([W(w)]); return; }
  if (act === "delbank") { state.bank = state.bank.filter(x => x.id !== b.dataset.id); return commitWords("Removed."); }
  if (act === "del") { state.words = state.words.filter(x => x.id !== b.dataset.id); return commitWords("Removed."); }
  if (act === "bulk" || act === "newlist") {
    const { out, bad } = parseLines($("bulk").value || "");
    if (!out.length) { renderGrown(); flash("Nothing to add. Write lines like: der Hund", true); return; }
    if (act === "newlist" && armed !== "newlist") { const keep = $("bulk").value; armed = "newlist"; renderGrown(); $("bulk").value = keep; return; }
    armed = "";
    if (act === "newlist") { const old = state.words; state.words = []; for (const w of out) state.words.push(w); archiveWords(old); state.words = []; }
    for (const w of out) { const i = state.words.findIndex(x => x.id === norm(w.noun)); if (i >= 0) state.words.splice(i, 1); state.words.push(w); }
    state.sample = false;
    await commitWords((act === "newlist" ? "New list: " : "Added ") + out.length + " words." + (bad.length ? " Skipped: " + bad.join(", ") : ""));
    return;
  }
  if (act === "export" || act === "copybk") {
    const j = backupJSON();
    if (act === "copybk") { try { await navigator.clipboard.writeText(j); flash("Backup copied. Paste it into a note or a message to yourself."); } catch (err) { flash("Could not copy here. Use Download backup.", true); } return; }
    try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([j], { type: "application/json" })); a.download = "derdiedas-backup-" + today() + ".json"; document.body.appendChild(a); a.click(); a.remove(); flash("Backup downloaded."); }
    catch (err) { flash("Could not download here. Use Copy backup.", true); }
    return;
  }
  if (act === "import") {
    const txt = ($("impBox").value || "").trim(); let d = null;
    try { d = JSON.parse(txt); } catch (err) {}
    if (!d || typeof d !== "object" || !d.progress || typeof d.progress !== "object") { armed = ""; flash("That is not a backup from this app.", true); return; }
    if (armed !== "import") { armed = "import"; renderGrown(); $("impBox").value = txt; return; }
    armed = "";
    allowShrink = true;
    state.progress = normalizeProgress(d.progress);
    if (d.settings && typeof d.settings === "object") { state.settings = { ...state.settings, ...d.settings }; fixPace(); syncLearn(); }
    if (Array.isArray(d.words) && d.words.length) state.words = normalizeWords(d.words);
    if (Array.isArray(d.bank)) state.bank = normalizeWords(d.bank);
    await saveProgress(); await saveWords(); allowShrink = false; renderGrown(); renderHome(); flash("Backup loaded.");
    return;
  }
  if (act === "snap") {
    const sn = snapGet()[Number(b.dataset.i)]; if (!sn) return;
    if (armed !== "snap" + b.dataset.i) { armed = "snap" + b.dataset.i; renderGrown(); return; }
    armed = ""; let d = null; try { d = JSON.parse(sn.j); } catch {}
    if (!d || !d.progress) { flash("That copy could not be read.", true); return; }
    allowShrink = true;
    state.progress = normalizeProgress(d.progress);
    if (d.settings && typeof d.settings === "object") { state.settings = { ...state.settings, ...d.settings }; fixPace(); syncLearn(); }
    if (Array.isArray(d.words) && d.words.length) state.words = normalizeWords(d.words);
    if (Array.isArray(d.bank)) state.bank = normalizeWords(d.bank);
    await saveProgress(); await saveWords(); allowShrink = false; renderGrown(); renderHome(); flash("Progress from " + sn.d + " is back.");
    return;
  }
  if (act === "reset") {
    if (armed !== "reset") { armed = "reset"; renderGrown(); return; }
    armed = ""; snapKeep(saveJSON()); state.progress = blankProgress(); allowShrink = true; await saveProgress(); allowShrink = false; renderGrown(); return;
  }
});
$("gearBtn").addEventListener("click", openGrown);
$("voiceWarn").addEventListener("click", openGrown);

/* ---------- boot ---------- */
if (hasTTS) {
  pickVoice();
  try { speechSynthesis.addEventListener("voiceschanged", pickVoice); } catch {}
  waitForVoices(3000).then(pickVoice);
}
renderHome();
(async () => {
  let db = null;
  try { db = window.claude && window.claude.use ? await window.claude.use("db") : null; } catch { db = null; }
  if (!db) { state.mode = "local"; await restoreNative(); loadLocal(); renderHome(); applyDataFiles(); if (grownOpen) renderGrown(); return; }
  state.db = db; state.mode = "online"; storedWeight = 0;   // online the cloud copy counts, not an old copy on this device
  const onErr = (e) => { state.dbError = "Online storage stopped responding. Reload the page."; console.warn(e); if (grownOpen) renderGrown(); };
  db.doc("lists/current").onSnapshot((snap) => {
    const d = snap.exists ? snap.data() : null;
    state.words = normalizeWords(d && d.words);
    state.bank = normalizeWords(d && d.bank);
    state.sample = !!(d && d.sample);
    state.settings = { ...state.settings, ...((d && d.settings) || {}) }; fixPace(); syncLearn();
    state.wordsLoaded = true;
    applyDataFiles();
    if (!busy()) renderHome();
    if (grownOpen && !document.activeElement?.matches?.("input,textarea,select")) renderGrown();
  }, onErr);
  db.doc("progress/main").onSnapshot((snap) => {
    if (progSaving || busy() || snap.metadata.hasPendingWrites) return;
    state.progress = normalizeProgress(snap.exists ? snap.data() : null); state.progressLoaded = true; peakWeight = progressWeight(state.progress);
    renderHome();
    if (grownOpen && !document.activeElement?.matches?.("input,textarea,select")) renderGrown();
  }, onErr);
})();
})();
