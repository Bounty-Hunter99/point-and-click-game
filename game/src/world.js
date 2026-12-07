// World data: the five rooms, their hotspots, walk targets and exits.
// Hotspot rects live in scene coordinates (1280 x 552). verb: look | use | talk | go.
export const ROOMS = {
  kitchen: {
    floorY: 470,
    hotspots: [
      { id: 'logbook', label: 'Elias\u2019s logbook', verb: 'look', x: 470, y: 300, w: 120, h: 60, walkX: 520 },
      { id: 'cupboard', label: 'Oil cupboard', verb: 'use', x: 120, y: 170, w: 130, h: 150, walkX: 210 },
      { id: 'stove', label: 'Iron stove', verb: 'use', x: 700, y: 250, w: 150, h: 150, walkX: 760 },
      { id: 'teapot', label: 'Teapot', verb: 'look', x: 720, y: 215, w: 80, h: 45, walkX: 750 },
      { id: 'sink', label: 'Pump sink', verb: 'use', x: 930, y: 260, w: 130, h: 120, walkX: 980 },
      { id: 'mantel', label: 'Mantelpiece', verb: 'look', x: 660, y: 140, w: 230, h: 40, walkX: 770 },
      { id: 'cat', label: 'Miso the cat', verb: 'talk', x: 330, y: 400, w: 90, h: 60, walkX: 390 },
      { id: 'doorStairs', label: 'Door to the stairs', verb: 'go', x: 1140, y: 180, w: 110, h: 250, walkX: 1180, to: 'stairs' },
      { id: 'doorShore', label: 'Door to the shore', verb: 'go', x: 30, y: 220, w: 90, h: 230, walkX: 90, to: 'shore' },
    ],
  },
  stairs: {
    floorY: 470,
    hotspots: [
      { id: 'window', label: 'Storm window', verb: 'look', x: 560, y: 90, w: 170, h: 210, walkX: 640 },
      { id: 'portrait', label: 'Portrait of the first keeper', verb: 'look', x: 250, y: 130, w: 130, h: 170, walkX: 320 },
      { id: 'toolbox', label: 'Toolbox', verb: 'look', x: 820, y: 400, w: 120, h: 60, walkX: 870 },
      { id: 'doorStudy', label: 'Study door', verb: 'go', x: 1020, y: 200, w: 110, h: 240, walkX: 1070, to: 'study' },
      { id: 'upLamp', label: 'Up to the lamp room', verb: 'go', x: 60, y: 120, w: 160, h: 200, walkX: 150, to: 'lamp' },
      { id: 'downKitchen', label: 'Down to the cottage', verb: 'go', x: 1150, y: 330, w: 100, h: 140, walkX: 1190, to: 'kitchen' },
    ],
  },
  study: {
    floorY: 470,
    hotspots: [
      { id: 'desk', label: 'Elias\u2019s desk', verb: 'look', x: 430, y: 270, w: 330, h: 140, walkX: 600 },
      { id: 'drawer', label: 'Locked drawer', verb: 'use', x: 640, y: 330, w: 110, h: 60, walkX: 690 },
      { id: 'charts', label: 'Sea charts', verb: 'look', x: 140, y: 130, w: 240, h: 180, walkX: 260 },
      { id: 'globe', label: 'Brass telescope', verb: 'look', x: 940, y: 220, w: 120, h: 140, walkX: 990 },
      { id: 'note', label: 'Note on the desk', verb: 'look', x: 480, y: 285, w: 90, h: 40, walkX: 540 },
      { id: 'doorStairs2', label: 'Back to the stairs', verb: 'go', x: 1160, y: 200, w: 100, h: 240, walkX: 1200, to: 'stairs' },
    ],
  },
  lamp: {
    floorY: 480,
    hotspots: [
      { id: 'lamp', label: 'The great lamp', verb: 'use', x: 520, y: 130, w: 240, h: 280, walkX: 640 },
      { id: 'crankSocket', label: 'Crank socket', verb: 'use', x: 770, y: 330, w: 90, h: 80, walkX: 800 },
      { id: 'gallery', label: 'Gallery window', verb: 'look', x: 90, y: 110, w: 200, h: 240, walkX: 200 },
      { id: 'oilGauge', label: 'Oil gauge', verb: 'look', x: 430, y: 340, w: 70, h: 90, walkX: 480 },
      { id: 'downStairs', label: 'Down the stairs', verb: 'go', x: 1120, y: 240, w: 120, h: 220, walkX: 1170, to: 'stairs' },
    ],
  },
  shore: {
    floorY: 460,
    hotspots: [
      { id: 'bram', label: 'Bram the fisherman', verb: 'talk', x: 800, y: 250, w: 130, h: 210, walkX: 740 },
      { id: 'boathouse', label: 'Boathouse bench', verb: 'look', x: 120, y: 240, w: 240, h: 150, walkX: 260 },
      { id: 'boat', label: 'Elias\u2019s empty boat slip', verb: 'look', x: 430, y: 330, w: 200, h: 100, walkX: 520 },
      { id: 'rocks', label: 'The Gull Rocks', verb: 'look', x: 1010, y: 300, w: 220, h: 120, walkX: 1060 },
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
