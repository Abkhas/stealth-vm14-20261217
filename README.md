# FLYLOFT TIARA

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm14-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm14-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Drop the $95 flat or bribe the dresser for $60, or cross Prima
Vesper's followspot and drop the $840 tiara into the pit.**

A theatre fly-tower stealth game: **42 halls × 4 bills = 168 crossings,
504 cue marks, 1,531 wardens of 8 kinds, 7 priced rigs, 1,670 hanging
flats** (summed from the campaign data by `tools/verify.mjs`, 732
asserts, never typed twice). You are the flyman carrying **Prima
Vesper's $840 tiara** across the loft above the stage, where the
scenery flats are the only cover and every flat can be dropped,
counterweighted or left hung — for a price, out of one purse. At
crossing 79 of 168, suspicion is 58%, your purse holds $462, and
**Prima Vesper** holds the high note while **Stage Manager Corvin**
taps his pencil twice at the rail. Her line is 74%.

Every way across is priced against the same purse, which cannot
overspend: **drop the flat for $95** (it blocks the followspot, but
the dust lifts suspicion +15% to 73%, one point under her line, and
the next drop costs +$15), **bribe the dresser $60** (costume swap
halves your exposure rate; she talks, +7%, next bribe +$10),
**forecast the applause swell, stake $45** (cross inside the swell
and the stake pays +$125; let it pass and the stake is gone),
**hold the curtain $35** (suspicion −12%, but the cue slack shrinks),
**trapdoor route $70** (under-stage, skips the beam, exit 18m
farther), **counterweight the drop $80** (the next flat falls silent
and free), or **sell programmes for +$75 wages** in the aisle light
(+13% seen, and the wage decays $15 a sale). Rigs interact: drop +
programmes together cross the 74% line, so order and combination are
the game. Or **cross now for $0**: lit in the followspot, or at 74%+,
is caught by construction and the whole $840 drops — blind pressing
loses. A headless bot that searches all 128 rig subsets per crossing
finishes 146/168 crossings (86.9%) and ends with $86 of the $462
purse: the economy is tight by measurement, not by claim.

Play: WASD or arrows move, 1 drop flat, 2 bribe dresser, 3 forecast
swell, 4 hold curtain, 5 trapdoor, 6 counterweight, 7 sell
programmes, E cross at the prompt corner, R restart. Serve the folder
and open `game/index.html` in a desktop browser; no network, no
build. Verify counts, decision arithmetic and the bot campaign with
`node tools/verify.mjs`.
