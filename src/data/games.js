// What the games use at each level: 0 = ages 3–5 ... 5 = 16–18, 6 and 7 = Civil Service
import { em } from './lessons.js';
import { rnd, one } from './reviewer.js';
const P = s => s.trim().split('\n').map(l => l.split('|')), pic = (e, n) => [em(e, n, 44), n];
const law = P(`RA 6713|Code of Conduct
RA 3019|Anti-Graft Act
RA 11032|Cutting red tape
RA 9003|Solid waste
RA 8749|Clean Air Act
RA 10173|Data privacy
Senate|24 members
President|6-year term
Article III|Bill of Rights
COA|Checks public funds
COMELEC|Runs elections
CSC|Government personnel`), wordsCS = P(`meticulous|very careful
scarce|hard to find
candid|honest
expedite|speed up
obsolete|no longer used
ample|more than enough
reluctant|unwilling
concise|brief and clear
alleviate|make less severe
ambiguous|unclear
diligent|hardworking
unanimous|agreed by all`);
export const PAIRS = [
  [['🐶', 'dog'], ['🐱', 'cat'], ['🍎', 'apple'], ['🌙', 'moon'], ['⚽', 'ball'], ['🐟', 'fish'], ['🌈', 'rainbow'], ['🚌', 'bus'], ['🦁', 'lion'], ['🥕', 'carrot']].map(([e, n]) => [em(e, n, 52), em(e, n, 52)]),
  [['🐸', 'frog'], ['🐝', 'bee'], ['🌳', 'tree'], ['🚗', 'car'], ['🌞', 'sun'], ['🐷', 'pig'], ['🎩', 'hat'], ['🥚', 'egg'], ['🔑', 'key'], ['🦆', 'duck']].map(([e, n]) => pic(e, n)),
  P(`3 × 4|12\n6 × 7|42\n8 × 5|40\n9 × 3|27\n7 × 7|49\n8 × 8|64\nchild|children\nfoot|feet\nmouse|mice\ngo|went\neat|ate\nsee|saw`),
  P(`1/2|50%\n1/4|25%\n3/4|75%\n1/5|20%\n1/10|10%\n2/5|40%\nheart|pumps blood\nlungs|take in oxygen\nbrain|controls the body\nJupiter|largest planet\nMercury|nearest the Sun\nstomach|breaks down food`),
  P(`nucleus|holds DNA\nmembrane|controls entry\nmitochondria|release energy\nproton|positive charge\nelectron|negative charge\n5²|25\n√81|9\n2³|8\n−3 × −4|12\nsimile|uses like or as\nmetaphor|says one thing is another\nmagma|melted rock underground`),
  P(`pH 7|neutral\nribosome|makes proteins\ncodon|three RNA bases\ncatalyst|speeds a reaction\nmedian|middle value\nmode|most common value\nsin 30°|1/2\ntan 45°|1\nclaim|main point argued\nplagiarism|using work without credit\nbias|one-sided view\nnewton|unit of force`),
  [...law, ...wordsCS], [...law, ...wordsCS]];
const W = s => s.split(', ').map(x => x.split(':'));
const HARD = W('accommodate:make room for, separate:keep apart, maintenance:keeping things in good order, calendar:shows the days, receive:get something, committee:a group that decides, privilege:a special right, occurrence:something that happens, necessary:needed, government:runs a country, schedule:a plan of times, professional:skilled at a job');
export const WORDS = [
  [['cat', '🐱'], ['dog', '🐶'], ['sun', '☀️'], ['pig', '🐷'], ['bus', '🚌'], ['egg', '🥚'], ['cow', '🐮'], ['hat', '🎩']],
  [['fish', '🐟'], ['frog', '🐸'], ['tree', '🌳'], ['moon', '🌙'], ['duck', '🦆'], ['star', '⭐'], ['ball', '⚽'], ['book', '📖']],
  [['apple', '🍎'], ['house', '🏠'], ['snake', '🐍'], ['train', '🚂'], ['banana', '🍌'], ['tiger', '🐯'], ['cloud', '☁️'], ['pencil', '✏️']],
  W('planet:goes around a star, energy:makes things happen, circuit:a path for electricity, fraction:part of a whole, vapour:water as a gas, muscle:pulls on a bone, synonym:a word with a similar meaning, decimal:a number with a point'),
  W('nucleus:holds the DNA, mitochondria:release energy from food, equation:has an equals sign, metaphor:says one thing is another, earthquake:the ground shakes, chromosome:carries genes, probability:how likely something is, paragraph:sentences on one point'),
  W('hypothesis:an idea to test, equilibrium:a balance, photosynthesis:how plants make food, argument:a claim with reasons, quadratic:has x squared, biodiversity:the variety of life, plagiarism:using work without credit, acceleration:change in velocity'),
  HARD, HARD];
// Balloon game: returns { ask, yes: right answer, no: three wrong answers }
const math = (q, a) => { const no = new Set; while (no.size < 3) { const w = a + rnd(-4, 6); if (w >= 0 && w !== a) no.add(w); } return { ask: q, yes: a + '', no: [...no].map(String) }; };
const L = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], pickNo = (all, a) => all.filter(x => x !== a).sort(() => Math.random() - .5).slice(0, 3);
export const BALLOON = [
  () => { if (rnd(0, 1)) { const a = one(L); return { ask: `Pop the letter ${a}`, yes: a, no: pickNo(L, a) }; } const n = rnd(1, 10); return { ask: `Pop the number ${n}`, yes: n + '', no: pickNo([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(String), n + '') }; },
  () => { const a = rnd(1, 9), b = rnd(1, 9); return math(`${a} + ${b}`, a + b); },
  () => { const a = rnd(2, 9), b = rnd(2, 9); return math(`${a} × ${b}`, a * b); },
  () => { if (rnd(0, 1)) { const b = rnd(2, 9), q = rnd(2, 12); return math(`${b * q} ÷ ${b}`, q); } const p = one([10, 20, 25, 50]), n = one([20, 40, 60, 80, 100, 200]); return math(`${p}% of ${n}`, p * n / 100); }];
