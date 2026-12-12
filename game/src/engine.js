// engine.js — run state, seeded RNG, spiral map, and the whole combat brain.
// The UI renders this state; every rule of Ashen Tide lives here.

import { CARDS, STARTER_DECK, REWARD_POOL, cardById, cardFx } from './cards.js';
import { ENEMIES, ENCOUNTERS, RELICS, TONICS, EVENTS } from './content.js';

export function hashSeed(str) {
  let h = 2166136261;
  for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const G = {
  screen: 'title', seed: 'ashen-1', rng: makeRng(1),
  hp: 72, maxhp: 72, gold: 60, deck: [], relics: [], tonics: [],
  map: null, at: null, visited: [], combat: null,
  reward: null, shop: null, event: null, stats: null, log: [],
  pendingAsh: 0, message: '',
};

export function hasRelic(id) { return G.relics.includes(id); }
export function pick(arr) { return arr[Math.floor(G.rng() * arr.length)]; }
export function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(G.rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
export function say(msg) { G.log.unshift(msg); G.log = G.log.slice(0, 6); }

// ---------- map: a descending spiral of flooded rooms ----------
const LAYER_TYPES = [
  ['battle', 'battle', 'battle'],
  ['battle', 'event', 'battle'],
  ['battle', 'shop', 'event'],
  ['battle', 'elite', 'battle'],
  ['rest', 'battle', 'event'],
  ['battle', 'elite', 'shop'],
  ['event', 'battle', 'rest'],
  ['rest', 'elite', 'rest'],
];
export function generateMap() {
  const layers = [];
  for (let l = 0; l < 8; l++) {
    const types = shuffle([...LAYER_TYPES[l]]);
    layers.push(types.map((type, i) => ({
      id: `${l}-${i}`, layer: l, col: i, type,
      x: 400 + i * 240 + Math.round((G.rng() - 0.5) * 56),
      y: 196 + l * 62, next: [],
    })));
  }
  const boss = { id: 'boss', layer: 8, col: 1, type: 'boss', x: 640, y: 196 + 8 * 62, next: [] };
  for (let l = 0; l < 8; l++) {
    const below = l === 7 ? [boss] : layers[l + 1];
    for (const node of layers[l]) {
      if (l === 7) { node.next = ['boss']; continue; }
      const targets = new Set([below[node.col].id]);
      if (node.col > 0 && G.rng() < 0.62) targets.add(below[node.col - 1].id);
      if (node.col < 2 && G.rng() < 0.62) targets.add(below[node.col + 1].id);
      node.next = [...targets];
    }
    // guarantee every room below is reachable from somewhere
    if (l < 7) for (const b of below) {
      if (!layers[l].some(n => n.next.includes(b.id))) {
        layers[l][Math.max(0, Math.min(2, b.col))].next.push(b.id);
      }
    }
  }
  return { layers, boss, all: [...layers.flat(), boss] };
}
export function nodeById(id) { return G.map.all.find(n => n.id === id); }
export function availableNodes() {
  if (!G.at) return G.map.layers[0];
  return nodeById(G.at).next.map(nodeById);
}

export function newRun(seed) {
  G.seed = seed || 'ashen-1';
  G.rng = makeRng(hashSeed(G.seed));
  G.maxhp = 78; G.hp = 78; G.gold = 60;
  G.deck = STARTER_DECK.map(id => ({ id, up: false }));
  G.relics = []; G.tonics = ['embertonic'];
  G.map = generateMap(); G.at = null; G.visited = [];
  G.combat = null; G.reward = null; G.shop = null; G.event = null;
  G.pendingAsh = 0; G.log = [];
  G.stats = { floors: 0, kills: 0, burned: 0, goldEarned: 0, turns: 0, cardsPlayed: 0 };
  G.screen = 'map';
  say('The tide is coming in. Descend, keeper.');
}

// ---------- combat ----------
function spawnEnemy(key, depth) {
  const def = ENEMIES[key];
  const hp = Math.round(def.hp[0] + G.rng() * (def.hp[1] - def.hp[0]) + depth * 1.2);
  const e = {
    key, name: def.name, art: def.art, scale: def.scale, elite: !!def.elite, boss: !!def.boss,
    hp, maxhp: hp, block: 0, fray: 0, dim: 0, kindle: 0, flare: hasRelic('secondlamp') ? 2 : 0,
    moveIdx: Math.floor(G.rng() * def.moves.length), intent: null,
  };
  rollIntent(e, depth);
  return e;
}
export function rollIntent(e, depth = 0) {
  const def = ENEMIES[e.key];
  const move = def.moves[e.moveIdx % def.moves.length];
  e.moveIdx++;
  const bonus = move.k === 'atk' ? Math.floor(depth / 3) : 0;
  e.intent = { ...move, v: move.v + bonus };
  return e.intent;
}
export function intentText(e) {
  const m = e.intent;
  if (m.k === 'atk') {
    let v = m.v + e.flare;
    if (e.dim > 0) v = Math.floor(v * 0.75);
    if (hasRelic('cat')) v = Math.max(0, v - 1);
    return { icon: '⚔️', text: `${v}${m.hits ? '×' + m.hits : ''}`, label: m.label, danger: true };
  }
  if (m.k === 'def') return { icon: '🛡️', text: `${m.v}`, label: m.label, danger: false };
  if (m.k === 'buff') return { icon: '🔥', text: `+${m.v}`, label: m.label, danger: false };
  if (m.k === 'debuff') return { icon: '🌫️', text: `${m.v}`, label: m.label, danger: true };
  if (m.k === 'curse') return { icon: '🫥', text: 'Curse', label: m.label, danger: true };
  if (m.k === 'heal') return { icon: '💚', text: `${m.v}`, label: m.label, danger: false };
  return { icon: '❓', text: '', label: m.label, danger: false };
}

export function startCombat(kind, depth) {
  const pool = kind === 'boss' ? ENCOUNTERS.boss
    : kind === 'elite' ? ENCOUNTERS.elite
    : depth <= 1 ? ENCOUNTERS.early : depth <= 4 ? ENCOUNTERS.mid : ENCOUNTERS.late;
  const keys = pick(pool);
  const c = {
    kind, depth, turn: 0, energy: 0, maxEnergy: 3 + (hasRelic('secondlamp') ? 1 : 0),
    block: hasRelic('brasskey') ? 8 : 0,
    draw: shuffle(G.deck.map(d => ({ ...d }))), hand: [], discard: [], ash: [],
    enemies: keys.map(k => spawnEnemy(k, depth)),
    fray: 0, dim: 0, flare: 0, thorns: 0,
    turnBlock: 0, turnDraw: 0, turnEnergy: 0, doubleKindle: false, ashWard: 0, retain: false,
    light: G.pendingAsh, over: null, busy: false,
  };
  G.pendingAsh = 0;
  if (hasRelic('mirror')) c.enemies.forEach(e => e.fray += 1);
  G.combat = c;
  G.screen = 'combat';
  startPlayerTurn(true);
  say(kind === 'boss' ? 'The Heart of the Dark is beating.' :
      kind === 'elite' ? 'Something vast moves in the flooded dark…' :
      'The Hollowing rises from the water.');
  return c;
}

export function lightThreshold() { return hasRelic('tidebell') ? 4 : 5; }

export function drawCards(n, events = []) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) break;
    if (!c.draw.length) {
      if (!c.discard.length) break;
      c.draw = shuffle(c.discard); c.discard = [];
      say('You gather the scattered memories back up.');
    }
    c.hand.push(c.draw.pop());
    events.push({ type: 'draw' });
  }
  return events;
}

export function startPlayerTurn(first = false) {
  const c = G.combat;
  c.turn++; G.stats.turns++;
  if (!c.retain) c.block = first ? c.block : 0;
  c.thorns = hasRelic('anchorchain') ? 3 : 0;
  c.energy = c.maxEnergy + c.turnEnergy + (first && hasRelic('wick') ? 1 : 0);
  if (c.turnBlock) c.block += c.turnBlock;
  drawCards(5 + c.turnDraw + (first && hasRelic('compass') ? 1 : 0));
}

function damageEnemy(e, raw, events, source = 'card') {
  const c = G.combat;
  let amount = raw;
  if (source === 'card') {
    amount += c.flare;
    if (c.dim > 0) amount = Math.floor(amount * 0.75);
  }
  if (e.fray > 0 && source !== 'kindle') amount = Math.floor(amount * 1.5);
  const blocked = Math.min(e.block, amount);
  e.block -= blocked;
  const dealt = amount - blocked;
  e.hp -= dealt;
  events.push({ type: 'dmg', enemy: e, amount: dealt, blocked });
  if (e.hp <= 0 && !e.dead) {
    e.dead = true; G.stats.kills++;
    events.push({ type: 'kill', enemy: e });
    say(`${e.name} dissolves into black water.`);
  }
  return dealt;
}
export function damagePlayer(raw, events, attacker = null) {
  const c = G.combat;
  let amount = raw;
  if (attacker) {
    amount += attacker.flare;
    if (attacker.dim > 0) amount = Math.floor(amount * 0.75);
    if (hasRelic('cat')) amount = Math.max(0, amount - 1);
  }
  if (c.fray > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  G.hp -= dealt;
  events.push({ type: 'playerDmg', amount: dealt, blocked });
  if (attacker && c.thorns > 0 && !attacker.dead) {
    damageEnemy(attacker, c.thorns, events, 'thorns');
  }
  if (G.hp <= 0) { G.hp = 0; c.over = 'lost'; }
  return dealt;
}

function burnMemory(inst, events) {
  const c = G.combat;
  c.ash.push(inst);
  G.stats.burned++;
  c.light++;
  events.push({ type: 'burn', light: c.light });
  if (hasRelic('photograph')) healPlayer(1, events);
  if (c.ashWard) { c.block += c.ashWard; events.push({ type: 'block', amount: c.ashWard }); }
  say(`“${cardById(inst.id).name}” burns. The light holds a little longer.`);
  if (c.light >= lightThreshold()) {
    c.light -= lightThreshold();
    events.push({ type: 'burst' });
    say('✦ THE LIGHT BURSTS — the Hollowing recoils! ✦');
    for (const e of c.enemies.filter(x => !x.dead)) damageEnemy(e, 12, events, 'burst');
    healPlayer(4, events);
  }
}
export function healPlayer(n, events = []) {
  const before = G.hp;
  G.hp = Math.min(G.maxhp, G.hp + n);
  if (G.hp > before) events.push({ type: 'heal', amount: G.hp - before });
  return events;
}

export function canPlay(inst) {
  const c = G.combat;
  const fx = cardFx(inst);
  return !fx.unplayable && cardById(inst.id).cost <= c.energy && !c.over;
}

export function playCard(handIdx, targetIdx = null) {
  const c = G.combat;
  const inst = c.hand[handIdx];
  if (!inst || !canPlay(inst)) return null;
  const card = cardById(inst.id);
  const fx = cardFx(inst);
  const events = [{ type: 'play', card }];
  c.energy -= card.cost;
  c.hand.splice(handIdx, 1);
  G.stats.cardsPlayed++;
  const targets = fx.aoe ? c.enemies.filter(e => !e.dead)
    : (targetIdx !== null && c.enemies[targetIdx] && !c.enemies[targetIdx].dead)
      ? [c.enemies[targetIdx]] : [];
  let killed = false;
  if (fx.dmg) {
    const base = fx.dmg + (fx.dmgPerAsh ? fx.dmgPerAsh * c.ash.length : 0);
    for (let h = 0; h < (fx.hits || 1); h++)
      for (const e of targets) if (!e.dead) {
        damageEnemy(e, base, events);
        if (e.dead) killed = true;
      }
  }
  for (const e of targets) {
    if (e.dead) continue;
    if (fx.fray) { e.fray += fx.fray; events.push({ type: 'status', enemy: e, text: `Frayed ${e.fray}` }); }
    if (fx.dim) { e.dim += fx.dim; events.push({ type: 'status', enemy: e, text: `Dimmed ${e.dim}` }); }
    if (fx.kindle) { e.kindle += fx.kindle; events.push({ type: 'status', enemy: e, text: `Kindle ${e.kindle}` }); }
  }
  if (fx.block) { c.block += fx.block; events.push({ type: 'block', amount: fx.block }); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.energyOnKill && killed) c.energy += fx.energyOnKill;
  if (fx.heal) healPlayer(fx.heal, events);
  if (fx.selfDmg) damagePlayer(fx.selfDmg, events);
  if (fx.flare) c.flare += fx.flare;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.turnBlock) c.turnBlock += fx.turnBlock;
  if (fx.turnDraw) c.turnDraw += fx.turnDraw;
  if (fx.turnEnergy) c.turnEnergy += fx.turnEnergy;
  if (fx.doubleKindle) c.doubleKindle = true;
  if (fx.ashWard) c.ashWard = Math.max(c.ashWard, fx.ashWard);
  if (fx.retain) c.retain = true;
  if (fx.draw) drawCards(fx.draw, events);
  if (card.type === 'power' || fx.exhaust) burnMemory(inst, events);
  else c.discard.push(inst);
  checkCombatEnd();
  return events;
}

export function useTonic(idx, targetIdx = null) {
  const c = G.combat;
  const id = G.tonics[idx];
  if (!id || !c || c.over) return null;
  const events = [{ type: 'tonic', id }];
  G.tonics.splice(idx, 1);
  if (id === 'embertonic') {
    const alive = c.enemies.filter(e => !e.dead);
    const e = (targetIdx !== null && c.enemies[targetIdx] && !c.enemies[targetIdx].dead)
      ? c.enemies[targetIdx] : pick(alive);
    if (e) damageEnemy(e, 14, events, 'burst');
  }
  if (id === 'salt') { c.block += 14; events.push({ type: 'block', amount: 14 }); }
  if (id === 'honey') healPlayer(12, events);
  if (id === 'stormwater') { c.energy += 2; drawCards(2, events); }
  checkCombatEnd();
  return events;
}

export function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over) return c?.over;
  if (G.hp <= 0) { c.over = 'lost'; return 'lost'; }
  if (c.enemies.every(e => e.dead)) { c.over = 'won'; return 'won'; }
  return null;
}

export function endTurn() {
  const c = G.combat;
  if (!c || c.over) return [];
  const events = [{ type: 'enemyPhase' }];
  c.discard.push(...c.hand); c.hand = [];
  if (c.fray > 0) c.fray--;
  if (c.dim > 0) c.dim--;
  // Kindle burns through block at the start of the enemy phase.
  for (const e of c.enemies.filter(x => !x.dead)) {
    if (e.kindle > 0) {
      const dmg = e.kindle * (c.doubleKindle ? 2 : 1) + (hasRelic('oilcan') ? 1 : 0);
      e.hp -= dmg;
      events.push({ type: 'kindle', enemy: e, amount: dmg });
      say(`${e.name} smoulders for ${dmg}.`);
      e.kindle = Math.max(0, e.kindle - 1);
      if (e.hp <= 0 && !e.dead) { e.dead = true; G.stats.kills++; events.push({ type: 'kill', enemy: e }); }
    }
  }
  if (checkCombatEnd()) return events;
  for (const e of c.enemies.filter(x => !x.dead)) {
    e.block = 0;
    const m = e.intent;
    events.push({ type: 'enemyAct', enemy: e, move: m });
    if (m.k === 'atk') for (let h = 0; h < (m.hits || 1); h++) {
      damagePlayer(m.v, events, e);
      if (c.over) return events;
    }
    if (m.k === 'def') e.block += m.v;
    if (m.k === 'buff') e.flare += m.v;
    if (m.k === 'heal') { e.hp = Math.min(e.maxhp, e.hp + m.v); events.push({ type: 'enemyHeal', enemy: e, amount: m.v }); }
    if (m.k === 'debuff') { c.dim += m.v; say('The dark dims your lantern hand.'); }
    if (m.k === 'curse') {
      c.discard.push({ id: G.rng() < 0.5 ? 'damp' : 'forget', up: false });
      say(`${e.name} slips a cold, wet memory into your deck…`);
    }
    if (e.fray > 0) e.fray--;
    if (e.dim > 0) e.dim--;
    rollIntent(e, c.depth);
    if (checkCombatEnd()) return events;
  }
  startPlayerTurn();
  events.push({ type: 'playerTurn', turn: c.turn });
  return events;
}

// ---------- rewards, shop, rest, events ----------
export function rollCardChoices(n = 3, rareOnly = false) {
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const roll = G.rng();
    const rarity = rareOnly ? 'rare' : roll < 0.55 ? 'common' : roll < 0.88 ? 'uncommon' : 'rare';
    const pool = REWARD_POOL.filter(c => c.rarity === rarity && !out.includes(c.id));
    if (pool.length) out.push(pick(pool).id);
  }
  return out;
}
export function gainGold(n) {
  const total = Math.round(n * (hasRelic('coinpurse') ? 1.25 : 1));
  G.gold += total; G.stats.goldEarned += total;
  return total;
}
export function gainRelic() {
  const pool = RELICS.filter(r => !G.relics.includes(r.id));
  if (!pool.length) { gainGold(60); return null; }
  const r = pick(pool);
  G.relics.push(r.id);
  if (r.id === 'seaglass') { G.maxhp += 15; G.hp += 15; }
  say(`Relic found: ${r.icon} ${r.name} — ${r.txt}`);
  return r;
}
export function gainTonic() {
  if (G.tonics.length >= 3) { gainGold(25); return null; }
  const t = pick(TONICS);
  G.tonics.push(t.id);
  return t;
}
export function makeReward(kind) {
  const gold = gainGold(kind === 'elite' ? 55 + Math.floor(G.rng() * 30)
    : kind === 'boss' ? 150 : 18 + Math.floor(G.rng() * 22));
  const relic = kind === 'elite' || kind === 'boss' ? gainRelic() : null;
  const tonic = G.rng() < 0.35 ? gainTonic() : null;
  if (hasRelic('pearl')) healPlayer(6);
  G.reward = {
    gold, relic, tonic, kind,
    choices: rollCardChoices(hasRelic('logbook') ? 4 : 3),
    picked: false,
  };
  G.screen = 'reward';
  return G.reward;
}
export function makeShop() {
  const cards = rollCardChoices(4).map(id => {
    const c = cardById(id);
    const base = c.rarity === 'rare' ? 150 : c.rarity === 'uncommon' ? 85 : 50;
    return { id, price: base + Math.floor(G.rng() * 20), sold: false };
  });
  const relicPool = RELICS.filter(r => !G.relics.includes(r.id));
  const relic = relicPool.length ? { ...pick(relicPool), price: 145, sold: false } : null;
  const tonic = { ...pick(TONICS), sold: false };
  G.shop = { cards, relic, tonic, removePrice: 75, removed: false };
  G.screen = 'shop';
  return G.shop;
}
export function makeEvent() {
  G.event = pick(EVENTS);
  G.screen = 'event';
  return G.event;
}
export function applyEventFx(fx) {
  const notes = [];
  if (fx.heal) { healPlayer(fx.heal); notes.push(`Healed ${fx.heal} HP.`); }
  if (fx.selfDmg) { G.hp = Math.max(1, G.hp - fx.selfDmg); notes.push(`Lost ${fx.selfDmg} HP.`); }
  if (fx.gold) notes.push(`Gained ${gainGold(fx.gold)} gold.`);
  if (fx.payGold) { G.gold -= fx.payGold; notes.push(`Paid ${fx.payGold} gold.`); }
  if (fx.maxhp) { G.maxhp += fx.maxhp; notes.push(`Max HP +${fx.maxhp}.`); }
  if (fx.relic) { const r = gainRelic(); notes.push(r ? `Relic: ${r.icon} ${r.name}.` : 'Gained gold instead.'); }
  if (fx.tonic) for (let i = 0; i < (fx.tonic === true ? 1 : fx.tonic); i++) {
    const t = gainTonic(); notes.push(t ? `Tonic: ${t.icon} ${t.name}.` : 'Tonic pouch full — sold for gold.');
  }
  if (fx.rareCard) {
    const id = rollCardChoices(1, true)[0];
    G.deck.push({ id, up: false });
    notes.push(`Memory gained: ${cardById(id).name}.`);
  }
  if (fx.upgradeRandom) {
    const pool = G.deck.filter(d => !d.up && cardById(d.id).type !== 'curse');
    if (pool.length) { const d = pick(pool); d.up = true; notes.push(`Upgraded: ${cardById(d.id).name}+.`); }
  }
  if (fx.removeRandom) {
    const i = Math.floor(G.rng() * G.deck.length);
    const [gone] = G.deck.splice(i, 1);
    notes.push(`Forgotten: ${cardById(gone.id).name}.`);
  }
  if (fx.ashNext) { G.pendingAsh += fx.ashNext; notes.push(`Your next fight starts with ${fx.ashNext} Light-ash.`); }
  if (fx.gamble) {
    if (G.rng() < 0.5) notes.push(`The bones love you: +${gainGold(120)} gold!`);
    else { G.hp = Math.max(1, G.hp - 12); notes.push('The bones bite: −12 HP.'); }
  }
  return notes.join(' ');
}

export { CARDS, RELICS, TONICS };
