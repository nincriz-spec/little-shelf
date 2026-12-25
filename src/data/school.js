// More school lessons for ages 6–18.
// Written questions are "question|right|wrong|wrong|wrong|why". Math questions are made fresh each time.
import { AGES, PIC } from './lessons.js';
import { rnd, one, php, fr, gcd, numQ } from './reviewer.js';
const add = (lv, sub, t, fig, cap, ideas, ex, q) => AGES[lv].sub[sub].ch.push({ t, f: PIC(fig.split('|'), cap), s: ideas.map(x => { const i = x.indexOf(': '); return [x.slice(0, i), x.slice(i + 2)]; }), ...(ex ? { ex: [ex] } : {}), ...(typeof q === 'string' ? { q: q.trim().split('\n') } : { g: q }) });
const pick = a => one(a), others = (a, all) => all.filter(x => x !== a).sort(() => Math.random() - .5).slice(0, 3);
// ================= AGES 6–7 =================
add(1, 0, 'Taking away', '8 apples|take 3|5 left', '8 − 3 = 5', ['Taking away means less: When you take some away, you have fewer than before.', 'Count back: For 8 − 3, start at 8 and count back 3: 7, 6, 5.', 'Check by adding: 5 + 3 = 8, so 8 − 3 = 5 is right.'], ['There are 9 birds. 4 fly away. How many stay?', ['Start at 9.', 'Count back 4: 8, 7, 6, 5.'], '5'], [
  () => { const a = rnd(4, 10), b = rnd(1, a - 1); return numQ(`What is ${a} − ${b}?`, a - b, [a - b + 1, a - b - 1, a + b], `Start at ${a} and count back ${b}. You get ${a - b}.`); },
  () => { const a = rnd(5, 10), b = rnd(1, a - 2), n = pick(['shells', 'mangoes', 'stickers', 'balloons']); return numQ(`You have ${a} ${n}. You give away ${b}. How many are left?`, a - b, [a, b, a - b + 2], `${a} − ${b} = ${a - b}.`); }]);
add(1, 0, 'Tens and ones', '3 tens|4 ones|34', '3 tens and 4 ones make 34', ['Bundles of ten: Ten ones make one ten. It is quicker to count bundles.', 'Two digits: In 34, the 3 means 3 tens and the 4 means 4 ones.', 'Which is bigger?: Look at the tens first. 52 is more than 48 because 5 tens is more than 4 tens.'], ['What number has 6 tens and 2 ones?', ['6 tens is 60.', '60 and 2 more is 62.'], '62'], [
  () => { const t = rnd(2, 9), o = rnd(1, 9); return numQ(`What number has ${t} tens and ${o} ones?`, t * 10 + o, [o * 10 + t, t + o, t * 10 + o + 10], `${t} tens is ${t * 10}. ${t * 10} + ${o} = ${t * 10 + o}.`); },
  () => { const s = new Set(); while (s.size < 4) s.add(rnd(11, 99)); const v = [...s], m = Math.max(...v); return numQ(`Which is the biggest: ${v.join(', ')}?`, m, v.filter(x => x !== m), `Look at the tens first. ${m} is the biggest.`); },
  () => { const n = rnd(12, 97); return numQ(`What comes after ${n}?`, n + 1, [n - 1, n + 10, n + 2], `Count one more: ${n}, ${n + 1}.`); }]);
add(1, 0, 'Adding up to 20', '8 + 5|10 + 3|13', 'Make a ten first', ['Make a ten: For 8 + 5, move 2 from the 5 to the 8. Now you have 10 + 3.', 'Doubles: Learn 6 + 6 = 12, 7 + 7 = 14, 8 + 8 = 16 and 9 + 9 = 18.', 'Near doubles: 6 + 7 is one more than 6 + 6, so it is 13.'], ['What is 9 + 4?', ['Move 1 from the 4 to the 9 to make 10.', '10 + 3 = 13.'], '13'], [
  () => { const a = rnd(6, 10), b = rnd(3, 10); return numQ(`What is ${a} + ${b}?`, a + b, [a + b + 1, a + b - 1, a + b + 10], `${a} + ${b} = ${a + b}.`); },
  () => { const a = rnd(6, 9), b = rnd(4, 9); return numQ(`${a} children are playing. ${b} more join them. How many children now?`, a + b, [a + b - 2, a + b + 1, a], `${a} + ${b} = ${a + b}.`); }]);
add(1, 0, 'Counting money', '₱1|₱5|₱10', 'Count the big ones first', ['Know the coins: Philippine coins include ₱1, ₱5, ₱10 and ₱20.', 'Start big: Count the biggest coins first, then add the smaller ones.', 'Enough or not?: You can buy something if your money is the same as the price or more.'], ['You have ₱10, ₱5 and ₱1. How much is that?', ['Start with ₱10.', 'Add ₱5 to get ₱15.', 'Add ₱1 to get ₱16.'], '₱16'], [
  () => { const t = rnd(1, 2), f = rnd(1, 2), o = rnd(1, 3), s = t * 10 + f * 5 + o; return numQ(`How much is ${Array(t).fill('₱10').concat(Array(f).fill('₱5'), Array(o).fill('₱1')).join(' + ')}?`, s, [s + 5, s - 1, t + f + o], `Count the big coins first. The total is ₱${s}.`, php); },
  () => { const a = rnd(6, 18), p = rnd(3, a - 1); return numQ(`You have ${php(a)}. You buy candy for ${php(p)}. How much is left?`, a - p, [a - p + 1, a, a + p], `${a} − ${p} = ${a - p}.`, php); }]);
add(1, 1, 'Capital letters and full stops', 'My|dog|runs.', 'A sentence has a start and an end', ['Start big: Every sentence starts with a capital letter.', 'End with a dot: A telling sentence ends with a full stop, also called a period.', 'Asking: A sentence that asks something ends with a question mark: Where is Ana?'], null, `
Which sentence is written correctly?|The cat is black.|the cat is black.|The cat is black|the Cat is black|It starts with a capital letter and ends with a full stop.
What goes at the end of "I like mangoes"?|.|?|,|A|It tells us something, so it ends with a full stop.
What goes at the end of "Where is my bag"?|?|.|,|a|It asks something, so it needs a question mark.
Which word needs a capital letter: "we saw ben at school"?|ben|saw|at|school|Ben is the name of a person.
Which is a question?|Can you swim?|I can swim.|Swim with me.|We swam today.|It asks something.
How does every sentence start?|With a capital letter|With a full stop|With a number|With a comma|The first letter is always a capital.
Which name is correct?|Ana Cruz|ana cruz|Ana cruz|ana Cruz|Both names start with a capital letter.`);
add(1, 1, 'Words that mean the opposite', 'hot|cold|opposites', 'Opposites are as different as can be', ['What is an opposite?: Opposites are words that are as different as they can be, like up and down.', 'Say them in pairs: Big and small. Fast and slow. Wet and dry. Open and shut.', 'Try it in a sentence: The soup is hot. The ice is cold.'], null, `
What is the opposite of "big"?|small|tall|round|heavy|Big and small are opposites.
What is the opposite of "day"?|night|sun|noon|week|Day is light and night is dark.
What is the opposite of "fast"?|slow|quick|far|loud|A turtle is slow and a cheetah is fast.
What is the opposite of "open"?|shut|wide|door|in|An open door can be shut.
What is the opposite of "wet"?|dry|rain|cold|soft|A towel makes wet hands dry.
What is the opposite of "full"?|empty|heavy|more|round|A cup with nothing in it is empty.
Which two words are opposites?|up and down|cup and mug|run and jump|red and blue|Up goes one way and down goes the other.
What is the opposite of "loud"?|quiet|big|song|near|A whisper is quiet.`);
add(1, 1, 'This, that, these, those', 'this cup|that tree|these pens', 'Near or far? One or many?', ['Near you: Use this for one thing near you and these for many things near you.', 'Far from you: Use that for one thing far away and those for many things far away.', 'Two questions: Ask yourself: is it near or far? Is it one or many?'], null, `
You hold one book. "___ is my book."|This|These|Those|Are|It is one thing, near you.
You hold three pens. "___ are my pens."|These|This|That|Is|They are many and near you.
You point at one bird far away. "___ is a bird."|That|These|Those|Are|It is one thing, far from you.
You point at many stars. "___ are stars."|Those|This|That|Is|They are many and far away.
Which one is for many things?|These|This|That|It|These and those are for more than one.
Which is correct?|These shoes are new.|This shoes are new.|That shoes are new.|These shoe are new.|Shoes are many, so use these.
Which is correct?|That house is big.|Those house is big.|These house is big.|That houses is big.|One house far away takes that.`);
add(1, 1, 'Reading a little story', 'who?|where?|what?', 'Ask these when you read', ['Who?: Look for the person or animal in the story.', 'Where?: Look for the place.', 'What happened?: Think about what happens first, next and last.'], null, (() => {
  const A = '<span class="psg">Lina has a brown puppy. His name is Bruno. They play in the park. Bruno digs a hole and finds an old shoe. Lina laughs.</span>', B = '<span class="psg">It is raining. Marco stays at home. He draws a big red boat. He gives the picture to his grandmother. She hugs him.</span>';
  return [A + 'Who is Bruno?|a puppy|a boy|a shoe|a park|The story says that Lina\'s puppy is named Bruno.', A + 'Where do they play?|in the park|at school|on a boat|in a shop|Look at the third sentence.', A + 'What does Bruno find?|an old shoe|a ball|a bone|a hat|He digs a hole and finds an old shoe.', B + 'Why does Marco stay at home?|It is raining.|He is sleeping.|He is lost.|It is his birthday.|The first sentence tells us about the rain.', B + 'What does Marco draw?|a red boat|a blue car|a brown dog|a green tree|He draws a big red boat.', B + 'Who gets the picture?|his grandmother|his teacher|his puppy|his friend|He gives it to his grandmother.', B + 'How does she feel?|happy|angry|scared|sleepy|She hugs him, so she is happy.'].join('\n'); })());
add(1, 2, 'Living and non-living things', 'grows|eats|breathes', 'Living things do all of these', ['Living things: Plants, animals and people are living. They grow, need food and water, and can have young.', 'Non-living things: Rocks, cups and toys do not grow or eat.', 'Be careful: A car moves, but it is not living. It does not grow or need food like an animal does.'], null, `
Which one is living?|a tree|a rock|a spoon|a car|A tree grows and needs water.
Which one is non-living?|a chair|a dog|a flower|a fish|A chair does not grow or eat.
What do all living things need?|water|toys|shoes|batteries|Plants, animals and people all need water.
A robot moves. Is it living?|No, it does not grow or eat|Yes, because it moves|Yes, because it talks|Only at night|Moving is not enough to be living.
Which one grows?|a puppy|a pencil|a plate|a stone|A puppy grows into a dog.
Which group has only living things?|cat, grass, bee|cat, cup, bee|rock, grass, ball|car, dog, tree|All three grow and need food or light.
Is a seed living?|Yes, it can grow into a plant|No, it is a stone|No, it is a toy|Only when it is big|A seed holds a baby plant.`);
add(1, 2, 'Animals and their babies', 'cat, kitten|dog, puppy|hen, chick', 'Baby animals often have special names', ['Baby names: A baby cat is a kitten. A baby dog is a puppy. A baby cow is a calf.', 'Eggs or not?: Birds hatch from eggs. Most mammals, like cats and cows, give birth to live babies.', 'Growing up: Some babies look very different. A caterpillar grows into a butterfly.'], null, `
What is a baby cat called?|a kitten|a puppy|a chick|a calf|A baby cat is a kitten.
What is a baby cow called?|a calf|a cub|a lamb|a kitten|A baby cow is a calf.
Which animal hatches from an egg?|a duck|a cow|a dog|a cat|Birds hatch from eggs.
What does a caterpillar become?|a butterfly|a bird|a worm|a bee|It changes inside its chrysalis.
What is a baby sheep called?|a lamb|a chick|a calf|a cub|A baby sheep is a lamb.
What does a tadpole become?|a frog|a fish|a snake|a duck|It grows legs and becomes a frog.
What is a baby lion called?|a cub|a kitten|a puppy|a lamb|Lions, bears and tigers have cubs.`);
add(1, 2, 'Weather and what to wear', 'sunny|rainy|windy', 'The weather changes each day', ['Look outside: The weather can be sunny, cloudy, rainy, windy or stormy.', 'Dress for it: Wear a hat in strong sun. Take an umbrella or raincoat when it rains.', 'Stay safe in storms: Go inside when you hear thunder. Stay away from water and tall trees.'], null, `
What do you need when it rains?|an umbrella|sunglasses|a fan|a kite|An umbrella keeps you dry.
Where does rain come from?|clouds|trees|the moon|rocks|Tiny drops in clouds join and fall.
What should you do when you hear thunder?|Go inside|Stand under a tree|Go swimming|Climb a hill|Being indoors is safest.
What helps on a sunny day?|a hat|a raincoat|boots|an umbrella for snow|A hat keeps the sun off your face.
What do you need to fly a kite?|wind|rain|snow|fog|Moving air lifts the kite.
What tells us how hot or cold it is?|a thermometer|a ruler|a clock|a scale|It measures temperature.
What can you see when sun and rain meet?|a rainbow|a star|the moon|snow|Drops of water split the light into colours.`);
add(1, 2, 'Keeping healthy', 'eat well|move|sleep', 'Good habits for your body', ['Good food: Fruits, vegetables, rice, fish, eggs and beans help your body grow.', 'Move and rest: Running and playing make you strong. Sleep helps your body and brain rest.', 'Keep clean: Wash your hands before eating and after using the toilet. Brush your teeth.'], null, `
When should you wash your hands?|before eating|only on Sunday|after sleeping only|never|Washing takes germs away before you touch food.
Which helps you grow?|vegetables|candy|soda|chips|Vegetables have what your body needs.
What does sleep do?|helps the body rest|makes you smaller|cleans your teeth|stops you growing|Your body and brain rest while you sleep.
How do we keep teeth clean?|by brushing them|by eating candy|by sleeping|by running|Brush in the morning and before bed.
Which is good exercise?|playing tag|watching TV|sitting down|sleeping|Your whole body moves.
What should you drink most?|water|soda|coffee|syrup|Water is best for your body.
What should you do when you cough?|Cover your mouth|Shout|Touch your friend|Run|It stops germs from spreading.`);
// ================= AGES 8–9 =================
add(2, 0, 'Sharing equally: division', '12 ÷ 3|3 groups|4 each', '12 shared by 3 is 4 each', ['Fair shares: Division shares a number into equal groups. 12 ÷ 3 = 4.', 'Use what you know: Division undoes multiplication. If 3 × 4 = 12, then 12 ÷ 3 = 4.', 'Leftovers: Sometimes there is a remainder. 13 ÷ 4 = 3 with 1 left over.'], ['20 candies are shared by 5 children. How many each?', ['Think: 5 times what makes 20?', '5 × 4 = 20.'], '4'], [
  () => { const b = rnd(2, 9), q = rnd(2, 10); return numQ(`What is ${b * q} ÷ ${b}?`, q, [q + 1, q - 1, b], `${b} × ${q} = ${b * q}, so the answer is ${q}.`); },
  () => { const b = rnd(2, 6), q = rnd(3, 9); return numQ(`${b * q} pencils are shared equally by ${b} children. How many does each child get?`, q, [b, q + 2, b * q - b], `${b * q} ÷ ${b} = ${q}.`); },
  () => { const b = rnd(3, 6), q = rnd(2, 6), r = rnd(1, b - 1); return numQ(`${b * q + r} eggs go into boxes of ${b}. How many eggs are left over?`, r, [r + 1, b, q], `${b} × ${q} = ${b * q}, and ${b * q + r} − ${b * q} = ${r}.`); }]);
add(2, 0, 'Adding and subtracting big numbers', '347|+ 285|632', 'Line up ones, tens and hundreds', ['Line them up: Put ones under ones, tens under tens and hundreds under hundreds.', 'Carry: If a column makes 10 or more, write the ones and carry the ten to the next column.', 'Borrow: If the top digit is too small, borrow 10 from the next column.'], ['What is 256 + 178?', ['Ones: 6 + 8 = 14. Write 4, carry 1.', 'Tens: 5 + 7 + 1 = 13. Write 3, carry 1.', 'Hundreds: 2 + 1 + 1 = 4.'], '434'], [
  () => { const a = rnd(120, 480), b = rnd(110, 480); return numQ(`What is ${a} + ${b}?`, a + b, [a + b - 10, a + b + 100, a + b - 100], `Add ones, tens, then hundreds. The answer is ${a + b}.`); },
  () => { const a = rnd(400, 950), b = rnd(110, 380); return numQ(`What is ${a} − ${b}?`, a - b, [a - b + 10, a - b - 10, a - b + 100], `Check by adding: ${a - b} + ${b} = ${a}.`); },
  () => { const a = rnd(150, 450), b = rnd(120, 400); return numQ(`A school has ${a} girls and ${b} boys. How many pupils in all?`, a + b, [a + b + 10, a, a + b - 100], `${a} + ${b} = ${a + b}.`); }]);
add(2, 0, 'Measuring and distance around', '100 cm|= 1 m|1000 g = 1 kg', 'Units you will use every day', ['Length: 100 centimetres make 1 metre. 1,000 metres make 1 kilometre.', 'Weight: 1,000 grams make 1 kilogram.', 'Perimeter: The distance around a shape. Add all its sides.'], ['A garden is 6 m long and 4 m wide. How far is it around?', ['Add all four sides: 6 + 4 + 6 + 4.'], '20 m'], [
  () => { const m = rnd(2, 9); return numQ(`How many centimetres are in ${m} metres?`, m * 100, [m * 10, m * 1000, m + 100], `1 metre is 100 cm. ${m} × 100 = ${m * 100}.`); },
  () => { const l = rnd(5, 15), w = rnd(2, l - 1); return numQ(`A rectangle is ${l} cm long and ${w} cm wide. What is its perimeter?`, 2 * (l + w), [l + w, l * w, 2 * l + w], `${l} + ${w} + ${l} + ${w} = ${2 * (l + w)}.`, n => n + ' cm'); },
  () => { const k = rnd(2, 8); return numQ(`How many grams are in ${k} kilograms?`, k * 1000, [k * 100, k * 10, k + 1000], `1 kg is 1,000 g. ${k} × 1,000 = ${(k * 1000).toLocaleString('en-PH')}.`); }]);
add(2, 1, 'One and many: plurals', 'cat, cats|box, boxes|baby, babies', 'How words change for more than one', ['Add s: Most words just add s: book, books.', 'Add es: Words ending in s, x, ch or sh add es: box, boxes. dish, dishes.', 'Special ones: Consonant and y becomes ies: baby, babies. Some change completely: child, children. foot, feet.'], null, `
What is the plural of "box"?|boxes|boxs|boxies|boxen|Words ending in x add es.
What is the plural of "baby"?|babies|babys|babyes|baby|The y after a consonant becomes ies.
What is the plural of "child"?|children|childs|childes|childrens|This word changes in a special way.
What is the plural of "foot"?|feet|foots|feets|footes|This word changes its middle letters.
What is the plural of "dish"?|dishes|dishs|dishies|dish|Words ending in sh add es.
What is the plural of "boy"?|boys|boies|boyes|boy|The y comes after a vowel, so just add s.
Which sentence is correct?|Three mice ran away.|Three mouses ran away.|Three mouse ran away.|Three mices ran away.|The plural of mouse is mice.`);
add(2, 1, 'Words in place of names: pronouns', 'Ana, she|Ben, he|toys, they', 'Pronouns save us from repeating names', ['What they do: A pronoun takes the place of a noun: Ana is kind. She helps me.', 'Doing or receiving: Use I, he, she, we and they for the doer. Use me, him, her, us and them for the receiver.', 'Who owns it?: My, your, his, her, its, our and their show who owns something.'], null, `
"Ana is my sister. ___ is seven."|She|He|They|It|Ana is one girl, so use she.
"Ben and Leo are here. ___ are early."|They|He|We are|Him|There are two people, so use they.
"Please help ___."|me|I|my|mine|Me receives the help.
"The dog wagged ___ tail."|its|it's|it|they|Its shows that the tail belongs to the dog.
"Mum and I baked bread. ___ ate it."|We|Us|Them|Me|Mum and I are the doers, so use we.
Which is correct?|He gave it to her.|Him gave it to her.|He gave it to she.|Him gave it to she.|He is the doer and her is the receiver.
"This is Carla's bag. It is ___ bag."|her|she|hers|him|Her shows who owns the bag.`);
add(2, 1, 'Reading for clues', 'read|think|decide', 'Good readers are detectives', ['Look for facts: Some answers are written in the story. Go back and find the words.', 'Use clues: Sometimes the story does not say it directly. Wet hair and a towel tell you that someone had a bath or a swim.', 'Think of the lesson: Ask what the story teaches.'], null, (() => {
  const A = '<span class="psg">Tomas saved his coins in a jar for two months. He wanted a kite. On the way to the shop, he saw a girl crying because she had lost her bus money. Tomas gave her some coins. Now he had to wait another week for his kite, but he walked home smiling.</span>', B = '<span class="psg">The sky turned dark. Leaves flew across the yard. Lola quickly took the clothes off the line. "Close the windows!" she called.</span>';
  return [A + 'What did Tomas want to buy?|a kite|a jar|a bus|a coin|The second sentence says so.', A + 'Why was the girl crying?|She had lost her bus money.|She wanted a kite.|She was hungry.|She fell down.|The story gives the reason.', A + 'Why did Tomas smile?|He was happy that he helped.|He got his kite.|He found money.|The shop was closed.|He gave coins and felt good about it.', A + 'What does the story teach?|Being kind feels good|Never save money|Kites are costly|Do not take the bus|Tomas waited longer but was happy.', B + 'What is about to happen?|A storm is coming|The sun is rising|Guests are coming|It is lunchtime|Dark sky and wind are clues.', B + 'Why did Lola take the clothes down?|So they would not get wet|They were too small|She wanted to sell them|They were dirty|Rain would make them wet again.', B + 'What does "flew" tell us about the wind?|It was strong.|There was none.|It was warm.|It was quiet.|Only a strong wind makes leaves fly across a yard.'].join('\n'); })());
add(2, 2, 'Animal groups', 'mammals|birds|reptiles', 'Scientists sort animals into groups', ['Mammals and birds: Mammals have hair or fur and feed milk to their babies. Birds have feathers and lay eggs.', 'Reptiles and amphibians: Reptiles, like snakes, have dry scales. Amphibians, like frogs, have moist skin and usually start life in water.', 'Fish and insects: Fish have gills and fins. Insects have six legs and three body parts.'], null, `
Which animal is a mammal?|a whale|a shark|a snake|a parrot|A whale breathes air and feeds milk to its young.
How many legs does an insect have?|6|8|4|10|All insects have six legs.
Is a spider an insect?|No, it has 8 legs|Yes, it has 6 legs|Yes, it can fly|No, it has no legs|Insects have six legs, but spiders have eight.
What do birds have that no other living animals have?|feathers|eggs|wings|beaks|Bats have wings and snakes lay eggs, but only birds have feathers.
What does a fish use to breathe?|gills|lungs|its tail|feathers|Gills take oxygen from water.
Which is an amphibian?|a frog|a lizard|a crocodile|a turtle|Frogs have moist skin and begin as tadpoles.
Which is a reptile?|a snake|a frog|a bat|a duck|Snakes have dry scales.`);
add(2, 2, 'The Sun, the Moon and Earth', 'Sun|Earth|Moon', 'Earth goes around the Sun, the Moon goes around Earth', ['Day and night: Earth spins once every 24 hours. The side facing the Sun has day.', 'A year: Earth takes about 365 days to travel once around the Sun.', 'The Moon: The Moon does not make its own light. It reflects light from the Sun.'], null, `
What causes day and night?|Earth spinning|The Moon moving|Clouds|The Sun turning off|Each side of Earth takes turns facing the Sun.
How long does Earth take to go around the Sun?|about 365 days|24 hours|a week|a month|That is one year.
Why does the Moon shine?|It reflects sunlight|It is on fire|It has lamps|It is a star|The Moon has no light of its own.
What is the Sun?|a star|a planet|a moon|a cloud|It is the star nearest to us.
How long does Earth take to spin once?|24 hours|365 days|1 hour|a month|One spin is one day.
What goes around Earth?|the Moon|the Sun|Mars|the stars|The Moon travels around Earth about once a month.
It is day in Manila. What is it like on the other side of Earth?|night|day|noon|always summer|That side faces away from the Sun.`);
add(2, 2, 'Pushes, pulls and magnets', 'push|pull|magnet', 'A force can move, stop or bend things', ['Forces: A force is a push or a pull. It can start, stop, speed up or turn something.', 'Friction and gravity: Friction slows things that rub together. Gravity pulls things down to Earth.', 'Magnets: Magnets pull iron and steel. Opposite poles pull together. Like poles push apart.'], null, `
What is a force?|a push or a pull|a colour|a sound|a kind of food|Every force is a push or a pull.
What pulls a dropped ball down?|gravity|friction|a magnet|wind|Gravity pulls things towards Earth.
Which one will a magnet pull?|an iron nail|a plastic cup|a wooden stick|a rubber band|Magnets pull iron and steel.
What happens when two north poles meet?|They push apart|They stick together|Nothing at all|They melt|Like poles repel.
Which has the most friction?|a rough road|smooth ice|a wet tile|polished glass|Rough surfaces grip more.
You open a drawer. What force do you use?|a pull|gravity only|magnetism|no force|You pull it towards you.
Why do shoes have rough soles?|To grip the ground|To be magnetic|To stop gravity|To look clean|More friction stops you slipping.`);
// ================= AGES 10–12 =================
add(3, 0, 'Decimals', '0.5|0.25|0.75', 'Tenths, then hundredths', ['Place value: In 3.47, the 4 means 4 tenths and the 7 means 7 hundredths.', 'Adding: Line up the decimal points before you add or subtract.', 'Comparing: 0.5 is more than 0.35, because 5 tenths is more than 3 tenths.'], ['What is 3.6 + 1.25?', ['Write 3.6 as 3.60.', 'Line up the points and add: 3.60 + 1.25.'], '4.85'], [
  () => { const a = rnd(11, 89), b = rnd(105, 495); const r = (a * 10 + b) / 100; return numQ(`What is ${a / 10} + ${b / 100}?`, r, [(a + b) / 100, r + .1, r - 1].map(x => +x.toFixed(2)), `Write ${a / 10} as ${(a / 10).toFixed(2)}, line up the points and add.`); },
  () => { const v = pick([[.5, .35, .09, .45], [.7, .65, .08, .6], [1.2, 1.15, 1.09, .99], [.9, .89, .809, .098]]); return numQ(`Which is the largest: ${[...v].sort(() => Math.random() - .5).join(', ')}?`, v[0], v.slice(1), 'Compare the ones, then the tenths, then the hundredths.', String); },
  () => { const a = rnd(12, 95); return numQ(`What is ${a / 10} × 10?`, a, [a / 10, a * 10, a / 100], `Multiplying by 10 moves every digit one place to the left: ${a}.`); }]);
add(3, 0, 'Adding fractions', '1/2|1/4|3/4', 'Make the bottoms the same first', ['Same bottoms: Add the tops and keep the bottom: 2/7 + 3/7 = 5/7.', 'Different bottoms: Change them to match. 1/2 is the same as 2/4, so 1/2 + 1/4 = 3/4.', 'Simplify: Divide the top and bottom by the same number: 6/8 = 3/4.'], ['What is 1/3 + 1/6?', ['1/3 is the same as 2/6.', '2/6 + 1/6 = 3/6.', 'Simplify 3/6.'], '1/2'], [
  () => { const d = pick([5, 7, 9, 11]), a = rnd(1, d - 3), b = rnd(1, d - a - 1); return { q: `What is ${a}/${d} + ${b}/${d}?`, a: fr(a + b, d), o: [`${a + b}/${d * 2}`, `${a + b + 1}/${d}`, `${a * b}/${d * d}`].filter(x => x !== fr(a + b, d)), x: `The bottoms are the same. Add the tops: ${a} + ${b} = ${a + b}.` }; },
  () => { const [q, a, o, x] = pick([['1/2 + 1/3', '5/6', ['2/5', '1/6', '2/6'], '3/6 + 2/6 = 5/6.'], ['1/2 + 1/8', '5/8', ['2/10', '1/4', '3/8'], '4/8 + 1/8 = 5/8.'], ['2/3 + 1/6', '5/6', ['3/9', '1/2', '2/6'], '4/6 + 1/6 = 5/6.'], ['1/4 + 1/3', '7/12', ['2/7', '1/6', '5/12'], '3/12 + 4/12 = 7/12.'], ['3/4 − 1/2', '1/4', ['2/2', '1/2', '2/4'], '3/4 − 2/4 = 1/4.'], ['5/6 − 1/3', '1/2', ['4/3', '4/6', '1/3'], '5/6 − 2/6 = 3/6 = 1/2.']]); return { q: `What is ${q}?`, a, o, x }; },
  () => { const k = rnd(2, 6), [n, d] = pick([[1, 2], [2, 3], [3, 4], [2, 5]]); return { q: `Simplify ${n * k}/${d * k}.`, a: `${n}/${d}`, o: [`${n}/${d * k}`, `${n * k}/${d}`, `${d}/${n}`], x: `Divide the top and bottom by ${k}.` }; }]);
add(3, 0, 'Area and perimeter', 'around|inside|l × w', 'Perimeter goes around, area fills the inside', ['Perimeter: The distance around a shape. Add the sides.', 'Area of a rectangle: Multiply length by width. The answer is in square units.', 'Area of a triangle: Multiply base by height, then halve it.'], ['A triangle has a base of 10 cm and a height of 6 cm. Find its area.', ['10 × 6 = 60.', 'Half of 60 is 30.'], '30 cm²'], [
  () => { const l = rnd(5, 14), w = rnd(2, l - 1); return numQ(`Find the area of a rectangle ${l} cm by ${w} cm.`, l * w, [2 * (l + w), l + w, l * w * 2], `${l} × ${w} = ${l * w}.`, n => n + ' cm²'); },
  () => { const b = rnd(2, 9) * 2, h = rnd(3, 12); return numQ(`A triangle has a base of ${b} cm and a height of ${h} cm. Find its area.`, b * h / 2, [b * h, b + h, b * h / 2 + b], `${b} × ${h} = ${b * h}. Half of that is ${b * h / 2}.`, n => n + ' cm²'); },
  () => { const s = rnd(4, 15); return numQ(`A square has a perimeter of ${4 * s} cm. How long is one side?`, s, [2 * s, 4 * s - 4, s + 4], `A square has 4 equal sides. ${4 * s} ÷ 4 = ${s}.`, n => n + ' cm'); }]);
add(3, 0, 'Averages and ratio', '2 : 3|5 parts|average', 'Two ideas you will use often', ['Average: Add all the numbers, then divide by how many there are.', 'Ratio: A ratio compares parts. 2:3 means 2 parts of one thing for every 3 parts of another.', 'Sharing in a ratio: Add the parts, find one part, then multiply.'], ['Share 30 marbles in the ratio 2:3.', ['2 + 3 = 5 parts.', '30 ÷ 5 = 6 in each part.', '2 × 6 = 12 and 3 × 6 = 18.'], '12 and 18'], [
  () => { const m = rnd(8, 30), d = rnd(1, 5); return numQ(`Find the average of ${m - d}, ${m} and ${m + d}.`, m, [m + 1, 3 * m, m - 2], `The total is ${3 * m}. ${3 * m} ÷ 3 = ${m}.`); },
  () => { const a = rnd(1, 4), b = a + rnd(1, 3), k = rnd(3, 9); return numQ(`${(a + b) * k} stickers are shared in the ratio ${a}:${b}. How many are in the larger share?`, b * k, [a * k, k, (a + b) * k - b], `There are ${a + b} parts of ${k}. ${b} × ${k} = ${b * k}.`); },
  () => { const k = rnd(2, 6), b = rnd(3, 5); return numQ(`A drink uses 1 cup of syrup for every ${b} cups of water. How much water goes with ${k} cups of syrup?`, b * k, [b + k, b * k - 1, k], `${k} × ${b} = ${b * k}.`, n => n + ' cups'); }]);
add(3, 1, 'Main idea and details', 'main idea|detail|detail', 'Details hold up the main idea', ['Main idea: It is what the whole paragraph is mostly about.', 'Details: Facts, examples and reasons that support the main idea.', 'A quick test: If a sentence fits only one part of the paragraph, it is a detail.'], null, (() => {
  const A = '<span class="psg">Bamboo is one of the most useful plants in Asia. People build houses and bridges with it. Young shoots can be eaten. It also grows back quickly after it is cut.</span>', B = '<span class="psg">Sleep helps you learn. While you rest, your brain sorts what you saw during the day. Pupils who sleep well remember more. They are also calmer in class.</span>';
  return [A + 'What is the main idea?|Bamboo is very useful|Bamboo shoots can be eaten|Bridges are strong|Plants grow in Asia|Every other sentence shows how bamboo is useful.', A + 'Which is a detail?|Young shoots can be eaten|Bamboo is useful in many ways|This paragraph is about bamboo|Plants are important|It gives one example.', A + 'Why is it helpful that bamboo grows back quickly?|People can use it again|It tastes better|It becomes a tree|It stops rain|The plant replaces itself after it is cut.', B + 'What is the main idea?|Sleep helps you learn|Class should be calm|Brains are large|Pupils sleep in class|The first sentence tells you, and the rest support it.', B + 'What does the brain do while you rest?|It sorts what you saw|It stops working|It grows new eyes|It forgets everything|The second sentence says so.', B + 'Which title fits best?|Why Sleep Matters for Learning|How to Buy a Bed|Rules in Class|The Longest Night|It covers the whole paragraph.', 'What is a supporting detail?|A fact that backs up the main idea|The title of a book|The last word|A new topic|Details give reasons and examples.'].join('\n'); })());
add(3, 1, 'Commas and apostrophes', 'Ana\'s bag|don\'t|a, b and c', 'Small marks that change meaning', ['Commas in lists: Use commas between items: rice, fish and eggs.', 'Apostrophe for owning: Ana\'s bag belongs to Ana. The girls\' bags belong to many girls.', 'Apostrophe for missing letters: Do not becomes don\'t. It is becomes it\'s. Its, with no apostrophe, shows owning.'], null, `
Which is correct?|I bought eggs, milk and rice.|I bought eggs milk, and rice.|I, bought eggs milk and rice.|I bought, eggs milk and rice.|Put commas between the items in a list.
What is the short form of "do not"?|don't|do'nt|dont'|dont|The apostrophe takes the place of the missing o.
Which shows that a book belongs to Leo?|Leo's book|Leos book|Leos' book|Leo book's|Add 's to one owner.
"The dog hurt ___ paw."|its|it's|its'|it is|Its shows owning. It's means it is.
"___ raining today."|It's|Its|Its'|It|It's is short for it is.
Which means the toys of many boys?|the boys' toys|the boy's toys|the boys toys|the boys toy's|For most plurals, the apostrophe goes after the s.
Which is correct?|After lunch, we played.|After, lunch we played.|After lunch we, played.|After lunch we played,|A comma can follow an opening phrase.`);
add(3, 1, 'Joining ideas', 'because|but|so', 'Joining words show how ideas connect', ['Reason and result: Because gives a reason. So gives a result.', 'Contrast: But, although and however show a difference.', 'Time and condition: When, before and after show time. If and unless show a condition.'], null, `
"I stayed home ___ I was sick."|because|but|so|unless|Being sick is the reason.
"It was raining, ___ we took umbrellas."|so|because|although|unless|Taking umbrellas is the result.
"She is small, ___ she is very strong."|but|because|so|if|Small and strong show a contrast.
"___ it was late, we kept working."|Although|Because|So|Unless|Working late goes against what you expect.
"You will pass ___ you practise."|if|but|although|before that|Practising is the condition.
"Wash your hands ___ you eat."|before|although|so|but|It shows which comes first.
"We will be late ___ we leave now."|unless|because|so|and|Unless means if we do not.`);
add(3, 1, 'Words with similar meanings', 'big|huge|enormous', 'From weaker to stronger', ['Synonyms: Words with nearly the same meaning, such as happy and glad.', 'Shades of meaning: Big, huge and enormous grow stronger. Choose the one that fits.', 'Avoid tired words: Instead of nice, try kind, tasty or pleasant.'], null, `
Which word is closest to "begin"?|start|finish|wait|hold|To begin is to start.
Which word is strongest?|enormous|big|large|medium|Enormous means extremely big.
Which word is closest to "brave"?|courageous|afraid|noisy|lazy|Courageous people face danger.
Which best replaces "nice" in "a nice meal"?|delicious|friendly|clever|quiet|Food can be delicious.
Which word is closest to "difficult"?|hard|simple|short|early|Difficult and hard mean nearly the same.
Which word does not belong?|gloomy|cheerful|joyful|happy|Gloomy means sad.
Which word is closest to "repair"?|fix|break|buy|paint|To repair something is to fix it.`);
add(3, 2, 'Body systems', 'heart|lungs|stomach', 'Each system has a job', ['Moving blood: The heart pumps blood through blood vessels. Blood carries oxygen and food to every part.', 'Breathing: The lungs take in oxygen and let out carbon dioxide.', 'Eating and thinking: The stomach and intestines break down food. The brain and nerves control the body.'], null, `
What does the heart do?|pumps blood|breaks down food|makes bones|controls sight|It keeps blood moving.
Which gas do we need from the air?|oxygen|carbon dioxide|helium|nitrogen only|Cells use oxygen to release energy from food.
Where does most food get absorbed into the blood?|small intestine|lungs|heart|mouth|Its walls take in the digested food.
What controls the body?|the brain|the stomach|the skin|the ribs|It sends messages through nerves.
What do bones do?|support and protect|pump blood|digest food|take in oxygen|The ribs protect the lungs and heart.
What gas do we breathe out more of?|carbon dioxide|oxygen|hydrogen|helium|It is a waste gas made by the body.
What helps your arm bend?|muscles pulling on bones|blood pushing skin|lungs filling|nerves growing|Muscles pull bones to move them.`);
add(3, 2, 'The solar system', '8 planets|1 star|many moons', 'Our neighbourhood in space', ['The planets in order: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.', 'Rocky and giant: The four inner planets are rocky. The outer four are giants made mostly of gas or icy material.', 'Gravity: The Sun\'s gravity keeps the planets in their paths, called orbits.'], null, `
How many planets are in the solar system?|8|9|7|10|Pluto is now called a dwarf planet.
Which planet is closest to the Sun?|Mercury|Venus|Earth|Mars|Mercury is first in order.
Which planet is the largest?|Jupiter|Saturn|Earth|Neptune|All the other planets could fit inside it.
What keeps planets in orbit?|the Sun's gravity|wind|magnets|the Moon|Gravity pulls them towards the Sun.
Which planet is known for its bright rings?|Saturn|Mars|Venus|Mercury|Its rings are made mostly of ice.
Which planet is called the Red Planet?|Mars|Jupiter|Uranus|Venus|Rust in its soil makes it look red.
Which planets are rocky?|Mercury, Venus, Earth, Mars|Jupiter and Saturn|Uranus and Neptune|All eight|The four inner planets are rocky.`);
add(3, 2, 'Electric circuits', 'battery|wire|bulb', 'The path must be complete', ['A complete loop: Electricity flows only when the path has no gaps.', 'Switches: A switch opens or closes the path.', 'Conductors and insulators: Metals let electricity through. Plastic, rubber and dry wood do not. Never touch sockets or wires with wet hands.'], null, `
What must a circuit be for a bulb to light?|complete|broken|wet|cold|Electricity needs an unbroken path.
What does a switch do?|opens or closes the circuit|makes electricity|stores light|cools the wire|It breaks or joins the path.
Which is a good conductor?|copper|plastic|rubber|glass|Most wires are made of copper.
Why are wires covered in plastic?|Plastic is an insulator|Plastic carries electricity well|To make them heavy|To keep them warm|It keeps people safe from the electricity.
What does a battery do in a circuit?|gives energy|blocks the path|makes light by itself|cleans the wire|It pushes electricity around the loop.
One of two bulbs in a series circuit burns out. What happens?|Both go off|Only one stays on|Both get brighter|Nothing|There is only one path, and it is broken.
What should you never do?|Touch a socket with wet hands|Turn off lights|Use a torch|Replace a toy's battery|Water makes electric shock more likely.`);
add(3, 2, 'The water cycle', 'evaporate|condense|rain', 'The same water goes around and around', ['Up: The Sun heats water. It evaporates and becomes invisible water vapour.', 'Clouds: High up, the vapour cools and condenses into tiny drops that form clouds.', 'Down: The drops join and fall as rain, snow or hail. The water flows to rivers and seas or sinks into the ground.'], null, `
What makes water evaporate from the sea?|heat from the Sun|the Moon|fish|wind only|Heat turns liquid water into vapour.
What is condensation?|gas turning into liquid|liquid turning into gas|ice melting|rain falling|Water vapour cools into drops.
What are clouds made of?|tiny water drops or ice|smoke|cotton|dust only|They form when water vapour cools.
What is rain, snow and hail called?|precipitation|evaporation|condensation|erosion|It is water falling from clouds.
Why does a cold glass get wet outside?|Water vapour condenses on it|The glass leaks|Ice passes through|The table is wet|Vapour in the warm air cools on the glass.
What powers the water cycle?|the Sun|rivers|clouds|the wind alone|Its heat drives evaporation.
Where does some rain go underground?|into groundwater|into space|into the Sun|nowhere|It sinks in and can fill wells and springs.`);
// ================= AGES 13–15 =================
add(4, 0, 'Working with negative numbers', '−3|0|+3', 'Left is less, right is more', ['Adding: Going up adds. −5 + 8 means start at −5 and move 8 to the right: 3.', 'Subtracting a negative: Two minus signs together make a plus: 4 − (−3) = 7.', 'Multiplying: Same signs give a positive. Different signs give a negative.'], ['What is −6 − (−2)?', ['− (−2) becomes + 2.', '−6 + 2 = −4.'], '−4'], (() => { const m = n => (n < 0 ? '−' + -n : '' + n), Q = (q, a, w, x) => { const o = []; for (const k of [...w, a + 1, a - 1, a + 2, a - 3]) if (k !== a && !o.includes(m(k))) o.push(m(k)); return { q, a: m(a), o: o.slice(0, 3), x }; }; return [
  () => { const a = -rnd(2, 12), b = rnd(2, 15); return Q(`What is ${m(a)} + ${b}?`, a + b, [-(a + b), a - b, b - a], `Start at ${m(a)} and move ${b} to the right. You reach ${m(a + b)}.`); },
  () => { const a = rnd(-9, 9), b = -rnd(2, 9); return Q(`What is ${m(a)} − (${m(b)})?`, a - b, [a + b, b - a], `Subtracting ${m(b)} is the same as adding ${-b}.`); },
  () => { const a = rnd(2, 9) * pick([1, -1]), b = rnd(2, 9) * pick([1, -1]); return Q(`What is (${m(a)}) × (${m(b)})?`, a * b, [-a * b, a + b], `${a * b > 0 ? 'Same signs give a positive' : 'Different signs give a negative'}: ${m(a * b)}.`); }]; })());
add(4, 0, 'Powers and square roots', '2³|2 × 2 × 2|8', 'The small number tells how many times', ['Powers: 5² means 5 × 5. 2³ means 2 × 2 × 2.', 'Rules: To multiply powers of the same base, add the powers: 3² × 3⁴ = 3⁶.', 'Square roots: √49 = 7, because 7 × 7 = 49.'], ['Simplify 2³ × 2².', ['The base is the same, so add the powers.', '3 + 2 = 5, and 2⁵ = 32.'], '32'], (() => { const S = '⁰¹²³⁴⁵⁶⁷⁸⁹', p = n => [...String(n)].map(d => S[d]).join(''); return [
  () => { const b = rnd(2, 5), e = b > 3 ? rnd(2, 3) : rnd(2, 4); return numQ(`What is ${b}${p(e)}?`, b ** e, [b * e, b ** (e - 1), b ** e + b], `Multiply ${b} by itself ${e} times: ${b ** e}.`); },
  () => { const r = rnd(4, 15); return numQ(`What is √${r * r}?`, r, [r * 2, r + 1, r * r / 2], `${r} × ${r} = ${r * r}.`); },
  () => { const x = rnd(2, 5), a = rnd(2, 5), b = rnd(2, 4); return { q: `Simplify ${x}${p(a)} × ${x}${p(b)}.`, a: x + p(a + b), o: [x * x + p(a + b), x + p(a * b === a + b ? a + b + 2 : a * b), x + p(a + b + 1)], x: `Keep the base and add the powers: ${a} + ${b} = ${a + b}.` }; }]; })());
add(4, 0, 'The Pythagorean theorem', 'a² + b²|=|c²', 'c is the longest side', ['Right triangles only: The rule works when one angle is 90°.', 'Finding the longest side: Square the two short sides, add them, then take the square root.', 'Finding a short side: Subtract instead. a² = c² − b².'], ['The short sides are 6 cm and 8 cm. Find the longest side.', ['6² + 8² = 36 + 64 = 100.', '√100 = 10.'], '10 cm'], (() => { const T = () => { const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = rnd(1, 3); return [a * k, b * k, c * k]; }; return [
  () => { const [a, b, c] = T(); return numQ(`A right triangle has short sides ${a} cm and ${b} cm. Find the longest side.`, c, [a + b, c + 1, b + 1], `${a}² + ${b}² = ${a * a + b * b}, and √${c * c} = ${c}.`, n => n + ' cm'); },
  () => { const [a, b, c] = T(); return numQ(`The longest side of a right triangle is ${c} cm. One short side is ${b} cm. Find the other.`, a, [c - b, a + 1, a + 2], `${c}² − ${b}² = ${a * a}, and √${a * a} = ${a}.`, n => n + ' cm'); },
  () => { const [a, b, c] = T(); return numQ(`A ladder reaches ${b} m up a wall. Its foot is ${a} m from the wall. How long is the ladder?`, c, [a + b, b, c + 2], `The ladder is the longest side: √(${a * a} + ${b * b}) = ${c}.`, n => n + ' m'); }]; })());
add(4, 0, 'Probability', '1 out of 6|1/6|chance', 'Wanted results over all results', ['The rule: Probability = number of wanted results ÷ number of all possible results.', 'From 0 to 1: 0 means impossible and 1 means certain.', 'Not happening: The chance that something does not happen is 1 minus the chance that it does.'], ['A bag has 3 red and 5 blue balls. What is the chance of red?', ['There are 3 + 5 = 8 balls.', '3 of them are red.'], '3/8'], (() => { const Q = (q, a, o, x) => { const w = []; for (const k of o) if (k !== a && !w.includes(k)) w.push(k); for (let i = 1; w.length < 3; i++) { const k = `${i}/${11 + i}`; if (!w.includes(k)) w.push(k); } return { q, a, o: w.slice(0, 3), x }; }; return [
  () => { const r = rnd(2, 6), b = rnd(3, 8); return Q(`A bag has ${r} red and ${b} blue balls. You take one. What is the chance of red?`, fr(r, r + b), [fr(r, b), fr(b, r + b), fr(1, r)], `${r} of the ${r + b} balls are red.`); },
  () => { const [w, a] = pick([['an even number', '1/2'], ['a 6', '1/6'], ['a number more than 4', '1/3'], ['a number less than 6', '5/6']]); return Q(`You roll a fair die. What is the chance of ${w}?`, a, ['1/2', '1/6', '1/3', '5/6', '2/3'].sort(() => Math.random() - .5), 'Count the wanted numbers out of 1, 2, 3, 4, 5 and 6.'); },
  () => { const d = pick([5, 8, 10]), n = pick([1, 3]); return Q(`The chance of rain is ${n}/${d}. What is the chance of no rain?`, fr(d - n, d), [fr(n, d), fr(d - n - 1, d), fr(1, 2)], `1 − ${n}/${d} = ${fr(d - n, d)}.`); }]; })());
add(4, 1, 'Active and passive voice', 'Ana wrote it.|It was written|by Ana.', 'Who does the action?', ['Active: The subject does the action: The chef cooked the fish.', 'Passive: The subject receives the action: The fish was cooked by the chef.', 'Which to use: Active is usually clearer. Passive helps when the doer is unknown or not important.'], null, `
Which sentence is active?|The boy kicked the ball.|The ball was kicked.|The ball was kicked by the boy.|The game was won.|The subject, the boy, does the action.
Which sentence is passive?|The cake was eaten.|She ate the cake.|She is eating.|She likes cake.|The cake receives the action.
Change to active: "The letter was sent by Mia."|Mia sent the letter.|The letter sent Mia.|Mia was sent the letter.|The letter is by Mia.|Put the doer first.
Change to passive: "Dogs chased the thief."|The thief was chased by dogs.|The thief chased dogs.|Dogs were chased.|The thief is chasing.|The receiver becomes the subject.
When is passive useful?|When the doer is unknown|In every sentence|Never|Only in questions|For example: My bike was stolen.
Which words make a passive verb?|was built|is building|has|builds|Use a form of be and a past participle.
"Mistakes were made." What is missing?|who made them|the verb|the subject|a full stop|Passive can hide the doer.`);
add(4, 1, 'Figurative language', 'simile|metaphor|hyperbole', 'Words that mean more than they say', ['Simile and metaphor: A simile compares with like or as: as brave as a lion. A metaphor says one thing is another: Her voice is music.', 'Personification: It gives human actions to things: The wind whispered.', 'Hyperbole: A huge exaggeration: I have told you a million times.'], null, `
"Her smile was like sunshine." What is this?|simile|metaphor|hyperbole|personification|It compares using like.
"Time is a thief." What is this?|metaphor|simile|hyperbole|rhyme|It says that one thing is another.
"The leaves danced in the wind." What is this?|personification|simile|hyperbole|a fact|Leaves cannot really dance.
"I am so hungry I could eat a horse." What is this?|hyperbole|metaphor|simile|personification|It is a big exaggeration.
What does "a storm of protest" mean?|strong, loud disagreement|heavy rain|a quiet meeting|bad weather|It compares anger to a storm.
Which one is a simile?|He ran as fast as lightning.|He was lightning.|Lightning ran.|He ran.|It uses as ... as.
Why do writers use figurative language?|To create a picture or feeling|To confuse readers|To save paper|To list facts|It helps readers imagine.`);
add(4, 1, 'Fact and opinion', 'can be checked|a view|signal words', 'Can you prove it?', ['Fact: It can be checked: Manila is the capital of the Philippines.', 'Opinion: It is what someone thinks: Manila is the most exciting city.', 'Signal words: Best, worst, should, beautiful and I believe often show an opinion.'], null, `
Which is a fact?|Water boils at 100°C at sea level.|Water is the best drink.|Everyone should like water.|Cold water is nicer.|It can be tested.
Which is an opinion?|Basketball is the most exciting sport.|A basketball team has five players on court.|Basketball uses a ball.|The game was invented in 1891.|"Most exciting" is a view.
Which word signals an opinion?|should|measured|counted|recorded|Should tells what someone thinks is right.
"The movie lasts 95 minutes and is boring." Which part is fact?|It lasts 95 minutes|It is boring|Both|Neither|The time can be checked.
How can you check a fact?|Look in a reliable source|Ask who shouts loudest|Count the likes|Guess|Reliable sources give evidence.
An opinion is stronger when it has:|reasons and evidence|capital letters|many adjectives|a loud voice|Support makes a view more convincing.
A false statement that can be checked is:|an incorrect statement of fact|an opinion|a metaphor|a question|"The Moon is made of cheese" can be tested and shown false.`);
add(4, 1, 'Writing a strong paragraph', 'topic sentence|support|closing', 'One paragraph, one main point', ['Topic sentence: Tell the reader the main point first.', 'Support: Add reasons, facts or examples. Stay on the same point.', 'Linking words: First, for example, however and as a result guide the reader.'], null, `
What does a topic sentence do?|States the main point|Gives a small detail|Ends the essay|Asks for money|It tells the reader what the paragraph is about.
Which is the best topic sentence?|Walking to school has three benefits.|My shoes are blue.|I walked yesterday.|It is 2 km.|It gives a clear point to develop.
Topic: benefits of reading. Which sentence does not belong?|My cousin sells books.|Reading builds vocabulary.|Stories teach about other cultures.|Reading can help you relax.|It is not about benefits.
Which word shows contrast?|however|therefore|also|first|However turns to a different idea.
Which word shows a result?|therefore|although|meanwhile|for example|Therefore introduces what follows.
What should each new paragraph have?|its own main point|a new title|only one sentence|a quotation|One paragraph covers one main point.
What should you do after writing a draft?|Read it again and improve it|Hand it in at once|Make the letters bigger|Delete the topic sentence|Good writers revise.`);
add(4, 2, 'Atoms and elements', 'protons|neutrons|electrons', 'The parts of an atom', ['Inside an atom: Protons and neutrons are in the nucleus. Electrons are outside it.', 'Elements: The number of protons decides the element. Every carbon atom has 6 protons.', 'Compounds: Atoms of different elements can join. Water, H₂O, has 2 hydrogen atoms and 1 oxygen atom.'], null, `
Which particle has a negative charge?|electron|proton|neutron|nucleus|Protons are positive and neutrons have no charge.
What decides which element an atom is?|number of protons|number of neutrons|its size|its colour|This is the atomic number.
Where are protons found?|in the nucleus|outside the atom|between atoms|in light|They sit in the centre with neutrons.
How many hydrogen atoms are in one H₂O molecule?|2|1|3|0|The small 2 belongs to hydrogen.
Which is a compound?|carbon dioxide|oxygen|gold|iron|It has two elements: carbon and oxygen.
A neutral atom has 8 protons. How many electrons does it have?|8|16|4|0|The charges must balance.
What is the symbol for sodium?|Na|So|S|Sd|It comes from the Latin word natrium.`);
add(4, 2, 'Heredity', 'genes|parents|traits', 'How traits are passed on', ['Genes: Genes are parts of DNA that help decide traits. You receive half of your DNA from each parent.', 'Dominant and recessive: A dominant form shows with only one copy. A recessive form shows only with two copies.', 'Not only genes: Height, weight and skills also depend on food, practice and surroundings.'], ['Both plants are Tt. T, tall, is dominant. What fraction of their young are expected to be short?', ['The possible pairs are TT, Tt, Tt and tt.', 'Only tt is short.'], '1/4'], `
What are genes made of?|DNA|sugar|water|bone|Genes are sections of DNA.
How much of your DNA comes from each parent?|about half|all from one|a quarter|none|You receive one set from each parent.
T is dominant for tall. Which plant is short?|tt|TT|Tt|none of them|A recessive trait needs two copies.
Two Tt plants are crossed. What fraction are expected to be tall?|3/4|1/4|1/2|all|TT, Tt and Tt are tall.
Which trait is learned, not inherited?|speaking a language|natural eye colour|blood type|natural hair colour|Nobody is born knowing a language.
How many chromosomes do most human body cells have?|46|23|48|12|They come in 23 pairs.
What is a mutation?|a change in DNA|a kind of cell|a dominant trait|a parent|It can be harmful, helpful or have no effect.`);
add(4, 2, 'Earthquakes and volcanoes', 'plates|move|shake', 'Earth\'s surface is in moving pieces', ['Plates: Earth\'s outer layer is broken into plates that move a few centimetres a year.', 'Ring of Fire: The Philippines is in this zone around the Pacific, where many earthquakes and eruptions happen.', 'Stay safe: During shaking: drop, cover and hold on. Near the coast, move to high ground after a strong quake.'], null, `
What causes most earthquakes?|movement of Earth's plates|heavy rain|the Moon|wind|Stress builds up and is suddenly released.
What should you do during an earthquake indoors?|Drop, cover and hold on|Run down the stairs|Use the elevator|Stand by a window|This protects you from falling objects.
What is melted rock under the ground called?|magma|lava|ash|crust|It is called lava once it reaches the surface.
What zone is the Philippines in?|the Pacific Ring of Fire|the Arctic Circle|the Sahara|the Tropic of Cancer only|It has many volcanoes and earthquakes.
What is the point on the surface above an earthquake's start?|epicentre|crater|core|trench|The start underground is called the focus.
A strong quake shakes a beach. What should you do next?|Move to high ground|Watch the waves|Swim out|Wait on the sand|A tsunami may follow.
What instrument records earthquakes?|seismograph|barometer|thermometer|telescope|It draws the ground's movement.`);
add(4, 2, 'Energy and how it changes', 'potential|kinetic|heat', 'Energy changes form but is not lost', ['Two main kinds: Kinetic energy is energy of movement. Potential energy is stored energy.', 'Conservation: Energy cannot be created or destroyed. It only changes form.', 'Waste heat: Machines always change some energy into heat that spreads out.'], null, `
What energy does a moving bus have?|kinetic|nuclear|sound only|no energy|Moving things have kinetic energy.
A book on a high shelf has what energy?|gravitational potential|kinetic|light|electrical|It is stored because of its height.
What does a lamp change electrical energy into?|light and heat|sound and food|kinetic only|nothing|Some energy always becomes heat.
What does the law of conservation say?|Energy changes form but is not destroyed|Energy runs out|Machines make energy|Heat is not energy|The total stays the same.
Where is a swing's kinetic energy greatest?|at the lowest point|at the highest point|when it is still|nowhere|It moves fastest at the bottom.
Which is a renewable source?|wind|coal|oil|natural gas|Wind is not used up.
What energy is stored in food?|chemical|light|sound|magnetic|Your body releases it.`);
// ================= AGES 16–18 =================
add(5, 0, 'Quadratic equations', 'x² + 5x + 6|(x+2)(x+3)|x = −2, −3', 'Factor, then set each part to zero', ['Factoring: For x² + bx + c, find two numbers that multiply to c and add to b.', 'Zero product: If two factors multiply to 0, at least one of them is 0.', 'The formula: x = (−b ± √(b² − 4ac)) / 2a always works. If b² − 4ac is negative, there are no real solutions.'], ['Solve x² − 7x + 12 = 0.', ['Two numbers multiply to 12 and add to −7: −3 and −4.', '(x − 3)(x − 4) = 0.'], 'x = 3 or x = 4'], (() => { const sg = (n, v) => n === 0 ? '' : ` ${n < 0 ? '−' : '+'} ${Math.abs(n) === 1 && v ? '' : Math.abs(n)}${v}`, W = (a, b) => { const [x, y] = [a, b].sort((p, q) => p - q), m = n => n < 0 ? '−' + -n : n; return x === y ? `x = ${m(x)}` : `x = ${m(x)} or ${m(y)}`; }; return [
  () => { let a = rnd(1, 7), b = rnd(1, 7); if (a === b) b++; const s = pick([1, -1]); a *= s; b *= s; return { q: `Solve x²${sg(-(a + b), 'x')}${sg(a * b, '')} = 0.`, a: W(a, b), o: [W(-a, -b), W(a, -b), W(a + s, b + 2 * s)], x: `The factors are (x${sg(-a, '')}) and (x${sg(-b, '')}).` }; },
  () => { const r = rnd(3, 12); return { q: `Solve x² = ${r * r}.`, a: `x = ${r} or −${r}`, o: [`x = ${r} only`, `x = ${r * r / 2} or −${r * r / 2}`, `x = −${r} only`], x: `Both ${r}² and (−${r})² equal ${r * r}.` }; },
  () => { const a = rnd(1, 3), b = rnd(1, 6), c = rnd(1, 4), D = b * b - 4 * a * c; return { q: `How many real solutions does ${a === 1 ? '' : a}x²${sg(b, 'x')}${sg(c, '')} = 0 have?`, a: D > 0 ? 'Two' : D === 0 ? 'One' : 'None', o: ['Two', 'One', 'None', 'Four'].filter(x => x !== (D > 0 ? 'Two' : D === 0 ? 'One' : 'None')), x: `b² − 4ac = ${b * b} − ${4 * a * c} = ${D < 0 ? '−' + -D : D}.` }; }]; })());
add(5, 0, 'Simple and compound interest', '₱1,000|10%|2 years', 'Compound interest earns interest on interest', ['Simple interest: Interest = principal × rate × time. It is the same each year.', 'Compound interest: Amount = P(1 + r)ᵗ. Each year\'s interest joins the total.', 'Why it matters: Compounding helps savings grow, and makes unpaid loans grow too.'], ['₱1,000 earns 10% a year, compounded yearly. How much is there after 2 years?', ['Year 1: 1,000 × 1.10 = 1,100.', 'Year 2: 1,100 × 1.10 = 1,210.'], '₱1,210'], [
  () => { const p = rnd(2, 20) * 500, r = rnd(2, 10), t = rnd(2, 5); return numQ(`Find the simple interest on ${php(p)} at ${r}% a year for ${t} years.`, p * r * t / 100, [p * r / 100, p + p * r * t / 100, p * r * (t - 1) / 100], `${php(p)} × ${r / 100} × ${t} = ${php(p * r * t / 100)}.`, php); },
  () => { const p = rnd(1, 9) * 1000, r = pick([5, 10, 20]), a = Math.round(p * (1 + r / 100) ** 2 * 100) / 100; return numQ(`${php(p)} earns ${r}% a year, compounded yearly. How much is there after 2 years?`, a, [p * (1 + 2 * r / 100), p * (1 + r / 100), a + p * r / 100], `${php(p)} × ${1 + r / 100} × ${1 + r / 100} = ${php(a)}.`, php); },
  () => { const p = rnd(2, 9) * 1000, r = pick([5, 10, 20]); return numQ(`${php(p)} earns ${r}% a year for 2 years. How much more does compound interest give than simple interest?`, p * (r / 100) ** 2, [p * r / 100, 2 * p * r / 100, p * (r / 100) ** 2 * 2], `The extra is interest on the first year's interest: ${php(p * r / 100)} × ${r / 100}.`, php); }]);
add(5, 0, 'Statistics: centre and spread', 'mean|median|mode', 'Three ways to describe the middle', ['Mean, median, mode: The mean is the average. The median is the middle value in order. The mode is the most common.', 'Outliers: One extreme value pulls the mean, but barely moves the median.', 'Spread: The range is the highest minus the lowest. Standard deviation tells how far values usually are from the mean.'], ['Find the median of 9, 3, 7, 5, 4.', ['Put them in order: 3, 4, 5, 7, 9.', 'The middle value is the third.'], '5'], [
  () => { const m = rnd(8, 30), v = [m - rnd(4, 7), m - rnd(1, 3), m, m + rnd(1, 3), m + rnd(5, 9)]; return numQ(`Find the median of ${[...v].sort(() => Math.random() - .5).join(', ')}.`, m, [v[1], v[3], v[4] - v[0]], `In order: ${v.join(', ')}. The middle value is ${m}.`); },
  () => { const lo = rnd(3, 15), hi = lo + rnd(8, 25), a = rnd(lo + 1, hi - 1); return numQ(`Find the range of ${[a, hi, lo].join(', ')}.`, hi - lo, [hi, a - lo, hi + lo], `${hi} − ${lo} = ${hi - lo}.`); },
  () => { const [q, a, o, x] = pick([['Five salaries are similar and one is very high. Which measure describes a typical salary best?', 'median', ['mean', 'range', 'maximum'], 'The very high value pulls the mean up.'], ['Two classes have the same mean, but class B has a larger standard deviation. What does it tell you?', 'Scores in B are more spread out', ['B scored higher', 'B has more students', 'B has a higher median'], 'Standard deviation measures spread.'], ['Which measure is best for the most popular shoe size?', 'mode', ['mean', 'median', 'range'], 'The mode is the most common value.'], ['Every score rises by 5. What happens to the range?', 'It stays the same', ['It rises by 5', 'It doubles', 'It falls by 5'], 'The highest and lowest both rise by 5.']]); return { q, a, o, x }; }]);
add(5, 0, 'Trigonometry in right triangles', 'sin = O/H|cos = A/H|tan = O/A', 'Remember SOH CAH TOA', ['Name the sides: The hypotenuse is opposite the right angle. The opposite and adjacent sides depend on the angle you use.', 'The ratios: sin = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse, tan = opposite ÷ adjacent.', 'Useful values: sin 30° = 1/2, cos 60° = 1/2 and tan 45° = 1.'], ['A 10 m ramp makes a 30° angle with the ground. How high does it rise?', ['The height is opposite the angle and the ramp is the hypotenuse.', 'Height = 10 × sin 30° = 10 × 1/2.'], '5 m'], [
  () => { const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]), [f, n, d] = pick([['sin', a, c], ['cos', b, c], ['tan', a, b]]); return { q: `In a right triangle, the side opposite angle A is ${a}, the adjacent side is ${b} and the hypotenuse is ${c}. What is ${f} A?`, a: `${n}/${d}`, o: [`${a}/${c}`, `${b}/${c}`, `${a}/${b}`, `${b}/${a}`].filter(x => x !== `${n}/${d}`).slice(0, 3), x: { sin: 'sin = opposite ÷ hypotenuse.', cos: 'cos = adjacent ÷ hypotenuse.', tan: 'tan = opposite ÷ adjacent.' }[f] }; },
  () => { const h = rnd(3, 20) * 2; return numQ(`A ${h} m cable makes a 30° angle with the ground. How high does it reach?`, h / 2, [h, h / 4, h * 2], `Height = ${h} × sin 30° = ${h} × 1/2 = ${h / 2}.`, n => n + ' m'); },
  () => { const d = rnd(5, 40); return numQ(`From ${d} m away, the top of a pole is at an angle of 45° from the ground. How tall is the pole?`, d, [d / 2, d * 2, d + 45], `tan 45° = 1, so the height equals the distance: ${d} m.`, n => n + ' m'); }]);
add(5, 1, 'Reading critically', 'who?|why?|evidence?', 'Questions to ask of any text', ['Purpose: Ask whether the writer wants to inform, persuade, sell or entertain.', 'Bias: Look for loaded words, missing viewpoints and who gains from the message.', 'Check it: Find the original source, look at the date and compare it with other reliable sources.'], null, `
"This miracle phone will change your life!" What is the purpose?|to sell|to inform neutrally|to explain a process|to report a study|Exaggerated praise is common in advertising.
Which source is likely to be most reliable on rainfall data?|the national weather agency|an anonymous post|a T-shirt advert|a chain message|It collects and publishes the measurements.
Which phrase shows bias?|the reckless plan|the 2024 plan|the city's plan|the second plan|"Reckless" pushes a judgement.
A photo has no date or source. What should you do first?|Look for the original|Share it quickly|Assume it is new|Add a caption|Old or edited images often spread out of context.
A drink company pays for a study on its drink. What should readers do?|Check the methods and other studies|Accept it at once|Reject it without reading|Ignore the funding|Funding does not prove an error, but it calls for care.
What is an inference?|a conclusion based on evidence|a copied sentence|a personal wish|a title|It goes beyond what is stated, but the text supports it.
Two events happen together. What can you conclude?|They are linked in time, but cause is not proven|One caused the other|Neither happened|It must be chance|Correlation is not proof of cause.`);
add(5, 1, 'Formal and informal style', 'kids|children|obtain', 'Match the words to the reader', ['Formal writing: Use full words and exact verbs. Avoid slang and most contractions.', 'Be clear, not fancy: Formal does not mean difficult. "Use" is often better than "utilise".', 'Know your reader: A message to a friend and a letter to a school need different words.'], null, `
Which is best for a letter to a principal?|I would like to request a meeting.|Hey, wanna meet?|Gimme a time.|Meet me ASAP!!!|It is polite and complete.
Which is the more formal word for "get"?|obtain|grab|snag|nab|Obtain suits formal writing.
Which sentence is informal?|The results are kinda weird.|The results were unexpected.|The findings differ.|The data suggest a change.|"Kinda" and "weird" are casual.
Which is clearest?|Please submit the form by Friday.|Submission of the form is to be effected by Friday.|The form, by Friday, submission is needed.|Friday is when the form thing is due.|It is direct and polite.
How should a formal email begin?|Dear Ms Reyes,|Yo!|Hey you,|Sup,|Use a respectful greeting and the name.
Which contraction is written in full for formal work?|cannot, not can't|can't, not cannot|cant|can not't|Formal writing usually avoids contractions.
"A lot of people" is best replaced by:|many people|tons of people|loads of folks|a bunch of people|Many is short and formal.`);
add(5, 1, 'Paraphrasing and citing', 'read|rewrite|cite', 'Use sources honestly', ['Paraphrase: Put the idea fully into your own words and sentence structure, and still cite it.', 'Quote: Use the exact words inside quotation marks, and cite them.', 'What needs a citation: Any idea, data or image from someone else. Common knowledge does not.'], null, `
You change three words of a sentence and give no source. What is this?|plagiarism|paraphrasing|summarising|editing|The structure and idea are still someone else's.
What must a direct quotation have?|quotation marks and a source|bold letters|your opinion|a new title|Readers must see the exact words and where they came from.
Does a paraphrase need a citation?|Yes, the idea is not yours|No, the words are yours|Only in Science|Only if it is long|The idea still belongs to the source.
Which needs no citation?|Water freezes at 0°C.|A survey's exact results|An author's theory|A photograph from a website|It is common knowledge.
What is a summary?|a short version of the main points|a word-for-word copy|a list of quotations|an opinion|It leaves out small details.
What is a good first step in paraphrasing?|Read until you understand, then write without looking|Swap words one by one|Copy and delete commas|Translate it twice|This helps you use your own structure.
Which detail helps readers find a source?|author, title and date|the font size|the number of pages you read|your grade|These identify the source.`);
add(5, 1, 'Common sentence errors', 'run-on|fragment|parallel', 'Three errors to fix', ['Fragment: It is not a complete thought: Because it rained. Join it to a full sentence.', 'Run-on: Two full sentences are pushed together. Use a full stop, a semicolon or a joining word.', 'Parallel structure: Keep items in the same form: reading, writing and running.'], null, `
Which is a fragment?|When the bell rang.|The bell rang.|We left when the bell rang.|Ring the bell.|It leaves the reader waiting for the rest.
Fix: "I was tired I went home."|I was tired, so I went home.|I was tired, I went home.|I was tired I, went home.|Tired I was home.|A comma and a joining word link two full sentences.
Which is parallel?|She likes hiking, swimming and reading.|She likes hiking, to swim and books.|She likes to hike, swimming and reads.|She likes hikes, swim and reading.|All three items have the same form.
Which is correct?|Walking home, I saw a rainbow.|Walking home, a rainbow appeared.|Walking home, the rain fell.|Walking home, it was a rainbow.|The person walking must be the subject.
Which is correct?|There are fewer cars today.|There are less cars today.|There is fewer cars today.|There are lesser cars today.|Use fewer for things that you can count.
Which is correct?|If I were you, I would apply.|If I was you, I will apply.|If I am you, I would apply.|If I were you, I will apply.|Use were for an unreal situation.
"The team, along with its coaches, ___ here."|is|are|were|have|The subject is team. The phrase between commas does not change it.`);
add(5, 2, 'Balancing chemical equations', '2H₂ + O₂|→|2H₂O', 'The same atoms on both sides', ['Conservation of mass: Atoms are not created or destroyed in a chemical reaction. They are rearranged.', 'How to balance: Change only the big numbers in front, never the small ones inside a formula.', 'Signs of a reaction: Look for a new gas, a colour change, heat or light, or a new solid.'], ['Balance: __N₂ + __H₂ → __NH₃', ['N₂ has 2 nitrogen atoms, so make 2NH₃.', '2NH₃ has 6 hydrogen atoms, so use 3H₂.'], 'N₂ + 3H₂ → 2NH₃'], `
Balance: __H₂ + O₂ → 2H₂O|2|1|3|4|2H₂O has 4 hydrogen atoms, so 2H₂ is needed.
What stays the same in a chemical reaction?|number of each kind of atom|colour|state|temperature|Atoms are only rearranged.
Which number may you change when balancing?|the coefficient in front|the subscript|the symbol|the charge|Changing a subscript makes a different substance.
Which is a chemical change?|iron rusting|ice melting|cutting paper|dissolving sugar|A new substance, rust, forms.
Balance: CH₄ + __O₂ → CO₂ + 2H₂O|2|1|3|4|The right side has 4 oxygen atoms.
What are the starting substances called?|reactants|products|catalysts|elements|Products are what you end with.
What does a catalyst do?|speeds up a reaction without being used up|stops a reaction|becomes the product|cools everything|It lowers the energy needed to start.`);
add(5, 2, 'DNA and proteins', 'DNA|RNA|protein', 'From code to working part', ['The code: DNA has four bases. A pairs with T, and C pairs with G.', 'Transcription: The code of a gene is copied into messenger RNA. RNA uses U instead of T.', 'Translation: Ribosomes read the RNA three bases at a time. Each group, a codon, stands for an amino acid or a stop.'], null, `
Which base pairs with A in DNA?|T|C|G|U|In DNA, A pairs with T.
Which base does RNA use in place of T?|U|A|G|C|RNA has uracil.
Where are proteins made?|ribosomes|cell wall|vacuole|chloroplast only|Ribosomes read messenger RNA.
What is a codon?|three RNA bases|a protein|a sugar|two genes|Each codon stands for an amino acid or a stop.
What is the DNA partner strand of ATCG?|TAGC|ATCG|UAGC|GCTA|A pairs with T, and C pairs with G.
What are proteins made of?|amino acids|fatty acids|sugars|minerals|They are joined in long chains.
What is copying DNA into RNA called?|transcription|translation|replication|digestion|Translation comes next.`);
add(5, 2, 'Ecosystems and the carbon cycle', 'plants|animals|air', 'Carbon keeps moving', ['Cycling: Plants take in carbon dioxide in photosynthesis. Living things release it in respiration.', 'Fossil fuels: Burning coal, oil and gas adds carbon that was stored for millions of years.', 'Energy flow: Only about a tenth of the energy passes to the next level of a food chain.'], null, `
Which process takes carbon dioxide out of the air?|photosynthesis|respiration|burning|decay|Plants use it to make sugar.
Which process adds carbon dioxide to the air?|burning coal|photosynthesis|planting trees|condensation|Stored carbon is released.
About how much energy passes to the next level of a food chain?|10%|90%|50%|100%|Much is used for life processes or lost as heat.
What does biodiversity mean?|the variety of living things|the number of trees|the amount of rain|the size of an animal|It includes variety in genes, species and ecosystems.
What do decomposers return to the soil?|nutrients|plastic|sunlight|oxygen only|Plants can use them again.
What is a likely effect of removing a top predator?|Its prey may increase|All plants vanish at once|Nothing changes|The Sun dims|Fewer are hunted, which can then affect plants.
Why is carbon dioxide called a greenhouse gas?|It absorbs and re-emits heat|It is green|It blocks all sunlight|It cools the air|It keeps some heat near the surface.`);
add(5, 2, 'Acids, bases and pH', 'pH 0|pH 7|pH 14', 'Acid, neutral, base', ['The scale: Below 7 is acidic, 7 is neutral and above 7 is basic, at room temperature.', 'Tenfold steps: Each step of 1 means ten times more or less acidity. pH 3 is ten times more acidic than pH 4.', 'Neutralising: An acid and a base react to form a salt and water. Never mix cleaning products at home, as some make poisonous gas.'], null, `
What is the pH of pure water at 25°C?|7|0|14|1|It is neutral.
Which is acidic?|calamansi juice|soap|baking soda in water|pure water|It contains citric acid.
How much more acidic is pH 2 than pH 4?|100 times|2 times|20 times|10 times|Two steps of ten: 10 × 10.
What forms when an acid and a base neutralise?|a salt and water|two acids|oxygen only|a metal|For example, HCl + NaOH → NaCl + H₂O.
A solution has pH 11. What is it?|basic|acidic|neutral|pure water|It is above 7.
What colour does blue litmus turn in acid?|red|green|blue|yellow|Acids turn blue litmus red.
Why should cleaning products never be mixed?|Some react to make poisonous gas|They become water|They lose their smell|They turn to salt|For example, bleach and acid release chlorine gas.`);
