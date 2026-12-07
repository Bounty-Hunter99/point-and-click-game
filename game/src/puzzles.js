// Puzzles: what happens when Wren uses a hotspot, with or without an item in hand.
// Every interaction returns { lines, effect } so the logic is testable without the canvas.
import { give, take, has, lampReady } from './state.js';
import { bramTalk, catTalk, LOOK_LINES } from './dialog.js';

const say = (who, text) => [{ who, text }];

export function interact(state, hotspot) {
  const f = state.flags;
  const held = state.selected;
  state.moves += 1;

  // --- Using a held item on a hotspot ---
  if (held) {
    const used = useItemOn(state, held, hotspot.id);
    if (used) return used;
    return { lines: say('Wren', 'That doesn\u2019t belong there. Think, Wren — what did Elias\u2019s log say?') };
  }

  switch (hotspot.id) {
    case 'logbook':
      if (!f.readLog) { f.readLog = true; return { lines: LOOK_LINES.logbook, effect: 'objective' }; }
      return { lines: say('Wren', 'Oil, wick, lens, crank. I know it by heart now.') };

    case 'cupboard':
      if (!f.tookOil) {
        f.tookOil = true; give(state, 'oilcan');
        return { lines: say('Wren', 'The oil can. Three-quarters full — Elias kept it ready.'), effect: 'pickup' };
      }
      return { lines: LOOK_LINES.cupboard };

    case 'teapot':
      if (!f.tookKey) {
        f.tookKey = true; give(state, 'brasskey');
        return { lines: say('Wren', 'A brass key, hidden in the teapot. Miso, you clever cat.'), effect: 'pickup' };
      }
      return { lines: say('Wren', 'Just tea leaves now. The key was the treasure.') };

    case 'mantel':
      if (!f.tookMatches) {
        f.tookMatches = true; give(state, 'matches');
        return { lines: say('Wren', 'Storm matches by the photograph. Elias thought of everything.'), effect: 'pickup' };
      }
      return { lines: LOOK_LINES.mantel };

    case 'stove':
      if (!f.stoveLit) return { lines: say('Wren', 'Cold iron. I need a match before this stove does anything.') };
      if (has(state, 'kettle') && f.kettleFilled && !f.madeTea) {
        f.madeTea = true; take(state, 'kettle'); give(state, 'tea');
        return { lines: say('Wren', 'The kettle sings. One mug of strong, sweet tea — Bram\u2019s price for the truth.'), effect: 'pickup' };
      }
      return { lines: say('Wren', 'The stove ticks and glows. The cottage feels less empty.') };

    case 'sink':
      if (!has(state, 'kettle') && !f.madeTea) {
        give(state, 'kettle');
        return { lines: say('Wren', 'I\u2019ll take the kettle from beside the sink.'), effect: 'pickup' };
      }
      if (has(state, 'kettle') && !f.kettleFilled) {
        f.kettleFilled = true;
        return { lines: say('Wren', 'Filled. Now the stove — if I can light it.') };
      }
      return { lines: LOOK_LINES.sink };

    case 'cat': {
      const lines = catTalk(state);
      f.metCat = true;
      return { lines };
    }

    case 'drawer':
      if (f.drawerOpen && !f.tookLens) {
        f.tookLens = true; give(state, 'lens');
        return { lines: say('Wren', 'The spare lens, wrapped in oilcloth. Flawless. Thank you, Elias.'), effect: 'pickup' };
      }
      if (f.drawerOpen) return { lines: say('Wren', 'Empty now, but it held exactly what I needed.') };
      return { lines: LOOK_LINES.drawer };

    case 'note':
      if (!f.readNote) { f.readNote = true; return { lines: LOOK_LINES.note, effect: 'objective' }; }
      return { lines: LOOK_LINES.note };

    case 'boathouse':
      if (!f.tookScissors) {
        f.tookScissors = true; give(state, 'scissors');
        return { lines: say('Wren', 'Wick scissors, hanging on their nail. Elias kept his tools like a religion.'), effect: 'pickup' };
      }
      return { lines: LOOK_LINES.boathouse };

    case 'bram': {
      const lines = bramTalk(state);
      if (!f.bramThirsty && !f.bramHelped) f.bramThirsty = true;
      if (has(state, 'tea') && !f.bramHelped) {
        f.bramHelped = true; take(state, 'tea'); give(state, 'crank'); f.tookCrank = true;
        return { lines, effect: 'pickup' };
      }
      return { lines };
    }

    case 'lamp':
      if (f.lampLit) return { lines: say('Wren', 'It burns. Hold on, Petrel — hold on.') };
      if (lampReady(state)) return { lines: say('Wren', 'Oil, wick, lens, crank — all ready. Now a match, and Gull Rock wakes up.') };
      return { lines: LOOK_LINES.lamp };

    case 'crankSocket':
      if (f.crankFitted) return { lines: say('Wren', 'The crank turns smooth as butter. The lens will sweep the sea.') };
      return { lines: LOOK_LINES.crankSocket };

    case 'window':
      f.sawStorm = true;
      return { lines: LOOK_LINES.window };

    default:
      return { lines: LOOK_LINES[hotspot.id] || say('Wren', 'Nothing to do here but look, and I\u2019ve looked.') };
  }
}

export function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  const pair = itemId + '>' + hotspotId;

  switch (pair) {
    case 'matches>stove':
      if (!f.stoveLit) {
        f.stoveLit = true;
        return { lines: say('Wren', 'There. A match, a breath, and the stove remembers its job.'), effect: 'fire' };
      }
      return { lines: say('Wren', 'Already lit. No sense burning the cottage down.') };

    case 'kettle>stove':
      if (!f.stoveLit) return { lines: say('Wren', 'A cold stove boils nothing. Light it first.') };
      if (!f.kettleFilled) return { lines: say('Wren', 'An empty kettle on a hot stove is just a noise waiting to happen. Fill it at the pump.') };
      f.madeTea = true; take(state, 'kettle'); give(state, 'tea');
      return { lines: say('Wren', 'Tea\u2019s made. Strong enough to stand a spoon in.'), effect: 'pickup' };

    case 'kettle>sink':
      if (!f.kettleFilled) { f.kettleFilled = true; return { lines: say('Wren', 'Filled to the brim.') }; }
      return { lines: say('Wren', 'Already full.') };

    case 'brasskey>drawer':
      if (!f.drawerOpen) {
        f.drawerOpen = true;
        return { lines: say('Wren', 'The key turns like it was oiled yesterday. Inside: a lens in oilcloth, and Elias\u2019s handwriting.'), effect: 'unlock' };
      }
      return { lines: say('Wren', 'Already open.') };

    case 'tea>bram': {
      const lines = bramTalk(state);
      f.bramHelped = true; take(state, 'tea'); give(state, 'crank'); f.tookCrank = true;
      return { lines, effect: 'pickup' };
    }

    case 'oilcan>lamp':
    case 'oilcan>oilGauge':
      if (!f.lampOiled) {
        f.lampOiled = true;
        return { lines: say('Wren', 'Oil poured, slow and steady. The gauge climbs. One of four.'), effect: 'progress' };
      }
      return { lines: say('Wren', 'The reservoir is full. More oil would only smoke.') };

    case 'scissors>lamp':
      if (!f.wickTrimmed) {
        f.wickTrimmed = true;
        return { lines: say('Wren', 'Snip. The charred stump comes away and the wick stands clean. Two of four.'), effect: 'progress' };
      }
      return { lines: say('Wren', 'The wick is trimmed true. Leave it be.') };

    case 'lens>lamp':
      if (!f.lensFitted) {
        f.lensFitted = true; take(state, 'lens');
        return { lines: say('Wren', 'The cracked segment lifts out; the spare seats with a soft click. Three of four.'), effect: 'progress' };
      }
      return { lines: say('Wren', 'The lens is seated and shining.') };

    case 'crank>crankSocket':
    case 'crank>lamp':
      if (!f.crankFitted) {
        f.crankFitted = true; take(state, 'crank');
        return { lines: say('Wren', 'The crank slides home. Four of four — the lamp only wants a flame now.'), effect: 'progress' };
      }
      return { lines: say('Wren', 'Fitted already.') };

    case 'matches>lamp':
      if (!lampReady(state)) {
        return { lines: say('Wren', 'Not yet. A lamp lit half-ready is a fire, not a light. Oil, wick, lens, crank — all four first.') };
      }
      f.lampLit = true;
      return {
        lines: [
          { who: 'Wren', text: 'Light, then. For Elias. For the Petrel. For every soul on that black water.' },
          { who: 'Wren', text: 'IT BURNS! The beam is sweeping — there she is, the Petrel, turning for safe water!' },
        ],
        effect: 'win',
      };

    default:
      return null;
  }
}

export function objectiveLine(state) {
  const f = state.flags;
  if (f.lampLit) return 'The light holds. The Petrel is safe.';
  if (lampReady(state)) return 'The lamp is ready — light it with the matches.';
  if (!f.readLog) return 'Read Elias\u2019s logbook on the kitchen table.';
  const missing = [];
  if (!f.lampOiled) missing.push(has(state, 'oilcan') ? 'pour the oil' : 'find lamp oil');
  if (!f.wickTrimmed) missing.push(has(state, 'scissors') ? 'trim the wick' : 'find wick scissors (boathouse)');
  if (!f.lensFitted) missing.push(has(state, 'lens') ? 'fit the spare lens' : 'find the spare lens (study drawer)');
  if (!f.crankFitted) missing.push(has(state, 'crank') ? 'fit the crank' : 'recover the crank (Bram has it)');
  return 'Relight the lamp: ' + missing.join(' · ') + '.';
}
