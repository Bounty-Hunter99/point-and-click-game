// Dialogue: every spoken line in the game. Bram remembers what you did and,
// once helped, cycles through topics. Miso's hints follow your progress.
export function bramTalk(state) {
  const f = state.flags;
  if (f.bramHelped) {
    const topics = [
      [
        { who: 'Bram', text: 'Wren. That tea put the blood back in me. Elias would’ve done the same.' },
        { who: 'Bram', text: 'He rowed out Tuesday to warn the Petrel’s sister boat off the rocks. Storm caught him — he’ll be sheltering in Smuggler’s Cove, mark me.' },
        { who: 'Wren', text: 'Then I keep his light burning till he’s home. That’s the job.' },
      ],
      [
        { who: 'Wren', text: 'Tell me about Elias, Bram. The real one, not the logbook one.' },
        { who: 'Bram', text: 'Forty years he kept this light. Buried a wife, raised that cat from a kitten, and never once let the lamp go dark on a ship. Not once.' },
        { who: 'Bram', text: 'You’re the first apprentice he ever asked for by name, Wren. He chose you.' },
      ],
      [
        { who: 'Wren', text: 'The Petrel — how close will she pass?' },
        { who: 'Bram', text: 'Close enough to hear her bell. In this weather she’ll steer by your light or not at all. No pressure, mind.' },
        { who: 'Wren', text: 'None at all. Just a ship, a storm, and midnight.' },
      ],
      [
        { who: 'Bram', text: 'Wind’s backing north-east. That’s the worst quarter for the rocks.' },
        { who: 'Bram', text: 'Light it before midnight, Wren, and I’ll row out at dawn and fetch him home myself.' },
      ],
    ];
    const lines = topics[state.bramTopic % topics.length];
    state.bramTopic += 1;
    return lines;
  }
  if (state.inventory.includes('tea')) {
    return [
      { who: 'Wren', text: 'Bram. Hot tea, strong and sweet. You look half drowned.' },
      { who: 'Bram', text: '...You brewed that for me? Nobody’s done that since Elias. Here — take his crank back. I borrowed it Tuesday and shame kept me from the door.' },
      { who: 'Wren', text: 'Thank you. Now tell me where he went.' },
      { who: 'Bram', text: 'Out to warn the Petrel’s sister boat, Tuesday night. If the cove’s kind, he’s alive. Light that lamp, Wren — he’ll steer by it.' },
    ];
  }
  if (f.bramThirsty) {
    return [
      { who: 'Bram', text: 'Still cold as a mackerel’s heart out here, Wren. A hot mug would loosen my tongue proper.' },
      { who: 'Wren', text: 'Kettle, pump, stove, match. I’m working on it, Bram.' },
    ];
  }
  return [
    { who: 'Bram', text: 'You’re the new apprentice. Wren, is it? Elias spoke of you.' },
    { who: 'Wren', text: 'He’s been gone three nights, Bram. The lamp’s dark and the Petrel comes at midnight.' },
    { who: 'Bram', text: 'Aye. And I’m frozen through mending nets. Bring me something hot and I’ll tell you what I know — and give back what I borrowed.' },
  ];
}

export function catTalk(state) {
  const f = state.flags;
  if (!f.metCat) {
    return [
      { who: 'Wren', text: 'Miso. Where’s Elias, hmm?' },
      { who: 'Miso', text: 'Mrow. (She circles the teapot twice, then sits and stares at it.)' },
      { who: 'Wren', text: '...The teapot. Elias hid things in odd places, didn’t he?' },
    ];
  }
  if (!f.tookKey) return [{ who: 'Miso', text: 'Mrrp. (Miso headbutts your shin, then stares pointedly at the teapot.)' }];
  if (!f.stoveLit) return [{ who: 'Miso', text: 'Mrow. (Miso sits by the cold stove and shivers theatrically. Matches, her look says.)' }];
  if (!f.bramHelped) return [{ who: 'Miso', text: 'Mrrrow. (Miso glances at the shore door, then at the kettle. Someone out there is thirsty.)' }];
  if (!f.lampLit) return [{ who: 'Miso', text: 'Mrrp! (Miso trots to the stairs door and looks back at you. Up. The lamp. Now.)' }];
  return [{ who: 'Miso', text: 'Purr. (Miso approves of the light, and of you.)' }];
}

export const LOOK_LINES = {
  logbook: [
    { who: 'Logbook', text: '“Tuesday. Petrel’s sister boat limping for the rocks. Rowing out to warn her. Lamp wants: oil, wick trimmed, lens changed, crank wound. Wren — if I’m not back, the light is yours. — E.”' },
    { who: 'Wren', text: 'Oil, wick, lens, crank. Four things between that ship and the rocks.' },
    { who: 'Logbook', text: 'Margin note, in pencil: “Toolbox code — the year she lit it, minus a thousand. Manual’s inside. Trim the wick at a slant, Wren. — E.”' },
  ],
  cupboard: [{ who: 'Wren', text: 'Lamp oil, spare wicks, and Elias’s terrible pickled eggs.' }],
  stove: [{ who: 'Wren', text: 'The iron stove. Cold as the grave — it wants a match.' }],
  teapot: [{ who: 'Wren', text: 'Elias’s teapot. Something small rattles inside when I lift it...' }],
  sink: [{ who: 'Wren', text: 'The pump sink. The water runs sweet and cold.' }],
  clothHook: [{ who: 'Wren', text: 'A linen cloth on its hook, kept for polishing glass and brass.' }],
  mantel: [{ who: 'Wren', text: 'A photograph of Elias and a younger Bram, grinning, holding a fish the size of a door.' }],
  window: [{ who: 'Wren', text: 'The storm is stacking up black over the water. Midnight will be rough.' }],
  portrait: [
    { who: 'Wren', text: 'The first keeper of Gull Rock, M. Hart. The plate reads 1874 — the year she first lit this lamp.' },
    { who: 'Wren', text: 'She looks like she’d trim a wick with her teeth. 1874... Elias’s margin note. The year she lit it, minus a thousand: 874.' },
  ],
  toolbox: [{ who: 'Wren', text: 'Elias’s toolbox, locked with a three-wheel brass code. The wheels read 0-0-0.' }],
  desk: [{ who: 'Wren', text: 'Charts, tide tables, and a drawer that’s locked fast.' }],
  drawer: [{ who: 'Wren', text: 'Locked. The keyhole is small and brass-lined.' }],
  charts: [{ who: 'Wren', text: 'The Petrel’s route, pencilled in Elias’s hand. Straight over the Gull Rocks.' }],
  globe: [{ who: 'Wren', text: 'Through the telescope: white water on the rocks already. Time is not our friend.' }],
  note: [{ who: 'Note', text: '“Wren — spare lens in the desk drawer. Bram borrowed the crank Tuesday, the old thief. Kettle’s by the stove. You’ll do fine. — E.”' }],
  lamp: [{ who: 'Wren', text: 'The great lamp. The lens is cracked clean through, the reservoir is dry, and the wick is a blackened stump.' }],
  crankSocket: [{ who: 'Wren', text: 'The crank socket, empty. Without the handle the lens can’t turn.' }],
  gallery: [{ who: 'Wren', text: 'From the gallery the whole sea is visible — and the rocks, waiting. A flare fired here would light the bay red.' }],
  oilGauge: [{ who: 'Wren', text: 'The gauge reads empty. The lamp will not light on good intentions.' }],
  boathouse: [{ who: 'Wren', text: 'Nets, tar, and Elias’s workbench. His wick scissors hang on a nail.' }],
  boat: [{ who: 'Wren', text: 'Elias’s slip is empty. He took the boat out — he meant to come back.' }],
  rocks: [{ who: 'Wren', text: 'The Gull Rocks. In a storm, with no light, the Petrel has no chance.' }],
  manual: [
    { who: 'Manual', text: '“Chapter one: pour the oil slow, lest it smoke. Chapter two: trim the wick at a slant, never flat — a flat wick smokes, a slanted wick sings.”' },
    { who: 'Wren', text: 'A slant. Right. Scissors, wick, slant. I can do this.' },
  ],
};
