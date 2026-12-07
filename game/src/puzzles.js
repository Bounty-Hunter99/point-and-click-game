// Puzzles: what happens when Wren uses a hotspot, with or without an item in hand.
// Every interaction returns { lines, effect } so the logic is testable without the canvas.
// v2 adds: the toolbox code (1874 -> 874), the lamp manual gate on wick-trimming,
// item combination (cloth + lens), a signal flare, and three-tier hints.
import { give, take, has, lampReady, tryCode } from './state.js';
import { bramTalk, catTalk, LOOK_LINES } from './dialog.js';

const say = (who, text) => [{ who, text }];

export function interact(state, hotspot) {
  const f = state.flags;
  const held = state.selected;
  state.moves += 1;

  if (held) {
    const used = useItemOn(state, held, hotspot.id);
    if (used) return used;
    return { lines: say('Wren', 'That doesn’t belong there. Think, Wren — what did Elias’s log say?') };
  }

  switch (hotspot.id) {
    case 'logbook':
      if (!f.readLog) { f.readLog = true; return { lines: LOOK_LINES.logbook, effect: 'objective' }; }
      return { lines: say('Wren', 'Oil, wick, lens, crank. And the margin: toolbox code, the year she lit it minus a thousand. 874.') };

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

    case 'clothHook':
      if (!f.tookCloth) {
        f.tookCloth = true; give(state, 'cloth');
        return { lines: say('Wren', 'The linen cloth. Elias polished every lens like it was a church window.'), effect: 'pickup' };
      }
      return { lines: LOOK_LINES.clothHook };

    case 'stove':
      if (!f.stoveLit) return { lines: say('Wren', 'Cold iron. I need a match before this stove does anything.') };
      if (has(state, 'kettle') && f.kettleFilled && !f.madeTea) {
        f.madeTea = true; take(state, 'kettle'); give(state, 'tea');
        return { lines: say('Wren', 'The kettle sings. One mug of strong, sweet tea — Bram’s price for the truth.'), effect: 'pickup' };
      }
      return { lines: say('Wren', 'The stove ticks and glows. The cottage feels less empty.') };

    case 'sink':
      if (!has(state, 'kettle') && !f.madeTea) {
        give(state, 'kettle');
        return { lines: say('Wren', 'I’ll take the kettle from beside the sink.'), effect: 'pickup' };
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

    case 'portrait':
      f.sawPortraitYear = true;
      return { lines: LOOK_LINES.portrait };

    case 'toolbox':
      if (!f.toolboxOpen) {
        state.codeOpen = true;
        return { lines: say('Wren', 'Three brass wheels. Elias’s margin note: “the year she lit it, minus a thousand.” The portrait says 1874...'), effect: 'code' };
      }
      if (!f.tookManual) {
        f.tookManual = true; f.tookFlare = true; give(state, 'manual'); give(state, 'flare');
        return { lines: say('Wren', 'The lamp manual — and a signal flare. Elias kept his emergencies in order.'), effect: 'pickup' };
      }
      return { lines: say('Wren', 'Wrenches, twine, a hammer. The manual was the treasure.') };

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

    case 'gallery':
      if (has(state, 'flare') && !f.flareFired && !f.lampLit) {
        return { lines: say('Wren', 'From here a flare would light the whole bay. The Petrel would see it — but a flare burns for a minute. The lamp burns all night. The lamp first.') };
      }
      return { lines: LOOK_LINES.gallery };

    case 'window':
      f.sawStorm = true;
      return { lines: LOOK_LINES.window };

    default:
      return { lines: LOOK_LINES[hotspot.id] || say('Wren', 'Nothing to do here but look, and I’ve looked.') };
  }
}

export function submitCode(state) {
  state.moves += 1;
  if (tryCode(state)) {
    state.flags.tookManual = true; state.flags.tookFlare = true;
    give(state, 'manual'); give(state, 'flare');
    return { lines: say('Wren', '8-7-4. The wheels settle, the lid sighs open — the lamp manual, and a signal flare. Elias kept his emergencies in order.'), effect: 'unlock' };
  }
  return { lines: say('Wren', 'No. The wheels spin back. “The year she lit it, minus a thousand” — the portrait on the stairs would know.'), effect: 'codefail' };
}

export function combineItems(state, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'cloth+lens') {
    if (state.flags.lensPolished) return { lines: say('Wren', 'Already gleaming. Any more polishing and I’ll wear it thin.') };
    state.flags.lensPolished = true; take(state, 'cloth');
    return { lines: say('Wren', 'Slow circles, the way Elias taught me. The spare lens gleams like still water. The beam will carry further for this.'), effect: 'progress' };
  }
  if (pair === 'manual+scissors') {
    return { lines: say('Wren', 'Scissors and manual together: trim at a slant, never flat. Noted. Now the wick itself.') };
  }
  return null;
}

export function examineItem(state, itemId) {
  if (itemId === 'manual') {
    state.flags.readManual = true;
    return { lines: LOOK_LINES.manual, effect: 'objective' };
  }
  return null;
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
      return { lines: say('Wren', 'Tea’s made. Strong enough to stand a spoon in.'), effect: 'pickup' };

    case 'kettle>sink':
      if (!f.kettleFilled) { f.kettleFilled = true; return { lines: say('Wren', 'Filled to the brim.') }; }
      return { lines: say('Wren', 'Already full.') };

    case 'brasskey>drawer':
      if (!f.drawerOpen) {
        f.drawerOpen = true;
        return { lines: say('Wren', 'The key turns like it was oiled yesterday. Inside: a lens in oilcloth, and Elias’s handwriting.'), effect: 'unlock' };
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
      if (f.wickTrimmed) return { lines: say('Wren', 'The wick is trimmed true. Leave it be.') };
      if (!f.readManual) {
        return { lines: say('Wren', 'Snip... no. Flat? Slanted? Elias’s manual would know, and a wrong cut smokes all night. The manual is in his toolbox — code-locked, on the stairs.') };
      }
      f.wickTrimmed = true;
      return { lines: say('Wren', 'At a slant, like the manual says. The charred stump comes away and the wick stands clean. Two of four.'), effect: 'progress' };

    case 'lens>lamp':
      if (!f.lensFitted) {
        f.lensFitted = true; take(state, 'lens');
        const extra = f.lensPolished ? ' Polished, it catches even the lantern light. Three of four.' : ' Three of four.';
        return { lines: say('Wren', 'The cracked segment lifts out; the spare seats with a soft click.' + extra), effect: 'progress' };
      }
      return { lines: say('Wren', 'The lens is seated and shining.') };

    case 'cloth>lamp':
      return { lines: say('Wren', 'Polish the spare lens first, in hand — then fit it. Order matters, Wren.') };

    case 'crank>crankSocket':
    case 'crank>lamp':
      if (!f.crankFitted) {
        f.crankFitted = true; take(state, 'crank');
        return { lines: say('Wren', 'The crank slides home. Four of four — the lamp only wants a flame now.'), effect: 'progress' };
      }
      return { lines: say('Wren', 'Fitted already.') };

    case 'flare>gallery':
      if (f.flareFired) return { lines: say('Wren', 'The flare is spent. The lamp is the light that lasts.') };
      if (!f.lampLit) {
        return { lines: say('Wren', 'Not yet. A flare now would fade before the Petrel rounds the rocks. Light the lamp first — then, if I want, celebrate.') };
      }
      f.flareFired = true; take(state, 'flare');
      return { lines: say('Wren', 'Up it goes — red over the bay. Somewhere out there, a ship’s bell answers. And in the cove, maybe, an old keeper smiles.'), effect: 'flare' };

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
  if (!f.readLog) return 'Read Elias’s logbook on the kitchen table.';
  const missing = [];
  if (!f.lampOiled) missing.push(has(state, 'oilcan') ? 'pour the oil' : 'find lamp oil');
  if (!f.wickTrimmed) missing.push(!has(state, 'scissors') ? 'find wick scissors (boathouse)' : (!f.readManual ? 'read the lamp manual (toolbox)' : 'trim the wick at a slant'));
  if (!f.lensFitted) missing.push(has(state, 'lens') ? 'fit the spare lens' : 'find the spare lens (study drawer)');
  if (!f.crankFitted) missing.push(has(state, 'crank') ? 'fit the crank' : 'recover the crank (Bram has it)');
  return 'Relight the lamp: ' + missing.join(' · ') + '.';
}

export function nextStep(state) {
  const f = state.flags;
  if (f.lampLit) return 'done';
  if (!f.readLog) return 'logbook';
  if (!f.tookKey) return 'key';
  if (!f.drawerOpen || !f.tookLens) return 'lens';
  if (!f.toolboxOpen) return 'code';
  if (!f.readManual) return 'manual';
  if (!f.bramHelped) return 'bram';
  if (!f.lampOiled) return 'oil';
  if (!f.wickTrimmed) return 'wick';
  if (!f.lensFitted) return 'fitlens';
  if (!f.crankFitted) return 'crank';
  return 'light';
}

const HINTS = {
  logbook: ['Something on the kitchen table is glowing for a reason.', 'Elias left his logbook open. It names everything the lamp wants.', 'Click the logbook on the kitchen table, then read the margin note too.'],
  key: ['Miso keeps staring at something in the kitchen.', 'Elias hid small things in odd places. The teapot rattles.', 'Click the teapot on the stove to find the brass key.'],
  lens: ['The spare lens is locked away upstairs.', 'A brass key fits a brass-lined keyhole. The study drawer, perhaps.', 'Use the brass key on the locked drawer in Elias’s study, then take the lens.'],
  code: ['The toolbox wants three numbers. Elias left the recipe in his logbook margin.', '“The year she lit it, minus a thousand.” The first keeper’s portrait is on the stairs.', 'The portrait plate reads 1874. Set the toolbox wheels to 8-7-4 and press OPEN.'],
  manual: ['The toolbox held more than tools.', 'Read what you took from the toolbox — click it twice in your inventory.', 'Click the lamp manual in your inventory to read it. The wick chapter matters.'],
  bram: ['Someone on the shore is cold, thirsty, and holding something borrowed.', 'Bram wants a hot drink. Kettle by the sink, water from the pump, fire from the matches on the mantel.', 'Fill the kettle, light the stove with the matches, boil the tea, and give the mug to Bram.'],
  oil: ['The lamp is thirsty.', 'You carry lamp oil. The gauge in the lamp room shows where it goes.', 'Use the oil can on the great lamp in the lamp room.'],
  wick: ['The wick is a blackened stump, and you own the scissors for it.', 'The manual is strict about the angle. A flat cut smokes.', 'Use the wick scissors on the lamp — after reading the manual.'],
  fitlens: ['Something cracked needs replacing.', 'The spare lens in your pocket seats where the cracked segment sits.', 'Use the spare lens on the great lamp. Polish it with the linen cloth first, if you like.'],
  crank: ['The lens cannot turn without its handle.', 'The crank socket waits on the lamp’s side, brass and empty.', 'Use the crank handle on the crank socket in the lamp room.'],
  light: ['Everything is ready. The lamp only wants one small thing.', 'Oil, wick, lens, crank — all four done. What lights a lamp?', 'Use the matches on the great lamp. Light it, Wren.'],
  done: ['The light holds.', 'The Petrel is safe.', 'You did it. Play again whenever the storm calls.'],
};

export function hintLine(state) {
  const step = nextStep(state);
  if (state.hintStep !== step) { state.hintStep = step; state.hintTier = 0; }
  const tiers = HINTS[step] || HINTS.done;
  const line = tiers[Math.min(state.hintTier, tiers.length - 1)];
  state.hintTier = Math.min(state.hintTier + 1, tiers.length - 1);
  return line;
}
