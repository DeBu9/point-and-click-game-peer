// story.js — every spoken and narrated line in the game, kept apart from
// the logic so the writing can be read (and re-read) on its own.
// A "line" is { who, text }; who is 'Wren', 'Bram', 'Marmalade' or
// 'Narration'. Functions take the state because what people say depends
// on what has already happened: Bram remembers, and so does the cat.

export const OPENING = [
  { who: 'Narration', text: 'Dusk on Lantern Dock, and the harbor is holding its breath.' },
  { who: 'Wren', text: 'The Moon Lantern should be up by now. Without it, the fishing boats can\'t find their way home.' },
  { who: 'Wren', text: 'The rope\'s tangled, the lamp\'s dry, and the lever won\'t budge. Right. One thing at a time.' },
];

export function oilCanTake() {
  return [
    { who: 'Wren', text: 'Bram\'s oil can — and full, too. The lamp will want this before anything else.' },
  ];
}

export function ropeLook(state) {
  if (state.ropeCut) {
    return [{ who: 'Wren', text: 'Two clean ends of rope, swaying. Much better than the bird\'s nest.' }];
  }
  if (!state.sawRope) {
    return [
      { who: 'Wren', text: 'The mooring rope has knotted itself into a proper bird\'s nest.' },
      { who: 'Wren', text: 'I can\'t pick that apart with my fingers. Something small and sharp would do it.' },
    ];
  }
  return [{ who: 'Wren', text: 'Still a bird\'s nest. Something small and sharp would do it.' }];
}

export function bramTalk(state) {
  // Bram the ferryman remembers the whole evening, in order.
  if (state.ended) {
    return [
      { who: 'Bram', text: 'Fine work, keeper. Look at her — prettiest sight on the water.' },
      { who: 'Marmalade', text: 'Mrrp.' },
    ];
  }
  if (!state.metBram) {
    const lines = [
      { who: 'Bram', text: 'Evening, Wren. Moon\'s late tonight.' },
      { who: 'Wren', text: 'She\'ll rise, Bram. She\'s just being difficult.' },
    ];
    if (state.sawRope) {
      lines.push(
        { who: 'Wren', text: 'The mooring rope\'s tangled solid, though. I can\'t pick it loose.' },
        { who: 'Bram', text: 'Aye. My penknife\'d make short work of that — only I dropped the blessed thing in my boat this morning. Under the seat, most like.' },
        { who: 'Wren', text: 'Under the seat. Right, I\'ll have a look.' },
      );
    } else {
      lines.push({ who: 'Bram', text: 'See that she does rise. The boats are waiting on her light, and so am I.' });
    }
    return lines;
  }
  if (state.sawRope && !state.knifeHint && !state.ropeCut) {
    return [
      { who: 'Wren', text: 'That rope, Bram. It\'s a bird\'s nest.' },
      { who: 'Bram', text: 'My penknife\'d make short work of it — only I dropped the blessed thing in my boat this morning. Under the seat, most like.' },
    ];
  }
  if (!state.ropeCut) {
    if (!state.sawRope) {
      return [{ who: 'Bram', text: 'Rope\'s your trouble, I\'d say. Go and look at the knot before you curse it.' }];
    }
    return [{ who: 'Bram', text: 'Knife\'s under the boat seat, keeper. She\'s small but she\'s sharp.' }];
  }
  if (!state.lampLit) {
    return [
      { who: 'Bram', text: 'Heard the rope give from here. Good.' },
      { who: 'Bram', text: 'Lamp next — she drinks oil before she shines. My can\'s on the crates if you\'ve not taken it.' },
    ];
  }
  return [{ who: 'Bram', text: 'All that\'s left is the lever, keeper. Give her a pull and light them home.' }];
}

export function boatLook(state) {
  if (!state.knifeHint) {
    return [{ who: 'Wren', text: 'Bram\'s rowboat. It smells of tar, rope and this morning\'s mackerel.' }];
  }
  return [{ who: 'Wren', text: 'Nothing left in the boat but the bailer and a coil of rope ends.' }];
}

export function boatFindKnife() {
  return [
    { who: 'Wren', text: 'Under the seat… there! Bram\'s penknife, wedged by the ribs of the boat.' },
    { who: 'Wren', text: 'Small, sharp and patient. Exactly what a bird\'s nest of rope deserves.' },
  ];
}

export function ropeCutLines() {
  return [
    { who: 'Wren', text: 'Easy does it… strand by strand…' },
    { who: 'Narration', text: 'The last knot sighs open and the rope slithers loose across the dock.' },
    { who: 'Wren', text: 'Free. Now the lamp.' },
  ];
}

export function lampLook(state) {
  if (state.lampLit) return [{ who: 'Wren', text: 'The lamp burns low and steady inside the paper moon. Beautiful.' }];
  if (state.inventory.includes('oilCan')) {
    return [{ who: 'Wren', text: 'The lamp\'s dry as a bone — but I\'ve got the oil for it. Use the can on the lamp.' }];
  }
  return [{ who: 'Wren', text: 'The lamp\'s dry as a bone. It wants oil before it wants a flame.' }];
}

export function lampFillLines() {
  return [
    { who: 'Wren', text: 'Filled, trimmed, and lit. Smell that — lamp oil and evening.' },
    { who: 'Narration', text: 'Inside the great paper lantern, a small warm sun wakes up.' },
  ];
}

export function leverPull(state) {
  if (!state.ropeCut) {
    return [{ who: 'Wren', text: 'The lever won\'t move a hair. The tangled rope is holding the whole frame fast.' }];
  }
  if (!state.lampLit) {
    return [{ who: 'Wren', text: 'No point launching a dark lantern. The boats need light, not paper. The lamp first.' }];
  }
  return null; // both ready: the launch sequence takes over
}

export function launchLines() {
  return [
    { who: 'Wren', text: 'Up you go. Light them home.' },
    { who: 'Bram', text: 'There she goes, Wren. There she goes.' },
    { who: 'Narration', text: 'The Moon Lantern rises over the harbor, and one by one the little boats turn for home.' },
    { who: 'Narration', text: '— The End —  Thank you for playing Wren and the Moon Lantern.' },
  ];
}

export function catTalk(state) {
  if (state.ended) {
    return [
      { who: 'Wren', text: 'Marmalade approves of the lantern. Probably. She\'s facing it, which for her is applause.' },
      { who: 'Marmalade', text: 'Mrrp.' },
    ];
  }
  if (state.catPets === 0) {
    return [
      { who: 'Wren', text: 'That\'s Marmalade, the harbor cat. She is sitting on my spare gloves.' },
      { who: 'Wren', text: 'She knows. She always knows.' },
      { who: 'Marmalade', text: 'Mrrp.' },
    ];
  }
  if (state.catPets === 1) {
    return [{ who: 'Marmalade', text: 'Prrt. (The gloves stay where they are.)' }];
  }
  return [{ who: 'Marmalade', text: 'Mrrp. (You have been owned by this cat for some time now.)' }];
}

export function bellRing(state) {
  if (!state.bellRung) {
    return [
      { who: 'Narration', text: 'The harbor bell rolls out over the water, and the gulls lift in a white spiral.' },
      { who: 'Bram', text: 'Mind you don\'t ring supper early, Wren. Half the dock\'ll show up with bowls.' },
    ];
  }
  return [{ who: 'Narration', text: 'The bell rolls out over the water. Somewhere, a gull complains by name.' }];
}

export function wrongUse(itemId, hotspotId) {
  const table = {
    'penknife@lamp': 'No — I\'d puncture the paper. Gently, Wren.',
    'penknife@cat': 'Absolutely not. She would never forgive me, and neither would I.',
    'penknife@lever': 'The lever isn\'t stuck for want of cutting. It\'s the rope that holds it.',
    'penknife@bell': 'The bell has done nothing to deserve that.',
    'oilCan@rope': 'Oil won\'t untie a knot. It would only make it a slippery knot.',
    'oilCan@cat': 'She\'d never forgive me. Cats remember oil.',
    'oilCan@lever': 'The lever\'s stiff with rope, not rust. Oiling it won\'t help yet.',
    'oilCan@boat': 'The boat floats already. It doesn\'t need to float in oil.',
  };
  const line = table[itemId + '@' + hotspotId];
  return [{ who: 'Wren', text: line || 'That won\'t help. Think, Wren — what does this actually need?' }];
}
