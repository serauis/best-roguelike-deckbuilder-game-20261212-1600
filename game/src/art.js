// art.js — every picture in Ashen Tide is drawn here, in code, as SVG.
// No image files, no fonts, no network: silhouettes, gradients and glow.

const CARD_GLYPH = {
 flame:'🔥',shield:'🛡️',lantern:'🏮',wave:'🌊',gull:'🕊️',rope:'🪢',oil:'🫗',net:'🕸️',
 hook:'🪝',letter:'✉️',tea:'🍵',match:'🕯️',shutter:'🚪',dance:'💃',chart:'🗺️',flare:'✨',
 bell:'🔔',harpoon:'🔱',pyre:'🔥',wind:'💨',lens:'🔍',sparks:'🎇',anchor:'⚓',song:'🎵',
 brine:'🧂',undertow:'🌀',vigil:'🌙',sunrise:'🌅',heart:'❤️‍🔥',ashes:'🌫️',beacon:'🗼',
 wildfire:'🌋',firstlight:'🌄',storm:'⛈️',vow:'💍',rot:'🍄',forget:'🫥',
};
const CARD_HUE = {attack:['#7a2410','#2a0d06'],skill:['#14506b','#072636'],power:['#4a2a7a','#1d1033'],curse:['#2c313c','#101318']};

export function cardArtSVG(card) {
  const [a, b] = CARD_HUE[card.type] || CARD_HUE.skill;
  const glyph = CARD_GLYPH[card.art] || '🕯️';
  const seed = [...card.id].reduce((s, ch) => s + ch.charCodeAt(0), 0);
  const stars = Array.from({length: 9}, (_, i) => {
    const x = (seed * (i + 3) * 37) % 150, y = (seed * (i + 5) * 23) % 62;
    return `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * .6}" fill="#ffe9bb" opacity="${.35 + (i % 4) * .15}"/>`;
  }).join('');
  return `<svg viewBox="0 0 150 80" preserveAspectRatio="none" aria-hidden="true">
   <defs><linearGradient id="cg${card.id}" x1="0" y1="0" x2="0" y2="1">
     <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
    <radialGradient id="cglow${card.id}" cx=".5" cy=".62" r=".55">
     <stop offset="0" stop-color="#ffcf6e" stop-opacity=".85"/><stop offset="1" stop-color="#ffcf6e" stop-opacity="0"/>
    </radialGradient></defs>
   <rect width="150" height="80" fill="url(#cg${card.id})"/>${stars}
   <ellipse cx="75" cy="52" rx="62" ry="34" fill="url(#cglow${card.id})"/>
   <path d="M0 68 Q 25 58 50 67 T 100 67 T 150 64 V80 H0 Z" fill="rgba(4,32,46,.75)"/>
   <path d="M0 73 Q 30 65 60 72 T 120 72 T 150 70 V80 H0 Z" fill="rgba(2,20,30,.9)"/>
   <text x="75" y="56" font-size="42" text-anchor="middle">${glyph}</text></svg>`;
}

export function lighthouseSVG() {
  return `<svg viewBox="0 0 200 460" aria-hidden="true">
   <path d="M62 460 L78 150 H122 L138 460 Z" fill="#0a2e40"/>
   <path d="M70 330 L130 330 L134 400 L66 400 Z" fill="#e8dcc0" opacity=".88"/>
   <path d="M76 215 L124 215 L127 272 L73 272 Z" fill="#e8dcc0" opacity=".88"/>
   <rect x="72" y="112" width="56" height="42" rx="6" fill="#123c50"/>
   <rect x="82" y="118" width="36" height="30" rx="4" fill="#ffd98a"/>
   <circle cx="100" cy="133" r="11" fill="#fff3c4"/>
   <circle cx="100" cy="133" r="26" fill="#ffcf6e" opacity=".35"/>
   <path d="M64 112 L100 78 L136 112 Z" fill="#071e2c"/>
   <rect x="94" y="300" width="12" height="20" rx="5" fill="#ffd98a" opacity=".9"/>
   <rect x="94" y="408" width="12" height="20" rx="5" fill="#ffd98a" opacity=".65"/>
   <path d="M20 460 Q60 428 100 452 T190 446 V460 Z" fill="#041c29"/></svg>`;
}

export function keeperSVG() {
  return `<svg viewBox="0 0 160 220" aria-hidden="true"><g class="bob">
   <path d="M80 34 C52 44 44 84 48 128 L42 206 Q80 220 118 206 L112 128 C116 84 108 44 80 34Z" fill="#123c50"/>
   <path d="M80 34 C52 44 44 84 48 128 L46 170 Q80 182 114 170 L112 128 C116 84 108 44 80 34Z" fill="#17506b"/>
   <circle cx="80" cy="42" r="21" fill="#e8c39a"/>
   <path d="M57 40 Q80 8 103 40 Q104 24 92 16 Q80 9 68 16 Q56 24 57 40Z" fill="#d8d3c8"/>
   <path d="M62 52 Q80 78 98 52 Q96 84 80 92 Q64 84 62 52Z" fill="#cfc9ba"/>
   <circle cx="72" cy="42" r="2.6" fill="#1c1410"/><circle cx="88" cy="42" r="2.6" fill="#1c1410"/>
   <path d="M50 96 Q26 118 30 148" stroke="#123c50" stroke-width="15" fill="none" stroke-linecap="round"/>
   <path d="M110 96 Q136 112 134 138" stroke="#123c50" stroke-width="15" fill="none" stroke-linecap="round"/>
   <circle cx="134" cy="152" r="30" fill="#ffcf6e" opacity=".30"/>
   <rect x="121" y="136" width="26" height="34" rx="5" fill="#2a1c08" stroke="#ffd98a" stroke-width="2"/>
   <circle cx="134" cy="153" r="8" fill="#fff3c4"/><circle cx="134" cy="153" r="15" fill="#ffb52e" opacity=".55"/>
   <path d="M58 206 Q80 196 102 206 L106 216 Q80 224 54 216Z" fill="#0a2e40"/></g></svg>`;
}

// Enemy silhouettes: one original shape-language per kind of the Hollowing.
const BODY = {
 gullwraith:`<path d="M110 150 Q60 60 8 66 Q52 96 62 128 Q40 118 22 126 Q58 152 86 158 L96 196 L104 168 L118 198 L124 160 Q168 150 198 120 Q176 116 156 130 Q170 94 214 64 Q158 58 112 148Z" fill="#bfe0ea"/>
   <circle cx="110" cy="140" r="17" fill="#e6f4f8"/><path d="M124 142 L152 150 L124 156Z" fill="#f5a623"/>
   <circle cx="114" cy="136" r="4" fill="#0a1c28"/><path d="M70 120 Q110 96 152 118" stroke="#7fb6c9" stroke-width="5" fill="none"/>`,
 drowned:`<path d="M110 44 Q78 44 76 84 L70 196 Q110 212 150 196 L144 84 Q142 44 110 44Z" fill="#2e5a66"/>
   <circle cx="110" cy="66" r="24" fill="#7fae9d"/><path d="M84 58 Q110 34 136 58 L140 44 Q110 22 80 44Z" fill="#173c46"/>
   <circle cx="100" cy="64" r="4.5" fill="#eafff2"/><circle cx="120" cy="64" r="4.5" fill="#eafff2"/>
   <path d="M96 84 Q110 76 124 84" stroke="#0d2b33" stroke-width="4" fill="none"/>
   <path d="M74 104 Q40 130 44 168 M146 104 Q180 130 176 168" stroke="#2e5a66" stroke-width="17" fill="none" stroke-linecap="round"/>
   <circle cx="92" cy="140" r="7" fill="#c9b98a"/><circle cx="126" cy="162" r="6" fill="#c9b98a"/><circle cx="108" cy="118" r="5" fill="#8fd0c2"/>`,
 moth:`<ellipse cx="62" cy="104" rx="56" ry="34" fill="#cbb7e8" transform="rotate(-24 62 104)"/>
   <ellipse cx="158" cy="104" rx="56" ry="34" fill="#b79fdd" transform="rotate(24 158 104)"/>
   <ellipse cx="70" cy="146" rx="40" ry="24" fill="#a98fd0" transform="rotate(18 70 146)"/>
   <ellipse cx="150" cy="146" rx="40" ry="24" fill="#9a7fc4" transform="rotate(-18 150 146)"/>
   <ellipse cx="110" cy="122" rx="19" ry="52" fill="#4a3566"/><circle cx="110" cy="66" r="17" fill="#5d4480"/>
   <circle cx="102" cy="62" r="5" fill="#ffd98a"/><circle cx="118" cy="62" r="5" fill="#ffd98a"/>
   <path d="M100 52 Q82 26 62 24 M120 52 Q138 26 158 24" stroke="#4a3566" stroke-width="4" fill="none"/>
   <circle cx="58" cy="98" r="11" fill="#ffd98a" opacity=".8"/><circle cx="162" cy="98" r="11" fill="#ffd98a" opacity=".8"/>`,
 eel:`<path d="M30 176 Q70 96 118 128 Q162 156 150 96 Q142 54 182 44" stroke="#3fa8a0" stroke-width="30" fill="none" stroke-linecap="round"/>
   <path d="M30 176 Q70 96 118 128 Q162 156 150 96 Q142 54 182 44" stroke="#8fe0d4" stroke-width="9" fill="none" stroke-linecap="round" opacity=".7"/>
   <circle cx="186" cy="42" r="19" fill="#3fa8a0"/><circle cx="192" cy="38" r="4.5" fill="#eafffb"/>
   <path d="M196 50 L216 56 L195 62Z" fill="#dff7f2"/>
   <circle cx="66" cy="132" r="5" fill="#ffd98a"/><circle cx="112" cy="128" r="5" fill="#ffd98a"/><circle cx="146" cy="104" r="5" fill="#ffd98a"/>`,
 bellghost:`<path d="M110 30 Q66 44 62 110 L52 168 Q110 190 168 168 L158 110 Q154 44 110 30Z" fill="#8a6a34"/>
   <path d="M110 30 Q66 44 62 110 L58 146 Q110 164 162 146 L158 110 Q154 44 110 30Z" fill="#c49a4a"/>
   <rect x="96" y="12" width="28" height="22" rx="8" fill="#6d5226"/>
   <circle cx="92" cy="104" r="8" fill="#1c1206"/><circle cx="128" cy="104" r="8" fill="#1c1206"/>
   <ellipse cx="110" cy="136" rx="13" ry="17" fill="#1c1206"/>
   <path d="M62 168 Q110 188 158 168" stroke="#ffd98a" stroke-width="5" fill="none"/>
   <circle cx="110" cy="182" r="11" fill="#5d4480"/>`,
 squid:`<path d="M110 22 Q66 34 64 92 Q64 128 84 140 L80 196 Q92 178 100 196 Q108 176 116 196 Q124 178 136 196 L132 140 Q156 126 156 92 Q154 34 110 22Z" fill="#7a3a6b"/>
   <path d="M110 22 Q66 34 64 92 Q64 118 78 134 Q110 118 142 134 Q156 118 156 92 Q154 34 110 22Z" fill="#9c4f8a"/>
   <circle cx="90" cy="96" r="10" fill="#fff"/><circle cx="130" cy="96" r="10" fill="#fff"/>
   <circle cx="90" cy="98" r="5" fill="#14081c"/><circle cx="130" cy="98" r="5" fill="#14081c"/>
   <circle cx="84" cy="58" r="6" fill="#e8a8d8"/><circle cx="134" cy="48" r="5" fill="#e8a8d8"/><circle cx="110" cy="74" r="4" fill="#e8a8d8"/>`,
 mask:`<path d="M110 24 Q62 24 60 92 Q62 160 110 198 Q158 160 160 92 Q158 24 110 24Z" fill="#f2ead8"/>
   <path d="M110 24 Q62 24 60 92 Q62 160 110 198 Q90 110 92 30Z" fill="#ddd0b4"/>
   <ellipse cx="86" cy="86" rx="11" ry="15" fill="#14100a"/><ellipse cx="134" cy="86" rx="11" ry="15" fill="#14100a"/>
   <circle cx="86" cy="84" r="3.5" fill="#ff5a4a"/><circle cx="134" cy="84" r="3.5" fill="#ff5a4a"/>
   <path d="M74 132 Q110 168 146 132 Q110 146 74 132Z" fill="#8a1f2d"/>
   <path d="M70 48 Q110 30 150 48" stroke="#c49a4a" stroke-width="6" fill="none"/>
   <circle cx="110" cy="40" r="7" fill="#c49a4a"/>`,
 crab:`<ellipse cx="110" cy="132" rx="72" ry="48" fill="#a83a2e"/>
   <path d="M44 116 Q110 76 176 116 Q110 96 44 116Z" fill="#c9503f"/>
   <circle cx="88" cy="96" r="13" fill="#f2ead8"/><circle cx="132" cy="96" r="13" fill="#f2ead8"/>
   <circle cx="88" cy="98" r="6" fill="#140c08"/><circle cx="132" cy="98" r="6" fill="#140c08"/>
   <path d="M40 128 Q4 108 12 70 Q40 62 52 92 Q58 116 40 128Z" fill="#c9503f"/>
   <path d="M180 128 Q216 108 208 70 Q180 62 168 92 Q162 116 180 128Z" fill="#c9503f"/>
   <path d="M52 168 L22 198 M76 178 L58 206 M168 168 L198 198 M144 178 L162 206" stroke="#8a2c22" stroke-width="11" stroke-linecap="round"/>
   <path d="M76 140 Q110 156 144 140" stroke="#5d1a12" stroke-width="5" fill="none"/>`,
 widow:`<path d="M110 36 Q74 44 70 96 L58 204 Q110 220 162 204 L150 96 Q146 44 110 36Z" fill="#1d2436"/>
   <path d="M110 36 Q74 44 70 96 L66 150 Q110 164 154 150 L150 96 Q146 44 110 36Z" fill="#2c3852"/>
   <circle cx="110" cy="66" r="22" fill="#d8dee8"/>
   <path d="M86 58 Q110 30 134 58 Q132 84 124 96 Q110 84 96 96 Q88 84 86 58Z" fill="#11182a" opacity=".82"/>
   <circle cx="101" cy="66" r="3.6" fill="#9fd4ff"/><circle cx="119" cy="66" r="3.6" fill="#9fd4ff"/>
   <path d="M72 116 Q40 142 48 176 M148 116 Q180 142 172 176" stroke="#1d2436" stroke-width="14" fill="none" stroke-linecap="round"/>
   <circle cx="110" cy="128" r="8" fill="#9fd4ff" opacity=".9"/>`,
 shade:`<path d="M110 30 Q72 40 68 92 L60 204 Q110 218 160 204 L152 92 Q148 40 110 30Z" fill="#0e2a3a" opacity=".94"/>
   <circle cx="110" cy="58" r="21" fill="#bfe0ea" opacity=".9"/>
   <path d="M88 54 Q110 26 132 54 Q130 76 122 86 Q110 76 98 86 Q90 76 88 54Z" fill="#e8f4f8" opacity=".85"/>
   <circle cx="102" cy="58" r="3.4" fill="#06202e"/><circle cx="118" cy="58" r="3.4" fill="#06202e"/>
   <path d="M70 104 Q42 128 48 158 M150 104 Q178 122 174 148" stroke="#0e2a3a" stroke-width="15" fill="none" stroke-linecap="round"/>
   <rect x="162" y="142" width="24" height="32" rx="5" fill="#101820" stroke="#5d7d8f" stroke-width="2"/>
   <circle cx="174" cy="158" r="6" fill="#3d5a6b"/>`,
 leviathan:`<path d="M14 138 Q40 66 118 58 Q196 52 210 112 Q218 152 176 172 Q96 206 40 178 Q8 162 14 138Z" fill="#1d4a5e"/>
   <path d="M14 138 Q40 66 118 58 Q196 52 210 112 Q150 92 84 104 Q36 112 14 138Z" fill="#2a647e"/>
   <path d="M196 96 L226 62 L224 118 L238 148 L200 140Z" fill="#2a647e"/>
   <circle cx="58" cy="112" r="9" fill="#ffd98a"/><circle cx="58" cy="112" r="4" fill="#140c08"/>
   <path d="M22 146 Q70 168 130 158" stroke="#0a2e40" stroke-width="6" fill="none"/>
   <path d="M44 154 l8 16 l8-14 M76 160 l8 16 l8-14 M108 160 l8 15 l8-13" fill="#e8dcc0"/>
   <circle cx="120" cy="84" r="6" fill="#8fd0c2"/><circle cx="152" cy="76" r="5" fill="#8fd0c2"/><circle cx="92" cy="74" r="4" fill="#8fd0c2"/>
   <path d="M96 168 Q110 196 138 200 Q122 176 110 164Z" fill="#2a647e"/>`,
 choir:`<g opacity=".95">
   <path d="M62 70 Q38 78 36 118 L30 200 Q62 212 94 200 L88 118 Q86 78 62 70Z" fill="#274b5e"/>
   <circle cx="62" cy="88" r="16" fill="#cfe4ec"/><ellipse cx="62" cy="98" rx="6" ry="9" fill="#0a2432"/>
   <path d="M158 70 Q134 78 132 118 L126 200 Q158 212 190 200 L184 118 Q182 78 158 70Z" fill="#274b5e"/>
   <circle cx="158" cy="88" r="16" fill="#cfe4ec"/><ellipse cx="158" cy="98" rx="6" ry="9" fill="#0a2432"/>
   <path d="M110 40 Q80 50 78 100 L70 206 Q110 220 150 206 L142 100 Q140 50 110 40Z" fill="#35647e"/>
   <circle cx="110" cy="64" r="20" fill="#e6f4f8"/><ellipse cx="110" cy="76" rx="7" ry="11" fill="#0a2432"/>
   <circle cx="101" cy="58" r="3" fill="#06202e"/><circle cx="119" cy="58" r="3" fill="#06202e"/></g>`,
 heartdark:`<path d="M110 196 Q34 138 30 84 Q28 36 74 32 Q102 30 110 58 Q118 30 146 32 Q192 36 190 84 Q186 138 110 196Z" fill="#2a0a1e"/>
   <path d="M110 196 Q34 138 30 84 Q28 36 74 32 Q102 30 110 58 Q104 120 110 196Z" fill="#4a1230"/>
   <path d="M110 58 Q96 20 70 8 M110 58 Q112 16 132 4 M110 58 Q128 24 156 16" stroke="#6d1a44" stroke-width="13" fill="none" stroke-linecap="round"/>
   <circle cx="84" cy="92" r="11" fill="#ff5a6b"/><circle cx="84" cy="92" r="5" fill="#fff0f2"/>
   <circle cx="140" cy="92" r="11" fill="#ff5a6b"/><circle cx="140" cy="92" r="5" fill="#fff0f2"/>
   <path d="M66 140 Q110 168 154 140" stroke="#ff8a96" stroke-width="6" fill="none"/>
   <path d="M52 70 Q70 108 62 150 M168 70 Q150 108 158 150" stroke="#ff5a6b" stroke-width="4" fill="none" opacity=".65"/>`,
};

export function enemySVG(kind, scale = 1) {
  const body = BODY[kind] || BODY.drowned;
  const w = Math.round(220 * scale), h = Math.round(220 * scale);
  return `<svg viewBox="0 0 220 220" width="${w}" height="${h}" aria-hidden="true">
   <ellipse cx="110" cy="206" rx="76" ry="12" fill="rgba(0,10,16,.55)"/>${body}</svg>`;
}

export const NODE_ICON = {battle:'⚔️',elite:'💀',event:'❓',rest:'🔥',shop:'🪙',boss:'🫀',start:'🗼'};
export const NODE_LABEL = {battle:'Flooded Room',elite:'Elite — the Hollowing',event:'Strange Room',rest:'Lamp Room (Rest)',shop:'Smuggler’s Cache',boss:'Heart of the Dark',start:'The Lighthouse'};
