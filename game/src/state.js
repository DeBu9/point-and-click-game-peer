// state.js — the whole mutable state of "Wren and the Moon Lantern".
// One plain object, reset by starting the page again. The flags are the
// story's memory: who Wren has talked to, what she has seen and fixed,
// and what she is carrying. hotspots.js reads and writes these flags;
// art.js only reads them to paint the scene.

export const ITEMS = {
  oilCan: { id: 'oilCan', name: 'Oil Can', blurb: 'Bram\'s oil can, still full.' },
  penknife: { id: 'penknife', name: 'Penknife', blurb: 'Bram\'s penknife. Small, sharp, patient.' },
};

export function newGameState() {
  return {
    // progress flags, in story order
    metBram: false,      // Wren has spoken to Bram at least once
    sawRope: false,      // Wren has examined the tangled rope up close
    knifeHint: false,    // Bram has told Wren where his penknife is
    ropeCut: false,      // the mooring rope is cut free
    lampLit: false,      // the Moon Lantern's lamp is filled and lit
    bellRung: false,     // the harbor bell has been rung once
    ended: false,        // the lantern has risen; the story is complete

    // inventory: item ids in the order they were picked up
    inventory: [],
    selectedItem: null,  // item id currently held up for use, or null

    // counters that give the NPCs something to remember
    catPets: 0,
    bramTalks: 0,
    bellRings: 0,
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function giveItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function selectItem(state, itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
}
