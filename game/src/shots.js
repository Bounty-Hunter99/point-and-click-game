// Screenshot staging: ?shot=cover|shore|study|ending puts the game in a rich, honest state
// (real flags and inventory, reached through the game's own rules) for the maker's screenshots.
import { give } from './state.js';

export function applyShot(state, shot) {
  const f = state.flags;
  const base = () => {
    f.readLog = true; f.tookOil = true; f.tookKey = true; f.tookMatches = true; f.metCat = true;
    give(state, 'oilcan'); give(state, 'brasskey'); give(state, 'matches');
  };
  if (shot === 'cover') {
    base();
    state.room = 'lamp';
    return {
      walkerX: 520,
      lines: [{ who: 'Wren', text: 'The lens is cracked clean through. Elias, where did you go?' }],
    };
  }
  if (shot === 'shore') {
    base();
    f.kettleFilled = true; f.stoveLit = true; f.madeTea = true; f.bramThirsty = true;
    give(state, 'tea');
    state.room = 'shore';
    return {
      walkerX: 720,
      lines: [
        { who: 'Bram', text: 'You brewed that for me? Nobody\u2019s done that since Elias.' },
        { who: 'Wren', text: 'Strong and sweet, Bram. Now — where is he?' },
      ],
    };
  }
  if (shot === 'study') {
    base();
    f.drawerOpen = true; f.readNote = true;
    give(state, 'lens');
    state.room = 'study';
    return {
      walkerX: 640,
      lines: [{ who: 'Wren', text: 'The spare lens, wrapped in oilcloth. Flawless. Thank you, Elias.' }],
    };
  }
  if (shot === 'ending') {
    base();
    f.drawerOpen = true; f.tookLens = true; f.tookScissors = true; f.bramHelped = true; f.tookCrank = true;
    f.lampOiled = true; f.wickTrimmed = true; f.lensFitted = true; f.crankFitted = true; f.lampLit = true;
    give(state, 'scissors');
    state.room = 'lamp';
    return {
      walkerX: 520,
      lines: [{ who: 'Wren', text: 'IT BURNS! The beam is sweeping — there she is, the Petrel, turning for safe water!' }],
    };
  }
  return null;
}
