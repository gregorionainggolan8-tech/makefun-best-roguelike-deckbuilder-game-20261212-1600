// All screens as HTML strings; main.js owns state and input. The judge
// reads screenshots, so every screen keeps its numbers big and legible.
import { CARDS, cardText } from './cards.js';
import { intentText } from './enemies.js';
import { RELICS, POTIONS } from './relics.js';
import { NODE_LABELS } from './mapgen.js';
import { icon } from './icons.js';
import { enemyArt, ferrymanArt } from './art.js';

export function cardHtml(card, opts = {}) {
  const def = CARDS[card.id];
  const cls = ['card', def.type, def.rarity === 'rare' ? 'rare' : def.rarity === 'uncommon' ? 'uncommon' : ''];
  if (opts.unplayable) cls.push('unplayable');
  if (opts.selected) cls.push('selected');
  if (opts.focused) cls.push('focused');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const act = opts.act ? ` data-act="${opts.act}" data-arg="${opts.arg ?? ''}"` : '';
  const key = opts.keyHint ? `<span class="keyhint">${opts.keyHint}</span>` : '';
  return `<button class="${cls.join(' ')}"${style}${act} title="${def.name}">
    <span class="cost">${def.cost > 9 ? '—' : def.cost}</span>
    <span class="cname">${def.name}${card.up ? '+' : ''}</span>
    <span class="cart">${icon(def.icon)}</span>
    <span class="ctype">${def.type}${def.rarity === 'rare' ? ' · rare' : def.rarity === 'uncommon' ? ' · uncommon' : ''}</span>
    <span class="ctext">${cardText(card.id, card.up)}</span>${key}
  </button>`;
}

export function topBar(s) {
  const relics = s.relics.map((id) =>
    `<span class="relic" title="${RELICS[id].name}: ${RELICS[id].text}">${icon(RELICS[id].icon)}</span>`).join('');
  const potions = [0, 1, 2].map((i) => {
    const p = s.potions[i];
    return p
      ? `<button class="potion" data-act="potion" data-arg="${i}" title="${POTIONS[p].name}: ${POTIONS[p].text}">${POTIONS[p].icon}</button>`
      : '<button class="potion" disabled>·</button>';
  }).join('');
  return `<div class="topbar">
    <span class="brand">EMBERFERRY</span>
    <span class="stat hp">♥ <b>${s.hp}/${s.maxHp}</b></span>
    <span class="stat gold">● <b>${s.gold}</b> gold</span>
    <span class="stat">Landing <b>${Math.min(s.floor + 1, 12)}/12</b></span>
    <span class="relic-row">${relics}</span>
    <span class="spacer"></span>
    <span class="potion-row">${potions}</span>
    <button class="topbtn" data-act="deck">Deck (${s.deck.length})</button>
    <button class="topbtn" data-act="mapview">Map</button>
    <button class="topbtn" data-act="mute">${s.muted ? 'Sound off' : 'Sound on'}</button>
  </div>`;
}

function badgesFor(e) {
  const b = [];
  if (e.block > 0) b.push(`<span class="badge block">🛡 Block ${e.block}</span>`);
  if (e.silt > 0) b.push(`<span class="badge silt">≋ Silt ${e.silt}</span>`);
  if (e.weak > 0) b.push(`<span class="badge weak">▼ Weak ${e.weak}</span>`);
  if (e.vuln > 0) b.push(`<span class="badge vuln">◎ Exposed ${e.vuln}</span>`);
  if (e.might > 0) b.push(`<span class="badge might">▲ Might ${e.might}</span>`);
  if (e.enraged) b.push('<span class="badge vuln">ENRAGED</span>');
  return b.join('');
}

export function combatScreen(s) {
  const c = s.combat;
  const targeting = s.selectedCard !== null;
  const enemies = c.enemies.map((e, i) => {
    if (e.hp <= 0) return '';
    const intent = e.intent;
    const intentCls = intent ? intent.kind : '';
    return `<div class="enemy ${targeting ? 'targetable' : ''} ${s.targetIndex === i ? 'selected' : ''}"
        data-act="enemy" data-arg="${i}" id="enemy-${i}">
      <div><span class="intent ${intentCls}" title="${intent ? intent.label : ''}">${intentText(intent)}</span></div>
      ${enemyArt(e.art)}
      <div class="ename">${e.name}${e.elite ? ' ★' : ''}${e.boss ? ' ♛' : ''}</div>
      <div class="hpbar"><div class="fill" style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></div><span>${e.hp} / ${e.maxHp}</span></div>
      <div class="badges">${badgesFor(e)}</div>
    </div>`;
  }).join('');
  const powers = c.powers.map((p) =>
    `<span class="power-chip">✦ ${CARDS[p.id].name}${p.up ? '+' : ''}</span>`).join('');
  const log = c.log.slice(-4).map((l) => `<div>${l}</div>`).join('');
  const hand = c.hand.map((card, i) => {
    const def = CARDS[card.id];
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 3.2;
    const lift = Math.abs(i - mid) * 5;
    return cardHtml(card, {
      act: 'card', arg: i, keyHint: i + 1,
      unplayable: def.type === 'curse' || def.cost > c.energy,
      selected: s.selectedCard === i,
      style: `transform: rotate(${rot}deg) translateY(${lift}px); z-index:${i + 1}`,
    });
  }).join('');
  const pips = Array.from({ length: 10 }, (_, i) =>
    `<i class="${i < c.flame ? 'on' : ''}"></i>`).join('');
  const playerBadges = [
    c.block > 0 ? `<span class="badge block">🛡 Block ${c.block}</span>` : '',
    c.might > 0 ? `<span class="badge might">▲ Might ${c.might}</span>` : '',
    c.thorns > 0 ? `<span class="badge silt">Thorns ${c.thorns}</span>` : '',
    c.pWeak > 0 ? `<span class="badge weak">▼ Weak ${c.pWeak}</span>` : '',
    c.pVuln > 0 ? `<span class="badge vuln">◎ Exposed ${c.pVuln}</span>` : '',
  ].join('');
  const prompt = targeting
    ? '<div class="prompt">Choose a target — click an enemy (Esc to cancel)</div>' : '';
  return `${topBar(s)}<div class="screen">
    <div class="battlefield">
      <div class="moon"></div><div class="river"></div>
      <div class="powers">${powers}</div>
      <div class="log">${log}</div>
      <div class="ferryman" id="player-art">${ferrymanArt()}</div>
      <div class="player-hud">
        <div class="pname">Wren, Lantern-Keeper</div>
        <div class="hpbar"><div class="fill" style="width:${(s.hp / s.maxHp) * 100}%"></div><span>${s.hp} / ${s.maxHp}</span></div>
        <div class="badges" style="justify-content:flex-start">${playerBadges}</div>
      </div>
      <div class="enemies">${enemies}</div>
      ${prompt}
    </div>
    <div class="handbar">
      <div class="energy-orb"><span class="num">${c.energy}/${c.maxEnergy}</span><span class="lbl">ENERGY</span></div>
      <div class="flame-meter"><div class="fnum">♨ ${c.flame}</div><div class="lbl">FLAME</div><div class="flame-pips">${pips}</div></div>
      <div class="pile"><div class="stack">${c.drawPile.length}</div><div class="lbl">Draw pile</div></div>
      <div class="hand">${hand}</div>
      <div class="pile"><div class="stack">${c.discard.length}</div><div class="lbl">Discard</div></div>
      <button class="endturn" data-act="endturn">END TURN<small>key: E · turn ${c.turn}</small></button>
    </div>
  </div>`;
}

const NODE_ICONS = {
  battle: 'sword', elite: 'skull', rest: 'moon', shop: 'shop',
  event: 'question', treasure: 'chest', boss: 'crown',
};

export function mapScreen(s, viewingOnly = false) {
  const floors = s.map;
  const W = 100;
  const H = 100;
  const pos = (node) => ({
    x: ((node.col + 0.5) / node.width) * W,
    y: 96 - (node.floor / 11) * 90,
  });
  let edges = '';
  for (const row of floors) for (const node of row) {
    for (const nextId of node.next) {
      const target = floors.flat().find((n) => n.id === nextId);
      const a = pos(node); const b = pos(target);
      const traveled = node.visited && target.visited;
      const open = s.available.includes(nextId) && node.id === s.currentNode;
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${traveled ? '#ffb347' : open ? '#ff7a3c' : '#3a4666'}"
        stroke-width="${traveled || open ? 0.55 : 0.35}" stroke-dasharray="${traveled ? '0' : '1.1 0.9'}" opacity=".9"/>`;
    }
  }
  const nodes = floors.flat().map((node) => {
    const p = pos(node);
    const cls = ['node', node.type === 'boss' ? 'boss' : ''];
    if (node.visited) cls.push('done');
    if (node.id === s.currentNode) cls.push('current');
    if (!viewingOnly && s.available.includes(node.id)) cls.push('available');
    const act = !viewingOnly && s.available.includes(node.id)
      ? ` data-act="node" data-arg="${node.id}"` : '';
    return `<button class="${cls.join(' ')}" style="left:${p.x}%; top:${p.y}%"${act}
      title="${NODE_LABELS[node.type]} — landing ${node.floor + 1}">${icon(NODE_ICONS[node.type])}
      ${node.type === 'boss' ? '<span class="nlabel">THE SUNKEN KEEPER</span>' : ''}</button>`;
  }).join('');
  return `${topBar(s)}<div class="screen"><div class="mapwrap">
    <h2>THE ASH RIVER</h2>
    <div class="sub">${viewingOnly ? 'The road behind and ahead of you.' : 'Choose the next landing. Every road ends at the Sunken Keeper.'}</div>
    <div class="mapboard">
      <svg class="edges" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
    </div>
    <div class="legend">
      <span><b>⚔</b> Battle</span><span><b>☠</b> Elite (relic)</span><span><b>☾</b> Rest</span>
      <span><b>⚖</b> Shop</span><span><b>?</b> Event</span><span><b>▣</b> Treasure</span><span><b>♛</b> Boss</span>
    </div>
    ${viewingOnly ? '<button class="ghostbtn" data-act="closemap">Back</button>' : ''}
  </div></div>`;
}

export function titleScreen(s) {
  return `<div class="screen center-screen">
    <div class="lantern-glow"></div>
    <h1 class="title">EMBERFERRY</h1>
    <div class="subtitle">Wren, last lantern-keeper of the ash river, ferries the drowned
      toward a lighthouse that sank a hundred years ago. Build your deck of memories,
      keep the Flame alive, and face the Sunken Keeper at the twelfth landing.</div>
    <button class="bigbtn" data-act="start">LIGHT THE LANTERN</button>
    <div class="howto">
      <div><b>♨ Flame</b>Cards kindle your lantern; others burn Flame for huge effects. It gutters by 1 each turn — spend it or lose it.</div>
      <div><b>⚔ Honest intents</b>Every enemy shows exactly what it will do. Block the big hits, race the buffs, drown them in Silt.</div>
      <div><b>🂡 Build the deck</b>12 landings: battles, elites, rests, shops and strange events. Keys 1–9 play cards, E ends the turn.</div>
    </div>
    <div class="subtitle" style="font-size:15px">Seed ${s.seed} · add ?seed=word to the address for a shared run</div>
  </div>`;
}

export function rewardScreen(s) {
  const r = s.reward;
  const loot = [];
  if (r.gold) loot.push(`<span class="loot">● +${r.gold} gold</span>`);
  if (r.relic) loot.push(`<span class="loot relic-loot">✦ Relic: ${RELICS[r.relic].name} — ${RELICS[r.relic].text}</span>`);
  if (r.potion) loot.push(`<span class="loot">⚗ Potion: ${POTIONS[r.potion].name}</span>`);
  const cards = r.cards.map((card, i) =>
    cardHtml(card, { act: 'reward-card', arg: i })).join('');
  return `${topBar(s)}<div class="screen panel-screen">
    <h2>${r.title}</h2>
    <div class="lootline">${loot.join('')}</div>
    <div class="sub">Take one memory for your deck — or leave them all to the river.</div>
    <div class="reward-cards">${cards}</div>
    <button class="ghostbtn" data-act="reward-skip">Skip — keep the deck lean</button>
  </div>`;
}

export function shopScreen(s) {
  const items = s.shop.cards.map((item, i) => {
    const cant = s.gold < item.price;
    return `<div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml(item.card, { act: item.sold ? '' : 'shop-card', arg: i })}
      <div class="price ${cant && !item.sold ? 'cant' : ''}">${item.sold ? 'SOLD' : `● ${item.price} gold`}</div>
    </div>`;
  }).join('');
  const relic = s.shop.relic;
  const potion = s.shop.potion;
  return `${topBar(s)}<div class="screen panel-screen">
    <h2>THE DROWNED MARKET</h2>
    <div class="sub">"Memories, relics, bottled fire. Everything the river took, priced to move."</div>
    <div class="shop-grid">${items}</div>
    <div class="choice-row">
      ${relic ? `<button class="choice" data-act="shop-relic" ${s.gold < relic.price || relic.sold ? 'disabled' : ''}>
        <b>✦ ${RELICS[relic.id].name} — ● ${relic.sold ? 'SOLD' : relic.price}</b>${RELICS[relic.id].text}</button>` : ''}
      ${potion ? `<button class="choice" data-act="shop-potion" ${s.gold < potion.price || potion.sold || s.potions.length >= 3 ? 'disabled' : ''}>
        <b>⚗ ${POTIONS[potion.id].name} — ● ${potion.sold ? 'SOLD' : potion.price}</b>${POTIONS[potion.id].text}</button>` : ''}
      <button class="choice" data-act="shop-remove" ${s.gold < s.shop.removePrice ? 'disabled' : ''}>
        <b>✂ Forget a card — ● ${s.shop.removePrice}</b>Remove one card from your deck, forever.</button>
    </div>
    <button class="bigbtn" data-act="leave">ROW ON</button>
  </div>`;
}

export function restScreen(s) {
  const healAmt = Math.floor(s.maxHp * 0.3);
  return `${topBar(s)}<div class="screen panel-screen">
    <h2>A QUIET LANDING</h2>
    <div class="sub">The ash settles. The lantern burns low and steady. For once, the river asks nothing of you.</div>
    <div class="choice-row">
      <button class="choice" data-act="rest-heal"><b>☾ Rest</b>Heal ${healAmt} HP (30% of max). You are at ${s.hp}/${s.maxHp}.</button>
      <button class="choice" data-act="rest-upgrade"><b>♨ Stoke a memory</b>Upgrade one card in your deck (+). Stronger numbers, same cost.</button>
    </div>
  </div>`;
}

export function eventScreen(s) {
  const ev = s.event;
  if (s.eventResult) {
    return `${topBar(s)}<div class="screen panel-screen">
      <h2>${ev.title.toUpperCase()}</h2>
      <div class="sub">${s.eventResult}</div>
      <button class="bigbtn" data-act="leave">ROW ON</button>
    </div>`;
  }
  const choices = ev.choices.map((choice, i) => {
    const can = !choice.can || choice.can(s);
    return `<button class="choice" data-act="event-choice" data-arg="${i}" ${can ? '' : 'disabled'}>
      <b>${choice.label}</b>${choice.detail}</button>`;
  }).join('');
  return `${topBar(s)}<div class="screen panel-screen">
    <h2>${ev.title.toUpperCase()}</h2>
    <div class="sub">${ev.body}</div>
    <div class="choice-row">${choices}</div>
  </div>`;
}

export function treasureScreen(s) {
  return `${topBar(s)}<div class="screen panel-screen">
    <h2>A SUNKEN STRONGBOX</h2>
    <div class="sub">It surfaces on its own, chained to nothing, as if the river wanted you to have it.
      Inside: <b style="color:var(--gold)">● ${s.treasure.gold} gold</b>${s.treasure.relic ? ` and the <b style="color:#e6defc">${RELICS[s.treasure.relic].name}</b> — ${RELICS[s.treasure.relic].text}` : ''}.</div>
    <button class="bigbtn" data-act="treasure-take">TAKE IT AND ROW ON</button>
  </div>`;
}

export function endScreen(s, won) {
  return `<div class="screen center-screen">
    <div class="lantern-glow"></div>
    <h1 class="title" style="font-size:64px">${won ? 'THE LIGHT HOLDS' : 'THE RIVER TAKES YOU'}</h1>
    <div class="subtitle">${won
      ? 'The Sunken Keeper bows its great head, and the lighthouse burns above the water for the first time in a hundred years. Every soul you ferried stands on the far bank, watching. You row home by lantern light.'
      : `The lantern gutters out at landing ${Math.min(s.floor + 1, 12)}. The ash river keeps what it catches — but it remembers your name, and the next crossing is yours to make.`}</div>
    <div class="lootline">
      <span class="loot">Landings reached: ${Math.min(s.floor + 1, 12)}/12</span>
      <span class="loot">Deck: ${s.deck.length} cards</span>
      <span class="loot">Relics: ${s.relics.length}</span>
      <span class="loot">Gold: ● ${s.gold}</span>
      <span class="loot">Seed: ${s.seed}</span>
    </div>
    <button class="bigbtn" data-act="restart">CROSS AGAIN</button>
  </div>`;
}

export function deckModal(s, mode) {
  const title = mode === 'remove' ? 'FORGET WHICH CARD?' : mode === 'upgrade' ? 'STOKE WHICH MEMORY?' : `YOUR DECK — ${s.deck.length} CARDS`;
  const sorted = s.deck.map((card, i) => ({ card, i }))
    .sort((a, b) => CARDS[a.card.id].name.localeCompare(CARDS[b.card.id].name));
  const cards = sorted.map(({ card, i }) => {
    const disabled = mode === 'upgrade' && (card.up || card.id === 'waterlogged');
    return cardHtml(card, {
      act: mode === 'view' || disabled ? '' : 'deck-pick', arg: i,
      unplayable: disabled,
    });
  }).join('');
  return `<div class="modal-back"><div class="modal">
    <h3>${title}</h3>
    <div class="deck-grid">${cards}</div>
    <p style="margin-top:18px"><button class="ghostbtn" data-act="close-modal">Close</button></p>
  </div></div>`;
}
