// Shared constants: canvas geometry, palette, and the names every module agrees on.
export const VIEW = { width: 1280, height: 720, sceneHeight: 552, barY: 552 };

export const PALETTE = {
  ink: '#10182b', paper: '#f3e9d2', brass: '#c9a227', ember: '#e07b39',
  seaDeep: '#123a52', seaFoam: '#bfe3ea', night: '#0d1526', dusk: '#2c3e63',
  lampGlow: '#ffd97a', wood: '#5a3d26', woodDark: '#3c2817', stone: '#6b7280',
};

export const ITEMS = {
  oilcan:   { name: 'Oil can',        icon: 'oilcan',   blurb: 'Lamp oil, three-quarters full. Elias kept it topped up.' },
  brasskey: { name: 'Brass key',      icon: 'key',      blurb: 'Small, warm from the teapot. Fits a desk drawer, maybe.' },
  lens:     { name: 'Spare lens',     icon: 'lens',     blurb: 'A flawless Fresnel segment, wrapped in oilcloth.' },
  scissors: { name: 'Wick scissors',  icon: 'scissors', blurb: 'Short, heavy blades. Made for trimming lamp wicks.' },
  matches:  { name: 'Matches',        icon: 'matches',  blurb: 'A dry box of storm matches.' },
  kettle:   { name: 'Kettle',         icon: 'kettle',   blurb: 'The cottage kettle. Currently cold and empty.' },
  tea:      { name: 'Mug of tea',     icon: 'tea',      blurb: 'Strong, sweet, steaming. Bram would sell his soul for this.' },
  crank:    { name: 'Crank handle',   icon: 'crank',    blurb: 'The lamp-room crank. Bram borrowed it on Tuesday.' },
  manual:   { name: 'Lamp manual',    icon: 'manual',   blurb: '“Trim the wick at a slant, never flat. A flat wick smokes; a slanted wick sings.”' },
  flare:    { name: 'Signal flare',   icon: 'flare',    blurb: 'A red signal flare. Fired from the gallery, it would light the whole bay.' },
  cloth:    { name: 'Linen cloth',    icon: 'cloth',    blurb: 'Soft linen, kept by the sink for polishing brass and glass.' },
};

export const ROOM_NAMES = {
  kitchen: 'Keeper’s Cottage',
  stairs: 'Spiral Stairs',
  study: 'Elias’s Study',
  lamp: 'Lamp Room',
  shore: 'The Shore',
};

export const GOAL_TEXT = 'Relight the Gull Rock lamp before the storm — the mail ship Petrel passes the rocks at midnight.';
