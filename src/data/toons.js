// Cartoons for ages 3–5. A scene: { bg, cast: ["who:left%:move"], things: ["emoji:left%:top%:move:size"], pic, snd, by, line }
import { AGES, em } from './lessons.js';
const Z = AGES[0].sub, big = t => `<span class="lt">${t}</span>`;
const SOUND = {
  A: ['apple', '🍎', 'Bite the apple!', 'Crunch! Crunch!'], B: ['ball', '⚽', 'The ball bounces!', 'Boing! Boing! Boing!'], C: ['cat', '🐱', 'The cat says:', 'Meow! Meow! Meow!'], D: ['dog', '🐶', 'The dog barks:', 'Aw! Aw! Aw!'], E: ['egg', '🥚', 'The egg opens! Hello, little chick!', 'Tweet! Tweet!', '🐣'],
  F: ['fish', '🐟', 'The fish blows bubbles:', 'Blub! Blub! Blub!'], G: ['goat', '🐐', 'The goat says:', 'Meh! Meh! Meh!'], H: ['house', '🏠', 'Who is at the door?', 'Knock! Knock! Knock!'], I: ['ice cream', '🍦', 'Lick the ice cream!', 'Yum! Yum! Yum!'], J: ['juice', '🧃', 'Drink the juice!', 'Slurp! Slurp! Aah!'],
  K: ['key', '🔑', 'The key opens the door!', 'Click! Clack!'], L: ['lion', '🦁', 'The lion roars:', 'Roar! Roar!'], M: ['moon', '🌙', 'The moon says good night.', 'Shh! Shh!'], N: ['nose', '👃', 'My nose tickles!', 'Ah-choo!'], O: ['octopus', '🐙', 'The octopus waves its eight arms!', 'Swish! Swish!'],
  P: ['pig', '🐷', 'The pig says:', 'Oink! Oink! Oink!'], Q: ["queen's crown", '👑', 'The queen wears a crown!', 'Ta-da!'], R: ['rainbow', '🌈', 'Look at all the colours!', 'Wow! Wow!'], S: ['sun', '☀️', 'The sun is up! Good morning!', 'Tik-ti-la-ok!'], T: ['tiger', '🐯', 'The tiger growls:', 'Grr! Grr!'],
  U: ['umbrella', '☂️', 'Rain falls on my umbrella:', 'Pit! Pat! Pit! Pat!'], V: ['violin', '🎻', 'The violin sings:', 'La! La! La!'], W: ['watermelon', '🍉', 'Eat the watermelon!', 'Munch! Munch!'], X: ['X-ray', '🩻', 'The X-ray shows our bones!', 'Beep! Click!'], Y: ['yo-yo', '🪀', 'The yo-yo goes up and down!', 'Whee! Whee!'], Z: ['zebra', '🦓', 'The zebra runs:', 'Clip! Clop! Clip! Clop!'],
};
const MOVE = { ball: 'bounce', 'yo-yo': 'bounce', moon: 'float', sun: 'float', rainbow: 'float', fish: 'swim', octopus: 'swim', zebra: 'run' };
const letterScenes = ls => ls.flatMap(l => { const [w, e, s, snd, e2] = SOUND[l]; return [
  { bg: 'day', cast: ['pip:8:hop'], pic: big(l + l.toLowerCase()) + em(e, w, 96), by: 'pip', line: `${l}! ${l} is for ${w}.` },
  { bg: w === 'moon' ? 'night' : w === 'umbrella' ? 'rain' : w === 'fish' || w === 'octopus' ? 'sea' : 'day', cast: ['pip:6:'], things: [`${e2 || e}:60:42:${MOVE[w] || 'shake'}:150`], snd, by: 'pip', line: `${s} ${snd}` }]; });
[['A', 'B', 'C', 'D', 'E'], ['F', 'G', 'H', 'I', 'J'], ['K', 'L', 'M', 'N', 'O'], ['P', 'Q', 'R', 'S', 'T'], ['U', 'V', 'W', 'X', 'Y', 'Z']].forEach((ls, i) => { Z[1].ch[i].toon = letterScenes(ls); Z[1].ch[i].q.forEach(q => { const l = ls.find(l => q[0].includes(`letter ${l}`) || q[0].includes(`with ${l}`) || q[0].toLowerCase().startsWith(SOUND[l][0])) || (q[0].includes('small letter') && 'B') || 'C'; q.x = `${l} is for ${SOUND[l][0]}.`; }); });
// Animals and their sounds
const PET = [['🐶', 'dog', 'Aw! Aw! Aw!', 'A dog wags its tail when it is happy.'], ['🐱', 'cat', 'Meow! Meow!', 'A cat has soft paws and long whiskers.'], ['🐮', 'cow', 'Moo! Moo!', 'A cow eats grass and gives us milk.'], ['🐷', 'pig', 'Oink! Oink!', 'A pig loves to roll in the mud.'], ['🐔', 'chicken', 'Cluck! Cluck!', 'A hen lays eggs.'], ['🐟', 'fish', 'Blub! Blub!', 'A fish swims with its fins.'], ['🦆', 'duck', 'Quack! Quack!', 'A duck can swim and fly.'], ['🐑', 'sheep', 'Baa! Baa!', 'A sheep has warm, curly wool.']];
const pets = (names, extra) => names.flatMap(n => { const [e, w, snd, fact] = PET.find(p => p[1] === n), bg = n === 'fish' ? 'sea' : 'day', mv = n === 'fish' ? 'swim' : 'hop'; return [{ bg, cast: ['pip:6:'], things: [`${e}:60:40:${mv}:150`], by: 'pip', line: `This is a ${w}. ${extra ? fact : ''}` }, { bg, cast: ['pip:6:'], things: [`${e}:60:40:shake:160`], snd, by: 'pip', line: `The ${w} says: ${snd}` }]; });
Z[2].ch[1].toon = pets(['dog', 'cat', 'cow', 'pig', 'chicken', 'fish'], true); Z[2].ch[2].toon = pets(['cow', 'dog', 'cat', 'duck', 'sheep', 'pig'], false);
// Backgrounds that fit the topic
const BG = { 'Things that go': 'road', 'Day and night': 'night', 'Healthy habits': 'room', 'My body': 'room', Feelings: 'room' };
export const toonOf = x => {
  const hi = { bg: BG[x.t] === 'night' ? 'day' : BG[x.t] || 'day', cast: ['pip:38:hop'], by: 'pip', line: `Hi! I am Pip. Today we learn: ${x.t}!` };
  const bye = { bg: 'day', cast: ['pip:12:hop', 'toto:36:hop', 'mimi:58:hop', 'kiko:78:hop'], by: 'pip', snd: 'Hooray!', line: 'You did it! Now play the quiz!' };
  const mid = x.toon || x.v.map(([pic, line], i) => ({ bg: x.t === 'Day and night' ? ['day', 'night', 'night', 'night'][i] : x.t === 'Weather' ? ['day', 'rain', 'day', 'day', 'day', 'rain'][i] : BG[x.t] || 'day', cast: ['pip:5:'], pic, by: 'pip', line }));
  return x.story ? mid : [hi, ...mid, bye];
};
// ---------- Cartoon stories ----------
const S = (bg, cast, things, by, line, snd) => ({ bg, cast: cast ? cast.split(' ') : [], things: things ? things.split(' ') : [], by, line, snd });
const story = (t, toon, q) => ({ t, story: true, toon, f: em(toon[0].things[0]?.split(':')[0] || '🎬', t), s: [['The story', toon.map(s => s.line).join(' ')]], v: [[em(toon.find(s => s.things.length).things[0].split(':')[0], t, 130), t]], q: q.map(([ask, a, b, c, x]) => Object.assign([ask, a, b, c], { x })) });
const E = (e, n) => em(e, n);
Z.push({ n: 'Cartoons', c: '#6636b8', i: '', ch: [
  story('Pip shares the apples', [
    S('day', 'pip:10:walk', '🌳:62:22::190', '', 'One sunny day, Pip went for a walk.'), S('day', 'pip:10:hop', '🌳:62:22::190 🍎:58:30:drop:52 🍎:68:34:drop:52 🍎:77:30:drop:52', 'pip', 'Look! Red apples! One, two, three!'),
    S('day', 'pip:10: toto:72:walkr', '🍎:36:66::52 🍎:45:66::52 🍎:54:66::52', 'toto', 'Hello, Pip. I am so hungry.'), S('day', 'pip:10:hop toto:72:', '🍎:36:66::52 🍎:45:66::52 🍎:66:58:pop:52', 'pip', 'Here is one apple for you, Toto!'),
    S('day', 'pip:10: toto:72:hop', '🍎:36:66::52 🍎:45:66::52', 'toto', 'Thank you, Pip! You are kind.', 'Crunch! Crunch!'), S('day', 'pip:22:hop toto:58:hop', '❤️:47:22:float:70', '', 'Pip had two apples left, and one happy friend.')],
    [['What did Pip find?', E('🍎', 'apple'), E('🍌', 'banana'), E('🚗', 'car'), 'Pip found red apples.'], ['How many apples did Pip find?', '3', '1', '5', 'One, two, three!'], ['Who was hungry?', E('🐢', 'turtle'), E('🐱', 'cat'), E('🐟', 'fish'), 'Toto the turtle was hungry.'], ['How many apples were left?', '2', '3', '4', '3 apples, take 1 away, makes 2.'], ['What do we say when a friend shares?', 'Thank you!', 'No!', 'Go away!', 'We say thank you.']]),
  story('The lost red ball', [
    S('day', 'mimi:12:hop', '🔴:52:58:bounce:70', 'mimi', 'I love my red ball!', 'Boing! Boing!'), S('day', 'mimi:12:', '🔴:88:62:roll:60 🌳:66:22::190', 'mimi', 'Oh no! My ball rolled away!'),
    S('day', 'mimi:12:sad kiko:62:fly', '', 'kiko', 'Do not cry, Mimi. I will help you look.'), S('day', 'mimi:8: kiko:44:fly', '🔵:72:64::60', 'kiko', 'Is it this one? No, this ball is blue.'),
    S('day', 'mimi:8: kiko:44:fly', '🌳:66:22::190 🔴:74:66:pop:60', 'kiko', 'Look behind the tree! A red ball!'), S('day', 'mimi:22:hop kiko:56:hop', '🔴:44:58:bounce:66', 'mimi', 'Hooray! Let us play together!', 'Hooray!')],
    [['What colour was the lost ball?', E('🔴', 'red'), E('🔵', 'blue'), E('🟢', 'green'), 'Mimi lost a red ball.'], ['Who helped Mimi?', E('🐦', 'bird'), E('🐶', 'dog'), E('🐟', 'fish'), 'Kiko the bird helped.'], ['Where was the ball?', E('🌳', 'tree'), E('🏠', 'house'), E('🚌', 'bus'), 'It was behind the tree.'], ['How did Mimi feel when she lost her ball?', E('😢', 'sad'), E('😀', 'happy'), E('😴', 'sleepy'), 'She was sad.'], ['How did Mimi feel at the end?', E('😀', 'happy'), E('😠', 'angry'), E('😨', 'scared'), 'She was happy to play.']]),
  story('Rainy day friends', [
    S('day', 'kiko:16:hop', '☁️:52:12:float:110', 'kiko', 'The sky is getting dark.'), S('rain', 'kiko:16:sad', '☁️:52:8:float:110', 'kiko', 'Oh! It is raining. My wings are wet!', 'Pit! Pat! Pit! Pat!'),
    S('rain', 'kiko:16: pip:62:walkr', '☂️:66:22::130', 'pip', 'I have a big umbrella. Come under it!'), S('rain', 'kiko:34: pip:52:', '☂️:42:16::190', 'kiko', 'Thank you, Pip. Now I am dry.'),
    S('day', 'kiko:22:hop pip:58:hop', '🌈:36:8:float:190', 'pip', 'The rain stopped. Look, a rainbow!', 'Wow!')],
    [['What fell from the sky?', E('🌧️', 'rain'), E('🍎', 'apples'), E('⭐', 'stars'), 'It was raining.'], ['What kept them dry?', E('☂️', 'umbrella'), E('👑', 'crown'), E('⚽', 'ball'), 'The umbrella kept them dry.'], ['What came after the rain?', E('🌈', 'rainbow'), E('🌙', 'moon'), E('🔥', 'fire'), 'A rainbow came out.'], ['Who had the umbrella?', E('🐛', 'Pip the worm'), E('🐶', 'dog'), E('🐱', 'cat'), 'Pip had the umbrella.'], ['Did Pip share?', 'Yes', 'No', 'Never', 'Pip shared the umbrella.']]),
  story('Wash your hands, Toto', [
    S('day', 'toto:14:hop', '🌱:50:62::80 🟤:66:66::60', 'toto', 'I am digging in the mud. This is fun!'), S('room', 'toto:14: mimi:70:', '🍌:46:58::76', 'toto', 'I am hungry. I want to eat a banana.'),
    S('room', 'toto:14: mimi:70:hop', '🟤:32:50::34 🟤:29:58::26 🍌:48:58::76', 'mimi', 'Wait, Toto! Your hands are dirty.'), S('room', 'toto:14:hop mimi:70:', '🧼:44:44:shake:84 🫧:34:26:float:70 🫧:56:20:float:60', 'mimi', 'Use soap and water. Rub, rub, rub!', 'Scrub! Scrub!'),
    S('room', 'toto:14:hop mimi:70:', '✨:34:30:pop:80 🍌:48:56::76', 'toto', 'My hands are clean! Now I can eat.', 'Yum! Yum!')],
    [['What was Toto playing in?', 'Mud', 'Snow', 'Milk', 'Toto was digging in the mud.'], ['What do we wash hands with?', E('🧼', 'soap'), E('🍌', 'banana'), E('🚗', 'car'), 'We use soap and water.'], ['When do we wash our hands?', 'Before we eat', 'Never', 'In our sleep', 'Wash before you eat.'], ['What did Toto want to eat?', E('🍌', 'banana'), E('🍕', 'pizza'), E('🥕', 'carrot'), 'Toto wanted a banana.'], ['Who told Toto to wash?', E('🐱', 'cat'), E('🐷', 'pig'), E('🐟', 'fish'), 'Mimi the cat told him.']]),
  story('Good night, Pip', [
    S('day', 'pip:14:', '🌇:58:26:float:140', '', 'The sun goes down. It is time for bed.'), S('room', 'pip:14:hop', '🪥:54:44:shake:120', 'pip', 'First, I brush my teeth.', 'Brush! Brush!'),
    S('room', 'pip:14:', '📖:54:44:float:120', 'pip', 'Next, I read a story.'), S('night', 'pip:14:', '🌙:62:10:float:120 ⭐:46:16:float:50 ⭐:82:34:float:50', 'pip', 'Good night, moon. Good night, stars.'),
    S('night', 'pip:26:sleep', '🛏️:48:48::150 🌙:78:8:float:90', '', 'Pip closes his eyes and sleeps. Good night!', 'Zzz... Zzz...')],
    [['When do we sleep?', E('🌙', 'night'), E('☀️', 'day'), E('🌈', 'rainbow'), 'We sleep at night.'], ['What did Pip brush?', 'His teeth', 'His shoes', 'The cat', 'Pip brushed his teeth.'], ['What did Pip read?', E('📖', 'book'), E('🍎', 'apple'), E('⚽', 'ball'), 'Pip read a story book.'], ['What shines at night?', E('⭐', 'stars'), E('🌳', 'tree'), E('🚗', 'car'), 'Stars shine at night.'], ['Where do we sleep?', E('🛏️', 'bed'), E('🚌', 'bus'), E('🌳', 'tree'), 'We sleep in bed.']]),
  story('Kiko says sorry', [
    S('day', 'toto:58:hop', '🟥:22:66::56 🟦:29:66::56 🟨:25:54:pop:56', 'toto', 'I made a tower with my blocks!'), S('day', 'toto:62: kiko:30:fly', '🟥:14:68:roll:52 🟦:34:68:roll:52 🟨:48:68:roll:52', '', 'Kiko flew by too fast. The tower fell down!', 'Crash!'),
    S('day', 'toto:62:sad kiko:26:', '', 'toto', 'My tower is broken.'), S('day', 'toto:62: kiko:26:sad', '', 'kiko', 'I am sorry, Toto. Let me help you.'),
    S('day', 'toto:66:hop kiko:12:hop', '🟥:38:66::56 🟦:45:66::56 🟨:41:54::56 🟩:41:42:pop:56', 'toto', 'It is okay, Kiko. Look, it is even taller now!', 'Yay!')],
    [['What did Toto make?', 'A tower', 'A cake', 'A boat', 'Toto made a tower of blocks.'], ['What did Kiko say?', "I'm sorry", 'Ha ha', 'Go away', 'We say sorry when we make a mistake.'], ['Who broke the tower?', E('🐦', 'bird'), E('🐱', 'cat'), E('🐶', 'dog'), 'Kiko the bird flew into it.'], ['What did they do next?', 'Built it again', 'Went to sleep', 'Ate it', 'They built it together.'], ['How did Toto feel at the end?', E('😀', 'happy'), E('😠', 'angry'), E('😢', 'sad'), 'Toto was happy.']]),
] });
// Spoken explanations for the other nursery questions
for (const s of Z) for (const c of s.ch) for (const q of c.q || []) if (Array.isArray(q) && !q.x) { const p = t => String(t).replace(/<svg[^>]*aria-label="([^"]*)".*?<\/svg>/gs, '$1').replace(/<span class="em"[^>]*aria-label="([^"]*)".*?<\/span>/gs, '$1').replace(/<[^>]+>/g, ' ').trim(), a = p(q[1]);
  const hit = (c.v || []).find(v => a && a !== 'group of dots' && v[1].toLowerCase().includes(a.toLowerCase())); q.x = /How many dots|how many now|are left/i.test(q[0]) ? `Count: ${Array.from({ length: +a || 0 }, (_, i) => i + 1).join(', ')}.` : hit && s.n === 'My world' ? hit[1] : a === 'group of dots' ? 'Count the dots in each one.' : `The answer is ${a}.`; }
