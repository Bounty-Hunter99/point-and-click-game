// Logic tests v2: the whole puzzle chain must be solvable, in story order, with no
// dead ends — including the toolbox code, the manual gate, item combination, the
// flare, Bram's topics, Miso's progress hints, and the three-tier hint system.
import { freshState, has, lampReady, setCodeDigit } from '../game/src/state.js';
import { interact, objectiveLine, nextStep, hintLine, combineItems, examineItem, submitCode } from '../game/src/puzzles.js';
import { ROOMS } from '../game/src/world.js';

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass += 1; console.log('PASS', name); }
  else { fail += 1; console.log('FAIL', name); }
}
function hs(room, id) { return ROOMS[room].hotspots.find((h) => h.id === id); }
function use(state, item, room, id) { state.selected = item; const r = interact(state, hs(room, id)); state.selected = null; return r; }

const s = freshState();
// Onboarding: first objective is the logbook
check('first objective is the logbook', objectiveLine(s).includes('logbook') && nextStep(s) === 'logbook');
let r = interact(s, hs('kitchen', 'logbook'));
check('logbook read with margin note', s.flags.readLog && r.lines.length === 3 && r.lines[2].text.includes('Toolbox code'));
check('objective mentions oil after logbook', objectiveLine(s).includes('oil'));
// Hint tiers escalate and reset per step
check('hint tier 1 is vague', hintLine(s).includes('Miso'));
check('hint tier 2 narrows', hintLine(s).includes('teapot'));
check('hint tier 3 is explicit', hintLine(s).includes('Click the teapot'));
check('hint stays at tier 3', hintLine(s).includes('Click the teapot'));
// Gather kitchen items
interact(s, hs('kitchen', 'cupboard'));
check('oil can taken', has(s, 'oilcan'));
interact(s, hs('kitchen', 'cat'));
check('cat hints teapot', s.flags.metCat);
interact(s, hs('kitchen', 'teapot'));
check('brass key from teapot', has(s, 'brasskey'));
check('hint resets on new step', hintLine(s).includes('locked away'));
interact(s, hs('kitchen', 'mantel'));
check('matches taken', has(s, 'matches'));
interact(s, hs('kitchen', 'clothHook'));
check('linen cloth taken', has(s, 'cloth'));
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
// Toolbox code: portrait first, wrong code refused, 8-7-4 opens with manual + flare
check('next step is the code', nextStep(s) === 'code');
interact(s, hs('stairs', 'portrait'));
check('portrait year seen', s.flags.sawPortraitYear);
r = interact(s, hs('stairs', 'toolbox'));
check('toolbox opens code panel', s.codeOpen === true);
setCodeDigit(s, 0, 1); setCodeDigit(s, 1, 2); setCodeDigit(s, 2, 3);
r = submitCode(s);
check('wrong code refused', !s.flags.toolboxOpen && r.effect === 'codefail');
s.codeDigits = [8, 7, 4];
r = submitCode(s);
check('code 8-7-4 opens toolbox', s.flags.toolboxOpen && !s.codeOpen);
check('manual and flare taken', has(s, 'manual') && has(s, 'flare'));
check('next step is reading the manual', nextStep(s) === 'manual');
// Manual gate: wick trim refused before reading, allowed after
interact(s, hs('shore', 'boathouse'));
check('scissors taken', has(s, 'scissors'));
r = use(s, 'scissors', 'lamp', 'lamp');
check('wick trim refused before manual', !s.flags.wickTrimmed && r.lines[0].text.includes('manual'));
r = examineItem(s, 'manual');
check('manual read by examining', s.flags.readManual && r.lines[0].text.includes('slant'));
check('examining other items is null', examineItem(s, 'oilcan') === null);
// Item combination: cloth + lens polishes; manual + scissors informs
r = combineItems(s, 'cloth', 'lens');
check('cloth polishes lens', s.flags.lensPolished && !has(s, 'cloth') && r.effect === 'progress');
r = combineItems(s, 'manual', 'scissors');
check('manual+scissors combination answers', r && r.lines[0].text.includes('slant'));
check('unrelated combination is null', combineItems(s, 'oilcan', 'flare') === null);
// Flare refused before the lamp burns
r = use(s, 'flare', 'lamp', 'gallery');
check('flare refused before lamp lit', !s.flags.flareFired && has(s, 'flare'));
// Bram chain: he remembers, then cycles topics
const s2 = freshState();
let lines = interact(s2, hs('shore', 'bram')).lines;
check('bram asks for something hot', s2.flags.bramThirsty && lines.length === 3);
lines = interact(s2, hs('shore', 'bram')).lines;
check('bram remembers he is still cold', lines[0].text.includes('Still cold'));
r = interact(s, hs('shore', 'bram'));
check('tea earns the crank', has(s, 'crank') && s.flags.bramHelped && !has(s, 'tea'));
lines = interact(s, hs('shore', 'bram')).lines;
check('bram topic 1 remembers the tea', lines[0].text.includes('That tea'));
lines = interact(s, hs('shore', 'bram')).lines;
check('bram topic 2 is about Elias', lines.some((l) => l.text.includes('Forty years')));
lines = interact(s, hs('shore', 'bram')).lines;
check('bram topic 3 is about the Petrel', lines.some((l) => l.text.includes('hear her bell')));
// Cat hints follow progress
const s4 = freshState();
s4.flags.metCat = true; s4.flags.tookKey = true;
lines = interact(s4, hs('kitchen', 'cat')).lines;
check('cat points at the cold stove', lines[0].text.includes('stove'));
// Lamp: wrong order refused, right order wins
r = use(s, 'matches', 'lamp', 'lamp');
check('lamp refuses to light half-ready', !s.flags.lampLit);
use(s, 'oilcan', 'lamp', 'lamp');
check('oil poured', s.flags.lampOiled);
use(s, 'scissors', 'lamp', 'lamp');
check('wick trimmed after manual', s.flags.wickTrimmed);
use(s, 'lens', 'lamp', 'lamp');
check('lens fitted', s.flags.lensFitted && !has(s, 'lens'));
use(s, 'crank', 'lamp', 'crankSocket');
check('crank fitted', s.flags.crankFitted && lampReady(s));
check('objective says light it', objectiveLine(s).includes('light it'));
r = use(s, 'matches', 'lamp', 'lamp');
check('lamp lights and wins', s.flags.lampLit && r.effect === 'win');
// Flare fires after the lamp burns (alternate-ending beat)
r = use(s, 'flare', 'lamp', 'gallery');
check('flare fires after lamp lit', s.flags.flareFired && !has(s, 'flare') && r.effect === 'flare');
check('final objective', objectiveLine(s).includes('light holds'));
// Wrong item use gives a story hint, not silence
const s3 = freshState();
r = use(s3, 'oilcan', 'kitchen', 'cat');
check('wrong use is answered', r.lines[0].text.includes('doesn’t belong'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
