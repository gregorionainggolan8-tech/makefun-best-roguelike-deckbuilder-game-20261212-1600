// The drowned things that haunt the ash river. Each enemy telegraphs an
// honest intent; combat.js executes exactly what the intent badge showed.
export const ENEMIES = {
  'ash-wisp': {
    name: 'Ash Wisp', hp: [19, 25], art: 'wisp', tier: 1,
    moves: [
      { kind: 'attack', dmg: 6, label: 'Singe' },
      { kind: 'buff', might: 1, label: 'Stoke itself' },
      { kind: 'attack', dmg: 9, label: 'Flare' },
    ],
  },
  'silt-hound': {
    name: 'Silt Hound', hp: [24, 31], art: 'hound', tier: 1,
    moves: [
      { kind: 'attack', dmg: 4, hits: 2, label: 'Snap twice' },
      { kind: 'attack', dmg: 8, label: 'Lunge' },
      { kind: 'debuff', weak: 1, label: 'Mud in your eyes' },
    ],
  },
  'drowned-scribe': {
    name: 'Drowned Scribe', hp: [27, 34], art: 'scribe', tier: 1,
    moves: [
      { kind: 'curse', label: 'Soaks a page of your deck' },
      { kind: 'attack', dmg: 7, label: 'Ink lash' },
      { kind: 'block', n: 10, label: 'Hides behind ledgers' },
    ],
  },
  'cinder-crab': {
    name: 'Cinder Crab', hp: [34, 42], art: 'crab', tier: 2,
    moves: [
      { kind: 'block', n: 12, label: 'Shell up' },
      { kind: 'attack', dmg: 10, label: 'Claw crush' },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Pinch twice' },
    ],
  },
  'bell-gargoyle': {
    name: 'Bell Gargoyle', hp: [38, 47], art: 'gargoyle', tier: 2,
    moves: [
      { kind: 'attack', dmg: 10, label: 'Tolling strike' },
      { kind: 'block', n: 14, label: 'Stone stillness' },
      { kind: 'debuff', weak: 2, label: 'Deafening peal' },
      { kind: 'attack', dmg: 12, label: 'Falling bell' },
    ],
  },
  'ferry-wraith': {
    name: 'Ferry Wraith', hp: [35, 44], art: 'wraith', tier: 2,
    moves: [
      { kind: 'debuff', vuln: 2, label: 'Marks you for the river' },
      { kind: 'attack', dmg: 11, label: 'Cold hands' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Drag under' },
    ],
  },
  'tollkeeper': {
    name: 'The Tollkeeper', hp: [78, 88], art: 'tollkeeper', tier: 3, elite: true,
    moves: [
      { kind: 'attack', dmg: 12, label: 'Collects the toll' },
      { kind: 'buff', might: 2, label: 'Counts his coins' },
      { kind: 'attack', dmg: 7, hits: 3, label: 'Three knocks' },
      { kind: 'block', n: 16, label: 'Gate of chains' },
    ],
  },
  'mother-of-moths': {
    name: 'Mother of Moths', hp: [72, 82], art: 'mothmother', tier: 3, elite: true,
    moves: [
      { kind: 'attack', dmg: 5, hits: 3, label: 'Wingbeat storm' },
      { kind: 'debuff', weak: 2, label: 'Dust of forgetting' },
      { kind: 'heal', n: 12, label: 'Feeds on lamplight' },
      { kind: 'attack', dmg: 14, label: 'Dives at the flame' },
    ],
  },
  'sunken-keeper': {
    name: 'The Sunken Keeper', hp: [135, 135], art: 'keeper', tier: 4, boss: true,
    moves: [
      { kind: 'attack', dmg: 14, label: 'The lighthouse strikes' },
      { kind: 'siltstorm', label: 'Silt storm: soaks your hand' },
      { kind: 'block', n: 22, label: 'Raises the drowned gate' },
      { kind: 'attack', dmg: 7, hits: 3, label: 'Three drowned bells' },
      { kind: 'buff', might: 2, label: 'The light turns toward you' },
    ],
  },
};

export function spawnEnemy(id, rng, floor) {
  const def = ENEMIES[id];
  const scale = 1 + Math.max(0, floor - 1) * 0.03;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * (def.boss ? 1 : scale));
  return {
    id, name: def.name, art: def.art, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, silt: 0, weak: 0, vuln: 0, might: 0,
    moveIndex: rng.int(0, def.moves.length - 1), intent: null, enraged: false,
  };
}

export function rollIntent(enemy) {
  const def = ENEMIES[enemy.id];
  const move = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex += 1;
  const bonus = enemy.might + (enemy.enraged ? 3 : 0);
  const intent = { ...move };
  if (intent.kind === 'attack') intent.dmg = move.dmg + bonus;
  enemy.intent = intent;
  return intent;
}

export function intentText(intent) {
  if (!intent) return '';
  switch (intent.kind) {
    case 'attack': return intent.hits > 1 ? `⚔ ${intent.dmg}×${intent.hits}` : `⚔ ${intent.dmg}`;
    case 'block': return `🛡 ${intent.n}`;
    case 'buff': return `▲ Might +${intent.might}`;
    case 'debuff': return intent.weak ? `▼ Weak ${intent.weak}` : `◎ Exposed ${intent.vuln}`;
    case 'curse': return '✚ Waterlogged';
    case 'heal': return `✚ Heal ${intent.n}`;
    case 'siltstorm': return '≋ Silt storm';
    default: return intent.label;
  }
}
