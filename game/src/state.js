// Game state: flags, inventory, room, the lamp's four needs, and v2 depth
// (toolbox code, lamp manual, item combination, hint tiers). Pure logic.
export function freshState() {
  return {
    room: 'kitchen',
    flags: {
      readLog: false, tookOil: false, tookKey: false, drawerOpen: false, tookLens: false,
      readNote: false, tookScissors: false, tookMatches: false, kettleFilled: false,
      stoveLit: false, madeTea: false, bramThirsty: false, bramHelped: false, tookCrank: false,
      lampOiled: false, wickTrimmed: false, lensFitted: false, crankFitted: false,
      lampLit: false, metCat: false, sawStorm: false,
      sawPortraitYear: false, toolboxOpen: false, tookManual: false, readManual: false,
      tookFlare: false, flareFired: false, tookCloth: false, lensPolished: false,
    },
    inventory: [],
    selected: null,
    moves: 0,
    startedAt: 0,
    finishedAt: 0,
    codeDigits: [0, 0, 0],
    codeOpen: false,
    bramTopic: 0,
    hintTier: 0,
    hintStep: '',
  };
}

export const TOOLBOX_CODE = [8, 7, 4]; // "the year she lit it, minus a thousand" (1874)

export function has(state, itemId) { return state.inventory.includes(itemId); }

export function give(state, itemId) {
  if (!has(state, itemId)) state.inventory.push(itemId);
}

export function take(state, itemId) {
  state.inventory = state.inventory.filter((i) => i !== itemId);
  if (state.selected === itemId) state.selected = null;
}

export function lampNeeds(state) {
  const f = state.flags;
  return [
    { id: 'oil',   label: 'Lamp oil poured',   done: f.lampOiled },
    { id: 'wick',  label: 'Wick trimmed',      done: f.wickTrimmed },
    { id: 'lens',  label: 'Spare lens fitted', done: f.lensFitted },
    { id: 'crank', label: 'Crank fitted',      done: f.crankFitted },
  ];
}

export function lampReady(state) { return lampNeeds(state).every((n) => n.done); }

export function setCodeDigit(state, index, delta) {
  state.codeDigits[index] = (state.codeDigits[index] + delta + 10) % 10;
  return state.codeDigits[index];
}

export function tryCode(state) {
  const ok = state.codeDigits.every((d, i) => d === TOOLBOX_CODE[i]);
  if (ok) { state.flags.toolboxOpen = true; state.codeOpen = false; }
  return ok;
}

const SAVE_KEY = 'gull-rock-save-v2';
export function saveGame(state) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
}
export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.flags ? parsed : null;
  } catch { return null; }
}
export function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ } }
