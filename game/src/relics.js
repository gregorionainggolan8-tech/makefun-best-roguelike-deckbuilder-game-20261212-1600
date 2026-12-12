// Relics, potions and river events: the run's permanent edges and detours.
export const RELICS = {
  'brass-compass': { name: 'Brass Compass', icon: 'compass', text: 'Draw 1 extra card on the first turn of combat.' },
  'oil-flask': { name: 'Oil Flask', icon: 'flask', text: 'Start each combat with +2 Flame.' },
  'keel-plate': { name: 'Keel Plate', icon: 'shield', text: 'Start each combat with 6 Block.' },
  'moth-wing': { name: 'Moth Wing', icon: 'moth', text: 'Your first Attack each combat deals +5 damage.' },
  'drowned-coin': { name: 'Drowned Coin', icon: 'coin', text: 'Gain 30% more gold from battles.' },
  'wick-trimmer': { name: 'Wick Trimmer', icon: 'scissors', text: 'Heal 3 HP after each battle.' },
  'glass-buoy': { name: 'Glass Buoy', icon: 'buoy', text: '+12 Max HP. Heal 12 now.' },
  'second-bell': { name: 'Second Bell', icon: 'bell', text: 'Gain 1 extra Energy on the first turn of combat.' },
  'ashen-rosary': { name: 'Ashen Rosary', icon: 'beads', text: 'Silt you apply deals +1 damage per tick.' },
  'ferry-token': { name: 'Ferry Token', icon: 'token', text: 'Shops charge you 20% less.' },
};

export const POTIONS = {
  'ember-draught': { name: 'Ember Draught', icon: 'E', text: 'Gain 3 Flame and 1 Energy.' },
  'silt-bomb': { name: 'Silt Bomb', icon: 'S', text: 'Apply 8 Silt to ALL enemies.' },
  'mending-salt': { name: 'Mending Salt', icon: '+', text: 'Heal 14 HP.' },
  'iron-tonic': { name: 'Iron Tonic', icon: 'I', text: 'Gain 14 Block.' },
};

export const EVENTS = [
  {
    id: 'shrine', title: 'A Shrine of Wet Candles',
    body: 'Candles burn under the water, somehow. A stone bowl waits for an offering — or for a thief.',
    choices: [
      { label: 'Offer 40 gold', detail: 'Heal 18 HP. The candles bow.', can: (s) => s.gold >= 40, apply: (s) => { s.gold -= 40; heal(s, 18); return 'Warmth spreads through your coat. +18 HP.'; } },
      { label: 'Steal the candles', detail: 'Gain 70 gold. The river notices.', apply: (s) => { s.gold += 70; s.deck.push({ id: 'waterlogged', up: false }); return '+70 gold, and a Waterlogged card seeps into your deck.'; } },
      { label: 'Row on', detail: 'Nothing gained, nothing owed.', apply: () => 'You row on into the ash.' },
    ],
  },
  {
    id: 'singer', title: 'The Singer on the Bank',
    body: 'A woman sings your name in a voice like yours, older. She offers to teach the last verse — for a memory.',
    choices: [
      { label: 'Give a memory', detail: 'Lose 8 HP. Upgrade a random card.', apply: (s, rng) => { s.hp -= 8; const c = upgradeRandom(s, rng); return c ? `The verse settles into ${c}. -8 HP.` : 'The verse finds nothing to hold. -8 HP.'; } },
      { label: 'Sing along', detail: 'Gain a random relic. She keeps the echo.', apply: (s, rng) => { const r = gainRandomRelic(s, rng); return r ? `She presses the ${r} into your palm.` : 'She shrugs; you already carry everything she has.'; } },
      { label: 'Cover your ears', detail: 'Row past in silence.', apply: () => 'The song fades behind you.' },
    ],
  },
  {
    id: 'wreck', title: 'A Wrecked Ferry',
    body: 'Another ferryman\u2019s boat, split on the rocks. The lantern still burns. The strongbox is still chained.',
    choices: [
      { label: 'Break the strongbox', detail: 'Gain 55 gold and a potion.', apply: (s, rng) => { s.gold += 55; const p = gainPotion(s, rng); return p ? `+55 gold and a ${p}.` : '+55 gold. Your potion belt is full.'; } },
      { label: 'Take the lantern oil', detail: 'Gain the Oil Flask relic, or heal if owned.', apply: (s) => { if (!s.relics.includes('oil-flask')) { s.relics.push('oil-flask'); return 'The Oil Flask joins your kit.'; } heal(s, 12); return 'You already carry one. The oil soothes your burns. +12 HP.'; } },
      { label: 'Leave it be', detail: 'Some wrecks are warnings.', apply: () => 'You leave the light burning for whoever comes next.' },
    ],
  },
  {
    id: 'gambler', title: 'The Gambler of Low Water',
    body: 'A pale figure deals cards on a floating door. "One hand, ferryman. The river stakes the difference."',
    choices: [
      { label: 'Stake 30 gold', detail: '50%: win 90 gold. Otherwise lose the stake.', can: (s) => s.gold >= 30, apply: (s, rng) => { if (rng.chance(0.5)) { s.gold += 60; return 'Your hand is the river\u2019s own. +60 gold net.'; } s.gold -= 30; return 'The door sinks with your stake. -30 gold.'; } },
      { label: 'Ask for a card', detail: 'Add a random rare card. Lose 6 HP.', apply: (s, rng) => { s.hp -= 6; const rares = ['pyre', 'white-flame', 'drowned-choir', 'last-crossing', 'open-the-gate', 'bright-wick', 'glass-lantern', 'oath-of-ash']; const id = rng.pick(rares); s.deck.push({ id, up: false }); return `A card surfaces, dripping. -6 HP.`; } },
      { label: 'Decline', detail: 'The figure shrugs and deals to the water.', apply: () => 'You row on.' },
    ],
  },
];

export function heal(state, n) {
  state.hp = Math.min(state.maxHp, state.hp + n);
}

export function upgradeRandom(state, rng) {
  const opts = state.deck.filter((c) => !c.up && c.id !== 'waterlogged');
  if (!opts.length) return null;
  const card = rng.pick(opts);
  card.up = true;
  return 'a card in your deck';
}

export function gainRandomRelic(state, rng) {
  const pool = Object.keys(RELICS).filter((id) => !state.relics.includes(id));
  if (!pool.length) return null;
  const id = rng.pick(pool);
  state.relics.push(id);
  if (id === 'glass-buoy') { state.maxHp += 12; heal(state, 12); }
  return RELICS[id].name;
}

export function gainPotion(state, rng) {
  if (state.potions.length >= 3) return null;
  const id = rng.pick(Object.keys(POTIONS));
  state.potions.push(id);
  return POTIONS[id].name;
}
