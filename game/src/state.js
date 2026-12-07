// Game state: flags, inventory, room, and the lamp's four needs. Pure logic, no drawing.
export function freshState() {
  return {
    room: 'kitchen',
    flags: {
      readLog: false, tookOil: false, tookKey: false, drawerOpen: false, tookLens: false,
      readNote: false, tookScissors: false, tookMatches: false, kettleFilled: false,
      stoveLit: false, madeTea: false, bramThirsty: false, bramHelped: false, tookCrank: false,
      lampOiled: false, wickTrimmed: false, lensFitted: false, crankFitted: false,
      lampLit: false, metCat: false, sawStorm: false,
    },
    inventory: [],
    selected: null,
    moves: 0,
    startedAt: 0,
    finishedAt: 0,
  };
}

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

const SAVE_KEY = 'gull-rock-save-v1';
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
