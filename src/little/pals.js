// The friends who greet, cheer and teach. Every lesson gets another friend and other words.
export const PALS = {
  benny: { n: 'Benny', k: 'bunny' }, twinky: { n: 'Twinky', k: 'owl' }, peony: { n: 'Peony', k: 'elephant' }, poppy: { n: 'Poppy', k: 'panda' }, rory: { n: 'Rory', k: 'lion' }, honey: { n: 'Honey', k: 'bear' },
  coco: { n: 'Coco', k: 'monkey' }, mimi: { n: 'Mimi', k: 'cat' }, dilly: { n: 'Dilly', k: 'duck' }, lulu: { n: 'Lulu', k: 'sheep' }, bibo: { n: 'Bibo', k: 'frog' }, dotty: { n: 'Dotty', k: 'dog' },
};
const TEAM = { 1: ['twinky', 'mimi', 'dotty', 'lulu'], 0: ['peony', 'bibo', 'benny', 'dilly'], 4: ['poppy', 'dilly', 'coco', 'mimi'], 5: ['rory', 'dotty', 'coco', 'bibo'], 3: ['honey', 'benny', 'lulu', 'twinky'], 2: ['coco', 'lulu', 'peony', 'poppy'], 6: ['rory', 'poppy', 'dilly', 'benny'] };
const JOB = { 1: ["I'm here to help you read.", "I love letters! Let's read together."], 0: ["I'm here to help you count.", "I love numbers! Let's count together."], 4: ["I'm here to show you colors and shapes.", "I love colors! Let's look together."], 5: ["I'm here to help you meet the animals.", "I love animals! Let's meet them together."], 3: ["I'm here to tell you a story.", "I love stories! Come sit with me."], 2: ["I'm here to show you the world.", "I love to explore! Let's go together."], 6: ["I'm here to show you flags and countries.", "I love to travel! Let's fly around the world."] };
const HI = [n => `Hello! I'm ${n}!`, n => `Hi there! My name is ${n}!`, n => `Boing, boing, boing! It's me, ${n}!`, n => `Peekaboo! I'm ${n}!`];
const START = ['Shall we start?', 'Are you ready? Here we go!', "Come on, let's jump in!", 'Ready, set, go!'];
const WELL = ['Well done! Our lesson is finished. Shall we practice?', "You listened so well! Now let's practice together.", "Wow, you learned something new! Let's try it now.", 'Great listening! Are you ready to practice?'];
const QUIZ = ["You are getting so good! It's quiz time!", 'Super practice! Shall we do the quiz?', "I think you're ready for the quiz. Let's go!", "Woohoo! Now let's play the quiz!"];
const PERFECT = ['Good job! You got a perfect score!', "Wow! A perfect score! You're a superstar!", 'Hooray! You got everything right!', 'Amazing! Perfect score! High five!'];
const GOOD = ["Good job! I'm so proud of you!", 'Well done! You tried so hard!', 'Hooray! You finished the whole lesson!', 'Great work! You are learning so much!'];
const at = (l, i) => l[((i % l.length) + l.length) % l.length];
export const pal = (s, turn) => at(TEAM[s], turn);
// A line spoken by a friend looks like "twinky|Hello!"
export const by = (p, t) => p + '|' + t, plainLine = t => t.replace(/^[a-z]+\|/, '');
export const hello = (s, turn) => { const p = pal(s, turn), v = turn + Math.floor(turn / 4); return [by(p, `${at(HI, v)(PALS[p].n)} ${at(JOB[s], v)}`), by(p, at(START, v + 1))]; };
const shift = i => i + Math.floor(i / 4); // So the same friend does not say the same words next time
export const wellDone = (p, i) => by(p, at(WELL, shift(i))), quizTime = (p, i) => by(p, at(QUIZ, shift(i))), cheer = (p, i, perfect) => by(p, at(perfect ? PERFECT : GOOD, shift(i)));
export const ASKHOME = ['What do you want to learn today?', 'What shall we play and learn today?', "I'm so happy to see you! What shall we do?", "Let's have fun together! Pick one.", 'Where shall we go today?'];
export const PLAYHI = [by('bibo', "Hello! I'm Bibo! I'm here to play with you. Pick a game!"), by('coco', "Hi! I'm Coco! Let's play and learn. Pick a game!"), by('dilly', "Quack, quack! I'm Dilly! Which game shall we play?")];
export const PLAYYAY = ['bibo', 'coco', 'dilly'].flatMap(p => [by(p, 'Hooray! You did it! That was so much fun!'), by(p, "Woohoo! You're a super player!")]);
export const MORE = [by('dotty', "Hello! I'm Dotty! I'm here to help you draw. Draw anything you like!"), by('mimi', "Hello! I'm Mimi! Look at all your stickers!"), by('mimi', "Hello! I'm Mimi! Finish a lesson to get your first sticker!"), by('rory', "Hello! I'm Rory! How old are you?")];
export const meet = Object.keys(PALS).map(p => by(p, { benny: "Hello! I'm Benny! I love to hop, hop, hop!", twinky: "Hello! I'm Twinky! I'm here to help you read.", peony: "Hello! I'm Peony! I'm here to help you count.", poppy: "Hello! I'm Poppy! I love all the colors!", rory: "Hello! I'm Rory! Listen to my big roar!", honey: "Hello! I'm Honey! I tell the best stories.", coco: "Hello! I'm Coco! I love to swing and play!", mimi: "Hello! I'm Mimi! I keep your stickers safe.", dilly: "Hello! I'm Dilly! Quack, quack! Let's splash!", lulu: "Hello! I'm Lulu! Feel my soft, soft wool.", bibo: "Hello! I'm Bibo! I can jump so high!", dotty: "Hello! I'm Dotty! I love to draw with you." }[p]));
export const title = l => l.story || l.tag === 'story' ? `Today's story is: ${l.t}!` : l.tag === 'letter' && l.t.startsWith('Letter') ? `Today we learn the ${l.t.replace('Letter', 'letter')}!` : l.t.startsWith('Number') ? `Today we learn the ${l.t.replace('Number', 'number')}!` : `Today's lesson is: ${l.t}${/[?!]$/.test(l.t) ? '' : '!'}`;
export const SINGHI = [by('twinky', "Hello! I'm Twinky! Let's sing together!"), by('coco', "Hello! I'm Coco! Pick a song and dance with me!")], STEPUP = ['Hooray! You finished all your lessons! You are ready for age four!', 'Hooray! You finished all your lessons! You are ready for age five!', 'Hooray! You finished everything, my love! You are ready for big kid lessons!'];
export const PALLINES = turns => [...new Set([0, 1, 2, 3, 4, 5, 6].flatMap(s => turns.flatMap(t => [...hello(s, t), ...(p => [wellDone(p, t), quizTime(p, t), cheer(p, t, 1), cheer(p, t, 0)])(pal(s, t))])).concat(PLAYHI, PLAYYAY, MORE, meet))];
// ---- The child's own name ----
import { NAMES } from './names.js';
export const nice = v => String(v || '').replace(/[^\p{L}\p{M}' .-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24);
const keyOf = n => nice(n).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), have = new Set(NAMES);
// Names with a recording are spoken. Two names, such as "Angel Mae", use the first one that is known
const spoken = n => { const k = keyOf(n); return have.has(k) ? k : k.split(/[ -]/).find(x => have.has(x)); };
export const helloName = n => { const k = spoken(n); return k ? `name|hello ${k}` : 'Hello, sweetheart!'; };
export const bravoName = n => { const k = spoken(n); return k ? `name|good job ${k}` : null; };
