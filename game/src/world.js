// World data: the five rooms, their hotspots, walk targets and exits.
// Hotspot rects live in scene coordinates (1280 x 552). verb: look | use | talk | go.
// `spark` marks hotspots that pulse until their story beat is done (affordance).
export const ROOMS = {
  kitchen: {
    floorY: 470,
    hotspots: [
      { id: 'logbook', label: 'Elias’s logbook', verb: 'look', x: 470, y: 300, w: 130, h: 66, walkX: 520, spark: 'readLog' },
      { id: 'cupboard', label: 'Oil cupboard', verb: 'use', x: 110, y: 160, w: 150, h: 180, walkX: 210, spark: 'tookOil' },
      { id: 'stove', label: 'Iron stove', verb: 'use', x: 690, y: 240, w: 170, h: 170, walkX: 760, spark: 'stoveLit' },
      { id: 'teapot', label: 'Teapot', verb: 'look', x: 712, y: 205, w: 90, h: 50, walkX: 750, spark: 'tookKey' },
      { id: 'sink', label: 'Pump sink', verb: 'use', x: 920, y: 250, w: 150, h: 140, walkX: 980 },
      { id: 'clothHook', label: 'Linen cloth', verb: 'use', x: 1080, y: 250, w: 60, h: 90, walkX: 1100, spark: 'tookCloth' },
      { id: 'mantel', label: 'Mantelpiece', verb: 'look', x: 650, y: 130, w: 250, h: 50, walkX: 770, spark: 'tookMatches' },
      { id: 'cat', label: 'Miso the cat', verb: 'talk', x: 320, y: 390, w: 110, h: 70, walkX: 390 },
      { id: 'doorStairs', label: 'Door to the stairs', verb: 'go', x: 1140, y: 180, w: 110, h: 250, walkX: 1180, to: 'stairs' },
      { id: 'doorShore', label: 'Door to the shore', verb: 'go', x: 30, y: 220, w: 90, h: 230, walkX: 90, to: 'shore' },
    ],
  },
  stairs: {
    floorY: 470,
    hotspots: [
      { id: 'window', label: 'Storm window', verb: 'look', x: 556, y: 86, w: 178, h: 218, walkX: 640 },
      { id: 'portrait', label: 'Portrait of the first keeper', verb: 'look', x: 240, y: 120, w: 150, h: 190, walkX: 320, spark: 'sawPortraitYear' },
      { id: 'toolbox', label: 'Locked toolbox', verb: 'use', x: 810, y: 390, w: 150, h: 80, walkX: 870, spark: 'toolboxOpen' },
      { id: 'doorStudy', label: 'Study door', verb: 'go', x: 1020, y: 200, w: 110, h: 240, walkX: 1070, to: 'study' },
      { id: 'upLamp', label: 'Up to the lamp room', verb: 'go', x: 60, y: 120, w: 170, h: 210, walkX: 150, to: 'lamp' },
      { id: 'downKitchen', label: 'Down to the cottage', verb: 'go', x: 1150, y: 330, w: 100, h: 140, walkX: 1190, to: 'kitchen' },
    ],
  },
  study: {
    floorY: 470,
    hotspots: [
      { id: 'desk', label: 'Elias’s desk', verb: 'look', x: 420, y: 260, w: 350, h: 150, walkX: 600 },
      { id: 'drawer', label: 'Locked drawer', verb: 'use', x: 636, y: 326, w: 118, h: 64, walkX: 690, spark: 'tookLens' },
      { id: 'charts', label: 'Sea charts', verb: 'look', x: 130, y: 120, w: 260, h: 200, walkX: 260 },
      { id: 'globe', label: 'Brass telescope', verb: 'look', x: 930, y: 210, w: 140, h: 160, walkX: 990 },
      { id: 'note', label: 'Note on the desk', verb: 'look', x: 470, y: 278, w: 100, h: 44, walkX: 540, spark: 'readNote' },
      { id: 'doorStairs2', label: 'Back to the stairs', verb: 'go', x: 1160, y: 200, w: 100, h: 240, walkX: 1200, to: 'stairs' },
    ],
  },
  lamp: {
    floorY: 480,
    hotspots: [
      { id: 'lamp', label: 'The great lamp', verb: 'use', x: 500, y: 110, w: 280, h: 310, walkX: 640 },
      { id: 'crankSocket', label: 'Crank socket', verb: 'use', x: 790, y: 330, w: 100, h: 90, walkX: 830, spark: 'crankFitted' },
      { id: 'gallery', label: 'Gallery window', verb: 'look', x: 80, y: 100, w: 220, h: 260, walkX: 200 },
      { id: 'oilGauge', label: 'Oil gauge', verb: 'look', x: 420, y: 336, w: 76, h: 100, walkX: 480, spark: 'lampOiled' },
      { id: 'downStairs', label: 'Down the stairs', verb: 'go', x: 1120, y: 240, w: 120, h: 220, walkX: 1170, to: 'stairs' },
    ],
  },
  shore: {
    floorY: 460,
    hotspots: [
      { id: 'bram', label: 'Bram the fisherman', verb: 'talk', x: 790, y: 240, w: 150, h: 220, walkX: 730 },
      { id: 'boathouse', label: 'Boathouse bench', verb: 'look', x: 110, y: 230, w: 270, h: 170, walkX: 260, spark: 'tookScissors' },
      { id: 'boat', label: 'Elias’s empty boat slip', verb: 'look', x: 420, y: 320, w: 220, h: 110, walkX: 520 },
      { id: 'rocks', label: 'The Gull Rocks', verb: 'look', x: 1000, y: 290, w: 240, h: 130, walkX: 1060 },
      { id: 'doorCottage', label: 'Back to the cottage', verb: 'go', x: 30, y: 180, w: 100, h: 240, walkX: 100, to: 'kitchen' },
    ],
  },
};

export function hotspotAt(roomId, x, y) {
  const room = ROOMS[roomId];
  if (!room) return null;
  for (let i = room.hotspots.length - 1; i >= 0; i--) {
    const h = room.hotspots[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
