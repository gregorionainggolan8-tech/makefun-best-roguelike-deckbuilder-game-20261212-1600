// Turn-based card combat: energy, Flame, Block, Silt, Weak, Exposed, Might.
// Intents are honest — what the badge shows is what endTurn executes.
import { CARDS, cardVals } from './cards.js';
import { spawnEnemy, rollIntent } from './enemies.js';

export const FLAME_CAP = 10;

export function startCombat(state, enemyIds, rng) {
  const enemies = enemyIds.map((id) => spawnEnemy(id, rng, state.floor + 1));
  const combat = {
    enemies,
    drawPile: rng.shuffle(state.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3,
    flame: 2 + (state.relics.includes('oil-flask') ? 2 : 0),
    block: state.relics.includes('keel-plate') ? 6 : 0,
    might: 0, thorns: 0, pWeak: 0, pVuln: 0, powers: [], turn: 0,
    lastPlayed: null, firstAttackUsed: false, over: null, log: [],
  };
  if (state.relics.includes('second-bell')) combat.energy += 1;
  for (const e of enemies) rollIntent(e);
  beginPlayerTurn(state, combat, rng, true);
  combat.log.push(`<b>${enemies.map((e) => e.name).join(' & ')}</b> rise from the ash water.`);
  return combat;
}

export function beginPlayerTurn(state, combat, rng, first = false) {
  combat.turn += 1;
  if (!first) {
    combat.block = 0;
    combat.energy = combat.maxEnergy + powerSum(combat, 'bright-wick');
  }
  for (const p of combat.powers) {
    const v = cardVals(p.id, p.up)[0];
    if (p.id === 'slow-burn') gainFlame(combat, v);
    if (p.id === 'iron-keel') combat.block += v;
    if (p.id === 'silt-heart') for (const e of alive(combat)) e.silt += v;
  }
  let draw = 5 + powerSum(combat, 'glass-lantern');
  if (first && state.relics.includes('brass-compass')) draw += 1;
  drawCards(combat, rng, draw);
}

function powerSum(combat, id) {
  return combat.powers.filter((p) => p.id === id)
    .reduce((sum, p) => sum + cardVals(p.id, p.up)[0], 0);
}

export function alive(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function drawCards(combat, rng, n) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discard.length) return;
      combat.drawPile = rng.shuffle(combat.discard);
      combat.discard = [];
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function gainFlame(combat, n) {
  combat.flame = Math.min(FLAME_CAP, combat.flame + n);
}

export function canPlay(state, combat, card) {
  const def = CARDS[card.id];
  return !combat.over && def.type !== 'curse' && def.cost <= combat.energy;
}

// Damage to one enemy, through Block, with Exposed amplification.
export function damageEnemy(state, combat, enemy, base, fx, isAttack = true) {
  if (!enemy || enemy.hp <= 0) return 0;
  let dmg = base + (isAttack ? combat.might : 0);
  if (isAttack && combat.pWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  if (fx) {
    const idx = combat.enemies.indexOf(enemy);
    if (dealt > 0) fx.floater(idx, `-${dealt}`, 'hurt');
    else if (blocked > 0) fx.floater(idx, `Blocked ${blocked}`, 'blocked');
    fx.shake(idx);
  }
  if (enemy.boss && !enemy.enraged && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.enraged = true;
    combat.log.push('<b>The Sunken Keeper</b> enrages — its light turns red. (+3 damage)');
  }
  if (enemy.hp <= 0) combat.log.push(`<b>${enemy.name}</b> dissolves into the river.`);
  checkOver(state, combat);
  return dealt;
}

export function damagePlayer(state, combat, base, fx, attacker = null) {
  let dmg = base;
  if (combat.pVuln > 0) dmg = Math.floor(dmg * 1.5);
  if (attacker && attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  const blocked = Math.min(combat.block, dmg);
  combat.block -= blocked;
  const dealt = dmg - blocked;
  state.hp -= dealt;
  if (fx) {
    if (dealt > 0) { fx.floater('player', `-${dealt}`, 'hurt'); fx.sound('hurt'); }
    else if (blocked > 0) { fx.floater('player', `Blocked ${blocked}`, 'blocked'); fx.sound('block'); }
  }
  if (combat.thorns > 0 && attacker && attacker.hp > 0) {
    damageEnemy(state, combat, attacker, combat.thorns, fx, false);
  }
  checkOver(state, combat);
  return dealt;
}

function checkOver(state, combat) {
  if (combat.over) return;
  if (state.hp <= 0) { state.hp = 0; combat.over = 'defeat'; }
  else if (alive(combat).length === 0) combat.over = 'victory';
}

// Play hand[handIndex] at enemies[targetIndex]. Returns true if it resolved.
export function playCard(state, combat, rng, handIndex, targetIndex, fx) {
  const card = combat.hand[handIndex];
  if (!card || !canPlay(state, combat, card)) return false;
  const def = CARDS[card.id];
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  resolveCard(state, combat, rng, card, targetIndex, fx, false);
  if (def.type === 'power') combat.powers.push({ id: card.id, up: card.up });
  else if (def.exhaust) combat.exhausted.push(card);
  else combat.discard.push(card);
  if (card.id !== 'echo-bell') {
    combat.lastPlayed = { id: card.id, up: card.up, targetIndex };
  }
  checkOver(state, combat);
  return true;
}

function resolveCard(state, combat, rng, card, targetIndex, fx, isEcho) {
  const def = CARDS[card.id];
  const v = cardVals(card.id, card.up);
  const target = combat.enemies[targetIndex] && combat.enemies[targetIndex].hp > 0
    ? combat.enemies[targetIndex] : alive(combat)[0];
  const all = alive(combat);
  if (!target && def.target === 'enemy') return; // nothing left to hit
  const hit = (enemy, dmg) => {
    let total = dmg;
    if (def.type === 'attack' && !combat.firstAttackUsed && state.relics.includes('moth-wing')) {
      total += 5; combat.firstAttackUsed = true;
      combat.log.push('Moth Wing flares: +5 damage.');
    }
    if (def.type === 'attack') combat.firstAttackUsed = true;
    return damageEnemy(state, combat, enemy, total, fx);
  };
  if (fx) fx.sound(def.type === 'attack' ? 'hit' : def.type === 'power' ? 'bell' : 'card');
  switch (card.id) {
    case 'pale-cut': case 'ash-lash': case 'heavy-oar':
      hit(target, v[0]); break;
    case 'twin-sparks': case 'moth-swarm':
      for (let i = 0; i < v[1] && target.hp > 0; i++) {
        const hadBlock = target.block > 0;
        hit(target, v[0]);
        if (card.id === 'moth-swarm' && hadBlock && target.block === 0) gainFlame(combat, 1);
      }
      break;
    case 'ember-jab': hit(target, v[0]); gainFlame(combat, v[1]); break;
    case 'silt-dart': hit(target, v[0]); if (target.hp > 0) target.silt += v[1]; break;
    case 'sweeping-arc': for (const e of all) hit(e, v[0]); break;
    case 'hook-pull': hit(target, v[0]); if (target.hp > 0) target.weak += v[1]; break;
    case 'lantern-bash': hit(target, v[0] + (combat.flame >= 3 ? v[1] : 0)); break;
    case 'grave-current': hit(target, v[0] + target.silt * 2); break;
    case 'white-flame': hit(target, v[0]); if (target.hp > 0) target.vuln += v[1]; break;
    case 'last-crossing': hit(target, v[0] + Math.floor((state.maxHp - state.hp) / 3)); break;
    case 'cinder-rain':
      for (const e of all) { hit(e, v[0]); if (e.hp > 0) e.silt += v[1]; }
      break;
    case 'pyre': {
      const spent = combat.flame; combat.flame = 0;
      combat.log.push(`Pyre burns <b>${spent} Flame</b> into white fire.`);
      for (const e of all) hit(e, v[0] * spent);
      if (fx) fx.sound('flame');
      break;
    }
    case 'brace': case 'fog-veil': combat.block += v[0]; if (fx) fx.sound('block'); break;
    case 'kindle': gainFlame(combat, v[0]); drawCards(combat, rng, v[1]); if (fx) fx.sound('flame'); break;
    case 'stoke': gainFlame(combat, v[0]); if (fx) fx.sound('flame'); break;
    case 'read-current': drawCards(combat, rng, v[0]); break;
    case 'tar-coat': combat.block += v[0]; combat.thorns += v[1]; break;
    case 'bell-toll':
      for (const e of all) { e.weak += v[0]; e.vuln += v[1]; }
      if (fx) fx.sound('bell');
      break;
    case 'ferry-song': combat.energy += v[0]; drawCards(combat, rng, v[1]); break;
    case 'second-wind': state.hp = Math.min(state.maxHp, state.hp + v[0]); break;
    case 'douse': {
      const spent = combat.flame; combat.flame = 0;
      combat.block += v[0] * spent;
      combat.log.push(`Douse & Endure: ${spent} Flame becomes ${v[0] * spent} Block.`);
      break;
    }
    case 'anchor': combat.block += v[0]; combat.might += v[1]; break;
    case 'oil-slick':
      for (const e of all) e.vuln += v[0];
      combat.block += v[1];
      break;
    case 'drowned-choir':
      for (const e of all) e.silt += combat.flame + v[0];
      combat.log.push('The Drowned Choir sings. Silt rises in every throat.');
      break;
    case 'open-the-gate': combat.energy += v[0]; gainFlame(combat, v[1]); break;
    case 'oath-of-ash': combat.might += v[0]; break;
    case 'echo-bell': {
      const last = combat.lastPlayed;
      if (last && !isEcho) {
        combat.log.push(`Echo Bell replays <b>${CARDS[last.id].name}</b>.`);
        resolveCard(state, combat, rng, { id: last.id, up: last.up }, last.targetIndex, fx, true);
        if (CARDS[last.id].type === 'power') combat.powers.push({ id: last.id, up: last.up });
      } else {
        combat.log.push('Echo Bell tolls at nothing. Play a card first.');
      }
      if (fx) fx.sound('bell');
      break;
    }
    default: break; // powers with turn-start effects need nothing now
  }
  combat.log.push(`You play <b>${def.name}${card.up ? '+' : ''}</b>${isEcho ? ' (echo)' : ''}.`);
}

// End the player's turn: curses bite, Flame gutters, enemies act on intent,
// Silt ticks, then a fresh hand is dealt.
export function endTurn(state, combat, rng, fx) {
  if (combat.over) return;
  if (combat.pWeak > 0) combat.pWeak -= 1;
  for (const card of combat.hand) {
    if (card.id === 'waterlogged') {
      state.hp -= 2;
      combat.log.push('Waterlogged pages drag at you. <b>-2 HP</b>.');
      if (fx) fx.floater('player', '-2', 'hurt');
    }
  }
  combat.discard.push(...combat.hand);
  combat.hand = [];
  if (combat.flame > 0) combat.flame -= 1; // the lantern gutters
  checkOver(state, combat);
  if (combat.over) return;

  for (const enemy of alive(combat)) {
    if (enemy.silt > 0) {
      const tick = enemy.silt + (state.relics.includes('ashen-rosary') ? 1 : 0);
      enemy.hp -= tick;
      enemy.silt = Math.max(0, enemy.silt - 1);
      combat.log.push(`Silt chokes <b>${enemy.name}</b> for <b>${tick}</b>.`);
      if (fx) fx.floater(combat.enemies.indexOf(enemy), `-${tick}`, 'good');
      if (enemy.hp <= 0) { combat.log.push(`<b>${enemy.name}</b> sinks under the silt.`); continue; }
    }
    enemy.block = 0;
    const intent = enemy.intent;
    if (!intent) continue;
    switch (intent.kind) {
      case 'attack': {
        const hits = intent.hits || 1;
        for (let i = 0; i < hits && state.hp > 0; i++) {
          damagePlayer(state, combat, intent.dmg, fx, enemy);
        }
        combat.log.push(`<b>${enemy.name}</b> — ${intent.label}: ${intent.dmg}${hits > 1 ? `×${hits}` : ''} damage.`);
        break;
      }
      case 'block': enemy.block += intent.n; combat.log.push(`<b>${enemy.name}</b> — ${intent.label}: +${intent.n} Block.`); break;
      case 'buff': enemy.might += intent.might; combat.log.push(`<b>${enemy.name}</b> — ${intent.label}: +${intent.might} Might.`); break;
      case 'debuff':
        if (intent.weak) combat.pWeak += intent.weak;
        if (intent.vuln) combat.pVuln += intent.vuln;
        combat.log.push(`<b>${enemy.name}</b> — ${intent.label}.`);
        break;
      case 'curse':
        combat.discard.push({ id: 'waterlogged', up: false });
        combat.log.push(`<b>${enemy.name}</b> soaks a page: Waterlogged added to your discard.`);
        break;
      case 'heal':
        enemy.hp = Math.min(enemy.maxHp, enemy.hp + intent.n);
        combat.log.push(`<b>${enemy.name}</b> — ${intent.label}: +${intent.n} HP.`);
        break;
      case 'siltstorm':
        combat.discard.push({ id: 'waterlogged', up: false }, { id: 'waterlogged', up: false });
        combat.log.push('<b>Silt storm!</b> Two Waterlogged cards flood your discard.');
        break;
      default: break;
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    checkOver(state, combat);
    if (combat.over) return;
  }
  for (const enemy of alive(combat)) rollIntent(enemy);
  if (combat.pVuln > 0) combat.pVuln -= 1;
  beginPlayerTurn(state, combat, rng);
}
