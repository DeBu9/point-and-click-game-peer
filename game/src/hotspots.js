// hotspots.js — everything in the scene Wren can walk to and use.
// Each hotspot owns its patch of the painting (rect for the mouse,
// anchor for the hover glow, standX for where Wren stops), its label,
// and what happens when she interacts — with empty hands, or with the
// inventory item the player is holding up. The engine in main.js does
// the walking and the talking; this file decides what is said and done.

import { hasItem } from './state.js';
import * as lines from './story.js';

export const HOTSPOTS = [
  {
    id: 'oilCan',
    label: () => 'Oil Can',
    rect: { x: 342, y: 392, w: 64, h: 58 },
    anchor: { x: 372, y: 422, r: 34 },
    standX: 356,
    visible: (s) => !hasItem(s, 'oilCan'),
    interact(api, s, item) {
      if (item) return api.say(lines.wrongUse(item, 'oilCan'));
      api.pickUp('oilCan');
      api.say(lines.oilCanTake());
    },
  },
  {
    id: 'boat',
    label: () => 'Rowboat',
    rect: { x: 52, y: 438, w: 290, h: 102 },
    anchor: { x: 196, y: 492, r: 72 },
    standX: 238,
    visible: () => true,
    interact(api, s, item) {
      if (item) return api.say(lines.wrongUse(item, 'boat'));
      if (s.knifeHint && !hasItem(s, 'penknife')) {
        api.pickUp('penknife');
        api.say(lines.boatFindKnife());
      } else {
        api.say(lines.boatLook(s));
      }
    },
  },
  {
    id: 'bell',
    label: () => 'Harbor Bell',
    rect: { x: 66, y: 412, w: 104, h: 144 },
    anchor: { x: 118, y: 464, r: 42 },
    standX: 178,
    visible: () => true,
    interact(api, s, item) {
      if (item) return api.say(lines.wrongUse(item, 'bell'));
      api.ringBell();
      api.say(lines.bellRing(s));
      s.bellRung = true;
      s.bellRings += 1;
    },
  },
  {
    id: 'cat',
    label: () => 'Marmalade the Cat',
    rect: { x: 462, y: 466, w: 98, h: 78 },
    anchor: { x: 510, y: 506, r: 38 },
    standX: 570,
    visible: () => true,
    interact(api, s, item) {
      if (item) return api.say(lines.wrongUse(item, 'cat'));
      api.say(lines.catTalk(s));
      s.catPets += 1;
    },
  },
  {
    id: 'bram',
    label: () => 'Bram the Ferryman',
    rect: { x: 598, y: 412, w: 104, h: 192 },
    anchor: { x: 648, y: 486, r: 56 },
    standX: 584,
    visible: () => true,
    interact(api, s, item) {
      if (item) return api.say(lines.wrongUse(item, 'bram'));
      api.say(lines.bramTalk(s));
      s.metBram = true;
      s.bramTalks += 1;
      if (s.sawRope && !s.ropeCut) s.knifeHint = true;
    },
  },
  {
    id: 'rope',
    label: (s) => (s.ropeCut ? 'Cut Rope' : 'Tangled Rope'),
    rect: { x: 792, y: 500, w: 136, h: 104 },
    anchor: { x: 850, y: 556, r: 42 },
    standX: 796,
    visible: () => true,
    interact(api, s, item) {
      if (item === 'penknife' && !s.ropeCut) {
        api.cutRope();
        api.say(lines.ropeCutLines());
        return;
      }
      if (item) return api.say(lines.wrongUse(item, 'rope'));
      const look = lines.ropeLook(s);
      s.sawRope = true;
      api.say(look);
    },
  },
  {
    id: 'lamp',
    label: () => 'The Moon Lantern',
    rect: { x: 922, y: 238, w: 180, h: 186 },
    anchor: { x: 1010, y: 330, r: 88 },
    standX: 958,
    visible: () => true,
    interact(api, s, item) {
      if (item === 'oilCan' && !s.lampLit) {
        api.fillLamp();
        api.say(lines.lampFillLines());
        return;
      }
      if (item) return api.say(lines.wrongUse(item, 'lamp'));
      api.say(lines.lampLook(s));
    },
  },
  {
    id: 'lever',
    label: () => 'Release Lever',
    rect: { x: 1136, y: 476, w: 80, h: 128 },
    anchor: { x: 1172, y: 528, r: 40 },
    standX: 1106,
    visible: () => true,
    interact(api, s, item) {
      if (item) return api.say(lines.wrongUse(item, 'lever'));
      const refusal = lines.leverPull(s);
      if (refusal) api.say(refusal);
      else api.launch();
    },
  },
];

export function hotspotAt(s, x, y) {
  // later entries win where patches overlap: the small things sit in
  // front of the big ones in the list's own order of importance
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (!h.visible(s)) continue;
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}
