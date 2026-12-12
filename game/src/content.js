// content.js — the Hollowing, relics, tonics and flooded-room events.
// Enemy moves: {k:'atk'|'def'|'buff'|'debuff'|'curse'|'heal', v, hits, label}

export const ENEMIES = {
 gullwraith:{name:'Gull-Wraith',hp:[26,32],art:'gullwraith',scale:.92,
  moves:[{k:'atk',v:6,label:'Screeching Dive'},{k:'atk',v:4,hits:2,label:'Talon Rake'},{k:'debuff',v:1,label:'Cold Shriek'}]},
 drowned:{name:'Drowned Sailor',hp:[34,42],art:'drowned',scale:1,
  moves:[{k:'atk',v:8,label:'Waterlogged Fists'},{k:'def',v:8,label:'Barnacle Shell'},{k:'atk',v:11,label:'Anchor Drag'}]},
 moth:{name:'Lamp Moth',hp:[22,28],art:'moth',scale:.9,
  moves:[{k:'atk',v:5,label:'Dust Wings'},{k:'buff',v:2,label:'Drinks the Light'},{k:'atk',v:7,label:'Frenzied Flutter'}]},
 eel:{name:'Glass Eel',hp:[30,38],art:'eel',scale:1,
  moves:[{k:'atk',v:3,hits:3,label:'Coiling Bites'},{k:'atk',v:9,label:'Static Lunge'},{k:'debuff',v:1,label:'Numbing Slime'}]},
 bellghost:{name:'Bell Ghost',hp:[40,48],art:'bellghost',scale:1.02,
  moves:[{k:'atk',v:10,label:'Tolling Slam'},{k:'curse',v:1,label:'It Knows Your Name'},{k:'def',v:12,label:'Bronze Silence'}]},
 squid:{name:'Ink Squid',hp:[36,44],art:'squid',scale:1,
  moves:[{k:'debuff',v:2,label:'Ink Cloud'},{k:'atk',v:12,label:'Beak Snap'},{k:'atk',v:6,hits:2,label:'Tentacle Lash'}]},
 mask:{name:'Porcelain Mask',hp:[32,40],art:'mask',scale:.95,
  moves:[{k:'atk',v:9,label:'Smiling Cut'},{k:'buff',v:3,label:'A Wider Smile'},{k:'atk',v:6,hits:2,label:'Twin Grins'}]},
 crab:{name:'Wreck Crab',hp:[48,58],art:'crab',scale:1.05,
  moves:[{k:'def',v:14,label:'Hull Plate'},{k:'atk',v:13,label:'Crushing Claw'},{k:'atk',v:8,label:'Scuttle Jab'}]},
 widow:{name:'The Tide Widow',hp:[44,52],art:'widow',scale:1,
  moves:[{k:'curse',v:1,label:'A Memory, Taken'},{k:'atk',v:11,label:'Veil of Hooks'},{k:'heal',v:10,label:'Drinks the Tide'}]},
 keeperShade:{name:'Shade of the First Keeper',hp:[52,62],art:'shade',scale:1.05,
  moves:[{k:'atk',v:12,label:'His Old Lantern'},{k:'debuff',v:2,label:'“Let It Go Out”'},{k:'atk',v:7,hits:2,label:'Familiar Hands'}]},
 // elites
 leviathan:{name:'ELITE — Lantern Leviathan',hp:[88,100],art:'leviathan',scale:1.28,elite:true,
  moves:[{k:'atk',v:16,label:'Swallows the Beam'},{k:'def',v:18,label:'Whalebone Dark'},{k:'atk',v:9,hits:2,label:'Tail of Wrecks'},{k:'buff',v:3,label:'Grows Hungrier'}]},
 choir:{name:'ELITE — Choir of the Drowned',hp:[76,88],art:'choir',scale:1.22,elite:true,
  moves:[{k:'curse',v:1,label:'They Sing Your Name'},{k:'atk',v:8,hits:3,label:'A Hundred Hands'},{k:'heal',v:14,label:'The Verse Repeats'},{k:'atk',v:18,label:'Final Chorus'}]},
 // boss
 heart:{name:'THE HEART OF THE DARK',hp:[185,185],art:'heartdark',scale:1.5,boss:true,
  moves:[{k:'atk',v:15,label:'It Beats, Once'},{k:'debuff',v:2,label:'Every Light You Loved'},{k:'atk',v:9,hits:3,label:'It Beats, Thrice'},{k:'def',v:24,label:'A Wall of Night'},{k:'curse',v:1,label:'Forget Her Face'},{k:'buff',v:3,label:'The Dark Deepens'}]},
};

export const ENCOUNTERS = {
 early:[['gullwraith'],['drowned'],['moth','moth'],['gullwraith','moth']],
 mid:[['eel','gullwraith'],['bellghost'],['squid','moth'],['mask','eel'],['crab'],['widow','gullwraith']],
 late:[['keeperShade'],['crab','squid'],['widow','mask'],['bellghost','eel'],['keeperShade','moth']],
 elite:[['leviathan'],['choir']],
 boss:[['heart']],
};

export const RELICS = [
 {id:'brasskey',icon:'🗝️',name:'Brass Key',txt:'Start each combat with 8 Block.'},
 {id:'wick',icon:'🕯️',name:'Everlasting Wick',txt:'+1 Energy on your first turn.'},
 {id:'compass',icon:'🧭',name:'Drowned Compass',txt:'Draw 1 extra card on turn 1.'},
 {id:'pearl',icon:'🦪',name:'Widow’s Pearl',txt:'Heal 6 HP after every combat.'},
 {id:'oilcan',icon:'🛢️',name:'Oil Can',txt:'Your Kindle deals +1 damage.'},
 {id:'mirror',icon:'🪞',name:'Salt Mirror',txt:'Start combat: ALL enemies gain 1 Frayed.'},
 {id:'anchorchain',icon:'⚓',name:'Anchor Chain',txt:'Gain 3 Thorns every turn.'},
 {id:'photograph',icon:'🖼️',name:'Her Photograph',txt:'Whenever a memory burns, heal 1 HP.'},
 {id:'seaglass',icon:'🔷',name:'Sea Glass',txt:'+15 Max HP.'},
 {id:'tidebell',icon:'🔔',name:'Tide Bell',txt:'The Light needs only 4 ash to burst.'},
 {id:'coinpurse',icon:'👛',name:'Smuggler’s Purse',txt:'Gain 25% more gold.'},
 {id:'secondlamp',icon:'🏮',name:'Second Lamp',txt:'+1 Energy every turn. The dark notices you: enemies +2 Flare.'},
 {id:'cat',icon:'🐈',name:'Lighthouse Cat',txt:'She watches. Enemies deal 1 less damage.'},
 {id:'logbook',icon:'📖',name:'Keeper’s Logbook',txt:'Card rewards offer 4 memories instead of 3.'},
];

export const TONICS = [
 {id:'embertonic',icon:'🧪',name:'Ember Tonic',txt:'Deal 14 damage to a random enemy.',price:42},
 {id:'salt',icon:'🧂',name:'Salt Draught',txt:'Gain 14 Block.',price:38},
 {id:'honey',icon:'🍯',name:'Wild Honey',txt:'Heal 12 HP.',price:45},
 {id:'stormwater',icon:'⚡',name:'Stormwater',txt:'Gain 2 Energy and draw 2.',price:50},
];

export const EVENTS = [
 {id:'shrine',icon:'🕯️',title:'A Shrine of Small Flames',
  text:'Candles gutter in a flooded alcove, each labelled with a name in your handwriting. You do not remember writing them. One candle is still unlit. It has her name on it.',
  choices:[
   {label:'Light it for her',sub:'Heal 14 HP. The flame leans toward you, grateful.',fx:{heal:14}},
   {label:'Take the wax',sub:'Gain a relic. The alcove feels colder behind you.',fx:{relic:true}},
   {label:'Walk past',sub:'Some doors stay shut. Gain 40 gold from the offering bowl.',fx:{gold:40}}]},
 {id:'mirrorpool',icon:'🪞',title:'The Mirror Pool',
  text:'The water is perfectly still, and the keeper looking up at you is twenty years younger. She mouths: trade. One memory, sharpened. Or one memory, gone.',
  choices:[
   {label:'Sharpen a memory',sub:'Upgrade a random card.',fx:{upgradeRandom:true}},
   {label:'Let one go',sub:'Remove a random card from your deck. It hurts less than expected.',fx:{removeRandom:true}},
   {label:'Break the surface',sub:'Lose 6 HP. Gain a rare memory.',fx:{selfDmg:6,rareCard:true}}]},
 {id:'cat',icon:'🐈',title:'The Lighthouse Cat',
  text:'She is dry, impossibly, and sitting on a chest that was not here yesterday. She looks at the chest. She looks at you. Cats have always run this lighthouse, really.',
  choices:[
   {label:'Open the chest',sub:'Gain 75 gold and a tonic.',fx:{gold:75,tonic:true}},
   {label:'Pet the cat',sub:'Heal 10 HP. She allows it. This time.',fx:{heal:10}},
   {label:'Follow her',sub:'She leads you to a shortcut. Gain a relic.',fx:{relic:true}}]},
 {id:'letterroom',icon:'✉️',title:'The Room of Unsent Letters',
  text:'A thousand letters float in black water, all addressed to the mainland, none ever sent. One is addressed to you. The ink is fresh.',
  choices:[
   {label:'Read it',sub:'Gain a rare memory. Lose 4 HP to what it says.',fx:{rareCard:true,selfDmg:4}},
   {label:'Burn them all',sub:'Gain 3 Light-ash in your next combat… and 50 gold in melted seals.',fx:{gold:50,ashNext:3}},
   {label:'Leave them floating',sub:'Heal 8 HP. Not every letter needs opening.',fx:{heal:8}}]},
 {id:'gambler',icon:'🎲',title:'The Drowned Gambler',
  text:'“One roll, keeper. Your light against my hoard.” His dice are knucklebones. His smile has too many teeth, but the hoard behind him glitters honestly.',
  choices:[
   {label:'Roll the bones',sub:'50%: gain 120 gold. 50%: lose 12 HP.',fx:{gamble:true}},
   {label:'Buy his tonic',sub:'Pay 30 gold, gain a tonic.',fx:{payGold:30,tonic:true}},
   {label:'Refuse politely',sub:'He shrugs and sinks. Nothing happens.',fx:{}}]},
 {id:'garden',icon:'🌿',title:'The Sunken Garden',
  text:'Kelp grows in the shape of a garden you once kept on the gallery deck. Something bright moves between the fronds — fruit, or bait.',
  choices:[
   {label:'Eat the bright fruit',sub:'+6 Max HP and heal 6.',fx:{maxhp:6,heal:6}},
   {label:'Gather herbs',sub:'Gain 2 tonics.',fx:{tonic:2}},
   {label:'Rest among the kelp',sub:'Heal 16 HP.',fx:{heal:16}}]},
];
