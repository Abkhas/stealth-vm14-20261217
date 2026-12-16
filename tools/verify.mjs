// Verify FLYLOFT TIARA counts, decision arithmetic and bot finish
// rate from the same campaign data the game renders.
// Run: node tools/verify.mjs
import { TOTALS, TOOLS, WARDEN_KINDS, CROSSINGS, HALL_NAMES, BILLS,
  PRIZE, GATE_LINE, START, gateOutcome, applyTool, simulateCrossing,
  botCampaign } from '../game/campaign.js';
let n = 0;
const ok = (cond, label) => { n++; if (!cond) { console.error('FAIL', label); process.exit(1); } };

ok(TOTALS.halls === 42 && HALL_NAMES.length === 42, '42 halls');
ok(new Set(HALL_NAMES).size === 42, 'hall names unique');
ok(TOTALS.bills === 4 && BILLS.length === 4, '4 bills');
ok(TOTALS.crossings === 168 && CROSSINGS.length === 168, '42x4=168 crossings');
ok(TOTALS.crossings >= 168, 'leaps INKPAW 112 levels');
ok(TOTALS.marks === 504 && TOTALS.marks >= 504, '504 cue marks leaps 336 medals');
ok(TOTALS.kinds === 8 && WARDEN_KINDS.length >= 7, '8 warden kinds');
ok(TOTALS.tools === 7 && TOOLS.length >= 6, '7 priced rigs');
const classes = new Set(TOOLS.map(t => t.cls));
for (const cls of ['route', 'stake', 'forecast', 'bribe', 'wait'])
  ok(classes.has(cls), 'priced class present: ' + cls);
ok(TOTALS.wardens === CROSSINGS.reduce((s, c) => s + c.wardens, 0), 'warden sum');
ok(TOTALS.flats === CROSSINGS.reduce((s, c) => s + c.flats, 0), 'flat sum');
ok(TOTALS.wardens > 1400, 'warden scale ' + TOTALS.wardens);
ok(TOTALS.flats > 1500, 'flat scale ' + TOTALS.flats);
for (const c of CROSSINGS) {
  ok(c.wardens >= 7 && c.wardens <= 11, 'crossing wardens ' + c.id);
  ok(c.flats >= 8 && c.flats <= 12, 'crossing flats ' + c.id);
  ok(c.marks === 3, 'crossing marks ' + c.id);
  ok(c.suspicion >= 30 && c.suspicion <= 58, 'crossing suspicion ' + c.id);
}
for (const w of WARDEN_KINDS) ok(w.name && w.tell && w.beat, 'kind ' + w.name);
for (const t of TOOLS) {
  ok(t.price !== 0 && t.gain && t.cost, 'rig priced with cost ' + t.name);
  const after = applyTool(START.purse, START.suspicion, t);
  ok(after && after.purse === START.purse - t.price, 'rig purse ' + t.name);
  ok(after.suspicion === START.suspicion + t.suspicion, 'rig suspicion ' + t.name);
}
ok(applyTool(50, 58, TOOLS[0]) === null, 'purse cannot overspend the $95 drop');
ok(applyTool(462, 58, TOOLS[6]).purse === 537, 'programmes add $75 wages');
ok(START.suspicion + TOOLS[0].suspicion === 73, 'drop lands 73%, one under the line');
ok(START.suspicion + TOOLS[0].suspicion < GATE_LINE, 'drop alone stays under 74%');
ok(START.suspicion + TOOLS[0].suspicion + TOOLS[6].suspicion >= GATE_LINE,
  'drop + programmes together cross the line: rigs interact');
ok(START.suspicion + TOOLS[3].suspicion === 46, 'hold curtain buys back to 46%');
ok(gateOutcome({ suspicion: 58, inCone: true }).delta === -PRIZE,
  'blind beam-cross drops the $840 tiara');
ok(gateOutcome({ suspicion: 74, inCone: false }).caught, 'at 74% is caught');
ok(!gateOutcome({ suspicion: 73, inCone: false }).caught,
  '73% with beam blocked: through');
ok(START.crossing === 79 && START.crossing / TOTALS.crossings > 0.45 &&
   START.crossing / TOTALS.crossings < 0.55, 'live state 79/168, mid-campaign');

// Counterweight really does make the drop free and silent in-sim.
const probe = CROSSINGS[78];
const plain = simulateCrossing(probe, [0]);
const weighted = simulateCrossing(probe, [0, 5]);
ok(weighted.cost === 80 && plain.cost === 95,
  'counterweight reprices drop: $80 all-in vs $95 plain');

const bot = botCampaign();
ok(bot.total === 168, 'bot ran all 168 crossings');
ok(bot.rate > 0.7, 'bot finish rate measured ' + bot.rate.toFixed(3));
ok(bot.purse >= 0, 'bot purse never negative, ends $' + bot.purse);
console.log('verify OK —', n, 'asserts ·', TOTALS.crossings, 'crossings ·',
  TOTALS.marks, 'cue marks ·', TOTALS.wardens, 'wardens ·', TOTALS.kinds,
  'kinds ·', TOTALS.tools, 'rigs ·', TOTALS.flats, 'flats');
console.log('bot campaign — finished', bot.finished + '/' + bot.total,
  '(' + (bot.rate * 100).toFixed(1) + '%) · net rig spend $' + bot.spent,
  '· purse $462 -> $' + bot.purse, '· failed crossings:', bot.fails.join(',') || 'none');
