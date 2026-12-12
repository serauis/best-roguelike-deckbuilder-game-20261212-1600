// cards.js — the keeper's memories. Every card is a moment of a life; burning
// one (exhaust) turns it to ash that feeds the Light. 36 distinct cards.
// fx keys: dmg hits block draw energy fray dim kindle flare heal aoe exhaust
//          light thorns retain dmgPerAsh blockPerDraw gold maxhp cleanse

export const CARDS = [
 // ---- starter memories ----
 {id:'ember',name:'Ember Strike',cost:1,type:'attack',rarity:'starter',art:'flame',
  txt:'Deal <b>6</b> damage.',fx:{dmg:6},upTxt:'Deal <b>9</b> damage.',upFx:{dmg:9}},
 {id:'ward',name:'Salt Ward',cost:1,type:'skill',rarity:'starter',art:'shield',
  txt:'Gain <b>5</b> Block.',fx:{block:5},upTxt:'Gain <b>8</b> Block.',upFx:{block:8}},
 {id:'lantern',name:'Lantern Swing',cost:2,type:'attack',rarity:'starter',art:'lantern',
  txt:'Deal <b>11</b> damage. Apply <b>1 Frayed</b>.',fx:{dmg:11,fray:1},
  upTxt:'Deal <b>15</b> damage. Apply <b>2 Frayed</b>.',upFx:{dmg:15,fray:2}},
 {id:'breath',name:'Held Breath',cost:0,type:'skill',rarity:'starter',art:'wave',
  txt:'Gain <b>3</b> Block. Draw <b>1</b>.',fx:{block:3,draw:1},
  upTxt:'Gain <b>5</b> Block. Draw <b>1</b>.',upFx:{block:5,draw:1}},

 // ---- common ----
 {id:'gull',name:'Gull’s Cry',cost:0,type:'attack',rarity:'common',art:'gull',
  txt:'Deal <b>4</b> damage.',fx:{dmg:4},upTxt:'Deal <b>7</b> damage.',upFx:{dmg:7}},
 {id:'rope',name:'Tarred Rope',cost:1,type:'skill',rarity:'common',art:'rope',
  txt:'Apply <b>2 Dimmed</b> and <b>1 Frayed</b>.',fx:{dim:2,fray:1},
  upTxt:'Apply <b>3 Dimmed</b> and <b>2 Frayed</b>.',upFx:{dim:3,fray:2}},
 {id:'oil',name:'Lamp Oil',cost:1,type:'skill',rarity:'common',art:'oil',
  txt:'Apply <b>4 Kindle</b>.',fx:{kindle:4},upTxt:'Apply <b>7 Kindle</b>.',upFx:{kindle:7}},
 {id:'net',name:'Mending Net',cost:1,type:'skill',rarity:'common',art:'net',
  txt:'Gain <b>7</b> Block.',fx:{block:7},upTxt:'Gain <b>10</b> Block.',upFx:{block:10}},
 {id:'hook',name:'Boat Hook',cost:1,type:'attack',rarity:'common',art:'hook',
  txt:'Deal <b>7</b> damage. Draw <b>1</b>.',fx:{dmg:7,draw:1},
  upTxt:'Deal <b>10</b> damage. Draw <b>1</b>.',upFx:{dmg:10,draw:1}},
 {id:'tide',name:'Turning Tide',cost:1,type:'attack',rarity:'common',art:'wave',
  txt:'Deal <b>5</b> damage to <b>ALL</b> enemies.',fx:{dmg:5,aoe:true},
  upTxt:'Deal <b>8</b> damage to <b>ALL</b> enemies.',upFx:{dmg:8,aoe:true}},
 {id:'letter',name:'Unsent Letter',cost:0,type:'skill',rarity:'common',art:'letter',
  txt:'Draw <b>2</b>. <b>Burn</b> this memory.',fx:{draw:2,exhaust:true},
  upTxt:'Draw <b>3</b>. <b>Burn</b> this memory.',upFx:{draw:3,exhaust:true}},
 {id:'tea',name:'Bitter Tea',cost:1,type:'skill',rarity:'common',art:'tea',
  txt:'Heal <b>4</b>. Gain <b>4</b> Block.',fx:{heal:4,block:4},
  upTxt:'Heal <b>7</b>. Gain <b>6</b> Block.',upFx:{heal:7,block:6}},
 {id:'match',name:'Last Match',cost:0,type:'attack',rarity:'common',art:'match',
  txt:'Deal <b>9</b> damage. <b>Burn</b> this memory.',fx:{dmg:9,exhaust:true},
  upTxt:'Deal <b>14</b> damage. <b>Burn</b> this memory.',upFx:{dmg:14,exhaust:true}},
 {id:'shutter',name:'Iron Shutter',cost:2,type:'skill',rarity:'common',art:'shutter',
  txt:'Gain <b>13</b> Block.',fx:{block:13},upTxt:'Gain <b>18</b> Block.',upFx:{block:18}},
 {id:'waltz',name:'Widow’s Waltz',cost:1,type:'attack',rarity:'common',art:'dance',
  txt:'Deal <b>3</b> damage <b>twice</b>.',fx:{dmg:3,hits:2},
  upTxt:'Deal <b>4</b> damage <b>twice</b>.',upFx:{dmg:4,hits:2}},
 {id:'chart',name:'Tide Chart',cost:1,type:'skill',rarity:'common',art:'chart',
  txt:'Draw <b>2</b>.',fx:{draw:2},upTxt:'Draw <b>2</b>. Gain <b>1</b> Energy.',upFx:{draw:2,energy:1}},

 // ---- uncommon ----
 {id:'flareup',name:'Flare Up',cost:1,type:'power',rarity:'uncommon',art:'flare',
  txt:'Gain <b>2 Flare</b> (attacks deal +2).',fx:{flare:2},
  upTxt:'Gain <b>3 Flare</b>.',upFx:{flare:3}},
 {id:'bell',name:'Fog Bell',cost:1,type:'skill',rarity:'uncommon',art:'bell',
  txt:'<b>ALL</b> enemies gain <b>2 Dimmed</b>. Gain <b>5</b> Block.',fx:{dim:2,aoe:true,block:5},
  upTxt:'<b>ALL</b> enemies gain <b>3 Dimmed</b>. Gain <b>8</b> Block.',upFx:{dim:3,aoe:true,block:8}},
 {id:'harpoon',name:'Harpoon of Dawn',cost:2,type:'attack',rarity:'uncommon',art:'harpoon',
  txt:'Deal <b>14</b> damage. Apply <b>3 Frayed</b>.',fx:{dmg:14,fray:3},
  upTxt:'Deal <b>19</b> damage. Apply <b>4 Frayed</b>.',upFx:{dmg:19,fray:4}},
 {id:'pyre',name:'Memory Pyre',cost:1,type:'attack',rarity:'uncommon',art:'pyre',
  txt:'Deal <b>4</b> damage, <b>+2</b> per ash in your ash pile.',fx:{dmg:4,dmgPerAsh:2},
  upTxt:'Deal <b>6</b> damage, <b>+3</b> per ash.',upFx:{dmg:6,dmgPerAsh:3}},
 {id:'second',name:'Second Wind',cost:0,type:'skill',rarity:'uncommon',art:'wind',
  txt:'Gain <b>2</b> Energy. <b>Burn</b> this memory.',fx:{energy:2,exhaust:true},
  upTxt:'Gain <b>2</b> Energy. Draw <b>1</b>. <b>Burn</b>.',upFx:{energy:2,draw:1,exhaust:true}},
 {id:'glass',name:'Fresnel Glass',cost:1,type:'power',rarity:'uncommon',art:'lens',
  txt:'At the start of your turn, gain <b>4</b> Block.',fx:{turnBlock:4},
  upTxt:'At the start of your turn, gain <b>6</b> Block.',upFx:{turnBlock:6}},
 {id:'kindleall',name:'Scatter Sparks',cost:1,type:'skill',rarity:'uncommon',art:'sparks',
  txt:'Apply <b>3 Kindle</b> to <b>ALL</b> enemies.',fx:{kindle:3,aoe:true},
  upTxt:'Apply <b>5 Kindle</b> to <b>ALL</b> enemies.',upFx:{kindle:5,aoe:true}},
 {id:'anchor',name:'Dropped Anchor',cost:2,type:'attack',rarity:'uncommon',art:'anchor',
  txt:'Deal <b>10</b> damage to <b>ALL</b>. Gain <b>6</b> Block.',fx:{dmg:10,aoe:true,block:6},
  upTxt:'Deal <b>14</b> damage to <b>ALL</b>. Gain <b>9</b> Block.',upFx:{dmg:14,aoe:true,block:9}},
 {id:'song',name:'Her Song',cost:1,type:'skill',rarity:'uncommon',art:'song',
  txt:'Heal <b>6</b>. Draw <b>1</b>. <b>Burn</b> this memory.',fx:{heal:6,draw:1,exhaust:true},
  upTxt:'Heal <b>10</b>. Draw <b>2</b>. <b>Burn</b>.',upFx:{heal:10,draw:2,exhaust:true}},
 {id:'brine',name:'Brine Shield',cost:1,type:'skill',rarity:'uncommon',art:'brine',
  txt:'Gain <b>6</b> Block and <b>3 Thorns</b> this turn.',fx:{block:6,thorns:3},
  upTxt:'Gain <b>9</b> Block and <b>5 Thorns</b>.',upFx:{block:9,thorns:5}},
 {id:'undertow',name:'Undertow',cost:1,type:'attack',rarity:'uncommon',art:'undertow',
  txt:'Deal <b>8</b> damage. Gain <b>1</b> Energy if it dies.',fx:{dmg:8,energyOnKill:1},
  upTxt:'Deal <b>12</b> damage. Gain <b>1</b> Energy if it dies.',upFx:{dmg:12,energyOnKill:1}},
 {id:'vigil',name:'Night Vigil',cost:2,type:'power',rarity:'uncommon',art:'vigil',
  txt:'Draw <b>1</b> extra card each turn.',fx:{turnDraw:1},
  upTxt:'Draw <b>1</b> extra card each turn. Gain <b>6</b> Block now.',upFx:{turnDraw:1,block:6}},

 // ---- rare ----
 {id:'sunrise',name:'Remembered Sunrise',cost:3,type:'attack',rarity:'rare',art:'sunrise',
  txt:'Deal <b>16</b> damage to <b>ALL</b>. Apply <b>2 Frayed</b> to all.',fx:{dmg:16,aoe:true,fray:2},
  upTxt:'Deal <b>22</b> damage to <b>ALL</b>. Apply <b>3 Frayed</b> to all.',upFx:{dmg:22,aoe:true,fray:3}},
 {id:'heart',name:'Heart of the Lamp',cost:2,type:'power',rarity:'rare',art:'heart',
  txt:'Gain <b>1</b> Energy each turn.',fx:{turnEnergy:1},
  upTxt:'Gain <b>1</b> Energy each turn. Heal <b>8</b> now.',upFx:{turnEnergy:1,heal:8}},
 {id:'ashes',name:'Ashes to Ashes',cost:1,type:'attack',rarity:'rare',art:'ashes',
  txt:'Deal <b>5</b> damage <b>3 times</b>. <b>Burn</b> this memory.',fx:{dmg:5,hits:3,exhaust:true},
  upTxt:'Deal <b>7</b> damage <b>3 times</b>. <b>Burn</b>.',upFx:{dmg:7,hits:3,exhaust:true}},
 {id:'beacon',name:'Beacon Unbroken',cost:2,type:'skill',rarity:'rare',art:'beacon',
  txt:'Gain <b>16</b> Block. Your Block no longer fades this combat.',fx:{block:16,retain:true},
  upTxt:'Gain <b>22</b> Block. Block no longer fades.',upFx:{block:22,retain:true}},
 {id:'wildfire',name:'Wildfire Heart',cost:2,type:'power',rarity:'rare',art:'wildfire',
  txt:'Kindle on enemies deals <b>double</b> damage.',fx:{doubleKindle:true},
  upTxt:'Kindle deals <b>double</b>. Apply <b>4 Kindle</b> to ALL.',upFx:{doubleKindle:true,kindle:4,aoe:true}},
 {id:'firstlight',name:'First Light',cost:0,type:'skill',rarity:'rare',art:'firstlight',
  txt:'Gain <b>2</b> Energy. Draw <b>2</b>. <b>Burn</b> this memory.',fx:{energy:2,draw:2,exhaust:true},
  upTxt:'Gain <b>3</b> Energy. Draw <b>2</b>. <b>Burn</b>.',upFx:{energy:3,draw:2,exhaust:true}},
 {id:'storm',name:'Storm Lantern',cost:3,type:'attack',rarity:'rare',art:'storm',
  txt:'Deal <b>9</b> damage <b>twice</b> to <b>ALL</b> enemies.',fx:{dmg:9,hits:2,aoe:true},
  upTxt:'Deal <b>12</b> damage <b>twice</b> to <b>ALL</b>.',upFx:{dmg:12,hits:2,aoe:true}},
 {id:'vow',name:'The Keeper’s Vow',cost:1,type:'power',rarity:'rare',art:'vow',
  txt:'Whenever a memory burns, gain <b>4</b> Block and <b>1 Light</b>.',fx:{ashWard:4},
  upTxt:'Whenever a memory burns, gain <b>6</b> Block and <b>1 Light</b>.',upFx:{ashWard:6}},

 // ---- curses (the Hollowing gives these back) ----
 {id:'damp',name:'Damp Rot',cost:1,type:'curse',rarity:'curse',art:'rot',
  txt:'<b>Unplayable.</b> The dark seeps in. (Burn it with fire, if you can.)',fx:{unplayable:true},
  upTxt:'<b>Unplayable.</b>',upFx:{unplayable:true}},
 {id:'forget',name:'Forgetting',cost:0,type:'curse',rarity:'curse',art:'forget',
  txt:'<b>Burn</b> this memory. Lose <b>2</b> HP. Whose face was that?',fx:{exhaust:true,selfDmg:2},
  upTxt:'<b>Burn</b>. Lose <b>2</b> HP.',upFx:{exhaust:true,selfDmg:2}},
];

export const cardById = id => CARDS.find(c => c.id === id);
export const STARTER_DECK = ['ember','ember','ember','ember','ward','ward','ward','ward','lantern','breath'];
export const REWARD_POOL = CARDS.filter(c => ['common','uncommon','rare'].includes(c.rarity));
export function cardNeedsTarget(card) {
  const fx = card.fx;
  return !fx.aoe && (fx.dmg || fx.fray || fx.dim || fx.kindle) && !fx.unplayable;
}
export function cardText(inst) {
  const c = cardById(inst.id);
  return inst.up ? c.upTxt : c.txt;
}
export function cardFx(inst) {
  const c = cardById(inst.id);
  return inst.up ? c.upFx : c.fx;
}
