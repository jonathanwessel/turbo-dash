# Roadmap

Turbo Dash is a racing game made for Carter, by Carter's Dad, set on Main Street in **Piqua, Ohio**. It is free
forever: no purchases, no ads, no accounts, no premium currency. Everything is earned by playing. The School adds
short Math and Word Laps that give a 30-minute coin bonus, so learning helps racing without being required.

Releases go to the play server (`npm run play`, port 5183) **and** to the public site
https://jonathanwessel.github.io/turbo-dash/. It is designed for an Android tablet, in landscape, full screen.

## Release rules
1. **Fewer, bigger releases.** Each release is a real chunk of new game. Hotfixes only for things that bother
   Carter right now.
2. **Every release has a substantial graphics piece and an interface piece**, listed under "Polish" in the
   changelog. Graphics means new art, animation or scenery, not a color tweak.
3. **Keep the look (until the Next Gen leap).** Retro pseudo-3D road, bright flat colors, chunky shapes drawn in
   code, cars from behind. No photos or heavy effects. New worlds use the same style with their own colors and
   props. The one planned exception is **Next Gen: Toy Track World** (below), where the game deliberately
   levels up into a more futuristic, 3D look as a reward for getting far.
4. **Every old save loads.** `npm test` loads a save from every past release (plus a broken one) and runs
   automatically before every release. Any save change adds a new fixture to `scripts/test-saves.mjs`.
5. **No stuck stage gates.** `npm run career` plays the whole game day by day; a release can't ship if it reports
   a gate that never opens. `npm run sim` is re-run whenever speed, physics, prizes or prices change.
6. The update path (version check → update button → update gate) never breaks.
6b. **Every screen fits.** Before a release, run the layout checker (`await __sweep()` in the dev server console,
   from `src/dev/audit.js`) at several sizes, including a short wide tablet (1000×448) and a small phone
   (740×360). No overlapping, spilling or off-screen text or buttons, and no broken words like "null" (use
   `await __sweepAll()`, which also tries a brand-new save and every garage car).
7. Tested at tablet size (1280×800) before shipping. Nothing is ever for real money; timers can only be rushed
   with in-game coins.

## Shipped
- **v0.1.0** Proof of Concept · **v0.2.0** Garage & Tracks (MVP) · **v0.3.0** Jumps & Stunts
- **v0.4.0** Paint Shop & Trophy Room · **v0.4.1** Update Before You Race · **v0.4.2** Upgrades Belong to Each Car
- **v0.5.0** Turbo Town, Racer Rank & Difficulty · **v0.6.0** Turbo Lab · **v0.7.0** Cups & Brain Chips
- **v0.8.0** Power-Up Boxes · **v0.9.0** Parent Corner+ & Daily Missions · **v0.10.0** More Earth & Physics Engine
- **v0.11.0** Auto Steer · **v0.11.1** Quiet Town · **v0.12.0** The Long Game (career sim, Mastery, Google Save,
  save tests, 12 fixes) · **v0.13.0** Piqua Main Street (town redraw, Settings + safe reset, title screen,
  race graphics pass, Driver School placeholder) · **v0.13.1** Earn Your Wins (no hidden steering,
  tougher early rivals, win to unlock) · **v0.13.2** Smooth Roads · **v0.14.0** Driver School · **v0.14.1** Scan to Share · **v0.15.0** Moon Base · **v0.16.0** Main Street Grows & Bosses · **v0.17.0** Deep Blue & Time Trials · **v0.18.0** Glacier Rink · **v0.19.0** Toy Track World (Next Gen 3D engine) · **v0.20.0** Smoother Racing & a Simpler Race Screen · **v0.20.1** Every Screen Fits · **v0.20.2** No More "null" · **v0.21.0** Bug Hunt · **v0.22.0** A Growing Town, Your Name & New Sounds · **v0.22.1** Install Button · **v1.0.0** Carter's 1.0

## What we learned
- **Carter doesn't stop to read.** Anything important must block the way and work with pictures (the update gate,
  the big RACE! button, one word per building).
- **The first pacing was far too fast.** The career simulator showed Rank 10 in 8 days and a hard dead end at
  Rank 17. Since v0.12 today's content takes ~4 months at 15 min/day; every new feature is checked the same way.
- **Gauges must always be fillable.** Trophy points count against the difficulties a parent allows, and each
  rank cap is only raised when the new content can fill all gauges (the career sim proves it).
- **A fresh code review finds real bugs.** v0.12 fixed 12 found by an independent review; do one every few releases.
- **Old versions can't be patched**, so the update path and save porting are sacred.
- **Winning must be earned.** Hands-off driving once won; the starter car now loses until it is upgraded, a
  track opens only after a Normal/Hard win, and `npm run sim -- start` checks that hands-off finishes last.
- **Grown-up controls must be kid-proof.** Reset and Parent Corner sit behind a sum, a 3-second hold and a last
  "are you sure"; a young kid taps everything.
- **Show a young kid only what he can use.** Menus show open things plus one next goal; locked modes and
  far-future worlds stay hidden until they're close.
- **There is always a track you can almost win.** Each car wins every time up to some track and then not at
  all on the next, so tracks must be spaced closely in difficulty. v1.9 filled the gaps with four new tracks.
- **Keep the art simple and recognizable.** The Piqua sign works best as plain, clear lettering.
- **The pay-to-win feel, without the pay.** Race → coins → shiny thing → faster, with something new to unlock every
  release and a reason to come back tomorrow.

---

# How the game fits together

```
  🏁 WINS ──────┐                                 ┌─ new worlds, buildings, cars, lab tiers, Auto Steer
  🏆 TROPHIES ──┼─►  RACER RANK  ─► unlocks ───────┤
  🔧 GARAGE ────┤    (all gauges full)             └─ 🏦 bank limit grows with every rank
  🔬 RESEARCH ──┘
  🏫 SCHOOL: Math and Word Laps ─► +10% race coins for 30 min (stacks) ─► 🚓 a car after 20 laps
```

## Racer Rank
Four gauges must all be full to RANK UP (the emptiest one glows with a picture hint). Current requirements
(formulas in `src/data.js`; the career sim decides changes):

| Rank → next | 🏁 Wins | 🏆 Trophies | 🔧 Garage | 🔬 Research | Unlocks |
|---|---|---|---|---|---|
| 1 → 2 | 12 | 5 | 6 | 0 | Turbo Lab |
| 2 → 3 | 36 | 11 | 14 | 2 | 🔥 Hard |
| 4 → 5 | 110 | 29 | 32 | 8 | Cups |
| 6 → 7 | 211 | 51 | 52 | 15 | Daily Missions |
| 9 → 10 | 404 | 87 | 84 | 27 | Auto Steer |
| 15 → 16 | 914 | 174 | 155 | 54 | 4th lab bench |
| 20 → 21 | 1448 | 257 | 218 | 79 | needs new worlds |
| 30 → 31 | 2771 | 444 | 355 | 135 | |
| 59 → 60 | 8176 | 1106 | 800 | 320 | TURBO GOD (needs Auto Steer 100) |

- **Trophies** = medals (1–3 per track and difficulty) + cup trophies (3–8) + ⭐ Mastery stars (wins 3/10/25/50/100
  per track and difficulty) + claimed goals.
- **Garage** = 5 per car owned + every upgrade level on every car. Each new world must add cars (the Garage
  gauge maxes at 225 with today's 9 cars).
- **Rank cap** is 50 now (Dino Jungle, v1.43) and rises with each world: 55, 60.

## Turbo Lab
Real-time research on 1–4 benches (Rank 2/4/9/15), coins only, rush for coins. Tier 1 (Rank 2): Coin Boost,
Lucky Chests, Head Start, Pit Crew. Tier 2 (Rank 6): Turbo Tanks, Bigger Ramps, Bumper Shield, Magnet Field,
Super Paint. Tier 3 (Rank 8+): the Robot Brain chain → **Auto Steer**. Future tiers arrive with worlds
(World Kits like Moon Tires and Snorkel Seals, lab-only Blueprint cars).

## Auto Steer (end-game "God mode")
100 levels, opens at Rank 10 after the Robot Brain chain. Level 1: 60,000 coins, 4 🧠, 1 h. Level 50: 324,000,
9 🧠, 5 h, Rank 34. Level 100: 1.8 million, 14 🧠, 24 h, Rank 59. All 100 add up to about 52 million coins,
860 Brain Chips and 840 hours: **a multi-year goal**. Level bands: road (1+), coins (26+), boxes and air coins
(46+), boost pads and dodging (66+), smart Turbo (86+), perfect line with gold trail (100). Hand steering always
wins, it's off in time trials and boss races, and Parent Corner can disable it.

## 🏫 School: Math Laps, Word Laps and the Good Student bonus
**Goal: learning helps racing, but racing never needs it.** The School started in v0.14 as a log a grown-up
filled in (reading, outside play) that paid tickets for permanent Driver Skills and a License gauge. v1.1 replaced
the log with Math Laps, v1.5 added Word Laps, and v1.8 replaced the permanent rewards with a short bonus.
- **A lap is 5 questions.** Math Laps: adding and taking away with pictures to count. Word Laps: match a picture to
  its word or a word to its picture, from 3-letter words up. A wrong answer just tries again; no timer.
- **Good Student bonus:** each lap adds +10% race coins (+20% for a perfect lap) for 30 real minutes. Bonuses
  stack, each with its own timer. A grown-up sets a daily limit (default +60% a day) in Grown-ups.
- **School Resource Officer:** a police car for finishing 20 laps.
- **Nothing permanent:** no skills, no license and no rank gauge, so a kid who skips the School still ranks up.

## 🏙️ Piqua Main Street grows
New buildings appear on Main Street as Carter ranks up, so the town itself shows his progress (the street scrolls
sideways once it's full): 🍦 Ice Cream Shop (Rank 12, daily treat bonus), 🚒 Fire Station (Rank 15, red paint
and a fire-truck car), 🏫 School (Math and Word Laps), 🏦 Piqua National Bank (7% interest a real day),
🏞️ Riverside Park (Rank 20, picnic gifts), 🚗 Car Wash (repaint for free), 🏛️ Museum (a history of every trophy). Buildings stay simple and separate,
one word on each sign.

## 🎨 The graphics ladder
The art gets a little richer with every world, so the whole game slowly climbs from today's flat retro look to
the shiny, futuristic Toy Track World at the end. Each step keeps everything that came before:

| Step | Arrives with | New detail |
|---|---|---|
| 1 | Earth (now) | flat colors, simple shadows, guardrails, lamp posts, birds |
| 2 | 🌙 Moon Base | soft gradients on cars and scenery, glowing lights, a starfield with depth |
| 3 | 🌊 Deep Blue | light rays and caustic ripples, translucent bubbles, color fog in the distance |
| 4 | ❄️ Glacier Rink | shiny ice reflections under cars, sparkle highlights, falling snow layers |
| 5 | 🧸 Toy Track World (shipped early, v0.19) | the leap: a new 3D engine, glossy plastic, real lighting and shadows |
| 5½ | v1.2 Feel the Speed (all tracks) | skid marks and smoke, Turbo zoom, far mountains/mesas/skyline, tunnels, night and headlights, a sunset, car lean and landing squash; glossier toys that bounce |
| 6+ | later worlds | built in the 3D engine, each a step more detailed |

Earth tracks get touched up along the way too (each release's Polish section), but never lose their simple style.

## Worlds and physics
Earth (8 tracks today, more over time) keeps today's feel. Every other world has its own physics profile (already
supported by the engine) and its own cars, lab kit and boss:

| World | Physics | Rank |
|---|---|---|
| 🌙 Moon Base | gravity 0.3: giant floaty jumps, gaps to jump, boost rings in the sky, thrusters | 20 |
| 🌊 Deep Blue | heavy drag, slow acceleration, currents, bubble vents, pearls, propellers | 25 |
| ❄️ Glacier Rink | low grip: sliding and drift turns | 30 |
| 🧸 Toy Track World | Next Gen 3D: walls, loops (need speed), jumps over gaps, booster stations | 35 |
| ☁️ Cloud Kingdom | bouncy clouds, wind gusts, rainbow bridges | 35 |
| 🌴 Dino Jungle | mud, vine swings, log bridges, friendly dino stampedes | 45 |
| 🌃 Neon City | night driving, headlights, rooftop jumps | 50 |
| 🌀 Gravity Flip | gravity changes mid-track | 55 |

---

# Release plan

### v0.15.0 🌙 Moon Base (shipped)
The first new world: four low-gravity tracks, gaps to jump, boost rings, Thrusters part, Moon Tires research, two
moon cars, a Moon boss rival. Rank cap 25.
- **Graphics:** a full moon art set: gray crater roadsides, Earth in the sky, stars, little dust puffs.
- **Interface:** the world picker becomes a world map.

### v0.16.0 Main Street Grows & Bosses (shipped)
New Main Street buildings with rank (Library, Ice Cream Shop, Fire Station, Park); a named boss rival per world (win
their car and a Brain Chip). Time Trials moved to v0.17.
- **Graphics:** new buildings, construction sites, boss intro cards, the Fire Dash truck.
- **Interface:** Main Street scrolls sideways when it's full, with edge arrows that show a "!" for buildings off
  screen.

### v0.17.0 🌊 Deep Blue & Time Trials (shipped)
The underwater world: drag, currents, bubble vents, pearls, propellers and fins, Snorkel Seals research.
Rank cap 30. Plus **Time Trials** with a see-through ghost of your best lap.
- **Graphics:** blue-green palette, bubbles, fish, wavy seaweed, light ripples on the road; muffled sound.

### v0.18.0 🧊 Glacier Rink (shipped)
Ice: cars slide, drift into curves for a DRIFT BOOST, snowbanks, Ice Studs research, three ice cars, the Glacier
Cup and the boss Fang the Ice Wolf. Rank cap 35. (Split-screen Two Players was dropped.)
- **Graphics:** northern lights, falling snow, glossy ice with glints and reflections, penguins, igloos.
- **Interface:** world buttons in the garage.

### v0.19.0 🧸 Toy Track World (shipped)
The Next Gen leap, built for real: a new 3D engine (three.js), a giant playroom, plastic track with walls,
loop-the-loops, jumps over gaps, booster stations, the toy hand, Shrink Ray research, three toy cars, the Toy Cup
and the boss Major Wind-Up. Rank cap 40.


### v1.0.0 Carter's 1.0 (shipped)
Tilt to steer, a launch splash, the Parent Progress page and guide, three new Earth tracks and the Country Cup,
weather, the Car Wash and Museum, and the Play Store package prepared (publishing is up to the parent). The original
plan for it was:
- **Optional Play Store package:** a Trusted Web Activity built from the existing site. You do the Play
  Console account, testers and listing.
- **Tilt-to-steer option.**
- **A launch splash.**
- **A parent's guide page.**
- **A review of every screen:** a full code review, the career sim, and a save test from every version.

### v1.1.0 🧮 Math School (shipped)
The Driver School stops depending on a parent's log and earns its tickets from a math game the child plays:
- **Coach Cone's Math Lap:** simple addition and subtraction (sums to 10 at first, then to 20; no negative
  answers), shown as big numbers with pictures (cars, cones, coins) to count. Three or four big answer buttons.
- **Tickets for right answers:** a lap of 5 questions earns a ticket, with a small streak bonus. A wrong answer just
  tries again (no lost tickets, no timer). The questions get harder slowly as he gets them right.
- **The same rewards:** tickets still train Focus, Reflexes, Courage and Smarts and still earn license levels, so
  the Rank 10+ License gauge stays, now fed by math.
- **Parent Corner:** pick the level (to 10 / to 20 / adding only) and a daily cap; Progress shows questions answered
  and how many were right. The reading/outside log goes away, so there's nothing to fake. Saves keep the tickets,
  skills and history they already have.
- **A harder grown-up check** for Parent Corner (one a young kid can't answer, such as a two-digit multiplication
  or a long press), since the old one was easy for him.

### v1.2.0 🏎️ Feel the Speed (shipped)
Drafting, friendlier bumps, solid guardrails, landing squash; skid marks, Turbo zoom, mountain/mesa/skyline layers,
tunnels, a night track with headlights, a sunset; a glossier Toy Track World with bouncy toys; an Effects setting;
the garage grid; world previews; the 🏙️ Downtown bonus course.

### v1.5.0 📚 Word Laps at the Library (shipped)
The Library had nothing of its own after Math School replaced the reading log. Now it has a reading game he plays
himself: a Word Lap is 5 questions that match a picture to its word or a word to its picture. It starts with
3-letter words, moves to look-alike choices (cat, cap, can), then 4-letter and longer words. Same tickets and one
shared daily limit with Math Laps; a grown-up picks the hardest words.

### v1.6.0 🏦 Calmer races, the bank, real rooms (shipped)
Races at three-quarter speed with an mph speedometer; Piqua National Bank (7% a real day, limit 400 coins per
rank); every building's menus show the inside of that building.

### v1.7.0 🛣️ Clean screens, real road (shipped)
The evaluation of v1.6: one panel template (back top-left, centered content), less text on the busiest screens, a
Next sign and at most two badges on Main Street; shared reward rules for the game and the career simulator; curve
chevrons, friendlier bumps, a smooth rubber band, hills that move the background, cheaper drawing.
Still to do from it: rewriting the remaining ~55 repeated stylesheet rules by hand (they override each other on
purpose, so each needs checking) and moving every font size onto the type ramp.

### v1.8.0 📚 One School, Good Student bonus (shipped)
Laps give a stacking +10% / +20% race-coin bonus for 30 minutes instead of permanent lessons; lessons reset, the
License gauge removed, the Library folded into the School, and the School Resource Officer car after 20 laps.

### v1.9.0 🎢 More Earth, more wins (shipped)
The race simulator showed that each car wins every time up to some track and then not at all on the next one, and
the jumps were big: Night Lights → Lava Mountain and Lava Mountain → Space Road. Farm Fields, Pirate Port and
Night Lights also opened nothing. Four new Earth tracks fill the gaps, each opened by one of those tracks:
- **🎢 County Fair** (after Farm Fields): a Ferris wheel on the horizon, striped tents, balloons, a cotton candy stand.
- **🦇 Haunted Hill** (after Pirate Port; seasonal from v1.9.1): a purple evening, a big moon with bats, friendly
  ghosts, jack-o'-lanterns, a spooky old house.
- **🤖 Robot Factory** (after Night Lights): smokestacks, turning gears, waving robots, crates, hazard-stripe curbs.
- **✨ Crystal Caves** (after Lava Mountain, before Space Road): a cave ceiling with hanging rocks, glowing crystals
  and mushrooms, mine carts, crystal tunnels.
- **Interface:** the School puts both laps side by side under the bonus, so nothing needs scrolling; the layout
  checker now flags a main button you'd have to scroll to.
- **Code review** of v1.7–v1.8 (a fresh session): the Good Student bonus is capped at 30 minutes against a wrong
  device clock, the race pays the bonus it showed, history and Google Save count laps, the lesson code is removed.

### v1.9.1 🍂 Safe and correct (shipped)
From the performance, physics and graphics review of v1.9.0, the bug-fix part plus the owner's answers:
- **🍂 Seasonal tracks** (a new system). A track with a `season` (from/to month and day, any year, may wrap past New
  Year) opens when the game is played inside that window and stays open for good (`S.opened`). Seasonal tracks are
  never in a cup, a goal or an unlock chain. Haunted Hill is the first: 1 October to 15 November, now a night track
  with headlights. Saves that had it open keep it. Later seasons slot in the same way (winter, spring, summer).
- **Tracks stay open** once opened, whatever the difficulty settings do later.
- **Bank clock:** the bank day never moves backwards, and the bank pays at most 3 days past the last time the
  game's website reported (read from the update check). With no website time, one payout covers at most 7 days.
- **Boss:** a lost boss race pays half the 2nd-place prize. A Hard boss win still earns the track's Hard chip.
- **Turbo Lab levels are back on the cards** (segments and "3/10"; a bar for Auto Steer). Lesson kept for every
  screen: state stays on the card (level, working, done, locked); explanation goes behind a tap.
- **Fixes:** the save backup can no longer replace a good save when storage is full; Time Trials pay the Good
  Student bonus they show; Easy wins count while Hard is still rank-locked; a lap counts at its last answer; bank
  withdrawals no longer count as coins earned; history rows are checked on load.

### v1.10.0 ✨ Smooth on every screen (shipped)
From the same review, the performance part:
- **One physics step per screen frame**, sized to the display (`src/pace.js`), so 50, 75, 90, 120 and 144 Hz
  screens show no repeated or doubled frames. Per-step chances and the toy shove scale with the step first.
  Seeded races at the old 60 Hz step are identical to v1.9.1; at 40 to 144 Hz they finish within 1%.
- **Classic road drawing:** background stops at the road's far edge, hidden sprites skipped, small sprites and far
  rivals from cached pictures, tints as a CSS layer. Painted area per frame 4.4–5.7 → 2.3–3.1 screens; canvas
  calls 17–43% fewer. `npm run perf` guards it (`scripts/perf-budget.json`).
- **A quality ladder** (`src/quality.js`) replaces the one-way auto-Simple latch.
- **Toy Track World:** merged meshes and instanced wheels (150–180 → 80–90 draw calls), no road shadow casting
  (shadow triangles 47–55k → 11–13k), materials shared in the safe look.
- **No work behind rooms and menus;** the HUD writes only on change.
- Lesson: measure before tuning. The step counter (`#steps`) shows a device's real frame pattern in one race.

### v1.11.0 🏠 Feel and finish (shipped)
The rest of the same review, plus the owner's answer on world cars:
- **Home-world bonus** (`homeBonus` in `physics-common.js`): a world's shop, cup and boss cars are 5% faster (top
  speed and acceleration) in that world; it replaced the 4% penalty on ice and in Toy World. The Lunar Rover is the
  Moon's car; no new car. Toy World rivals 1.04 → 1.00, so the Toy Racer isn't required on Normal (the Glacier cars
  can start it). Other worlds were measured and left as they are: making the previous world's best shop car win on
  Normal there would have made every Hard race a walk-over for the home car.
- **Toy World** steering ease-in, drafting and the soft catch-up of the classic road; survives a lost 3D context
  (rebuilds the picture, keeps the race); start line and arch on the banked road; never below the floor.
- **Step-independent jumps, seeded race luck, stars, haze, tunnel exits, Snowy Peaks snow, no shimmer.**
- **Road drawn in layers** (P8), 3 cached tracks (P10), less per-frame garbage (P11), view lifecycle fixes (T5).
- Lesson: a balance target written as "the previous car can win" only works if the cars of neighboring worlds are
  close in stats; check both ends (Normal for the old car, Hard for the new one) before tuning.

### v1.11.1 🛣️ Back on the road (shipped)
The six road features and the play rug lost in v1.11.0, back, with a drawing test per feature.

### v1.11.2 🧰 Checks that can't be skipped (shipped)
`npm run check` (tests, drawing budget, hands-off sim, career; stops at the first failure, and `npm run release`
needs a pass on the same commit) and `npm run sweep` (all 7 sizes in headless Edge, pictures in `.sweep/`).
- Lesson: a check that only prints a table is not a check. The hands-off sim had been printing 4th and 5th places
  at +2/+3 (rivals easing off to wait) for a while; nobody saw it until the script had to decide pass or fail.

### v1.11.3 🔤 Plain words (shipped)
The words a picture review flagged: no colons in game text, a small next step on Racer Rank, "Longer turbo",
"Opens in fall", and a simpler School card. The sweep flags colons itself and its pictures use a real bot save.
- Lesson: a sweep save with made-up numbers (Rank 16 with 0 wins) produces made-up problems. Pictures for review
  come from a save the career bot really reached.

### v1.11.4 ✨ What's new (shipped)
The release pipeline Copper Gulch has: a What's new card, a GitHub release from each tag, an install test and an
update test in `npm run check`, and maskable icons with a manifest id.
- Lesson: keep the release notes in one place. The card, the tag and the release page all read `src/news.js`.

### v1.12.0 📯 Honk! (shipped)
A horn button (the closest rivals honk back, only for fun), Turbo Lab cards in plain words, and steering arrows with
a dark rim for snow and pastel tracks. The first release that moves the game forward after four tool releases.
- Lesson: a fun button needs no reward. Keeping the horn out of the race rules meant no sim or career change.

### v1.12.1 🔍 Clearer screens (shipped)
Main Street fills an upright screen, the Toy Track World camera keeps the player's car big and makes a rival in the
way see-through, Lab benches shrink to tiles, small word fixes, and rivals no longer wait for a car on the grass.
- Lesson: a camera that smooths its place in the world trails further behind the faster the car goes. Smooth the
  offset from the car instead.

### v1.13.0 🎯 Rival of the week (shipped)
One named rival a week races in every race and cup with a target over the car. Beating them pays coins and makes
them a little faster, up to five times a week, held under the player's own top speed.
- Lesson: a difficulty bump has to be measured against the car ladder before it ships. A plain 1.5% boost walled
  off Space Road; tying the cap to the player's top speed keeps every track winnable.

### v1.14.0 😄 Faces (shipped)
Every rival has a face: over their car on the start grid, and in a row on the result card in finishing order.
Rivals ahead of the player smile, rivals behind frown, and tapping a face makes that rival honk.
- Lesson: a picture-only feature still needs a "same race" test. Faces ride on the rival objects both engines move,
  so the test plays one race with and without them and compares every distance.

### v1.15.0 👑 Boss rematches (shipped)
A beaten boss comes back for Rounds 2 to 4, faster each time and paying more, and Round 2 gives that boss's own
paint.
- Lesson: a harder rematch must be measured against the car ladder, like the rival of the week. A probe found the
  step (4% a round) at which each round needs the next car or two up and every round stays winnable.

### v1.16.0 ⚡ Fast, Grippy, Tough (shipped)
Every car is one of three kinds, each with a cost: Fast (top speed, slides), Grippy (holds curves, a bit slower),
Tough (bumps cost half, slower to start). A pill in the Garage and a picture card show them.
- Lesson: a change that reorders the cars breaks any check that sorts cars by a raw number. The sim's ladders now
  sort by what the car really does on each track.

### v1.17.0 🏆 Best car (shipped)
A Best pill on a track card names the player's own car that is clearly faster there, with a picture card the first
time, and the Garage lists where each car is best. A picture guard joins the release check.
- Lesson: the fastest car overall wins everywhere, so a useful "best" is the best of what the player owns. A cheap
  rule is fine when the sim races every pick against it.

### v1.18.0 🔊 Read it to me (shipped)
A round speaker button on the picture cards (car kinds, rival of the week, boss, best car, world preview) reads the
card aloud with a voice that lives on the device, and hides when there is none. The picture guard now also draws a
Toy Track World frame.
- Lesson: a browser only speaks after a real tap, so the test taps the speaker with a real mouse event over DevTools,
  not a script click. A 3D guard frame is picked by coins drawn on screen, and proved by hiding the coins.

### v1.19.0 🌟 Special cars (shipped)
Four cars that are never sold, one per world, won by doing that world's own thing (Moon rings, Deep Blue pearls, ice
drift boosts, Toy Track World loops). Each has a power at home: higher jumps, no push from currents, no slide on ice,
longer boosters. A New car card shows when one is won, and the Garage counts what is still needed.
- Lesson: a goal picked by feel was far too easy (the first Moon Hopper came one bot day after the Moon opened).
  Measure how fast the counter really grows in the career run, then set the goal from that. The same for a power:
  the Boost Buggy's first booster power won races by 9% until a race-by-race measurement showed it.

### v1.20.0 ◀ Back button and car counters (shipped)
The Android back button closes cards, goes back a screen and pauses races, and Main Street asks "Stop playing?"
first. Each world's track list shows its special car's counter. Strategy bots (speed, grip, coins, Auto Steer) join
the release check.
- Lesson: four very different bots reach Rank 40 within 1% of each other, because by then every bot owns every
  upgrade. Strategy only matters early, so the gate compares Rank 10, 20 and 30 too, and the real gap it found is the
  end-game garage (one car is best everywhere).

### v1.64.0 🧸 Crazy races in Toy Track World (shipped)
The first crazy races on the 3D engine (`crazyToy` in `src/toy/track.js`, a copy of the road with its own coins, boxes, towers and pillows). Block road and Pillow road are its own. What we learned: by Rank 36 Turbo burns 87% of a
race, so a reward of Turbo is worth nothing there, and a pace number needs rivals that can speed up in time.

### v1.83.0 🧸 Teddy run (shipped)
The fourth job, in Toy Track World (`BEAR` in `src/icecream.js`, the places in `src/toy/bears.js`, drawn in `src/toy/bear-view.js`), and the first on the 3D engine: ten teddies sit on the walls, and a touch of a wall knocks one off. What we learned: a quick estimate of what the camera sees is not the camera. A search that counted only the walls put a teddy behind a jump's ramp, and a test with the race's own camera read 0.3 seconds.

### v1.82.0 🐧 Penguin tower (shipped)
The third job, on Glacier Rink (`CHICK` in `src/icecream.js`, drawn in `src/chick-draw.js`): ten baby penguins ride on the roof in a tower that leans with the steering (`race.sway`). What we learned: a gate that counts losses says nothing about what caused them. The first numbers passed with 24 runs in 100 losing a penguin, and the tower had done it in 1 of them. The rest were trees.

### v1.81.0 ✨ What is new, in one look (shipped)
The What's new card in three big pictures with More behind them (`newsCard` in `src/news.js`), and the second time all main screens were judged as one list. What we learned: three of the reader's top findings came from pictures of a state no player can reach (every world open, a coin count drawn too early, a New car! card over the screen). A sweep picture is made in a state the game itself gives.

### v1.80.0 🐠 A fish bowl on the roof (shipped)
Two hats from the baby fish run, after 50 and 150 fish home in all runs (`fish` in `HATS`, `iceHatNext` in `src/icecream.js`). A baby fish swims in the bowl. What we learned: a list that gains two things can overflow its card. The hats card scrolled on two sizes, and a tap on every hat still passed, so its check asks for no scroll now.

### v1.79.0 🐟 Baby fish (shipped)
A job in Deep Blue, from its own Fish tab: ten lost baby fish to bring home on each of the 8 roads, with sea urchins that scare one away. Save v42.

### v1.78.0 🍨 Ice cream hats (shipped)
A cone and a sundae to wear, after 50 and 150 friends served in all runs (`iceHatNext` in `src/icecream.js`). They come right after the rivals' last hat. What we learned: roads are kept in a small store under a key, so a new way to build a road goes into that key, or one race changes the next ones.

### v1.77.0 🍦 The ice cream run (shipped)
Alone on an Earth road with ice cream on the roof, 10 friends to serve and road cones to steer around. It opens from the Ice Cream shop. Rules in `src/icecream.js`, bots in `scripts/icebot.mjs`, target in `scripts/icerun.mjs`.

### v1.76.0 ❓ What wins each mystery car (shipped)
Each tile of All cars shows what wins its car (`tileWay` in `src/ways.js`, the rule of the Garage's own card). Three helpers read the code of v1.60 to v1.75 and found 18 faults, 16 of them fixed here, the worst a second open copy of the game writing its old save over the newer one. What we learned: every one of them had passed all checks, since no check plays the game twice at once, leaves a card by its small button, or drives on behind the result card.

### v1.75.0 🎢 Flips on the Moon (shipped)
The Stunt Show on the classic engine, with the rules of `src/stunt.js` and rings. What we learned: a bot that mashes the button showed that timing was worth nothing, so a flip not over at the landing now loses all flips of its jump.

### v1.74.0 💥 Crazy Last Car Out and Coin Truck (shipped)
Once a mode has given its last prize, each race there comes with a twist of the crazy races (`src/mode-crazy.js`), 49 in each mode. The level keeps it close, moved by what a twist is worth in levels.

### v1.73.0 🤪 Crazy bosses (shipped)
After the fourth crown a boss comes back with 6 to 9 crazy races on his own road (`src/boss-crazy.js`), each with its picture and its mark. The audit finds every list whose first item no scroll reaches.

### v1.72.0 👑 Big boss cards (shipped)
Each card on the Boss tab is one big scene on the road it is raced on, with one prize and the crowns still to win. The first boss can be reached on a phone held upright.

### v1.71.0 🍭 Toy roads in Candy Land (shipped)
The 3D roads wear Earth's looks in crazy races (`src/toy/dress.js`). What we learned: Earth's flat drawings stand well in 3D as cutouts that turn to the camera, and a whole land of them costs less to draw than the playroom.

### v1.70.0 🌑 Candy Land on the Moon (shipped)
Roads on the Moon, in Deep Blue and on Glacier Rink wear Earth's looks in crazy races, with their own twists (`DRESSED` in `src/crazy.js`). A bigger ⏸ on tablets.

### v1.69.0 🪐 Dress-up roads (shipped)
An Earth road wears the look of another one in a crazy race (`LOOKS` in `src/crazy.js`, the theme only). What we learned: the pictures of 16 roads were there already, and putting them on each other gave more new races than any new twist, with no pace to tune.

### v1.68.0 🗺️ The way to each car (shipped)
The Garage shows how to get a car the player does not have (`carWay` in `src/ways.js`), and its button goes there. A polish release: 18 lists of picture leftovers judged as one. What we learned: a helper that ranks all the screens at once finds what single reads never named (Home was brighter than Again after every loss).

### v1.67.0 🎉 Triple crazy (shipped)
Three twists at once (`TRIPLES` in `src/crazy.js`) for a road that had every pair, so a favorite road has 51 crazy races on Earth and not 29. What we learned: a child with one favorite road runs out of new things there long before a child who races all over, so that child has a bot and a gate of its own now.

### v1.66.0 🌴 Crazy races in Dino Jungle (shipped)
Every world has crazy races now (`crazyToy` in `src/toy/track.js`). Egg road and Vine road are its own. What we learned: a thing to catch has to be worth more than missing it at the ranks it comes at. With Mud Flaps a missed vine cost
0.3 seconds in a whole race, so a swing gives a push there now.

### v1.65.0 ☁️ Crazy races in Cloud Kingdom (shipped)
A won sky track can come with a twist too (`crazyToy` in `src/toy/track.js`). Balloon road and Rainbow ride are its own. What we learned: a floor under a number ("never slower than the track's own rivals") can hold it for one garage alone, and a thing
beside the car needs a look at the moment it is passed, not only while it is ahead.

### v1.63.0 🌊 Crazy races in Deep Blue and Glacier Rink (shipped)
Each has a twist of its own (Bubble road, Snowball road) and its own pace in `PACES`.
- Lesson: a pace number can do nothing for a second reason. On Snowball road the rivals lost so much speed to the snowballs that no number made them faster, and only a count of who hit what (`scripts/probes/balls.mjs`) showed it.

### v1.62.0 🌟 Crazy races on the Moon (shipped)
Each world names its own twists and how fast their rivals are (`PACES` in `src/crazy.js`). The Moon has seven, one of them its own, and 14 pairs.
- Lesson: a number that makes a race close in one world does nothing in another. At Earth's numbers the Moon's own rivals were as fast already, and only the reading beside the plain race showed it.

### v1.61.0 🌙 Crazy races (shipped)
Now and then a won Earth track is raced with a twist, or with two (`src/crazy.js`, the classic engine). It fills visits 26 to 40 of a new player.
- Lesson: things to find run out, and a few rules that combine do not. Eight twists on fifteen roads, alone and in pairs, are 435 races.

### v1.60.0 🎩 Win the hat! (shipped)
A rival brings a hat to a race and finishing ahead of it wins the hat (`src/hats.js`, both engines). It fills visits 17 to 25 of a new player.
- Lesson: a card that opens on the way into a race must come before `engineFor`. That call makes the other engine the one the frame loop draws, and an engine with no race in it stops the game.

### v1.59.0 🛞 Tires and Turbo you can feel (shipped)
Tires add speed in turns (`curveTop` in `src/stats.js`, `curveShare` in `src/physics-common.js`, both engines) and Turbo fills faster and lasts longer. One table, `UPS`, says what a level of each gives, and
`scripts/test-upgrades.mjs` gates each one alone.
- Lesson: an upgrade that made the steering quicker made a slow hand worse. Only the half that was turned alone showed it (`scripts/probes/upgrades.mjs`).

### v1.58.0 🏁 How close was it? (shipped)
A lost race shows how far behind the winner it was, as a small road on the result card. On Normal, rivals far ahead wait
more, so the next track up is lost by about a second.

### v1.57.0 🔑 The running treasure chest (shipped)
A chest on legs runs down Earth's roads after two quiet races, and driving into it finds one of 24 treasures (`src/treasure.js`, `tickChest` and `drawChest` in `src/engine.js`). It runs like a rare friend (`rareRun`), in a lane.
- Lesson: a Time Trial has no gift, so it was never counted as time with nothing new, though the player sits through it all the same (`surpriseTrial`).

### v1.56.0 🦆 Funny horns (shipped)
Ten horns (`MY_HORNS` in `src/horn.js`, their sounds in `src/audio.js`) are a third kind of surprise in the gifts, and `scripts/first-week.mjs` gates a newcomer's first seven visits.
- Lesson: the first reading blamed the game for two habits of the bot. The empty visits were still there once both were turned, so the fix aimed at the right thing.

### v1.55.0 🔒 Every lock shows the way (shipped)
A rank lock opens Racer Rank on what waits there (`lockTap`, `rankLine`), and its bars go to where they are filled (`FRONT_GO`). The gold frame and Main Street's sign share one rule (`goalTrack` in `src/ways.js`).
- Lesson: the walk through the first screens had never been taken on an upright phone, where RACE! was out of view.

### v1.54.1 🚗 After a win on Easy (shipped)
An Easy win opens no track, so the green button goes on to the same track on Normal (`keyRace` in `src/ways.js`), and the lock says so (`heldByEasy`).
- Lesson: a new way into a state (Easier) needs a look at every way out of it. The rule tests, the audit and the sweep were green, and a walk through a new player's screens in order found it.

### v1.54.0 🐢 A way out of lost races (shipped)
After two races in a row without a win, the result card's green button goes to an easier race (`src/ways.js`), and 🔧 Faster car opens the Garage.
- How it works: a race from that button carries its level in `run.diff`, read by `runDiff` in `src/main.js`, so the player's own pick (`S.diff`) stays.

### v1.53.0 🎁 Surprises in the gifts (shipped)
After two races in a row with nothing new, the gift holds a paint or a car sticker (`src/surprise.js`). The first hour is read by the minute and gated.

### v1.52.0 🐼 Panda and chick (shipped)
Two more pets that come with Ranks 17 and 19, so no wait for something new before the Moon is longer than 14 days.
- How it works: a pet may carry a `rank` (`petHere`, `petList` in `src/pet.js`). `newPets` in `src/main.js` lights the Garage's badge and its Pets tab.

### v1.51.0 🌙 The Moon bit by bit (shipped)
Four Moon tracks wait for Ranks 22 to 25, one each, so the Moon has something new about every two weeks.
- How it works: a track may carry a `rank` beside its `after`. `trackOpen`, `rankWait` (the lock's words) and `nextLockedIn` (the one locked card
  the list shows) are in `src/data.js`.
- Lesson: a chain of wins only paces a player whose car is at the edge. One who arrives with a strong garage runs down the chain in a day.

### v1.50.0 🚚 Win the Coin Truck (shipped)
The truck from the chase as a car, at the 24th catch, in the middle of Earth's longest wait.
- How it works: an `earn` car whose count is `S.chase.wins` (`earnHave` in `src/data.js`), so `earnCars` gives it after a race and on load. Its
  drawing is the chase's (`src/chase-draw.js`). `truckDef(car)` paints the truck to chase red for a player who drives this one.
- Lesson: a car that is fine as a rival can be too tall as the player's own. With the chase's full heap it hid the road ahead.

### v1.49.0 🚚 The Coin Truck (shipped)
A chase: bump a truck full of coins five times before the finish line. On the Boss tab from Rank 14, the start of Earth's empty stretch.
- How it works: the rules are in `src/chase.js` (both engines call `startChase`, `truckSpeed`, `bumpTruck` and `tickChase`), the load and the flying coins
  in `src/chase-draw.js`, the prizes in `levelReward`, which Last Car Out shares.
- Lesson: a chase needs a truck that tires. With a steady speed a level was either hopeless or done, and 1 chase in 3 had no bump at all.
  Also: `race.fx` sparks have never been drawn in 3D, though the race code makes them.

### v1.48.0 💥 Last Car Out (shipped)
A new way to race: at each of four signs the last car is out, and the finish line is the fifth. On the Boss tab from Rank 11.
- How it works: the rules are in `src/knock.js` (both engines call `tickKnock` at the end of a step), the sign in `src/knock-draw.js`, the
  prizes in `knockReward`. A car that is out waits far behind the start, so nothing meets it and the Replay needs no new number.
- Lesson: a mode raced against each track's own rivals was won every time, since tracks only open once the garage beats them. A ladder that
  goes up on a win and down on a loss keeps any garage at the edge. Measuring three rules took minutes and changed the design twice.

### v1.47.0 🦀 Friends in every world (shipped)
Rare friends on the Moon, in Deep Blue and on Glacier Rink, so no world has a long empty stretch any more.
- How it works: they are in `RARE` in `src/rare.js` with a `world` and an `at`, drawn like Earth's. `livesOn` says which tracks a friend lives
  on. `npm run career` gates the longest wait of the whole career (`LONG_GAP`).
- Lesson: a sweep picture can show another screen than its name says. The boss tab's picture had shown the Best car card for 30 releases.

### v1.46.0 🐉 Toy and sky friends (shipped)
Four rare friends in Toy Track World and four in Cloud Kingdom, each a sticker, in the longest waits of the whole career.
- How it works: the same as v1.45's. A friend in the sky counts its height from the road (`strollBase`), and the toy plane flies over the
  road itself (`road` and `x` in `src/rare.js`). `newThings` and `waitsIn` in `scripts/career.mjs` read the waits of the whole career.
- Lesson: on a track that bends all the time, nothing beside the road stays in an upright phone's narrow view. What must be seen there
  goes over the road, and `scripts/probes/stroll.mjs` shows how long each place is seen before anything is drawn.

### v1.45.0 🐒 Jungle friends (shipped)
Four rare friends beside Dino Jungle's roads, one in each rank from 46 to 49, each a sticker.
- How it works: `WILD` in `src/rare.js` says who comes when, `src/toy/wild.js` holds the shapes, `findStroll` in `src/toy/track.js` picks
  where they run, and `placeWild` in `src/toy/jungle-view.js` moves them. `scripts/wild-pics.mjs` draws the stickers from the shapes.
- Lesson: a thing beside a banked road can stand behind the road's raised edge. "In the picture" is not "seen" until that is counted.
- Lesson: a chance in each race is not a date. To fill a wait, a new thing arrives by the player's progress, and luck only says which race.

### v1.44.0 🦖 King Chomp (shipped)
Dino Jungle's boss, on Volcano Night from Rank 48, with a dinosaur car (spikes, teeth, a tail) and the Dino Skin paint to win.
- How it works: `dino` on a car draws its parts in `src/draw.js` and `src/toy/view.js`. `carFit` draws it smaller where a card has
  no room for them. `scripts/probes/boss-speed.mjs` finds a boss's speed.
- Lesson: a car with new parts is looked at on every card that shows a car, since each one sized its picture for the old shapes.

### v1.43.0 🌴 Dino Jungle (shipped)
The third 3D world: mud, vines, log bridges, a herd beside the road and a volcano at night, with three cars, a cup and a Lab kit.
- How it works: `LOGS` and `limitAt` (how far sideways a car can go), `HERD` and `herdAt` in `src/toy/track.js`. The herd is
  placed from the car's own distance, so the replay shows it too. `scripts/jungle-pics.mjs` draws the world's pictures.
- Lesson: check that a knob still turns. Past difficulty 14 a 3D rival never reached the speed its track asked for, so every
  number from 15 to 19 played the same. `PHYSICS.jungle.rivalAcc` fixed it, found only by racing one track at many numbers.
- Lesson: a car's power needs its thing on every track of its world. A kick after each vine was worth 0.0% on two of four.

### v1.42.1 🌙 A place for the Rover (shipped)
The Lunar Rover keeps the Moon's Tough tracks, the built track's card has 🏠, and Dino Jungle's first track is built, hidden.
- How it works: mud and vines are plain math in `src/toy/track.js` (`MUD`, `VINE`, `mudAt`, `swingAt`) and
  `src/toy/race.js` (`grab`), and their look is in `src/toy/jungle-view.js`. `npm run bots` gates the fewest days a car
  holds a track.
- Lesson: a car that swings has to touch what it swings from. With the vine's ring over the roof it read as a jump, and two
  straps to its sides fixed it in one read.

### v1.42.0 🐶 Pets everywhere (shipped)
The pet sits beside the car on the result card, rides in the Car Wash and has its own sticker. Last boxes of Always
something to look for (M7).
- How it works: `faceSlots` in `src/faces.js` gives the player's place more room when a pet rides, for the drawing and the
  tap alike. `scripts/pet-pics.mjs` makes the stickers from `drawPet`.
- Lesson: "was it ever the best pick" hides luck. Counting the days each car holds a track (`scripts/probes/places.mjs`)
  showed two cars at 1 to 4 days, long before a seed missed them.

### v1.41.0 🦌 Rare friends (shipped)
Six friends now and then run beside the road on Earth, each a sticker. First box of Always something to look for (M7).
- How it works: `src/rare.js` picks the friend from the track and the number of races raced, finds the stretch of road
  where it is best seen, and draws it. `scripts/rare-pics.mjs` makes the book's pictures from the same drawing.
- Lesson: a thing beside the road is in view for about a second. One that runs along with the car, placed from the car's
  own distance, is seen for 2 seconds or more at every size, and the replay needs nothing new on its tape.

### v1.40.0 🐾 Pets (shipped)
A puppy, a kitten or a bunny rides on the car and cheers. Fourth box of Things to find and keep (M6).
- How it works: `src/pet.js` holds the prices, when a pet cheers and the 2D drawing; `src/toy/view.js` has the 3D toy. It
  cheers only from numbers the replay's tape keeps, so a replay shows the same cheers.
- Lesson: a price ladder can fill an empty stretch. The second and third pets were priced from the career's coins so they
  come between Big Bruno and the Moon.

### v1.39.0 📺 Replay (shipped)
The card after a race plays its last 5 seconds again, on the classic road and in 3D. Third box of Things to find and
keep (M6).
- Career (release check): Rank 45 on day 763, no 3D Rank 35 on day 359, strategy bots within 13% at Rank 10.
- How it works: both engines write the numbers their drawing reads to a tape at the end of each step (`src/replay.js`),
  and the replay puts a moment back on the race and calls the race's own render. A new number a drawing reads goes in
  the tape's field list, and `scripts/test-replay.mjs` fails when it does not.
- Lesson: a frame gate case that loops or throws hung the gate for minutes with no word. Each case now has a time limit
  and reports an error in a frame.

### v1.38.0 📖 Sticker book (shipped)
A sticker book on the Trophy Room's shelf fills as the player sees new things in races: worlds, weather, bosses and
friends beside the road. Second box of Things to find and keep (M6).
- Career (release check): the book full on day 675 of 773 to Rank 45, the first sticker on day 1, the longest wait
  while Earth opens 11 days (21 at most), each world's sticker the day it opens. No 3D: 23 of 23 by day 315 (Rank 35
  day 357). Kid seeds wait 8, 17 and 10 days. Strategy bots within 13% of the best at Rank 10.
- Lesson: steps probed alone (`__sweep([steps])`) passed and failed at every size in the full sweep, because the steps
  before them leave state behind (a new car waiting, whose card hid the pop). A new step is probed once through the
  whole sweep at one size first. And a picture finding about a kind of thing ("gray spots read as blank") is fixed for
  every one of that kind in the shot, not only the ones the reader named: it took four reads here.

### v1.37.0 📸 Photo album (shipped)
Every picture 📸 takes hangs on a wooden wall in the Trophy Room, newest first, and a tap opens one big with ◀ ▶.
First box of Things to find and keep (M6).
- Lesson: a sweep step proved in probes on fresh saves failed at every size in the full sweep, whose late save had
  today's gift card over Main Street. A new step is probed on the sweep's late save too, and a check reaches a place
  the way a child does, closing what pops up with its own button.

### v1.36.1 ⏸ Every track can be finished (shipped)
A bot builds 100 tracks in the builder and races every one it accepts (Make your own's target, M5), and the race's
pause button stays on screen on an upright phone and with a full top bar.
- Lesson: a Toy Track World fall puts the car down past the gap, so a kid bot always finishes; a speed line alone
  passed a track full of falls, and only counting the falls made the check able to fail.

### v1.36.0 📷 Photo mode (shipped)
Pause a race, tap 📷 Photo, move the camera round the car with a finger and save the picture with 📸, on the classic
road and in 3D. Sixth step of Make your own (M5).
- Lesson: a camera a child moves finds views the race camera never shows. Swung round in 3D, the rivals behind the
  car stood between the camera and the car, so the race's rule for cars in the way had to follow the photo camera too.

### v1.35.0 🎨 Car painter (shipped)
The Garage's Paint opens a painter: a paint for the body, the roof and the wheels, and up to six stickers dragged
anywhere on the back of the car, shown in 2D and 3D races. Fifth step of Make your own (M5).
- Lesson: a sticker small enough to look right on the Garage's car is too small for a finger to drag. The painter got
  its own screen with the car as big as it fits, and the stickers moved beside the car, where a long list of paints
  had pushed them below the fold.

### v1.34.0 🔧 Share a track (shipped)
A built track can be shared as a picture code a phone opens, or as a code a grown-up types on My tracks. A link puts
the track on the shelf and opens it in the builder. Fourth step of Make your own (M5).
- Lesson: a button the script clicks can still be one no finger reaches. The turned title of every long-titled screen
  lay over the middle of ◀ on a 360 px phone, and every check clicked ◀ from a script; the audit now taps where a finger would.

### v1.33.0 🏔️ New track pieces (shipped)
The builder gains a hill, and once Cloud Kingdom is open a bouncy cloud and a rainbow, each measured with the slowest
and the fastest full car. A picture card names new pieces the first time they show. Third step of Make your own (M5).
- Lesson: a cloud that sits in one lane is a gamble for a child who placed it; three across the road make the piece do
  what its picture says for every car, and the race had to look for the cloud in the car's lane, not the first one.

### v1.32.0 💾 My tracks (shipped)
Tracks raced in the builder are kept, up to 10, on a My tracks shelf of small board pictures; a tap races one again
or changes it. The built race's result card shows the track. Second step of Make your own (M5).
- Lesson: a list painted while its screen is hidden keeps its old scroll (setting scrollTop on a hidden element does
  nothing), so it is set after the screen shows, and the sweep checks the list opens at its top.

### v1.31.0 🔧 Build your own track (shipped)
Toy Track World has a builder: six pieces on a grid of the playroom floor, a glowing square for the next piece, and a
race on the track the moment it comes back to the start. First step of Make your own (M5).
- Lesson: a tray that only refuses moves that break a rule at once still traps a child. Tapping only allowed pieces,
  74 in 100 random builds ended with every piece grayed out. A builder for a young child offers only moves that can
  still be finished (a path search), and a bot proves no build gets stuck.
- Lesson: a picture drawn by code needs its own check of its shape. A canvas arc flag drew every left turn as three
  quarters of a circle; the node tests of the rules were all green, and only the first sweep picture showed it.

### v1.30.0 🎈 The Cloud Puff (shipped)
Cloud Kingdom's special car, earned with 35 cloud bounces, zooms ahead after every Cloud landing. Coins in the 3D
worlds are a bright gold.
- Lesson: a new car can take every win of an older car of the same kind. The Cloud Puff was first made Fast, a step
  above the Sky Streak, and the career found the Sky Streak never the best pick. Pick a new car's kind against the cars
  next to it on the ladder. `npm run bots` fails on it (every car the best pick at some point), and one career run
  shows it in minutes, before the full check.
- Lesson: a gate that counts "the pick is the fastest" counts coin flips between cars that tie. The Best gate read
  89.5% to 98.2% on 12 sets of garages of the same code, and 63% of its misses were under 0.5%, inside two 12-race
  means' own luck. Count a tie as a tie (within the measured luck) and judge the sets together.
- Lesson: pin every engine. The race bot has a classic and a 3D engine, each with its own race counter, and every probe
  pinned only the classic one from Toy Track World on. A pinned race is checked to read the same after other races.
- Lesson: a color the light can change is not the color the player sees. Bright yellow coins came out flat orange
  under the 3D lights and tone mapping. A thing that must look exactly like its picture on the HUD gets a painted face
  on an unlit material, and the helper reads it before it ships.

### v1.29.0 ☁️ Cloud Kingdom (shipped)
A second 3D world in the sky: four tracks with rainbows, bouncy clouds and wind, a cup, Queen Nimbus, three cars and
Racer Rank up to 45. A frame gate now measures the 3D view on a slowed processor.
- Lesson: a bot that waits for every track in the list (here, to move up to Hard) stalls on a world nobody can see
  yet, so the career's Toy era ran 30 days slow until it counted only the tracks a player can see. Lists the bots read
  come from the shown things, like the screens.

### v1.28.2 🏁 Top rank, and M3 done (shipped)
At the top of Racer Rank the four gauges show full with a ✔ and no count. Prices the player cannot pay yet are red on
the All cars grid and under paints. The career run now proves each world lasts at least 7 days, which ends M3.
- Lesson: a check that finds nothing to check must say so. The price check first matched the coin as text, while the
  game draws it as a picture, and only its "no price to check" line showed it was looking at nothing.

### v1.28.1 🧸 Hide what cannot run (shipped)
On a device that cannot show 3D, Toy Track World and all it gives are hidden and Racer Rank stops at 35, proved by a
career run with no 3D in the release check. On a short screen four worlds or more show as pictures on the world bar.
- Lesson: a world that may not run on every device is a gauge that may never fill. A rank cap belongs to the worlds
  the device can show, and the career run plays both kinds of device.

### v1.28.0 🥇 Stunt Show (shipped)
A Stunts tab in Toy Track World: the car alone on a Toy track, scored on loops, air time and flips (🚀 in the air
flips the car), with three medals per track that each pay coins once.
- Lesson: a score that grows with car speed can shrink too (a fast car clears two close gaps in one leap and flies
  less), so medal scores are measured on an early and a full garage and take the lower.

### v1.27.0 🎢 Toy tracks (shipped)
Four new Toy tracks between the old four: Double Loop (two loops back to back), Toy Box Jump (a big jump over a toy
box), Choo-Choo Chase (a toy train rolls beside the track) and Bedtime Dash (the playroom at night, headlights on).
Toy popups stay solid until near their end.
- Lesson: a launch that grows with speed and slope has no ceiling. A new jump gets a lower and an upper limit, checked
  with the slowest and the fastest car that can reach it.
- Lesson: in Toy World the room's reflection map lights the floor more than the lamps do, so a darker mood turns it
  down, and a thing beside the track goes on the inside of the curve, where the chase camera looks.

### v1.26.0 ⛄ Glacier tracks (shipped)
Four new Glacier tracks between the old four: Ice Bridge (ice bridges over deep cracks), Snowball Roll (snowballs roll
in and stop in a lane, steer around), Penguin Slide (penguins slide toward the road) and Snowstorm Run (a storm with
the headlights on). The headlights light up the road ahead. The Snow Cat comes after 100 drift boosts.
- Lesson: at the end of the game the top car of each kind takes every track of its kind, so adding a track of one
  kind moves the "no car on more than a third" line. The strategy bots caught it, the default career did not.

### v1.25.0 🌀 Ocean tracks (shipped)
Four new Ocean tracks between the old four: Sunken Ship (tunnels through sunken ships), Whirlpool Way (whirlpools pull
a car in and spin it), Turtle Cove (sea turtles swim over the road) and Midnight Zone (deep and dark, headlights on).
A locked track shows the track to win first on a white badge in its own colors.
- Lesson: a thing that crosses the road must cross near the car, or the picture shows a speck (the Moon rockets and
  the Ocean turtles both). And a bigger badge in a line of text can wrap the line and move what sits above it.

### v1.24.1 🏆 Best badges hold (shipped)
The Best badge reads measured numbers for each track: what each special power is worth there (early and full) and
how much a Tough car gains on Glacier snowbanks. Its check races three sets of garages, and close calls race 12 times.
The What's new card has a speaker and never scrolls.
- Lesson: before fixing a rule a gate calls wrong, check the gate's own luck. Five of eight "wrong" calls were right
  once raced 15 times. And a measured table with a test for every track beats a world average that hides an 8% swing.

### v1.24.0 🌠 Moon tracks (shipped)
Four new Moon tracks between the old four: Meteor Shower (falling stars to drive through for a boost), Rocket Launch
(rockets lift off beside the road), Big Crater Jump (ramps throw cars high over deep craters) and Dark Side Dash
(headlights on, no sun or Earth in the sky).
- Lesson: a gate that races many cars in a row must pin every random source, or adding a track moves its answer on
  tracks nothing touched. And a gate that passes on one fixed seed may only fit that seed: try others now and then.

### v1.23.0 🦘 Special powers (shipped)
Each special car's power now wins time at home: the Moon Hopper springs ahead after a Moon landing, a current carries
the Deep Diver forward, and the Snow Cat zooms off after smashing a snowbank, each about 3% of a race. The Best card
shows a small picture of the car being driven.
- Lesson: at full upgrades Turbo and boosts run most of a race, so more boost time is worth almost nothing. A power
  has to push past a boosted car's top speed to matter, and a probe has to pin its random seeds to see a 1% effect.

### v1.22.0 🏠 Home tracks & holidays (shipped)
Each of Earth's six prize cars is faster on one Earth track of its own, so all 29 cars are the best pick of the garage
at some point of the game. Main Street dresses up for fall, winter and summer by the calendar.
- Lesson: a side prize that arrives with no upgrades can never beat the car the player has spent on, however good its
  numbers look. A small place of its own (one home track) gives it a job without touching the ladder.

### v1.21.0 ⚡ Track kinds (shipped)
Every track is a Fast, Grippy or Tough track, shown as a badge on its card, and a car of that kind is 6% faster
there. The top cars became sidegrades: no car is the best on more than 10 of the 32 tracks at the end (Wind-Up Rocket
was the best on all of them). The home bonus is 10%, and the Boost Buggy's booster power is smaller.
- Lesson: a trait that changes how a car handles barely changes race times (about 1%), so it never decides which car
  is best. A choice only matters when its effect is as big as the gaps between the cars, and the measurement says so.

### v1.15.1 🧹 Tidy up (shipped)
The leftovers from four picture reviews: one coin total and the rival's face on the result card, an arrow over the
player's toy car, upright toy boxes, plainer Lab, Garage and Main Street, and an upright phone size in the sweep.
- Lesson: a new sweep size finds things at once. The first 360x740 sweep found three layout problems that had been
  live for many releases. The sweep's sizes should cover every screen shape the rules name.

### Next
Still open for the owner: whether late-game curves should need more steering (X3). The Turbo Lab leftovers
(locked-box opacity, the bright poster) wait for the owner too.

### Later: more worlds
Cloud Kingdom, Dino Jungle, Neon City and Gravity Flip, about one world per release in the Next Gen engine, each
raising the rank cap by 5 with new cars and a boss. **Turbo God** (Rank 60) arrives with the last one.

## 🚀 Next Gen: Toy Track World (the big leap)
A late-game chapter that feels like a whole new game Carter advances into: **plastic toy-car tracks** with side
walls, **loop-the-loops**, banked curves, jumps between track pieces and **booster stations** (spinning wheels that
fling the car forward), all set in a giant playroom.
- **A new engine:** true 3D track pieces (straights, curves, loops, ramps, boosters) on a path the car follows,
  with wall collisions, loop physics (enough speed or you fall off!) and a chase camera. Built as a separate
  module so the classic game keeps working; likely WebGL (three.js) for the 3D.
- **A new look:** the graphics jump from today's flat retro style to a shinier, more futuristic one (glossy
  plastic, lighting, reflections). The leap itself is the reward: Carter "graduates" into it.
- **How you get there:** Rank 35 plus the 🪄 Shrink Ray research, with a big "the game levels up" moment.
- **Track Builder fits here:** snapping plastic track pieces together is the most natural track builder.
- **Name:** "Toy Track World" in the game (Matchbox is a toy brand name, and the game is public).
- **Plan:** a prototype release (one test track with loops and boosters working), then the world (cars, tracks,
  bosses), then the builder.

### v2.x Make your own
A track builder (Carter designs tracks from curve, hill, ramp and boost pieces), a car designer, a car
showroom, holiday events (Halloween, winter, his birthday), photo mode.

## Ideas parking lot
- More Earth tracks wherever the race simulator shows a difficulty gap.
- A pet sidekick that rides along and cheers. Weather on Earth tracks.
- The City of Piqua's feather in the Q, if we find a version that looks good (set aside in v0.13).

## Known issues (not fixed yet)
- Saves from before v0.13.1 lost tracks that were open under the old "3rd place opens the next track" rule but
  never raced.
- On a device that can't show 3D, the Toy Track World goals and cars can't be finished, and a daily mission can
  still pick a toy track.

## Notes
- Over plain `http://` Chrome can't install the app; the https site can.
- All numbers are starting points; the career simulator and Carter's play decide the final values.
