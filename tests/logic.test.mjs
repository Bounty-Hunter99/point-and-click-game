// Logic tests: the whole puzzle chain must be solvable, in story order, with no dead ends.
import { freshState, has, lampReady } from '../game/src/state.js';
import { interact, objectiveLine } from '../game/src/puzzles.js';
import { ROOMS } from '../game/src/world.js';

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass += 1; console.log('PASS', name); }
  else { fail += 1; console.log('FAIL', name); }
}
function hs(room, id) { return ROOMS[room].hotspots.find((h) => h.id === id); }
function use(state, item, room, id) { state.selected = item; const r = interact(state, hs(room, id)); state.selected = null; return r; }

const s = freshState();
// Story order: logbook first
let r = interact(s, hs('kitchen', 'logbook'));
check('logbook read', s.flags.readLog && r.lines.length === 2);
check('objective mentions oil', objectiveLine(s).includes('oil'));
// Gather kitchen items
interact(s, hs('kitchen', 'cupboard'));
check('oil can taken', has(s, 'oilcan'));
interact(s, hs('kitchen', 'cat'));
check('cat hints teapot', s.flags.metCat);
interact(s, hs('kitchen', 'teapot'));
check('brass key from teapot', has(s, 'brasskey'));
interact(s, hs('kitchen', 'mantel'));
check('matches taken', has(s, 'matches'));
// Kettle chain
interact(s, hs('kitchen', 'sink'));
check('kettle taken', has(s, 'kettle'));
interact(s, hs('kitchen', 'sink'));
check('kettle filled', s.flags.kettleFilled);
r = use(s, 'kettle', 'kitchen', 'stove');
check('cold stove refuses kettle', !s.flags.madeTea);
use(s, 'matches', 'kitchen', 'stove');
check('stove lit', s.flags.stoveLit);
use(s, 'kettle', 'kitchen', 'stove');
check('tea made', has(s, 'tea') && !has(s, 'kettle'));
// Study chain
r = interact(s, hs('study', 'drawer'));
check('drawer locked without key use', !s.flags.drawerOpen);
use(s, 'brasskey', 'study', 'drawer');
check('drawer unlocked', s.flags.drawerOpen);
interact(s, hs('study', 'drawer'));
check('lens taken', has(s, 'lens'));
interact(s, hs('study', 'note'));
check('note read', s.flags.readNote);
// Bram chain: he remembers
const s2 = freshState();
let lines = interact(s2, hs('shore', 'bram')).lines;
check('bram asks for something hot', s2.flags.bramThirsty && lines.length === 3);
lines = interact(s2, hs('shore', 'bram')).lines;
check('bram remembers he is still cold', lines[0].text.includes('Still cold'));
interact(s, hs('shore', 'boathouse'));
check('scissors taken', has(s, 'scissors'));
r = interact(s, hs('shore', 'bram'));
check('tea earns the crank', has(s, 'crank') && s.flags.bramHelped && !has(s, 'tea'));
lines = interact(s, hs('shore', 'bram')).lines;
check('bram remembers the tea afterwards', lines[0].text.includes('That tea'));
// Lamp: wrong order refused, right order wins
r = use(s, 'matches', 'lamp', 'lamp');
check('lamp refuses to light half-ready', !s.flags.lampLit);
use(s, 'oilcan', 'lamp', 'lamp');
check('oil poured', s.flags.lampOiled);
use(s, 'scissors', 'lamp', 'lamp');
check('wick trimmed', s.flags.wickTrimmed);
use(s, 'lens', 'lamp', 'lamp');
check('lens fitted', s.flags.lensFitted && !has(s, 'lens'));
use(s, 'crank', 'lamp', 'crankSocket');
check('crank fitted', s.flags.crankFitted && lampReady(s));
r = use(s, 'matches', 'lamp', 'lamp');
check('lamp lights and wins', s.flags.lampLit && r.effect === 'win');
// Wrong item use gives a story hint, not silence
const s3 = freshState();
r = use(s3, 'oilcan', 'kitchen', 'cat');
check('wrong use is answered', r.lines[0].text.includes('doesn\u2019t belong'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
