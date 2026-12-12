// Every card Wren can carry across the ash river. Numbers live in `v`
// (upgraded numbers in `up`); combat.js resolves effects by card id.
export const CARDS = {
  // ---- starting deck ----
  'pale-cut':    { name: 'Pale Cut', type: 'attack', cost: 1, rarity: 'starter', target: 'enemy', icon: 'blade', v: [7], up: [10], text: 'Deal {0} damage.' },
  'brace':       { name: 'Brace', type: 'skill', cost: 1, rarity: 'starter', target: 'self', icon: 'shield', v: [6], up: [9], text: 'Gain {0} Block.' },
  'kindle':      { name: 'Kindle', type: 'skill', cost: 0, rarity: 'starter', target: 'self', icon: 'flame', v: [2, 1], up: [3, 1], text: 'Gain {0} Flame. Draw {1}.' },
  // ---- common attacks ----
  'ash-lash':    { name: 'Ash Lash', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', icon: 'lash', v: [9], up: [12], text: 'Deal {0} damage.' },
  'twin-sparks': { name: 'Twin Sparks', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', icon: 'sparks', v: [4, 2], up: [5, 2], text: 'Deal {0} damage {1} times.' },
  'ember-jab':   { name: 'Ember Jab', type: 'attack', cost: 0, rarity: 'common', target: 'enemy', icon: 'fist', v: [4, 1], up: [6, 1], text: 'Deal {0} damage. Gain {1} Flame.' },
  'silt-dart':   { name: 'Silt Dart', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', icon: 'dart', v: [4, 3], up: [6, 4], text: 'Deal {0} damage. Apply {1} Silt.' },
  'sweeping-arc':{ name: 'Sweeping Arc', type: 'attack', cost: 1, rarity: 'common', target: 'all', icon: 'arc', v: [7], up: [10], text: 'Deal {0} damage to ALL enemies.' },
  'hook-pull':   { name: 'Hook & Pull', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', icon: 'hook', v: [6, 1], up: [8, 2], text: 'Deal {0} damage. Apply {1} Weak.' },
  'lantern-bash':{ name: 'Lantern Bash', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', icon: 'lantern', v: [7, 5], up: [9, 7], text: 'Deal {0} damage. If you have 3+ Flame, deal {1} more.' },
  // ---- common skills ----
  'fog-veil':    { name: 'Fog Veil', type: 'skill', cost: 1, rarity: 'common', target: 'self', icon: 'fog', v: [9], up: [12], text: 'Gain {0} Block.' },
  'stoke':       { name: 'Stoke the Wick', type: 'skill', cost: 0, rarity: 'common', target: 'self', icon: 'flame', v: [3], up: [4], exhaust: true, text: 'Gain {0} Flame. Exhaust.' },
  'read-current':{ name: 'Read the Current', type: 'skill', cost: 1, rarity: 'common', target: 'self', icon: 'wave', v: [2], up: [3], text: 'Draw {0} cards.' },
  'tar-coat':    { name: 'Tar Coat', type: 'skill', cost: 1, rarity: 'common', target: 'self', icon: 'coat', v: [6, 3], up: [8, 4], text: 'Gain {0} Block and {1} Thorns this combat.' },
  'bell-toll':   { name: 'Bell Toll', type: 'skill', cost: 1, rarity: 'common', target: 'all', icon: 'bell', v: [1, 1], up: [2, 1], text: 'ALL enemies gain {0} Weak and {1} Exposed.' },
  'ferry-song':  { name: 'Ferryman\u2019s Song', type: 'skill', cost: 0, rarity: 'common', target: 'self', icon: 'note', v: [1, 1], up: [1, 2], exhaust: true, text: 'Gain {0} Energy. Draw {1}. Exhaust.' },
  'second-wind': { name: 'Second Wind', type: 'skill', cost: 1, rarity: 'common', target: 'self', icon: 'heart', v: [5], up: [8], exhaust: true, text: 'Heal {0} HP. Exhaust.' },
  // ---- uncommon ----
  'heavy-oar':   { name: 'Heavy Oar', type: 'attack', cost: 2, rarity: 'uncommon', target: 'enemy', icon: 'oar', v: [14], up: [18], text: 'Deal {0} damage.' },
  'cinder-rain': { name: 'Cinder Rain', type: 'attack', cost: 2, rarity: 'uncommon', target: 'all', icon: 'rain', v: [9, 2], up: [12, 2], text: 'Deal {0} damage to ALL enemies. Apply {1} Silt to all.' },
  'douse':       { name: 'Douse & Endure', type: 'skill', cost: 1, rarity: 'uncommon', target: 'self', icon: 'wave', v: [4], up: [6], text: 'Spend all Flame. Gain {0} Block per Flame spent.' },
  'echo-bell':   { name: 'Echo Bell', type: 'skill', cost: 1, rarity: 'uncommon', target: 'none', icon: 'echo', v: [], up: [], text: 'Replay the last card you played this combat, free.' },
  'anchor':      { name: 'Drop Anchor', type: 'skill', cost: 2, rarity: 'uncommon', target: 'self', icon: 'anchor', v: [14, 1], up: [18, 1], text: 'Gain {0} Block and {1} Might.' },
  'oil-slick':   { name: 'Oil Slick', type: 'skill', cost: 1, rarity: 'uncommon', target: 'all', icon: 'drop', v: [2, 4], up: [3, 6], text: 'Apply {0} Exposed to ALL enemies. Gain {1} Block.' },
  'moth-swarm':  { name: 'Moth Swarm', type: 'attack', cost: 1, rarity: 'uncommon', target: 'enemy', icon: 'moth', v: [3, 3], up: [4, 3], text: 'Deal {0} damage {1} times. Gain 1 Flame per hit that breaks Block.' },
  'grave-current':{ name: 'Grave Current', type: 'attack', cost: 1, rarity: 'uncommon', target: 'enemy', icon: 'wave', v: [5], up: [8], text: 'Deal {0} damage, plus 2 per Silt on the target.' },
  // ---- powers ----
  'slow-burn':   { name: 'Slow Burn', type: 'power', cost: 1, rarity: 'uncommon', target: 'self', icon: 'flame', v: [1], up: [2], text: 'At the start of your turn, gain {0} Flame.' },
  'iron-keel':   { name: 'Iron Keel', type: 'power', cost: 1, rarity: 'uncommon', target: 'self', icon: 'keel', v: [3], up: [5], text: 'At the start of your turn, gain {0} Block.' },
  'silt-heart':  { name: 'Silt Heart', type: 'power', cost: 2, rarity: 'uncommon', target: 'self', icon: 'heart', v: [2], up: [3], text: 'At the start of your turn, apply {0} Silt to ALL enemies.' },
  'bright-wick': { name: 'Bright Wick', type: 'power', cost: 2, rarity: 'rare', target: 'self', icon: 'lantern', v: [1], up: [1], text: 'Gain {0} extra Energy each turn.' },
  'glass-lantern':{ name: 'Glass Lantern', type: 'power', cost: 2, rarity: 'rare', target: 'self', icon: 'eye', v: [1], up: [2], text: 'Draw {0} extra card(s) each turn.' },
  'oath-of-ash': { name: 'Oath of Ash', type: 'power', cost: 1, rarity: 'rare', target: 'self', icon: 'oath', v: [2], up: [3], text: 'Gain {0} Might. Your attacks hit harder all combat.' },
  // ---- rare attacks / skills ----
  'pyre':        { name: 'Pyre', type: 'attack', cost: 1, rarity: 'rare', target: 'all', icon: 'pyre', v: [5], up: [7], text: 'Spend all Flame. Deal {0} damage per Flame to ALL enemies.' },
  'white-flame': { name: 'White Flame', type: 'attack', cost: 2, rarity: 'rare', target: 'enemy', icon: 'flame', v: [18, 2], up: [24, 2], text: 'Deal {0} damage. Apply {1} Exposed.' },
  'drowned-choir':{ name: 'Drowned Choir', type: 'skill', cost: 1, rarity: 'rare', target: 'all', icon: 'choir', v: [2], up: [3], text: 'Apply Silt to ALL enemies equal to your Flame + {0}.' },
  'last-crossing':{ name: 'Last Crossing', type: 'attack', cost: 2, rarity: 'rare', target: 'enemy', icon: 'boat', v: [10], up: [14], text: 'Deal {0} damage, plus 1 for every 3 HP you are missing.' },
  'open-the-gate':{ name: 'Open the Gate', type: 'skill', cost: 0, rarity: 'rare', target: 'self', icon: 'key', v: [2, 2], up: [3, 2], exhaust: true, text: 'Gain {0} Energy and {1} Flame. Exhaust.' },
  // ---- curse (enemies add this) ----
  'waterlogged': { name: 'Waterlogged', type: 'curse', cost: 99, rarity: 'curse', target: 'none', icon: 'drop', v: [2], up: [2], text: 'Unplayable. At end of turn, lose {0} HP while this is in hand.' },
};

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => !['starter', 'curse'].includes(CARDS[id].rarity),
);

export function cardVals(id, upgraded) {
  const def = CARDS[id];
  return upgraded && def.up ? def.up : def.v;
}

export function cardText(id, upgraded) {
  const def = CARDS[id];
  const vals = cardVals(id, upgraded);
  return def.text.replace(/\{(\d)\}/g, (_, i) => `<b>${vals[Number(i)]}</b>`);
}

export function makeCard(id, upgraded = false) {
  return { id, up: upgraded };
}

export function startingDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCard('pale-cut'));
  for (let i = 0; i < 4; i++) deck.push(makeCard('brace'));
  deck.push(makeCard('kindle'));
  return deck;
}
