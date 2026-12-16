// FLYLOFT TIARA — campaign data and decision arithmetic.
// One source of truth: the canvas game, the screenshots and
// tools/verify.mjs all read these numbers; nothing is typed twice.
//
// You are the flyman in the tower above the stage, carrying Prima
// Vesper's $840 tiara across the flyloft to the prompt corner. The
// scenery flats hanging in the tower are the only cover, and every
// flat can be dropped, raised or counterweighted — for a price, out
// of one purse that cannot overspend. Cross her followspot lit, or
// at 74% suspicion, and the tiara drops into the orchestra pit.

export const PRIZE = 840;        // the tiara, lost whole on a catch
export const GATE_LINE = 74;     // suspicion % at which Vesper reads you
export const START = { crossing: 79, suspicion: 58, purse: 462 };

const HALL_A = ['Velvet', 'Gilded', 'Crimson', 'Ivory', 'Amber', 'Scarlet',
  'Cobalt', 'Saffron', 'Marble', 'Cedar', 'Opal', 'Garnet', 'Willow',
  'Harbour', 'Lanternless', 'Paper', 'Copper', 'Winter', 'Summer', 'Regal',
  'Little'];
const HALL_B = ['Orpheum', 'Playhouse'];
export const HALL_NAMES = HALL_A.flatMap(a => HALL_B.map(b => `${a} ${b}`));
export const BILLS = ['Matinee', 'Vespers', 'Gala', 'Midnight'];

// Deterministic generator: same campaign on every load, every machine.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export const CROSSINGS = [];
{
  const r = rng(20261217);
  let id = 0;
  for (let h = 0; h < HALL_NAMES.length; h++) {
    for (let b = 0; b < BILLS.length; b++) {
      id++;
      CROSSINGS.push({
        id, hall: HALL_NAMES[h], bill: BILLS[b],
        marks: 3,                                   // cue marks per crossing
        wardens: 7 + Math.floor(r() * 5),           // 7..11 ushers & crew
        flats: 8 + Math.floor(r() * 5),             // 8..12 hanging flats
        suspicion: 30 + Math.floor(r() * 29),       // 30..58% at curtain-up
        sweep: 7 + r() * 6,                         // followspot period, s
        phase: r() * Math.PI * 2,
        swellAt: 4 + r() * 14,                      // applause swell, s in
        coverAt: 18 + Math.floor(r() * 40),         // hanging flat cover span
        par: 15 + Math.floor(r() * 5),              // seconds before the cue
      });
    }
  }
}

export const WARDEN_KINDS = [
  { name: 'Followspot Operator', tell: 'lens flare blooms 1.2s before the sweep turns', beat: 'cross on the flare, not the beam' },
  { name: 'Prima Vesper', tell: 'she holds the high note, head still, eyes up', beat: 'never cross lit during the held note' },
  { name: 'Stage Manager Corvin', tell: 'pencil taps twice before he checks the rail', beat: 'freeze at the second tap' },
  { name: 'Dresser', tell: 'costume rail squeaks on her rounds', beat: 'bribe her, or move with the squeak' },
  { name: 'Prompter', tell: 'whisper rises before a missed cue', beat: 'her whisper masks one squeaking flat' },
  { name: 'Fly Captain', tell: 'counts ropes aloud, skips the loaded one', beat: 'the skipped rope is the safe drop' },
  { name: 'Usher', tell: 'torch dips at every aisle end', beat: 'cross the aisle on the dip' },
  { name: 'Box-office Clerk', tell: 'till bell rings at each programme sale', beat: 'sell under his bell, never after it' },
];

// Seven priced rigs, one purse. price < 0 earns. Every gain carries a
// cost, and several rigs reprice the next use of another rig.
export const TOOLS = [
  { key: '1', cls: 'route', name: 'DROP THE FLAT', price: 95, suspicion: 15,
    gain: 'flat blocks the followspot 14s', cost: 'dust +15% to 73%, next drop +$15' },
  { key: '2', cls: 'bribe', name: 'BRIBE THE DRESSER', price: 60, suspicion: 7,
    gain: 'costume swap, exposure rate halved', cost: 'she talks +7%, next bribe +$10' },
  { key: '3', cls: 'forecast', name: 'FORECAST THE SWELL', price: 45, suspicion: 3,
    gain: 'stake $45: applause swell timed, +$125 if you cross in it', cost: 'stake lost if the swell passes unused' },
  { key: '4', cls: 'wait', name: 'HOLD THE CURTAIN', price: 35, suspicion: -12,
    gain: 'stagehand holds 20s, suspicion -12%', cost: 'par -25s of cue slack, next hold +$8' },
  { key: '5', cls: 'route', name: 'TRAPDOOR ROUTE', price: 70, suspicion: 5,
    gain: 'under-stage route skips the beam entirely', cost: 'exit 18m farther, hinges +5%' },
  { key: '6', cls: 'stake', name: 'COUNTERWEIGHT THE DROP', price: 80, suspicion: 4,
    gain: 'next flat drops silent and free', cost: 'sandbags shift +4%, rigging spent' },
  { key: '7', cls: 'stake', name: 'SELL PROGRAMMES', price: -75, suspicion: 13,
    gain: '+$75 wages in the aisle light', cost: '+13% seen, later bribes +$10' },
];

export const TOTALS = {
  halls: HALL_NAMES.length,
  bills: BILLS.length,
  crossings: CROSSINGS.length,
  marks: CROSSINGS.reduce((s, c) => s + c.marks, 0),
  wardens: CROSSINGS.reduce((s, c) => s + c.wardens, 0),
  flats: CROSSINGS.reduce((s, c) => s + c.flats, 0),
  kinds: WARDEN_KINDS.length,
  tools: TOOLS.length,
};

// Apply one rig to (purse, suspicion). Returns null when the purse
// cannot pay — overspending is impossible by construction.
export function applyTool(purse, suspicion, tool) {
  if (tool.price > 0 && purse < tool.price) return null;
  return { purse: purse - tool.price, suspicion: suspicion + tool.suspicion };
}

// The gate itself: lit in the followspot, or at/over the line, is a
// catch and the whole $840 tiara drops. Blind pressing loses.
export function gateOutcome({ suspicion, inCone }) {
  const caught = inCone || suspicion >= GATE_LINE;
  return { caught, delta: caught ? -PRIZE : 0 };
}

// Second-by-second crossing simulation, shared by the validator bot.
// The bot walks the 100-unit flyloft, waits in flat-cover while the
// beam is on it, and is exposed (suspicion climbs) when lit and
// uncovered. A plan is a set of tool indices bought before crossing.
export function simulateCrossing(c, plan, prices) {
  const has = i => plan.includes(i);
  let suspicion = c.suspicion;
  let cost = 0;
  for (const i of plan) {
    const t = TOOLS[i];
    // Counterweight (6) makes the drop (1) silent and free.
    if (i === 0 && has(5)) continue;
    cost += prices ? prices[i] : t.price;
    suspicion += t.suspicion;
  }
  if (suspicion >= GATE_LINE) return { finished: false, cost, suspicion, why: 'read before crossing' };
  const rate = has(1) ? 3.8 : 7.6;            // dresser halves exposure
  const distance = has(4) ? 82 : 100;          // trapdoor is shorter
  const par = c.par + (has(3) ? 6 : 0);       // held curtain buys slack
  let x = 0, t = 0, swellUsed = false;
  const dt = 0.1;
  while (x < distance && t < par) {
    const beam = 50 + 44 * Math.sin((2 * Math.PI * t) / c.sweep + c.phase);
    const torch = 50 - 40 * Math.sin((2 * Math.PI * t * 1.7) / c.sweep + c.phase);
    const covered = (x >= c.coverAt && x <= c.coverAt + 22) ||
      (has(0) && x >= 55 && x <= 92);          // dropped flat spans the rail
    const lit = !has(4) && !covered &&
      (Math.abs(x - beam) < 13 || Math.abs(x - torch) < 7);
    const swell = t >= c.swellAt && t <= c.swellAt + 4;
    if (swell && x > 20) swellUsed = true;
    // Bot: move unless lit and the swell is not masking the noise;
    // with a forecast it deliberately waits for the swell to move.
    const waitForSwell = has(2) && !swell && t < c.swellAt && x > 30;
    if (!lit && !waitForSwell) x += 11 * dt;
    else if (lit && swell) x += 11 * dt;
    if (lit) suspicion += rate * dt * (swell ? 0.35 : 1);
    if (suspicion >= GATE_LINE) return { finished: false, cost, suspicion, why: 'read in the beam' };
    t += dt;
  }
  if (x < distance) return { finished: false, cost, suspicion, why: 'missed the cue' };
  const forecastPay = has(2) && swellUsed ? 125 : 0;
  return { finished: true, cost: cost - forecastPay, suspicion, time: t, swellUsed };
}

// Bot campaign: at each crossing try every rig subset (128 plans),
// take the cheapest that finishes within the purse; cue marks pay
// $18 each on a finish. Returns measured finish rate and purse path.
export function botCampaign() {
  // Rig prices escalate with use (the cost column of each rig, made
  // real): drops +$15, bribes +$10, forecast stakes +$5, holds +$8,
  // trapdoors +$8, counterweights +$10, programme wages decay $15
  // a sale to nothing. No rig can be farmed all campaign.
  const ESC = [15, 10, 5, 8, 8, 10, 15];
  const uses = TOOLS.map(() => 0);
  const priceOf = i => i === 6
    ? -Math.max(0, 75 - ESC[i] * uses[i])
    : TOOLS[i].price + ESC[i] * uses[i];
  let purse = START.purse, finished = 0, spent = 0;
  const fails = [];
  for (const c of CROSSINGS) {
    const prices = TOOLS.map((_, i) => priceOf(i));
    let best = null, bestPlan = null;
    for (let mask = 0; mask < 128; mask++) {
      const plan = TOOLS.map((_, i) => i).filter(i => mask & (1 << i));
      if (plan.includes(6) && prices[6] === 0) continue;
      const upfront = plan.reduce((s, i) =>
        s + (i === 0 && plan.includes(5) ? 0 : Math.max(0, prices[i])), 0);
      if (upfront > purse) continue;
      const r = simulateCrossing(c, plan, prices);
      if (r.finished && (!best || r.cost < best.cost)) { best = r; bestPlan = plan; }
    }
    if (best) {
      finished++;
      purse -= best.cost;
      spent += best.cost;
      purse += c.marks * 14;
      for (const i of bestPlan) uses[i]++;
    } else {
      fails.push(c.id);
    }
  }
  return { finished, total: CROSSINGS.length, purse, spent, fails, uses,
    rate: finished / CROSSINGS.length };
}
