// Shot staging: ?shot=cover|shore|study|ending puts the game into a real mid-story
// state so the screenshots are honest frames of play. v2 stages each frame to show
// maximum depth at contact-sheet size: rich inventory, a selected item, the NEXT
// objective chip mid-chain, lamp progress pips, and live dialogue.
import { give } from './state.js';

export function applyShot(state, name) {
  const f = state.flags;
  if (name === 'cover') {
    state.room = 'lamp';
    f.readLog = true; f.tookKey = true; f.drawerOpen = true; f.tookLens = true;
    f.tookOil = true; f.tookMatches = true; f.stoveLit = true; f.tookScissors = true;
    f.bramHelped = true; f.tookCrank = true; f.madeTea = true; f.kettleFilled = true;
    f.sawPortraitYear = true; f.toolboxOpen = true; f.tookManual = true; f.readManual = true;
    f.tookFlare = true; f.tookCloth = true; f.lensPolished = true;
    f.lampOiled = true; f.wickTrimmed = true;
    for (const item of ['oilcan', 'brasskey', 'matches', 'scissors', 'lens', 'manual', 'flare', 'crank']) give(state, item);
    state.moves = 24;
    return {
      walkerX: 900,
      selected: 'lens',
      lines: [{ who: 'Wren', text: 'Oil in, wick trimmed on the slant — exactly like the manual says. Now the polished spare lens, and Bram’s crank.' }],
    };
  }
  if (name === 'shore') {
    state.room = 'shore';
    f.readLog = true; f.tookKey = true; f.tookMatches = true; f.stoveLit = true;
    f.tookScissors = true; f.tookOil = true; f.kettleFilled = true; f.madeTea = true; f.bramThirsty = true;
    for (const item of ['oilcan', 'brasskey', 'matches', 'scissors', 'tea']) give(state, item);
    state.moves = 15;
    return {
      walkerX: 690,
      selected: 'tea',
      lines: [{ who: 'Bram', text: 'Elias rowed out at dusk, Wren — said the Petrel’s route had shifted toward the rocks. Nobody’s seen him since. Take my crank. He’d want you to.' }],
    };
  }
  if (name === 'study') {
    state.room = 'study';
    f.readLog = true; f.tookKey = true; f.drawerOpen = true; f.tookLens = true;
    f.tookOil = true; f.tookMatches = true;
    f.sawPortraitYear = true; f.toolboxOpen = true; f.tookManual = true; f.readManual = true;
    f.tookFlare = true; f.tookCloth = true;
    for (const item of ['oilcan', 'brasskey', 'matches', 'lens', 'manual', 'flare', 'cloth']) give(state, item);
    state.moves = 19;
    return {
      walkerX: 560,
      selected: 'manual',
      lines: [{ who: 'Wren', text: 'Elias’s chart: the Petrel’s route bends straight at Gull Rocks. And the manual — trim the wick on the slant, polish the lens, oil before flame.' }],
    };
  }
  if (name === 'ending') {
    state.room = 'lamp';
    Object.assign(f, {
      readLog: true, tookKey: true, drawerOpen: true, tookLens: true, tookOil: true,
      tookMatches: true, stoveLit: true, tookScissors: true, bramHelped: true,
      tookCrank: true, crankFitted: true, lensFitted: true, lampOiled: true,
      wickTrimmed: true, lampLit: true, sawPortraitYear: true, toolboxOpen: true,
      tookManual: true, readManual: true, tookFlare: true, flareFired: true,
      tookCloth: true, lensPolished: true, madeTea: true, kettleFilled: true,
    });
    state.moves = 33;
    state.finishedAt = state.startedAt + 9 * 60000;
    return {
      walkerX: 880,
      lines: [{ who: 'Wren', text: 'IT BURNS! The beam is sweeping — there she is, the Petrel, turning for safe water. And the flare — a second promise.' }],
    };
  }
  return null;
}
