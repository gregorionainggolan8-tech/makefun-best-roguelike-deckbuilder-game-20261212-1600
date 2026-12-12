// EMBERFERRY — run flow and input. State lives here; render.js draws it,
// combat.js resolves turns, mapgen.js lays the river.
import { CARDS, REWARD_POOL, makeCard, startingDeck } from './cards.js';
import { startCombat, playCard, endTurn, canPlay, damageEnemy, gainFlame } from './combat.js';
import { generateMap, findNode } from './mapgen.js';
import { RELICS, POTIONS, EVENTS, heal, gainRandomRelic, gainPotion } from './relics.js';
import { makeRng, seedFromText } from './rng.js';
import * as view from './render.js';
import { sfx, setMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const seedText = params.get('seed') || String(Math.floor(Math.random() * 900000) + 100000);
const seed = seedFromText(seedText);
let rng = makeRng(seed);
let s = newRun();

function newRun() {
  rng = makeRng(seed);
  return {
    screen: 'title', seed: seedText, muted: false,
    hp: 80, maxHp: 80, gold: 60,
    deck: startingDeck(), relics: [], potions: ['ember-draught'],
    map: generateMap(rng), floor: 0, currentNode: null,
    available: [], combat: null, selectedCard: null, targetIndex: 0,
    reward: null, shop: null, event: null, eventResult: null,
    treasure: null, modal: null, nodeType: null, battlesWon: 0,
  };
}

const app = document.getElementById('app');
const status = document.getElementById('status');

function render() {
  let html = '';
  switch (s.screen) {
    case 'title': html = view.titleScreen(s); break;
    case 'map': html = view.mapScreen(s); break;
    case 'mapview': html = view.mapScreen(s, true); break;
    case 'combat': html = view.combatScreen(s); break;
    case 'reward': html = view.rewardScreen(s); break;
    case 'shop': html = view.shopScreen(s); break;
    case 'rest': html = view.restScreen(s); break;
    case 'event': html = view.eventScreen(s); break;
    case 'treasure': html = view.treasureScreen(s); break;
    case 'victory': html = view.endScreen(s, true); break;
    case 'defeat': html = view.endScreen(s, false); break;
    default: html = view.titleScreen(s);
  }
  if (s.modal) html += view.deckModal(s, s.modal);
  app.innerHTML = html;
  status.textContent = `Emberferry. ${s.screen}. HP ${s.hp} of ${s.maxHp}. Landing ${s.floor + 1} of 12.`;
}

// Floating combat text + shake, queued during resolution, drawn after render.
let fxQueue = [];
const fx = {
  floater(target, text, cls) { fxQueue.push({ kind: 'floater', target, text, cls }); },
  shake(idx) { fxQueue.push({ kind: 'shake', idx }); },
  sound(name) { if (sfx[name]) sfx[name](); },
};
function flushFx() {
  for (const item of fxQueue) {
    if (item.kind === 'shake') {
      const el = document.getElementById(`enemy-${item.idx}`);
      if (el) el.classList.add('hit');
    } else {
      const anchor = item.target === 'player'
        ? document.getElementById('player-art')
        : document.getElementById(`enemy-${item.target}`);
      if (!anchor) continue;
      const rect = anchor.getBoundingClientRect();
      const el = document.createElement('div');
      el.className = `floater ${item.cls || ''}`;
      el.textContent = item.text;
      el.style.left = `${rect.left + rect.width / 2 - 30 + Math.random() * 40}px`;
      el.style.top = `${rect.top + 40}px`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1100);
    }
  }
  fxQueue = [];
}

// ---------- run flow ----------
function startRun() {
  const keepMuted = s.muted;
  s = newRun();
  s.muted = keepMuted;
  s.available = s.map[0].map((n) => n.id);
  s.screen = 'map';
  sfx.bell();
  render();
}

function enterNode(nodeId) {
  const node = findNode(s.map, nodeId);
  if (!node) return;
  node.visited = true;
  s.currentNode = nodeId;
  s.floor = node.floor;
  s.nodeType = node.type;
  s.available = node.next.slice();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    s.combat = startCombat(s, encounterFor(node), rng);
    s.selectedCard = null;
    s.screen = 'combat';
    sfx.bell();
  } else if (node.type === 'rest') {
    s.screen = 'rest';
  } else if (node.type === 'shop') {
    s.shop = makeShop();
    s.screen = 'shop';
  } else if (node.type === 'event') {
    s.event = rng.pick(EVENTS);
    s.eventResult = null;
    s.screen = 'event';
  } else if (node.type === 'treasure') {
    const pool = Object.keys(RELICS).filter((id) => !s.relics.includes(id));
    s.treasure = { gold: rng.int(35, 70), relic: pool.length ? rng.pick(pool) : null };
    s.screen = 'treasure';
  }
  render();
}

function encounterFor(node) {
  if (node.type === 'boss') return ['sunken-keeper'];
  if (node.type === 'elite') return [rng.pick(['tollkeeper', 'mother-of-moths'])];
  const f = node.floor;
  if (f <= 1) return [rng.pick(['ash-wisp', 'silt-hound'])];
  if (f <= 3) return rng.pick([
    ['ash-wisp', 'silt-hound'], ['drowned-scribe'], ['silt-hound', 'ash-wisp'],
  ]);
  if (f <= 6) return rng.pick([
    ['cinder-crab'], ['drowned-scribe', 'ash-wisp'], ['ferry-wraith'],
    ['bell-gargoyle'], ['silt-hound', 'drowned-scribe'],
  ]);
  return rng.pick([
    ['bell-gargoyle', 'ash-wisp'], ['ferry-wraith', 'silt-hound'],
    ['cinder-crab', 'drowned-scribe'], ['bell-gargoyle', 'ferry-wraith'],
  ]);
}

function rewardCards(count, eliteBoost) {
  const cards = [];
  const used = new Set();
  while (cards.length < count) {
    const roll = rng.next();
    const rarity = eliteBoost
      ? (roll < 0.3 ? 'rare' : roll < 0.75 ? 'uncommon' : 'common')
      : (roll < 0.08 ? 'rare' : roll < 0.4 ? 'uncommon' : 'common');
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !used.has(id));
    if (!pool.length) continue;
    const id = rng.pick(pool);
    used.add(id);
    cards.push(makeCard(id, rng.chance(0.12)));
  }
  return cards;
}

function afterCombat() {
  const type = s.nodeType;
  s.combat = null;
  s.selectedCard = null;
  if (s.hp <= 0) {
    s.screen = 'defeat';
    sfx.lose();
    render();
    return;
  }
  s.battlesWon += 1;
  if (type === 'boss') {
    s.screen = 'victory';
    sfx.win();
    render();
    return;
  }
  if (s.relics.includes('wick-trimmer')) heal(s, 3);
  let gold = type === 'elite' ? rng.int(45, 70) : rng.int(14, 30);
  if (s.relics.includes('drowned-coin')) gold = Math.round(gold * 1.3);
  s.gold += gold;
  let relic = null;
  if (type === 'elite') {
    const pool = Object.keys(RELICS).filter((id) => !s.relics.includes(id));
    if (pool.length) {
      relic = rng.pick(pool);
      s.relics.push(relic);
      if (relic === 'glass-buoy') { s.maxHp += 12; heal(s, 12); }
    }
  }
  let potion = null;
  if (rng.chance(type === 'elite' ? 0.7 : 0.35) && s.potions.length < 3) {
    potion = rng.pick(Object.keys(POTIONS));
    s.potions.push(potion);
  }
  s.reward = {
    title: type === 'elite' ? 'ELITE FELLED' : 'THE RIVER QUIETS',
    gold, relic, potion,
    cards: rewardCards(3, type === 'elite'),
  };
  s.screen = 'reward';
  sfx.coin();
  render();
}

function checkCombatEnd() {
  if (!s.combat || !s.combat.over) return false;
  const won = s.combat.over === 'victory';
  render();
  flushFx();
  setTimeout(afterCombat, won ? 950 : 1200);
  return true;
}

function makeShop() {
  const discount = s.relics.includes('ferry-token') ? 0.8 : 1;
  const price = (base) => Math.round(base * discount);
  const ids = rng.sample(REWARD_POOL, 4);
  const cards = ids.map((id) => ({
    card: makeCard(id, rng.chance(0.15)),
    price: price(CARDS[id].rarity === 'rare' ? rng.int(130, 160)
      : CARDS[id].rarity === 'uncommon' ? rng.int(70, 95) : rng.int(40, 60)),
    sold: false,
  }));
  const relicPool = Object.keys(RELICS).filter((id) => !s.relics.includes(id));
  const relic = relicPool.length
    ? { id: rng.pick(relicPool), price: price(rng.int(140, 180)), sold: false } : null;
  const potion = { id: rng.pick(Object.keys(POTIONS)), price: price(rng.int(35, 50)), sold: false };
  return { cards, relic, potion, removePrice: price(75) };
}

function leaveToMap() {
  s.screen = 'map';
  s.eventResult = null;
  render();
}

// ---------- combat input ----------
function clickCard(index) {
  const c = s.combat;
  if (!c || c.over) return;
  const card = c.hand[index];
  if (!card || !canPlay(s, c, card)) return;
  const def = CARDS[card.id];
  if (def.target === 'enemy' && c.enemies.filter((e) => e.hp > 0).length > 1) {
    s.selectedCard = s.selectedCard === index ? null : index;
    render();
    return;
  }
  const target = c.enemies.findIndex((e) => e.hp > 0);
  playCard(s, c, rng, index, target, fx);
  s.selectedCard = null;
  if (!checkCombatEnd()) { render(); flushFx(); }
}

function clickEnemy(index) {
  const c = s.combat;
  if (!c || c.over) return;
  s.targetIndex = index;
  if (s.selectedCard !== null && c.enemies[index].hp > 0) {
    playCard(s, c, rng, s.selectedCard, index, fx);
    s.selectedCard = null;
    if (!checkCombatEnd()) { render(); flushFx(); }
  } else {
    render();
  }
}

function usePotion(index) {
  const id = s.potions[index];
  if (!id) return;
  if (s.screen !== 'combat' && id !== 'mending-salt') return;
  s.potions.splice(index, 1);
  const c = s.combat;
  if (id === 'ember-draught' && c) { gainFlame(c, 3); c.energy += 1; }
  if (id === 'silt-bomb' && c) for (const e of c.enemies) if (e.hp > 0) e.silt += 8;
  if (id === 'mending-salt') heal(s, 14);
  if (id === 'iron-tonic' && c) c.block += 14;
  if (c) c.log.push(`You drink the <b>${POTIONS[id].name}</b>.`);
  sfx.flame();
  render();
}

// ---------- actions ----------
const actions = {
  start: startRun,
  restart: () => { location.search = ''; },
  node: (arg) => enterNode(arg),
  card: (arg) => clickCard(Number(arg)),
  enemy: (arg) => clickEnemy(Number(arg)),
  endturn: () => {
    if (!s.combat || s.combat.over) return;
    s.selectedCard = null;
    endTurn(s, s.combat, rng, fx);
    if (!checkCombatEnd()) { render(); flushFx(); }
  },
  potion: (arg) => usePotion(Number(arg)),
  deck: () => { s.modal = 'view'; render(); },
  'close-modal': () => { s.modal = null; render(); },
  mapview: () => {
    if (s.screen === 'map' || s.screen === 'title') return;
    s.returnScreen = s.screen;
    s.screen = 'mapview';
    render();
  },
  closemap: () => { s.screen = s.returnScreen || 'map'; render(); },
  mute: () => { s.muted = !s.muted; setMuted(s.muted); render(); },
  'reward-card': (arg) => {
    s.deck.push(s.reward.cards[Number(arg)]);
    sfx.card();
    leaveToMap();
  },
  'reward-skip': leaveToMap,
  leave: leaveToMap,
  'rest-heal': () => { heal(s, Math.floor(s.maxHp * 0.3)); sfx.flame(); leaveToMap(); },
  'rest-upgrade': () => { s.modal = 'upgrade'; render(); },
  'shop-card': (arg) => {
    const item = s.shop.cards[Number(arg)];
    if (item.sold || s.gold < item.price) return;
    s.gold -= item.price; item.sold = true;
    s.deck.push(item.card);
    sfx.coin(); render();
  },
  'shop-relic': () => {
    const item = s.shop.relic;
    if (!item || item.sold || s.gold < item.price) return;
    s.gold -= item.price; item.sold = true;
    s.relics.push(item.id);
    if (item.id === 'glass-buoy') { s.maxHp += 12; heal(s, 12); }
    sfx.coin(); render();
  },
  'shop-potion': () => {
    const item = s.shop.potion;
    if (!item || item.sold || s.gold < item.price || s.potions.length >= 3) return;
    s.gold -= item.price; item.sold = true;
    s.potions.push(item.id);
    sfx.coin(); render();
  },
  'shop-remove': () => { if (s.gold >= s.shop.removePrice) { s.modal = 'remove'; render(); } },
  'deck-pick': (arg) => {
    const index = Number(arg);
    if (s.modal === 'remove') {
      s.gold -= s.shop.removePrice;
      s.deck.splice(index, 1);
      s.modal = null;
      sfx.coin(); render();
    } else if (s.modal === 'upgrade') {
      s.deck[index].up = true;
      s.modal = null;
      sfx.flame();
      leaveToMap();
    }
  },
  'event-choice': (arg) => {
    const choice = s.event.choices[Number(arg)];
    if (choice.can && !choice.can(s)) return;
    s.eventResult = choice.apply(s, rng);
    if (s.hp <= 0) { s.hp = 0; s.screen = 'defeat'; sfx.lose(); }
    render();
  },
  'treasure-take': () => {
    s.gold += s.treasure.gold;
    if (s.treasure.relic) {
      s.relics.push(s.treasure.relic);
      if (s.treasure.relic === 'glass-buoy') { s.maxHp += 12; heal(s, 12); }
    }
    sfx.coin();
    leaveToMap();
  },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act];
  if (fn) fn(el.dataset.arg);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (s.modal) { s.modal = null; render(); }
    else if (s.selectedCard !== null) { s.selectedCard = null; render(); }
    return;
  }
  if (s.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) { startRun(); return; }
  if (s.screen !== 'combat' || s.modal) return;
  if (event.key === 'e' || event.key === 'E' || event.key === 'Enter') { actions.endturn(); return; }
  const num = Number(event.key);
  if (num >= 1 && num <= 9) clickCard(num - 1);
});

// ---------- screenshot staging (?shot=...): real states, real rendering ----------
function stageShot(name) {
  const base = () => {
    s = newRun();
    s.hp = 54; s.maxHp = 80; s.gold = 143; s.floor = 5;
    s.deck = [
      ...startingDeck(),
      makeCard('twin-sparks'), makeCard('silt-dart', true), makeCard('fog-veil'),
      makeCard('lantern-bash', true), makeCard('echo-bell'), makeCard('pyre'),
      makeCard('slow-burn'), makeCard('bell-toll'), makeCard('heavy-oar'),
    ];
    s.relics = ['brass-compass', 'oil-flask', 'moth-wing', 'wick-trimmer'];
    s.potions = ['silt-bomb', 'mending-salt'];
    // walk a path to floor 5 so the map shows a traveled road
    let node = s.map[0][1];
    for (let f = 0; f <= 5; f++) {
      node.visited = true;
      s.currentNode = node.id;
      s.available = node.next.slice();
      if (f < 5) node = findNode(s.map, node.next[0]);
    }
    s.floor = 5;
  };
  if (name === 'map') {
    base();
    s.screen = 'map';
  } else if (name === 'reward') {
    base();
    s.reward = {
      title: 'ELITE FELLED', gold: 58, relic: 'second-bell', potion: 'ember-draught',
      cards: [makeCard('pyre'), makeCard('drowned-choir'), makeCard('anchor', true)],
    };
    s.screen = 'reward';
  } else if (name === 'boss') {
    base();
    s.floor = 11; s.hp = 47; s.gold = 96;
    s.relics.push('second-bell', 'ashen-rosary');
    s.nodeType = 'boss';
    s.combat = startCombat(s, ['sunken-keeper'], rng);
    const c = s.combat;
    const boss = c.enemies[0];
    boss.hp = 118; boss.silt = 6; boss.vuln = 2;
    boss.intent = { kind: 'attack', dmg: 8, hits: 3, label: 'Three drowned bells' };
    c.hand = [makeCard('pyre'), makeCard('white-flame'), makeCard('douse'),
      makeCard('echo-bell'), makeCard('fog-veil', true), makeCard('kindle')];
    c.drawPile = c.drawPile.slice(0, 9);
    c.discard = [makeCard('pale-cut'), makeCard('brace'), makeCard('twin-sparks'), makeCard('waterlogged')];
    c.flame = 7; c.block = 11; c.energy = 3; c.turn = 6; c.might = 2;
    c.powers = [{ id: 'slow-burn', up: false }, { id: 'iron-keel', up: true }];
    c.log = [
      'The Sunken Keeper raises the drowned gate.',
      'You play <b>Lantern Bash+</b>. Silt chokes it for <b>7</b>.',
      'Its light turns toward you — <b>+2 Might</b>.',
    ];
    s.screen = 'combat';
  } else {
    // combat (cover): two enemies, honest intents, full hand
    base();
    s.nodeType = 'battle';
    s.combat = startCombat(s, ['bell-gargoyle', 'ferry-wraith'], rng);
    const c = s.combat;
    c.enemies[0].hp = 34; c.enemies[0].silt = 4; c.enemies[0].vuln = 1;
    c.enemies[0].intent = { kind: 'attack', dmg: 14, label: 'Falling bell' };
    c.enemies[1].hp = 41; c.enemies[1].weak = 1;
    c.enemies[1].intent = { kind: 'debuff', vuln: 2, label: 'Marks you for the river' };
    c.hand = [makeCard('lantern-bash', true), makeCard('silt-dart', true),
      makeCard('fog-veil'), makeCard('echo-bell'), makeCard('twin-sparks'),
      makeCard('kindle')];
    c.drawPile = c.drawPile.slice(0, 11);
    c.discard = [makeCard('pale-cut'), makeCard('brace'), makeCard('ash-lash'), makeCard('brace')];
    c.flame = 5; c.block = 9; c.energy = 3; c.turn = 3;
    c.powers = [{ id: 'slow-burn', up: false }];
    c.log = [
      '<b>Bell Gargoyle & Ferry Wraith</b> rise from the ash water.',
      'You play <b>Bell Toll</b>: both gain Weak and Exposed.',
      'Silt chokes <b>Bell Gargoyle</b> for <b>5</b>.',
    ];
    s.screen = 'combat';
  }
  render();
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else render();
