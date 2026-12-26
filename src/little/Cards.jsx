import { useEffect, useState } from 'react';
import { after, praise } from '../voice.js';
import { ding, pop } from '../sound.js';
import { Icon } from '../art.jsx';
import It from './It.jsx';
import { speak } from './acts.jsx';
export const GUESS = ['What is this? Tap the card!', 'Do you know this one?', 'Ooh, what could it be?', 'And this one? Tap to see!', 'Can you guess? Tap the card!'];
// Flashcards. The child guesses, flips the card and hears the word
export default function Cards({ list, done }) {
  const [i, setI] = useState(0), [up, setUp] = useState(false), c = list[i], last = i + 1 === list.length;
  useEffect(() => { speak(GUESS[i % 5]); }, [i]);
  const flip = () => { pop(); setUp(true); speak(c.w + '!', c.a && c.w + '!'); }, next = () => { if (last) { ding(); speak(praise()); after(900, done); } else { pop(); setUp(false); setI(i + 1); } };
  return <div className="fcs"><p className="lcount">Card {i + 1} of {list.length}</p><button key={i} className={'fcard' + (up ? ' up' : '')} aria-label={up ? c.w : 'Tap to turn the card'} onClick={flip}><span className="fin"><span className="ff"><It x={c.p} /><em>Tap me!</em></span><span className="fb"><It x={c.p} /><b>{c.w}</b></span></span></button>
    <div className="fnav"><button className="lgo alt" onClick={flip}><Icon i="on" />{up ? 'Hear it again' : 'Turn the card'}</button>{up && <button className="lgo" onClick={next}>{last ? 'All done!' : 'Next card'}<Icon i="next" /></button>}</div></div>;
}
