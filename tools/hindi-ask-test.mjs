// Questions in Hindi and Hinglish, and the English question each must be read as:  node tools/hindi-ask-test.mjs
// Also: English questions must be left alone, and Hindi names must be found by search.
import { pathToFileURL } from "url";
import fs from "fs";
const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
globalThis.fetch = async (u) => { const p = root + String(u).replace(/^\.\.\//, ""); return fs.existsSync(p) ? { ok: true, json: async () => JSON.parse(fs.readFileSync(p, "utf8")) } : { ok: false, status: 404, json: async () => ({}) }; };
const load = (f) => import(pathToFileURL(root + "engine/js/" + f));
const { loadGraph } = await load("data.js"), { AskEngine } = await load("ask.js"), { HindiAsk } = await load("hindiask.js");
const graph = await loadGraph(), hi = new HindiAsk(graph);
const fests = JSON.parse(fs.readFileSync(root + "data/festivals.json", "utf8")), list = fests.festivals || fests;
const year = { ready: true, events: () => (Array.isArray(list) ? list : Object.values(list)).filter((x) => x?.name).map((fest) => ({ fest, date: new Date() })) };
const CASES = `राम के पिता कौन थे? | Who are the parents of Rāma?
Ram ke pita kaun the | Who are the parents of Rāma?
raam ki patni ka naam kya hai | consorts of Rāma
रावण को किसने मारा? | Who slew Rāvaṇa?
Ravan ko kisne mara | Who slew Rāvaṇa?
Ravan ka vadh kisne kiya? | Who slew Rāvaṇa?
Krishna ne kisko mara | Whom did Kṛṣṇa slay?
कृष्ण ने किसका वध किया? | Whom did Kṛṣṇa slay?
Shiv ke putra kaun hain | Who are the children of Śiva?
शिव के कितने पुत्र हैं | How many children of Śiva
Arjun ke bhai | siblings of Arjuna
Hanuman aur Bhim ka kya rishta hai | How is Hanumān connected to Bhīma?
हनुमान और भीम कैसे जुड़े हैं? | How is Hanumān connected to Bhīma?
Hanuman kiske putra hain | Who are the parents of Hanumān?
Arjun ke guru kaun the | Who taught Arjuna?
Karna aur Arjun ki tulna | Compare Karṇa and Arjuna
कर्ण और अर्जुन की तुलना करें | Compare Karṇa and Arjuna
Ram aur Hanuman kahan mile | Where did Rāma and Hanumān meet?
Pandav kaun hain | Who are the Pāṇḍavas?
पांडव कौन हैं? | Who are the Pāṇḍavas?
dhan ki devi kaun hai | Who is the goddess of wealth?
धन की देवी कौन हैं? | Who is the goddess of wealth?
Lanka ka raja kaun tha | Who is the king of lanka?
Sita ka jivan | Life of Sītā
सीता का जीवन | Life of Sītā
Ganesh ka janm kaise hua | How was Gaṇeśa born?
गणेश का जन्म कैसे हुआ? | How was Gaṇeśa born?
Vishnu ke avatar | avatars of Viṣṇu
aaj ki tithi kya hai | What is today's tithi?
आज की तिथि क्या है? | What is today's tithi?
agla tyohar kab hai | What is the next festival?
अगला उत्सव कौन सा है? | What is the next festival?
diwali kab hai | When is Diwali?
दिवाली कब है | When is Diwali?
agli ekadashi kab hai | When is the next Ekadashi?
mera nakshatra kya hai | What is my birth star?
सूर्योदय कब है | When is sunrise today?
shani aasman mein kahan hai | Where is Śani in the sky?
Draupadi ka swayamvar | When did Draupadī svayamvara
Draupadi kaun thi | Who is Draupadī?
द्रौपदी कौन थीं | Who is Draupadī?
14 lok dikhao | Show me the fourteen worlds
Mahabharat kisne likha | Who wrote Mahābhārata?
महाभारत किसने लिखी | Who wrote Mahābhārata?
Ram aur Krishna mein pehle kaun aaya | Who came first, Rāma or Kṛṣṇa?
Krishn ke kitne vivah hue | How many consorts of Kṛṣṇa
Karn ki mrityu kaise hui | Who slew Karṇa?
kuch bhi dikhao | Surprise me`.split("\n").map((l) => l.split(" | "));
let bad = 0; const fail = (...a) => { bad++; console.log("✗", ...a); };
for (const [q, want] of CASES) { const got = hi.looksHindi(q) ? hi.toEnglish(q, { year }) : "(taken for English)"; if (got !== want) fail(q, "\n    got ", got, "\n    want", want); }
for (const q of ["Who are Śiva's children?", "When did Arjuna win Draupadī?", "Family of Kṛṣṇa", "The dice game", "Compare Karṇa and Arjuna", "Who slew Rāvaṇa?", "Avatāras of Viṣṇu", "Surprise me", "When is Diwali?", "rama exile", "Where is Saturn in the sky?", "Kali", "life of sita", "Who is the goddess of wealth?"]) if (hi.looksHindi(q)) fail("English taken for Hindi:", q);
for (const [q, id] of [["राम", "rama"], ["कृष्ण", "krishna"], ["हनुमान", "hanuman"], ["गणेश", "ganesha"], ["शिव", "shiva"], ["काशी", "varanasi"], ["shiv", "shiva"], ["ganesh", "ganesha"], ["द्रौपदी", "draupadi"]]) { const r = graph.search(q)[0]?.id; if (r !== id) fail("search", q, "→", r, "not", id); }
// every answer must be a real one, and the follow-up must remember who was meant
const ask = new AskEngine(graph, { sky: () => ({ tithiIndex: 8, tithi: "Aṣṭamī", paksha: "Śukla", nakshatra: "purva-bhadrapada", illumination: 0.5, waxing: true, observance: null }) });
for (const [q] of CASES) { if (/tyohar|उत्सव|diwali|दिवाली|ekadashi|nakshatra|सूर्योदय|shani/.test(q)) continue; const a = ask.ask(q); if (a.kind === "none") fail("no answer:", q); }
ask.ask("Ram kaun the"); if (ask.ask("unke pita kaun the").subject !== "rama") fail("a follow-up about 'unke' lost who was meant");
console.log(bad ? `${bad} problem(s)` : `${CASES.length} questions read as they should be`); process.exit(bad ? 1 : 0);
