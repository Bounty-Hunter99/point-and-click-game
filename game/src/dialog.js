// Dialogue: every spoken line in the game, including Bram, who remembers what you did.
export function bramTalk(state) {
  const f = state.flags;
  if (f.bramHelped) {
    return [
      { who: 'Bram', text: 'Wren. That tea put the blood back in me. Elias would\u2019ve done the same.' },
      { who: 'Bram', text: 'He rowed out Tuesday to warn the Petrel\u2019s sister boat off the rocks. Storm caught him — he\u2019ll be sheltering in Smuggler\u2019s Cove, mark me.' },
      { who: 'Wren', text: 'Then I keep his light burning till he\u2019s home. That\u2019s the job.' },
    ];
  }
  if (state.inventory.includes('tea')) {
    return [
      { who: 'Wren', text: 'Bram. Hot tea, strong and sweet. You look half drowned.' },
      { who: 'Bram', text: '...You brewed that for me? Nobody\u2019s done that since Elias. Here — take his crank back. I borrowed it Tuesday and shame kept me from the door.' },
      { who: 'Wren', text: 'Thank you. Now tell me where he went.' },
      { who: 'Bram', text: 'Out to warn the Petrel\u2019s sister boat, Tuesday night. If the cove\u2019s kind, he\u2019s alive. Light that lamp, Wren — he\u2019ll steer by it.' },
    ];
  }
  if (f.bramThirsty) {
    return [
      { who: 'Bram', text: 'Still cold as a mackerel\u2019s heart out here, Wren. A hot mug would loosen my tongue proper.' },
    ];
  }
  return [
    { who: 'Bram', text: 'You\u2019re the new apprentice. Wren, is it? Elias spoke of you.' },
    { who: 'Wren', text: 'He\u2019s been gone three nights, Bram. The lamp\u2019s dark and the Petrel comes at midnight.' },
    { who: 'Bram', text: 'Aye. And I\u2019m frozen through mending nets. Bring me something hot and I\u2019ll tell you what I know — and give back what I borrowed.' },
  ];
}

export function catTalk(state) {
  if (state.flags.metCat) {
    return [{ who: 'Miso', text: 'Mrrp. (Miso headbutts your shin, then stares pointedly at the teapot.)' }];
  }
  return [
    { who: 'Wren', text: 'Miso. Where\u2019s Elias, hmm?' },
    { who: 'Miso', text: 'Mrow. (She circles the teapot twice, then sits and stares at it.)' },
    { who: 'Wren', text: '...The teapot. Elias hid things in odd places, didn\u2019t he?' },
  ];
}

export const LOOK_LINES = {
  logbook: [
    { who: 'Logbook', text: '\u201CTuesday. Petrel\u2019s sister boat limping for the rocks. Rowing out to warn her. Lamp wants: oil, wick trimmed, lens changed, crank wound. Wren — if I\u2019m not back, the light is yours. — E.\u201D' },
    { who: 'Wren', text: 'Oil, wick, lens, crank. Four things between that ship and the rocks.' },
  ],
  cupboard: [{ who: 'Wren', text: 'Lamp oil, spare wicks, and Elias\u2019s terrible pickled eggs.' }],
  stove: [{ who: 'Wren', text: 'The iron stove. Cold as the grave — it wants a match.' }],
  teapot: [{ who: 'Wren', text: 'Elias\u2019s teapot. Something small rattles inside when I lift it...' }],
  sink: [{ who: 'Wren', text: 'The pump sink. The water runs sweet and cold.' }],
  mantel: [{ who: 'Wren', text: 'A photograph of Elias and a younger Bram, grinning, holding a fish the size of a door.' }],
  window: [{ who: 'Wren', text: 'The storm is stacking up black over the water. Midnight will be rough.' }],
  portrait: [{ who: 'Wren', text: 'The first keeper of Gull Rock, 1874. She looks like she\u2019d trim a wick with her teeth.' }],
  toolbox: [{ who: 'Wren', text: 'Wrenches, twine, a hammer. Nothing for a lamp wick, sadly.' }],
  desk: [{ who: 'Wren', text: 'Charts, tide tables, and a drawer that\u2019s locked fast.' }],
  drawer: [{ who: 'Wren', text: 'Locked. The keyhole is small and brass-lined.' }],
  charts: [{ who: 'Wren', text: 'The Petrel\u2019s route, pencilled in Elias\u2019s hand. Straight over the Gull Rocks.' }],
  globe: [{ who: 'Wren', text: 'Through the telescope: white water on the rocks already. Time is not our friend.' }],
  note: [{ who: 'Note', text: '\u201CWren — spare lens in the desk drawer. Bram borrowed the crank Tuesday, the old thief. Kettle\u2019s by the stove. You\u2019ll do fine. — E.\u201D' }],
  lamp: [{ who: 'Wren', text: 'The great lamp. The lens is cracked clean through, the reservoir is dry, and the wick is a blackened stump.' }],
  crankSocket: [{ who: 'Wren', text: 'The crank socket, empty. Without the handle the lens can\u2019t turn.' }],
  gallery: [{ who: 'Wren', text: 'From the gallery the whole sea is visible — and the rocks, waiting.' }],
  oilGauge: [{ who: 'Wren', text: 'The gauge reads empty. The lamp will not light on good intentions.' }],
  boathouse: [{ who: 'Wren', text: 'Nets, tar, and Elias\u2019s workbench. His wick scissors hang on a nail.' }],
  boat: [{ who: 'Wren', text: 'Elias\u2019s slip is empty. He took the boat out — he meant to come back.' }],
  rocks: [{ who: 'Wren', text: 'The Gull Rocks. In a storm, with no light, the Petrel has no chance.' }],
};
