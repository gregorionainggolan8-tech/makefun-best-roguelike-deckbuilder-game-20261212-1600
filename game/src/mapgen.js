// The river map: 12 landings from the home dock to the Sunken Keeper's gate.
// Every node links forward; every node is reachable from the start.
export const FLOORS = 12;

export function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < FLOORS; f++) {
    let width;
    if (f === 0) width = 3;
    else if (f === FLOORS - 1) width = 1;
    else if (f === FLOORS - 2) width = 2;
    else width = rng.int(2, 4);
    const nodes = [];
    for (let i = 0; i < width; i++) {
      nodes.push({
        floor: f, col: i, width, type: nodeType(rng, f),
        next: [], visited: false, id: `f${f}-${i}`,
      });
    }
    floors.push(nodes);
  }
  for (let f = 0; f < FLOORS - 1; f++) {
    const cur = floors[f];
    const nxt = floors[f + 1];
    for (const node of cur) {
      const center = (node.col + 0.5) / node.width;
      const sorted = nxt.slice().sort((a, b) =>
        Math.abs((a.col + 0.5) / a.width - center) - Math.abs((b.col + 0.5) / b.width - center));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // guarantee every next-floor node has an incoming edge
    for (const target of nxt) {
      if (!cur.some((n) => n.next.includes(target.id))) {
        const center = (target.col + 0.5) / target.width;
        const nearest = cur.slice().sort((a, b) =>
          Math.abs((a.col + 0.5) / a.width - center) - Math.abs((b.col + 0.5) / b.width - center))[0];
        nearest.next.push(target.id);
      }
    }
  }
  // a rest landing always waits before the boss
  for (const node of floors[FLOORS - 2]) node.type = 'rest';
  return floors;
}

function nodeType(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === FLOORS - 1) return 'boss';
  if (floor === 5) return rng.chance(0.6) ? 'treasure' : 'battle';
  const roll = rng.next();
  if (floor >= 3 && roll < 0.16) return 'elite';
  if (roll < 0.52) return 'battle';
  if (roll < 0.64) return 'event';
  if (roll < 0.76) return 'rest';
  if (roll < 0.88) return 'shop';
  return 'battle';
}

export function findNode(floors, id) {
  for (const row of floors) for (const node of row) if (node.id === id) return node;
  return null;
}

export const NODE_LABELS = {
  battle: 'Battle', elite: 'Elite', rest: 'Rest', shop: 'Shop',
  event: 'Event', treasure: 'Treasure', boss: 'The Sunken Keeper',
};
