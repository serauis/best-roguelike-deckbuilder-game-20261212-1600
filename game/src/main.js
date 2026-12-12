// main.js — boot, screens, input and animation for Ashen Tide.
// Screens: title → spiral map → combat / rest / shop / event → reward → boss.
// Staged screenshot scenes live at ?shot=cover|map|reward|boss (seeded, real UI).

import {
  G, newRun, startCombat, playCard, endTurn, useTonic, canPlay, makeReward,
  makeShop, makeEvent, applyEventFx, availableNodes, nodeById, intentText,
  lightThreshold, hasRelic, healPlayer, gainRelic, say,
} from './engine.js';
import { cardById, cardText, cardNeedsTarget } from './cards.js';
import { RELICS, TONICS, ENEMIES } from './content.js';
import { cardArtSVG, lighthouseSVG, keeperSVG, enemySVG, NODE_ICON, NODE_LABEL } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const $ = sel => document.querySelector(sel);
const scene = $('#scene'), topbar = $('#topbar'), overlay = $('#overlay');
let selected = null;          // hand index awaiting a target
let overlayMode = null;       // 'deck' | 'help' | 'map' | 'upgrade' | 'remove' | null
let busy = false;
let eventResult = '';

const esc = s => String(s).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const relicById = id => RELICS.find(r => r.id === id);
const tonicById = id => TONICS.find(t => t.id === id);

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 800);
  const stage = $('#stage');
  stage.style.transform = `scale(${s})`;
  stage.style.transformOrigin = 'center center';
  document.body.style.display = 'flex';
  document.body.style.alignItems = 'center';
  document.body.style.justifyContent = 'center';
}
addEventListener('resize', fitStage);

// ---------- shared pieces ----------
export function cardHTML(inst, opts = {}) {
  const c = cardById(inst.id);
  const playable = opts.playable !== false;
  return `<div class="card r-${c.rarity} t-${c.type} ${playable ? '' : 'unplayable'} ${opts.sel ? 'sel' : ''}"
    ${opts.attrs || ''} title="${esc(c.name)}">
    <div class="cost">${c.cost}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
    <div class="nm">${esc(c.name)}${inst.up ? '+' : ''}</div>
    <div class="art">${cardArtSVG(c)}</div>
    <div class="kind">${c.type} · ${c.rarity}</div>
    <div class="txt">${cardText(inst)}</div></div>`;
}
function scenery() {
  return `<div class="moon"></div><div class="beam"></div>
    <div class="lighthouse">${lighthouseSVG()}</div>
    <div class="waves"></div><div class="vignette"></div>`;
}
function renderTopbar() {
  if (G.screen === 'title') {
    topbar.innerHTML = `<span class="brand">🗼 Ashen Tide</span>
      <span class="pill">a roguelike deckbuilder of memories &amp; ash</span>
      <span style="margin-left:auto"></span>
      <button class="tbtn" data-act="help">? How to play</button>
      <button class="tbtn" data-act="mute">${isMuted() ? '🔇 Sound' : '🔊 Sound'}</button>`;
    return;
  }
  const hpPct = Math.max(0, Math.round(G.hp / G.maxhp * 100));
  topbar.innerHTML = `
    <span class="brand">🗼 Ashen Tide</span>
    <span class="pill">❤️ <span class="hpbar"><i style="width:${hpPct}%"></i></span> <b>${G.hp}/${G.maxhp}</b></span>
    <span class="pill">🪙 <b>${G.gold}</b> gold</span>
    <span class="pill">🃏 Deck <b>${G.deck.length}</b></span>
    <span class="pill">🌊 Floor <b>${G.stats ? G.stats.floors : 0}/9</b></span>
    <span class="pill" title="Run seed">🌱 ${esc(G.seed)}</span>
    <span class="relicrow">${G.relics.map(id => {
      const r = relicById(id);
      return `<span class="relic" title="${esc(r.name)} — ${esc(r.txt)}">${r.icon}</span>`;
    }).join('')}</span>
    <button class="tbtn" data-act="deck">Deck (D)</button>
    <button class="tbtn" data-act="help">? (H)</button>
    <button class="tbtn" data-act="mute">${isMuted() ? '🔇' : '🔊'}</button>`;
}
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.style.opacity = 0, 2600);
}
function floater(x, y, text, color = '#ffd98a', size = 34) {
  const el = document.createElement('div');
  el.className = 'floater';
  el.textContent = text;
  el.style.cssText = `left:${x}px;top:${y}px;color:${color};font-size:${size}px`;
  $('#floaters').appendChild(el);
  setTimeout(() => el.remove(), 1300);
}
function enemyPos(i, n) {
  const layouts = {
    1: [[316, 16]], 2: [[170, 40], [520, 14]], 3: [[0, 54], [310, 4], [620, 48]],
  };
  return (layouts[n] || layouts[3])[i] || [400, 30];
}
function playEvents(events) {
  if (!events) return;
  const c = G.combat;
  for (const ev of events) {
    if (ev.type === 'dmg' || ev.type === 'kindle') {
      const i = c.enemies.indexOf(ev.enemy);
      const [x, y] = enemyPos(i, c.enemies.length);
      floater(36 + x + 126, 104 + y + 120, ev.amount > 0 ? `−${ev.amount}` : 'Blocked',
        ev.type === 'kindle' ? '#ff9d5c' : '#ffe2a0', ev.amount >= 14 ? 46 : 36);
      const el = document.querySelector(`[data-enemy="${i}"]`);
      if (el) { el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 360); }
      sfx.hit();
      if (ev.amount >= 14) shake();
    }
    if (ev.type === 'playerDmg') {
      floater(170, 430, ev.amount > 0 ? `−${ev.amount}` : 'Blocked!', ev.amount > 0 ? '#ff8a7a' : '#9fd4ff', 38);
      if (ev.amount > 0) { sfx.hurt(); shake(); } else sfx.block();
    }
    if (ev.type === 'block') { floater(170, 400, `🛡️ +${ev.amount}`, '#9fd4ff', 30); sfx.block(); }
    if (ev.type === 'heal') { floater(170, 370, `❤️ +${ev.amount}`, '#a8e6a1', 30); sfx.heal(); }
    if (ev.type === 'burn') sfx.burn();
    if (ev.type === 'burst') {
      banner('✦ THE LIGHT BURSTS ✦'); sfx.burst(); shake();
    }
    if (ev.type === 'status') {
      const i = c.enemies.indexOf(ev.enemy);
      const [x, y] = enemyPos(i, c.enemies.length);
      floater(36 + x + 126, 104 + y + 60, ev.text, '#c9b8ff', 24);
    }
    if (ev.type === 'draw') sfx.draw();
    if (ev.type === 'enemyHeal') {
      const i = c.enemies.indexOf(ev.enemy);
      const [x, y] = enemyPos(i, c.enemies.length);
      floater(36 + x + 126, 104 + y + 110, `+${ev.amount}`, '#a8e6a1', 32);
    }
  }
}
function shake() {
  const s = $('#stage');
  s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake');
}
function banner(text) {
  const el = document.createElement('div');
  el.className = 'turnbanner'; el.textContent = text;
  $('#stage').appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

// ---------- screens ----------
function renderTitle() {
  scene.innerHTML = `${scenery()}
   <div class="keeper" style="left:150px;bottom:120px;width:170px">${keeperSVG()}</div>
   <div class="titlewrap">
    <div class="gametitle">Ashen Tide</div>
    <div class="subtitle">Keeper of the Drowned Light</div>
    <p class="story">The sea took the town, the stairs, and everyone you loved — but the lamp
    still burns, because you feed it the only fuel left: <b>your memories</b>. Descend the flooded
    spiral, play your deck against the Hollowing, and burn what you must to reach the Heart of the Dark.</p>
    <div>
      <button class="bigbtn" data-act="start">🕯️ Begin the Descent</button>
      <button class="ghostbtn" data-act="help">How to Play</button>
    </div>
    <div class="seedline">Run seed <input id="seedInput" value="${esc(G.seed)}" maxlength="24">
      <span>· same seed, same flooded rooms ·</span></div>
    <div class="controls-hint" style="position:static;margin-top:18px">
      🖱️ Click cards &amp; enemies · 1–9 play cards · E / Space end turn · D deck · M map · H help · Esc cancel</div>
   </div>`;
}
function mapSVG(interactive = true) {
  const avail = new Set(availableNodes().map(n => n.id));
  const yy = n => 104 + n.layer * 57;
  let edges = '';
  for (const n of G.map.all) for (const toId of n.next) {
    const t = nodeById(toId);
    const walked = G.visited.includes(n.id) && G.visited.includes(toId);
    const open = G.at === n.id && avail.has(toId) || (!G.at && avail.has(toId));
    edges += `<path d="M${n.x} ${yy(n)} Q ${(n.x + t.x) / 2} ${(yy(n) + yy(t)) / 2} ${t.x} ${yy(t)}"
      fill="none" stroke="${walked ? '#ffd98a' : open ? '#7fd4e8' : 'rgba(160,210,225,.34)'}"
      stroke-width="${walked || open ? 4 : 2.5}" stroke-dasharray="${walked ? '0' : '7 7'}"/>`;
  }
  const start = `<g><circle cx="640" cy="30" r="25" fill="#0e3a4d" stroke="#ffd98a" stroke-width="3"/>
    <text x="640" y="40" font-size="25" text-anchor="middle">🗼</text>
    <text x="676" y="36" font-size="16" fill="#ffe2a0" font-variant="small-caps">The Lighthouse — you start here</text></g>
    ${G.map.layers[0].map(n => `<path d="M640 55 Q ${(640 + n.x) / 2} 82 ${n.x} ${yy(n)}" fill="none"
      stroke="${!G.at ? '#7fd4e8' : 'rgba(160,210,225,.34)'}" stroke-width="3" stroke-dasharray="7 7"/>`).join('')}`;
  const nodes = G.map.all.map(n => {
    const isAvail = interactive && avail.has(n.id);
    const done = G.visited.includes(n.id);
    const here = G.at === n.id;
    const r = n.type === 'boss' ? 36 : 27;
    const fill = here ? '#d97e06' : done ? '#274b5e' : isAvail ? '#17506b' : '#0b2c3c';
    const stroke = n.type === 'boss' ? '#ff5a6b' : n.type === 'elite' ? '#ff9d5c' : isAvail ? '#ffd98a' : 'rgba(160,210,225,.55)';
    return `<g class="node ${isAvail ? 'avail' : ''}" ${isAvail ? `data-act="node" data-id="${n.id}"` : ''}
      opacity="${done && !here ? .55 : 1}">
      <title>${NODE_LABEL[n.type]}</title>
      <circle cx="${n.x}" cy="${yy(n)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>
      <text x="${n.x}" y="${yy(n) + (n.type === 'boss' ? 13 : 10)}" font-size="${n.type === 'boss' ? 36 : 27}"
        text-anchor="middle" pointer-events="none">${NODE_ICON[n.type]}</text>
      ${n.type === 'boss' ? `<text x="${n.x}" y="${yy(n) + 58}" font-size="17" fill="#ffb3ab"
        text-anchor="middle" font-variant="small-caps">Heart of the Dark</text>` : ''}
      ${here ? `<text x="${n.x + r + 10}" y="${yy(n) + 5}" font-size="15" fill="#ffd98a">◀ you are here</text>` : ''}
    </g>`;
  }).join('');
  return `<svg class="mapsvg" width="1280" height="640" viewBox="0 0 1280 640">${edges}${start}${nodes}</svg>`;
}
function renderMap() {
  scene.innerHTML = `${scenery()}
   <div class="mapwrap">
    <div class="maphead"><h2>🌊 The Flooded Spiral</h2>
     <p>Choose the next room down. Every stair ends at the Heart of the Dark — one way or another.</p></div>
    ${mapSVG(true)}
    <div class="legend"><b>Rooms</b><br>
      ⚔️ Flooded room — fight<br>💀 Elite — relic if you live<br>❓ Strange room — a choice<br>
      🔥 Lamp room — rest / upgrade<br>🪙 Smuggler — spend gold<br>🫀 The Heart — the end</div>
    <div class="log" style="top:auto;bottom:18px">${G.log.map(l => `<div>${esc(l)}</div>`).join('')}</div>
   </div>`;
}
function statusChips(list) {
  return `<div class="statusrow">${list.filter(Boolean).map(([icon, label, cls]) =>
    `<span class="chip ${cls || ''}">${icon} ${label}</span>`).join('')}</div>`;
}
function renderCombat() {
  const c = G.combat;
  const n = c.enemies.length;
  const enemies = c.enemies.map((e, i) => {
    const [x, y] = enemyPos(i, n);
    const intent = intentText(e);
    const targetable = selected !== null && !e.dead;
    return `<div class="enemy ${targetable ? 'targetable' : ''} ${e.dead ? 'dying' : ''}"
      data-enemy="${i}" data-act="enemy" data-i="${i}" style="left:${x}px;top:${y}px;z-index:${i + 1}">
      ${e.elite || e.boss ? `<div class="elite-tag">${e.boss ? '☠️ final boss ☠️' : '☠️ elite ☠️'}</div>` : ''}
      <div class="intent ${intent.danger ? '' : 'calm'}" title="Intent: ${esc(intent.label)}">
        ${intent.icon} ${esc(intent.text)} · ${esc(intent.label)}</div>
      <div class="art" style="animation-delay:${i * 0.7}s">${enemySVG(e.art, e.scale)}</div>
      <div class="plate"><span class="who">${esc(e.name)}</span>
        ${e.block ? `<span class="blockbadge">🛡️ ${e.block}</span>` : ''}
        <div class="bigbar"><i style="width:${Math.max(0, e.hp / e.maxhp * 100)}%"></i>
          <span>❤️ ${Math.max(0, e.hp)} / ${e.maxhp}</span></div></div>
      ${statusChips([
        e.fray ? ['💔', `Frayed ${e.fray} (+50% dmg taken)`, 'bad'] : null,
        e.dim ? ['◐', `Dimmed ${e.dim} (−25% dmg dealt)`, 'good'] : null,
        e.kindle ? ['🔥', `Kindle ${e.kindle} (burns each turn)`, 'bad'] : null,
        e.flare ? ['✨', `Flare +${e.flare}`, 'bad'] : null,
      ])}
    </div>`;
  }).join('');
  const hand = c.hand.map((inst, i) => {
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 4.2, lift = Math.abs(i - mid) * 7;
    return `<div style="transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}">
      ${cardHTML(inst, {
        playable: canPlay(inst), sel: selected === i, key: i + 1,
        attrs: `data-act="card" data-i="${i}"`,
      })}</div>`;
  }).join('');
  const orbs = Array.from({length: Math.max(c.maxEnergy, c.energy)}, (_, i) =>
    `<div class="orb ${i < c.energy ? '' : 'off'}">${i < c.energy ? '✦' : '·'}</div>`).join('');
  scene.innerHTML = `${scenery()}
   <div class="keeper">${keeperSVG()}</div>
   <div class="keeperplate"><div class="plate">
     <span class="who">🕯️ The Keeper</span>
     ${c.block ? `<span class="blockbadge">🛡️ ${c.block} Block</span>` : ''}
     <div class="bigbar"><i style="width:${G.hp / G.maxhp * 100}%"></i><span>❤️ ${G.hp} / ${G.maxhp}</span></div></div>
     ${statusChips([
       c.flare ? ['✨', `Flare +${c.flare}`, 'good'] : null,
       c.thorns ? ['🌵', `Thorns ${c.thorns}`, 'good'] : null,
       c.fray ? ['💔', `Frayed ${c.fray}`, 'bad'] : null,
       c.dim ? ['🌫️', `Dimmed ${c.dim}`, 'bad'] : null,
       c.retain ? ['🗼', 'Block retained', 'good'] : null,
     ])}
   </div>
   <div class="enemies">${enemies}</div>
   <div class="log">${G.log.map(l => `<div>${esc(l)}</div>`).join('')}</div>
   ${selected !== null ? `<div class="aimline">🎯 Choose a target for “${esc(cardById(c.hand[selected].id).name)}” — click an enemy, Esc to cancel</div>` : ''}
   <div class="lightmeter"><div class="lab">✦ Light ${c.light}/${lightThreshold()} ✦</div>
     <div class="lightbar"><i style="width:${c.light / lightThreshold() * 100}%"></i></div>
     <div class="lab" style="font-size:12px;letter-spacing:.02em">burn memories to burst</div></div>
   <div class="energybox"><div class="orbs">${orbs}</div>
     <div class="lab">Energy ${c.energy}/${c.maxEnergy}</div></div>
   <div class="tonics">${G.tonics.map((id, i) => {
     const t = tonicById(id);
     return `<div class="tonic" data-act="tonic" data-i="${i}" title="${esc(t.name)} — ${esc(t.txt)} (key ${['Q','W','R'][i]})">
       ${t.icon}<small>${esc(t.name.split(' ')[0])}</small></div>`;
   }).join('')}</div>
   <div class="pile draw" data-act="pile" data-p="draw" title="Draw pile — your deck, shuffled">
     <span class="n">${c.draw.length}</span><span class="l">🃏 Draw</span></div>
   <div class="pile discard" data-act="pile" data-p="discard" title="Discard pile">
     <span class="n">${c.discard.length}</span><span class="l">Discard</span></div>
   <div class="pile ash" data-act="pile" data-p="ash" title="Ash pile — memories you have burned this fight">
     <span class="n">${c.ash.length}</span><span class="l">♨ Ash</span></div>
   <button class="endturn" data-act="endturn">End Turn<small>E / Space · turn ${c.turn}</small></button>
   <div class="hand">${hand || '<div style="color:#ffe2a0;font-size:20px;padding-bottom:60px;text-shadow:0 2px 8px #000">Your hand is empty — end the turn.</div>'}</div>
   <div class="controls-hint">Click a card (or press 1–9) · targeted cards then click an enemy · Q/W/R tonics · E end turn · D deck · M map · Esc cancel</div>`;
}
function renderReward() {
  const r = G.reward;
  scene.innerHTML = `${scenery()}
   <div class="roomwrap">
    <h2>${r.kind === 'boss' ? '🌅 The Light Holds' : r.kind === 'elite' ? '💀 The Elite Dissolves' : '⚔️ The Room Falls Quiet'}</h2>
    <p class="flavour">Spoils: <b>🪙 ${r.gold} gold</b>
      ${r.relic ? ` · relic <b>${r.relic.icon} ${esc(r.relic.name)}</b> (${esc(r.relic.txt)})` : ''}
      ${r.tonic ? ` · tonic <b>${r.tonic.icon} ${esc(r.tonic.name)}</b>` : ''}
      <br>Choose <b>one memory</b> to carry deeper — or travel light and skip.</p>
    <div class="choices">${r.choices.map((id, i) =>
      cardHTML({ id, up: false }, { key: i + 1, attrs: `data-act="reward" data-i="${i}"` })).join('')}</div>
    <div style="margin-top:26px">
      <button class="ghostbtn" data-act="skipreward">Skip — keep the deck lean</button></div>
   </div>`;
}
function renderRest() {
  const healAmt = Math.round(G.maxhp * 0.3);
  scene.innerHTML = `${scenery()}
   <div class="roomwrap">
    <h2>🔥 The Lamp Room</h2>
    <p class="flavour">A dry room. A real chair. The lamp here still remembers being tended by two pairs of hands.
    Rest, keeper — the water is patient, and so is the dark.</p>
    <div class="choices">
      <button class="choice" data-act="restheal"><span class="ic">🛏️</span><h3>Rest</h3>
        <p>Sleep beside the lamp. Heal <b>${healAmt} HP</b> (30% of max).</p></button>
      <button class="choice" data-act="restupgrade"><span class="ic">🕯️</span><h3>Tend a Memory</h3>
        <p>Polish one memory until it shines: <b>upgrade a card</b> in your deck.</p></button>
    </div>
   </div>`;
}
function renderShop() {
  const s = G.shop;
  scene.innerHTML = `${scenery()}
   <div class="roomwrap" style="padding-top:16px">
    <h2 style="font-size:42px">🪙 The Smuggler’s Cache</h2>
    <p class="flavour" style="margin:6px 0 16px">“Gold spends the same drowned or dry, keeper.” You have <b>🪙 ${G.gold}</b>.</p>
    <div class="shoprow">${s.cards.map((item, i) => `<div class="shopitem">
        ${cardHTML({ id: item.id, up: false })}
        <br><button class="buybtn" data-act="buycard" data-i="${i}"
          ${item.sold || G.gold < item.price ? 'disabled' : ''}>${item.sold ? 'Sold' : `🪙 ${item.price}`}</button></div>`).join('')}
    </div>
    <div class="choices">
      ${s.relic ? `<button class="choice" style="width:270px;padding:14px" data-act="buyrelic"
          ${s.relic.sold || G.gold < s.relic.price ? 'disabled' : ''}>
          <span class="ic" style="font-size:38px">${s.relic.icon}</span><h3 style="font-size:21px">${esc(s.relic.name)}</h3>
          <p>${esc(s.relic.txt)}</p><p class="price">${s.relic.sold ? 'Sold' : `🪙 ${s.relic.price}`}</p></button>` : ''}
      <button class="choice" style="width:270px;padding:14px" data-act="buytonic"
          ${s.tonic.sold || G.gold < s.tonic.price ? 'disabled' : ''}>
          <span class="ic" style="font-size:38px">${s.tonic.icon}</span><h3 style="font-size:21px">${esc(s.tonic.name)}</h3>
          <p>${esc(s.tonic.txt)}</p><p class="price">${s.tonic.sold ? 'Sold' : `🪙 ${s.tonic.price}`}</p></button>
      <button class="choice" style="width:270px;padding:14px" data-act="buyremove"
          ${s.removed || G.gold < s.removePrice ? 'disabled' : ''}>
          <span class="ic" style="font-size:38px">🌫️</span><h3 style="font-size:21px">Forget a Memory</h3>
          <p>Remove one card from your deck, forever.</p>
          <p class="price">${s.removed ? 'Done' : `🪙 ${s.removePrice}`}</p></button>
    </div>
    <div style="margin-top:18px"><button class="bigbtn" style="font-size:23px;padding:11px 40px" data-act="leaveshop">Descend →</button></div>
   </div>`;
}
function renderEvent() {
  const ev = G.event;
  scene.innerHTML = `${scenery()}
   <div class="roomwrap">
    <h2>${ev.icon} ${esc(ev.title)}</h2>
    <p class="flavour">${esc(ev.text)}</p>
    ${eventResult
      ? `<p class="flavour" style="color:#ffe2a0"><b>${esc(eventResult)}</b></p>
         <button class="bigbtn" data-act="eventdone">Descend →</button>`
      : `<div class="choices">${ev.choices.map((ch, i) => `
          <button class="choice" data-act="eventchoice" data-i="${i}">
            <h3>${esc(ch.label)}</h3><p>${esc(ch.sub)}</p></button>`).join('')}</div>`}
   </div>`;
}
function statsHTML() {
  const s = G.stats;
  return `<div class="stats">
    <div class="stat"><div class="v">${s.floors}</div><div class="l">Rooms descended</div></div>
    <div class="stat"><div class="v">${s.kills}</div><div class="l">Hollowing dissolved</div></div>
    <div class="stat"><div class="v">${s.burned}</div><div class="l">Memories burned</div></div>
    <div class="stat"><div class="v">${G.deck.length}</div><div class="l">Cards in deck</div></div>
    <div class="stat"><div class="v">${s.goldEarned}</div><div class="l">Gold earned</div></div>
   </div>`;
}
function renderEnd(won) {
  scene.innerHTML = `${scenery()}
   <div class="keeper" style="left:150px;bottom:120px;width:170px;${won ? '' : 'filter:grayscale(.8) brightness(.6)'}">${keeperSVG()}</div>
   <div class="titlewrap">
    <div class="gametitle" style="font-size:72px">${won ? '🌅 First Light' : '🌊 The Light Goes Out'}</div>
    <p class="story">${won
      ? 'The Heart of the Dark stops beating. Above the flooded stairs, grey dawn touches the lamp glass — and for the first time in years, you remember her laugh without it hurting. The tide, at last, is going out.'
      : 'The water closes over the lamp. Somewhere below, the Hollowing keeps your memories in the dark, turning them over like wet pages. But every keeper before you fell on these stairs — and the next one will find your light still warm.'}</p>
    ${statsHTML()}
    <div>
      <button class="bigbtn" data-act="again">🕯️ New Run (same seed)</button>
      <button class="ghostbtn" data-act="newseed">New Run (random seed)</button>
    </div>
    <div class="seedline">Seed was <b>${esc(G.seed)}</b> · share it and a friend descends the same rooms</div>
   </div>`;
}
function render() {
  renderTopbar();
  ({ title: renderTitle, map: renderMap, combat: renderCombat, reward: renderReward,
     rest: renderRest, shop: renderShop, event: renderEvent,
     victory: () => renderEnd(true), death: () => renderEnd(false) }[G.screen] || renderTitle)();
  renderOverlay();
}

// ---------- overlays: deck, help, map peek, card pickers ----------
function renderOverlay() {
  if (!overlayMode) { overlay.className = ''; overlay.innerHTML = ''; return; }
  overlay.className = 'on';
  if (overlayMode === 'help') {
    overlay.innerHTML = `<div class="panel"><h2>🕯️ How to Play</h2>
     <p style="text-align:left">
     <b>The descent.</b> Pick a glowing room on the flooded spiral map. Fight through
     ⚔️ rooms, risk 💀 elites for relics, rest at 🔥 lamp rooms, spend 🪙 gold with the smuggler —
     until the 🫀 <b>Heart of the Dark</b> at the bottom. Die, and the run ends; the seed remembers the way.<br><br>
     <b>Combat.</b> Each turn you draw 5 memories and gain <b>3 Energy</b> (the amber orbs).
     Click a card — or press <b>1–9</b> — to play it; attack cards then ask for a target: click an enemy.
     <b>E / Space</b> ends your turn. Enemy <b>intents</b> above their heads tell you exactly what comes next: plan around them.<br><br>
     <b>Statuses.</b> 💔 <b>Frayed</b> = +50% damage taken · 🌫️ <b>Dimmed</b> = −25% damage dealt ·
     🔥 <b>Kindle</b> = burns through Block every turn · ✨ <b>Flare</b> = +damage on attacks ·
     🛡️ <b>Block</b> absorbs damage and fades each turn.<br><br>
     <b>Burning memories.</b> Cards marked <b>Burn</b> (and all Powers) leave your deck for the fight and
     become 🌫️ ash. Every ${5} ash, the <b>Light bursts</b>: 12 damage to all enemies and heal 4.
     Your deck is your life story — spend it wisely.<br><br>
     <b>Keys.</b> 1–9 cards · Q/W/R tonics · E/Space end turn · D deck · M map · H help · Esc cancel/close.</p>
     <p style="margin-top:16px"><button class="bigbtn" style="font-size:22px;padding:10px 38px" data-act="closeoverlay">Back to the Light</button></p></div>`;
    return;
  }
  if (overlayMode === 'map') {
    overlay.innerHTML = `<div class="panel" style="width:1120px;padding:14px 20px">
      <h2 style="font-size:28px">🌊 The Flooded Spiral</h2>
      <div style="position:relative;height:600px">${mapSVG(false)}</div>
      <p><button class="ghostbtn" data-act="closeoverlay">Close (M / Esc)</button></p></div>`;
    return;
  }
  const picker = overlayMode === 'upgrade' || overlayMode === 'remove';
  const title = overlayMode === 'deck' ? `🃏 Your Deck — ${G.deck.length} memories`
    : overlayMode === 'upgrade' ? '🕯️ Choose a memory to upgrade'
    : '🌫️ Choose a memory to forget forever';
  const cards = G.deck.map((inst, i) => {
    const c = cardById(inst.id);
    const disabled = overlayMode === 'upgrade' && (inst.up || c.type === 'curse');
    return cardHTML(inst, {
      playable: !disabled,
      attrs: picker && !disabled ? `data-act="pickcard" data-i="${i}" style="cursor:pointer"` : '',
    });
  }).join('');
  const relics = G.relics.length
    ? `<p style="margin-top:14px">${G.relics.map(id => {
        const r = relicById(id); return `${r.icon} <b>${esc(r.name)}</b> — ${esc(r.txt)}`;
      }).join('<br>')}</p>` : '';
  overlay.innerHTML = `<div class="panel"><h2>${title}</h2>
    <div class="deckgrid">${cards}</div>${overlayMode === 'deck' ? relics : ''}
    <p style="margin-top:16px"><button class="ghostbtn" data-act="closeoverlay">${picker ? 'Cancel' : 'Close (D / Esc)'}</button></p></div>`;
}
function openOverlay(mode) { overlayMode = mode; renderOverlay(); sfx.click(); }
function closeOverlay() { overlayMode = null; renderOverlay(); }

// ---------- actions ----------
function afterCombatCheck() {
  const c = G.combat;
  if (!c || !c.over) return false;
  busy = true;
  if (c.over === 'won') {
    sfx.win();
    setTimeout(() => {
      busy = false; selected = null;
      if (c.kind === 'boss') { makeReward('boss'); G.screen = 'reward'; }
      else makeReward(c.kind);
      render();
    }, 850);
  } else {
    sfx.lose();
    setTimeout(() => { busy = false; G.screen = 'death'; render(); }, 1100);
  }
  return true;
}
function doPlayCard(i, targetIdx = null) {
  const c = G.combat;
  const inst = c.hand[i];
  if (!inst || busy) return;
  if (!canPlay(inst)) { toast('Not enough Energy — or that memory cannot be played.'); return; }
  const card = cardById(inst.id);
  if (cardNeedsTarget(card) && targetIdx === null) {
    selected = selected === i ? null : i;
    sfx.click(); render();
    return;
  }
  busy = true; selected = null;
  const el = document.querySelector(`[data-act="card"][data-i="${i}"]`);
  if (el) el.classList.add('playing');
  sfx.card();
  setTimeout(() => {
    const events = playCard(i, targetIdx);
    busy = false;
    render(); playEvents(events);
    if (!afterCombatCheck()) render();
  }, 250);
}
function doEndTurn() {
  if (busy || G.screen !== 'combat' || G.combat.over) return;
  busy = true; selected = null;
  banner('🌊 The Hollowing Moves…');
  sfx.turn();
  setTimeout(() => {
    const events = endTurn();
    busy = false;
    render(); playEvents(events);
    if (!afterCombatCheck()) {
      banner(`🕯️ Your Turn — ${G.combat.turn}`);
      render();
    }
  }, 620);
}
function enterNode(id) {
  const node = nodeById(id);
  G.at = id;
  if (!G.visited.includes(id)) G.visited.push(id);
  G.stats.floors = node.layer + 1;
  eventResult = '';
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node.type, node.layer);
    banner(node.type === 'boss' ? '🫀 THE HEART OF THE DARK' : node.type === 'elite' ? '💀 ELITE' : '⚔️ The Hollowing Rises');
  } else if (node.type === 'rest') G.screen = 'rest';
  else if (node.type === 'shop') makeShop();
  else if (node.type === 'event') makeEvent();
  render();
}
function toMap() {
  G.screen = 'map'; G.combat = null; selected = null;
  render();
}

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act, i = Number(el.dataset.i);
  if (act === 'help') openOverlay('help');
  else if (act === 'deck') openOverlay('deck');
  else if (act === 'closeoverlay') closeOverlay();
  else if (act === 'mute') { setMuted(!isMuted()); renderTopbar(); }
  else if (act === 'start') {
    const seed = ($('#seedInput')?.value || 'ashen-1').trim() || 'ashen-1';
    newRun(seed); sfx.turn(); render();
    toast('Choose a flooded room below the lighthouse.');
  }
  else if (act === 'again') { newRun(G.seed); render(); }
  else if (act === 'newseed') { newRun('ashen-' + Math.floor(Math.random() * 99999)); render(); }
  else if (act === 'node') enterNode(el.dataset.id);
  else if (act === 'card') doPlayCard(i);
  else if (act === 'enemy') {
    if (selected !== null && G.screen === 'combat') doPlayCard(selected, i);
  }
  else if (act === 'endturn') doEndTurn();
  else if (act === 'tonic') {
    if (busy) return;
    const events = useTonic(i, selected !== null ? null : null);
    render(); playEvents(events); afterCombatCheck();
  }
  else if (act === 'pile') {
    const c = G.combat;
    const pile = { draw: c.draw, discard: c.discard, ash: c.ash }[el.dataset.p];
    toast(pile.length
      ? `${el.dataset.p === 'ash' ? '🌫️ Ash' : el.dataset.p === 'draw' ? '🃏 Draw pile' : 'Discard'}: ` +
        pile.map(x => cardById(x.id).name + (x.up ? '+' : '')).join(', ')
      : 'That pile is empty.');
  }
  else if (act === 'reward') {
    const id = G.reward.choices[i];
    G.deck.push({ id, up: false });
    say(`Memory kept: ${cardById(id).name}.`);
    sfx.gold();
    if (G.reward.kind === 'boss') { G.screen = 'victory'; render(); }
    else toMap();
  }
  else if (act === 'skipreward') {
    if (G.reward.kind === 'boss') { G.screen = 'victory'; render(); }
    else toMap();
  }
  else if (act === 'restheal') {
    healPlayer(Math.round(G.maxhp * 0.3)); sfx.heal();
    toast('You sleep, and dream of dry land.'); toMap();
  }
  else if (act === 'restupgrade') openOverlay('upgrade');
  else if (act === 'pickcard') {
    if (overlayMode === 'upgrade') {
      G.deck[i].up = true;
      toast(`✨ ${cardById(G.deck[i].id).name}+ — it shines now.`);
      sfx.heal(); closeOverlay(); toMap();
    } else if (overlayMode === 'remove') {
      const [gone] = G.deck.splice(i, 1);
      G.shop.removed = true;
      toast(`🌫️ Forgotten: ${cardById(gone.id).name}.`);
      closeOverlay(); render();
    }
  }
  else if (act === 'buycard') {
    const item = G.shop.cards[i];
    if (G.gold >= item.price && !item.sold) {
      G.gold -= item.price; item.sold = true;
      G.deck.push({ id: item.id, up: false }); sfx.gold(); render();
    }
  }
  else if (act === 'buyrelic') {
    const r = G.shop.relic;
    if (r && G.gold >= r.price && !r.sold) {
      G.gold -= r.price; r.sold = true;
      G.relics.push(r.id);
      if (r.id === 'seaglass') { G.maxhp += 15; G.hp += 15; }
      sfx.gold(); toast(`${r.icon} ${r.name} is yours.`); render();
    }
  }
  else if (act === 'buytonic') {
    const t = G.shop.tonic;
    if (G.gold >= t.price && !t.sold) {
      if (G.tonics.length >= 3) { toast('Your tonic pouch holds only 3.'); return; }
      G.gold -= t.price; t.sold = true; G.tonics.push(t.id); sfx.gold(); render();
    }
  }
  else if (act === 'buyremove') {
    if (G.gold >= G.shop.removePrice && !G.shop.removed) {
      G.gold -= G.shop.removePrice; openOverlay('remove');
    }
  }
  else if (act === 'leaveshop') toMap();
  else if (act === 'eventchoice') {
    const ch = G.event.choices[i];
    if (ch.fx.payGold && G.gold < ch.fx.payGold) { toast('Not enough gold.'); return; }
    eventResult = applyEventFx(ch.fx) || 'Nothing happens. The water keeps its secrets.';
    sfx.gold(); render();
  }
  else if (act === 'eventdone') { eventResult = ''; toMap(); }
});

document.addEventListener('keydown', ev => {
  const k = ev.key.toLowerCase();
  if (k === 'escape') {
    if (overlayMode) closeOverlay();
    else if (selected !== null) { selected = null; render(); }
    return;
  }
  if (ev.target.tagName === 'INPUT') {
    if (k === 'enter') document.querySelector('[data-act="start"]')?.click();
    return;
  }
  if (k === 'h') { overlayMode === 'help' ? closeOverlay() : openOverlay('help'); return; }
  if (k === 'd' && G.screen !== 'title') { overlayMode === 'deck' ? closeOverlay() : openOverlay('deck'); return; }
  if (k === 'm' && G.map) { overlayMode === 'map' ? closeOverlay() : openOverlay('map'); return; }
  if (overlayMode) return;
  if (G.screen === 'combat') {
    if (/^[1-9]$/.test(k)) doPlayCard(Number(k) - 1);
    else if (k === 'e' || k === ' ') { ev.preventDefault(); doEndTurn(); }
    else if (['q', 'w', 'r'].includes(k)) {
      const idx = ['q', 'w', 'r'].indexOf(k);
      if (G.tonics[idx] && !busy) {
        const events = useTonic(idx);
        render(); playEvents(events); afterCombatCheck();
      }
    }
  } else if (G.screen === 'reward' && /^[1-9]$/.test(k)) {
    document.querySelector(`[data-act="reward"][data-i="${Number(k) - 1}"]`)?.click();
  } else if (G.screen === 'title' && (k === 'enter' || k === ' ')) {
    ev.preventDefault();
    document.querySelector('[data-act="start"]')?.click();
  }
});

// ---------- rain & embers over everything ----------
function startRain() {
  const canvas = $('#rain'), ctx = canvas.getContext('2d');
  const drops = Array.from({length: 130}, () => ({
    x: Math.random() * 1280, y: Math.random() * 800,
    v: 9 + Math.random() * 9, len: 12 + Math.random() * 16,
  }));
  const embers = Array.from({length: 42}, () => ({
    x: Math.random() * 1280, y: 480 + Math.random() * 320,
    v: .25 + Math.random() * .6, sway: Math.random() * 6.28, r: 1 + Math.random() * 2.2,
  }));
  (function frame(t) {
    ctx.clearRect(0, 0, 1280, 800);
    ctx.strokeStyle = 'rgba(170,220,240,.34)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (const d of drops) {
      ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 3, d.y + d.len);
      d.y += d.v; d.x -= 1.4;
      if (d.y > 800) { d.y = -20; d.x = Math.random() * 1340; }
    }
    ctx.stroke();
    for (const e of embers) {
      e.y -= e.v; e.x += Math.sin(t / 900 + e.sway) * .5;
      if (e.y < 60) { e.y = 800; e.x = Math.random() * 1280; }
      ctx.fillStyle = 'rgba(255,196,96,.75)';
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.29); ctx.fill();
    }
    requestAnimationFrame(frame);
  })(0);
}

// ---------- staged screenshot scenes (?shot=cover|map|reward|boss) ----------
function stageEnemy(key, hp, move) {
  const def = ENEMIES[key];
  return {
    key, name: def.name, art: def.art, scale: def.scale, elite: !!def.elite, boss: !!def.boss,
    hp, maxhp: def.hp[1], block: 0, fray: 0, dim: 0, kindle: 0, flare: 0,
    moveIdx: 1, intent: move, dead: false,
  };
}
function stageRun() {
  newRun('ashen-tide-cover');
  G.hp = 54; G.gold = 137;
  G.relics = ['brasskey', 'wick', 'mirror', 'photograph', 'cat'];
  G.tonics = ['embertonic', 'honey', 'stormwater'];
  G.deck.push(
    { id: 'harpoon', up: true }, { id: 'pyre', up: false }, { id: 'flareup', up: false },
    { id: 'sunrise', up: false }, { id: 'song', up: false }, { id: 'bell', up: false },
    { id: 'second', up: false }, { id: 'tide', up: true });
  G.stats.floors = 5; G.stats.kills = 11; G.stats.burned = 9;
}
function stageShot(name) {
  stageRun();
  if (name === 'map') {
    G.at = G.map.layers[2][1].id;
    G.visited = [G.map.layers[0][1].id, G.map.layers[1][1].id, G.map.layers[2][1].id];
    G.stats.floors = 3;
    G.screen = 'map';
    say('The smuggler waves you deeper. The water is rising.');
    render();
    return;
  }
  if (name === 'reward') {
    G.reward = {
      gold: 64, kind: 'elite',
      relic: RELICS.find(r => r.id === 'tidebell'),
      tonic: TONICS.find(t => t.id === 'stormwater'),
      choices: ['sunrise', 'vow', 'storm'], picked: false,
    };
    if (!G.relics.includes('tidebell')) G.relics.push('tidebell');
    G.screen = 'reward';
    render();
    return;
  }
  // cover & boss: real combat, staged mid-fight
  startCombat(name === 'boss' ? 'boss' : 'battle', name === 'boss' ? 8 : 4);
  const c = G.combat;
  if (name === 'boss') {
    G.hp = 41; G.stats.floors = 9;
    c.enemies = [stageEnemy('heart', 128, { k: 'atk', v: 9, hits: 3, label: 'It Beats, Thrice' })];
    c.enemies[0].fray = 2; c.enemies[0].kindle = 6; c.enemies[0].block = 12;
    c.hand = [
      { id: 'sunrise', up: false }, { id: 'harpoon', up: true }, { id: 'beacon', up: false },
      { id: 'ashes', up: false }, { id: 'firstlight', up: false }];
    c.energy = 3; c.block = 14; c.light = 4; c.turn = 7;
    c.ash = [{ id: 'letter', up: false }, { id: 'match', up: false }, { id: 'song', up: false }, { id: 'second', up: false }];
    say('✦ One more memory burned and the Light bursts…');
    say('The Heart of the Dark is beating.');
  } else {
    c.enemies = [
      stageEnemy('gullwraith', 19, { k: 'atk', v: 4, hits: 2, label: 'Talon Rake' }),
      stageEnemy('bellghost', 34, { k: 'atk', v: 10, label: 'Tolling Slam' }),
      stageEnemy('moth', 22, { k: 'buff', v: 2, label: 'Drinks the Light' }),
    ];
    c.enemies[0].fray = 2;
    c.enemies[1].kindle = 4; c.enemies[1].block = 8;
    c.enemies[2].dim = 1;
    c.hand = [
      { id: 'ember', up: false }, { id: 'harpoon', up: true }, { id: 'sunrise', up: false },
      { id: 'ward', up: true }, { id: 'pyre', up: false }];
    c.energy = 2; c.block = 9; c.light = 3; c.turn = 3; c.flare = 2;
    c.ash = [{ id: 'letter', up: false }, { id: 'match', up: false }];
    c.draw = G.deck.slice(0, 9).map(d => ({ ...d }));
    c.discard = G.deck.slice(9, 13).map(d => ({ ...d }));
    selected = 1;
    say('“Unsent Letter” burns. The light holds a little longer.');
    say('The Hollowing rises from the water.');
  }
  G.screen = 'combat';
  G.log = G.log.slice(0, 2);
  render();
  // a frozen damage number so the cover shows the hit landing
  const f = document.createElement('div');
  f.className = 'floater';
  f.textContent = name === 'boss' ? '−22' : '−14';
  f.style.cssText = `left:${name === 'boss' ? 806 : 560}px;top:${name === 'boss' ? 300 : 268}px;` +
    'color:#ffe2a0;font-size:48px;animation:none;opacity:1';
  $('#floaters').appendChild(f);
}

// ---------- boot ----------
fitStage();
startRain();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot);
else {
  G.seed = params.get('seed') || 'ashen-1';
  G.screen = 'title';
  render();
}
