# Turbo Dash: plan

This file is the roadmap the scheduled task works through, every 4 hours. `ROADMAP.md` keeps the history, the
lessons learned and how the game fits together. `CHANGELOG.md` lists every release.

## How the task works through this roadmap
1. **Pick the next box.** Take the first unticked box in the first unfinished milestone. Work boxes in order for
   as long as the run lasts. A big box may take several runs: commit working steps, and note where you stopped.
   A new check counts as a working step only once it has passed and has been seen red on purpose; before the run
   stops, stash anything that has not (v1.18.0). A working step is committed only behind a passing test, chained
   with `&&` (`npm test && git commit ...`), never after a `;` (v1.21.0). Every step commit also writes a
   `Stopped at:` line in the box's Notes (what is done, what is left, which checks have run), so a run that ends
   early leaves the next one a map, not only commit titles (v1.22.0, seen twice: v1.18.0 and v1.22.0 were built by a
   run that stopped before its release with nothing in the box).
   A release's changelog entry, version bump and What's new entry go in one commit, and `npm test` fails when the
   newest `CHANGELOG.md` entry names another version than `package.json` (2026-11-26, seen three times: v1.18.0,
   v1.22.0 and v1.23.0 were each left built but unreleased, and v1.23.0's changelog said "shipped" with no bump).
   A new sweep check runs at all 7 sizes, green, before the commit that adds it, not only at the one size it was
   built on (v1.24.1: the What's new check, tried at one size, failed five sizes on a pixel of rounding, and the
   run that built it stopped there with the release half made). A step that changes `styles.css` or a screen's
   markup runs `npm run sweep` at every size before its commit, or its `Stopped at:` line says "not swept" (seen twice:
   v1.22.0's Garage at 1024x600, and v1.25.0's locked-card badge pushed the lock onto the track's picture).
   A change to a card or a list is tried first at every size it can touch with `scripts/probes/sizes.mjs` (a minute, one process per size;
   v1.45.0: a new row in the book and a new line on the boss card each failed a 25 minute sweep).
   A new thing's sweep frame goes to the picture helper (pictures only) in the step that adds it, not at the release
   (seen three times: v1.24.0's rocket, crater and stars, v1.26.0's penguins and v1.27.0's train and night room each
   read wrong, and each was found only in the release's review). That step's `Stopped at:` line quotes the helper's
   verdict on those frames ("helper: ok", or what it found); a step that adds a frame with no verdict is not done
   (v1.28.0, the fourth time: step 3 added six frames and stopped with "the picture helper next", and the release's
   review found the coin popups reading as stunt points). A fix of something a picture review flagged is done only when
   the helper reads its new frame as fixed (v1.30.0, the fifth time: the brown 3D coins made bright yellow went into
   the release with no verdict and read as flat orange discs). A helper's finding the run thinks is already right is
   measured from the pixels before it is left (a color read from the saved picture, a size in pixels), and a finding
   two reads make the same way is fixed, not argued (v1.35.0: the short-of-coins prices were left as "already red"
   after the first read, read as gold again in the second, and the pixels were a pink-red that looks gold beside a
   gold coin at 12 px). A finding about a kind of thing ("the gray spots read as blank") is fixed and checked for every
   thing of that kind in the shot, at the smallest size, before the next read, not only for the ones the reader named
   (v1.38.0, the fourth release in a row whose fix needed another try: the named square pictures were fixed, the pale
   ones the reader had not named faded out, and it took four reads). A shell line that ends in `&` sends the whole `&&` chain before it to the background, tests and commit included:
   start a long check in the background on its own line, never at the end of a chain that commits (v1.29.0: a chain
   ran its commit and a sweep in the background, its log was read half written, and a second sweep was started on the
   same port). The test before a commit sends its output to a file, never through a pipe: `npm test > log && git
   commit`, or `set -o pipefail` first (a background `npm run check; echo` also reports success for a red check, v1.44.0) (v1.34.0, seen twice: v1.33.0's step commit followed a separate test, and
   v1.34.0's followed `npm test | tail`, whose exit code hid a red emoji check). A box's notes say "Released" only after the push
   (v1.27.0's notes said it while the release was still uncommitted).
   A step writes a `Working on:` line in its box's Notes before its first source edit (what it is building and how), so a
   run cut off before its first commit still leaves a map (2026-12-13: the run of 2026-12-12 built all of Photo mode's
   step 2 and stopped with nothing committed and nothing in the box; the fourth run to stop mid-step). While a sweep
   runs, edits go to the scratchpad only (2026-12-13: a source file saved during a sweep reloaded its page and lost it).
2. **Release.** Run the release checklist below.
   - Green: publish, tick the boxes you finished, and add a one-line `Notes:` under each.
   - Red: fix it, or stash the broken part and publish what is green. Never push red.
3. **Targets.** The last box of each milestone is its target: one measurable line, proved by a test, the race
   sim or the career run. The milestone is done when its target passes.
4. **Target missed.** Add the fix box it needs just above the target and keep going.
5. **Decisions.** Decide sensibly and write the decision in the box's note. Never stop to ask the owner. Things
   only the owner can decide are listed under "Waiting for the owner": leave them alone.
6. **Editing by hand.** Anyone else working in this checkout checks `.work-lock` (git-ignored) first and writes
   it while they work.

## Rules from the owner
The rules for every game in this folder are in `CLAUDE.md` in the parent folder. They all apply here. These are
Turbo Dash's own rules on top, and they win where the two disagree.

- **The player is young and does not stop to read.** Anything important blocks the way and works with pictures.
  One word per button where possible. Every new mode gets a first-time explainer made of pictures.
- **Keep the look.** Retro pseudo-3D road, bright flat colors, chunky shapes drawn in code, cars from behind. No
  photos, no heavy effects. Toy Track World and later 3D worlds are the planned exception.
- **Winning is earned.** Hands-off driving finishes last (`npm run sim -- start`). The starter car does not win
  the first race. A track opens only after a Normal or Hard win on the one before.
- **There is always a track the player can almost win.** Tracks stay closely spaced in difficulty.
- **Measure a number before it ships** (v1.19.0). A new goal, price or power gets its number from the career run's
  counters or from the same seeded races with and without it, and the notes say how it was measured. A with-and-without
  measurement pins every random source (`Math.random` and the race counter `raceSeq`), shows 0.0% for the same car
  run twice, and is taken on an early garage (low upgrades, no Lab) as well as a full one, because the Best gate races
  random early garages (v1.23.0, seen twice: v1.21.0's unseeded career moved by days, and v1.23.0's probe was 1% off
  for the same car and missed that the first Snow Cat power was worth 5.6% with no Lab).
- **A new thing that moves does its moving near the car** (v1.26.0, seen three times: the Moon rockets, the Ocean
  turtles and the Glacier penguins each moved only while far ahead, and the first sweep frame showed a speck). Its
  motion happens within about 30 road pieces of the car, a physics check pins where it is at a near distance (seen red
  on the far version), and its sweep frame is placed where it moves. It is also drawn big enough to read from the chase
  camera (v1.27.0, the fourth time a first frame showed a new thing too small: the toy train at real toy size read as
  more floor toys).
- **A launch or push that grows with speed has a ceiling** (v1.27.0). A new jump, booster or wind is checked with the
  slowest car that can reach it and the fastest full car, not only a middle one: on the old jump formula the big jump
  would have thrown a full Toy Racer up for five seconds.
- **A 3D world is hidden where it cannot run** (v1.28.1). Everything a 3D world gives (its tracks, cars, cup, boss,
  goals, research, rank unlocks) carries its `world`, so `shown()` in `src/data.js` hides it on a device with no 3D,
  and the ranks it adds sit above the first 3D world's rank, where that device's cap stops. A new 3D world (Cloud
  Kingdom) keeps both true, and the no-3D career step in `npm run check` proves it.
- **The world bar is a bar that grows** (v1.28.1, the third time a fuller state than the sweep's saves broke a screen:
  v1.22.0's home line, v1.24.1's What's new card, and now four world buttons pushing the Earth cards into each other at
  740x360). The sweep fills it with every world the game can show (`s-tracks:allworlds`), on Earth, whose cards have
  the most rows, at every size. A new world, tab or chip on the track list is checked there in the release that adds it.
- **A new thing beside the road is measured in seconds seen** (v1.41.0). Driving by, a thing the size of a tree is in view
  for about a second. A new roadside thing the player should notice runs along with the car, placed from the car's own
  distance (so the replay shows it too), and a node check counts from the race's own render how long it is big enough and
  on the screen, on every track it can be on and at a phone's, an upright phone's and a tablet's size.
- **Beside the road is not yet in view** (v1.45.0). The outer edge of a banked road, a booster gate or a pop-up word can stand before a thing the
  geometry puts in the picture. A check of a new roadside thing in 3D asks `strollSeen` (or the like) with the road's edge counted, and its
  frame is looked at with the car's own words showing.
- **A picture shows the screen its name says** (v1.47.0). A sweep picture of a tab or a card first closes or marks as seen every card that can open over it,
  and the run that adds it looks at it once. The boss tab's picture showed the Best car card from v1.17.0 to v1.46.0.
- **A counter is checked at its longest** (v1.46.0). A chip or a cell with a count is filled by the audit with the longest count it can reach, never
  with a new save's 0: the special car's chip broke a phone's track list only once it held a word more.
- **A date comes from progress, not from a chance** (v1.45.0). A new thing meant to fill a wait arrives when the player is a set part of the way to
  the next rank (`rankShare`), and its chance per race is high until it is found. A small chance per race moved it by weeks.
- **Luck that must differ between visits hangs on the save** (v1.41.0). The race counter `raceSeq` starts over each time
  the game opens, so a pick from it alone gives the same first races every day. Use a number the save keeps (`S.races`).
- **Bots read the shown lists** (v1.29.0). A bot or a check that waits for "every track" (or car, goal, world) reads
  the things a player can see (`shown`), like the screens do. The career bot waited for a Normal win on every track
  before racing Hard, the hidden Cloud tracks never got one, and the Toy era ran 30 days slow on every seed.
- **The track list's tab row is full** (v1.31.0, seen twice: v1.28.0's Stunts and v1.31.0's Build each pushed the
  tabs past a 360 px phone, and each time the words shrank to fit). A new mode for one world opens from an existing tab
  or from inside its own screen, never as a seventh tab, and a tab the sweep finds too wide is not fixed by shrinking
  the words again.
- **A new picture borrows no other picture's mark** (v1.33.0, seen twice: v1.31.0's loop wore the booster's mark, and
  v1.33.0's cloud piece wore the ramp's dashed flight arc, so a child saw two jump buttons). A new tray piece, button or
  chip is drawn with marks no other one on that screen uses, and a thing with height (a hill, a jump) is drawn from the
  side, since from above it read as a bush or a pond.
- **A made layout is checked on many seeds** (v1.42.1). A check of what a random track must never do (a loop inside a vine's
  swing, a cloud too near a gap) runs on 40 other seeds too, since the one shipped track can be clear by luck: the vine check
  stayed green on a broken copy until it did.
- **A number that sets how hard something is, is turned both ways first** (v1.43.0). Before a new track, boss or world is tuned, the
  same race runs at a much lower and a much higher number, and the wins must move. Past difficulty 14 the 3D rivals never reached
  the speed their number asked for, and every track from 15 to 19 played alike.
- **OK never stands beside a button that does something** (v1.53.0). A child reads it as yes. The second button says what it does (Later, No). Cards from before are on the polish list.
- **A check near its time limit says so** (v1.53.0). The sweep prints each size's audit time and warns from three quarters of the limit. A new audit step is one case with the longest content, not
  one for each thing in a list that shares the same card: every step runs on three saves at eight sizes.
- **A list that opens again opens at its top** (v1.43.0). A screen that scrolls sets its scroll to the top each time it opens.
- **A sticker is the thing's own drawing** (v1.42.0, seen twice: v1.41.0's rare friends, then the pets). A thing the game
  draws itself gets its book picture from that same drawing, by a script with a test, never from a stock emoji.
- **A card over a paused race hides the race's tips** (v1.36.0, seen twice in one release: the horn tip and its finger
  lay over the photo card, then over Paused on the pause card itself). A card that gains a button gets its own sweep
  picture in that step (the pause card had none, so the horn tip over it was never seen).
- **A dark picture sits on a light ground** (v1.36.0, seen three times in one release: ➕ ➖ on the race's dark buttons,
  the ➕ in the first card's words, and 📷 on the pause card's Photo button). The emoji pictures ➕ ➖ 📷 are dark gray,
  so on a dark button or card they stand on white (`.ph-chip` in words, a white button for a button of their own).
  A picture with pale parts stands on a colored dot instead (v1.36.1: the 🏠's cream walls read pale on the dark button,
  then pale again on a white dot, and read clearly on sky blue, `.ph-chip.sky`).
- **A new way in is walked to its end** (v1.54.1). A button that starts something new (an easier race) is played on in a check: won and lost, and each next card has a way on that is not only Again and 🏠. The Easier button
  of v1.54.0 led to a win that opened nothing and said so nowhere. `scripts/probes/first-screens.mjs` walks a new player's screens in order, and runs in every release that changes one of them.
- **A walk is taken at every shape** (v1.55.0). `first-screens.mjs` runs at a tablet's, a wide phone's and an upright phone's size (1280x800, 740x360, 360x740), side by side. A probe that stops at one of them is read as a
  fault of the game first: the upright walk stopped because RACE! was not on the screen.
- **Every old save loads.** Any change to the save adds a port and a fixture in `scripts/test-saves.mjs`. Only
  `turbodash.*` storage keys.
- **A check reaches a place the way a child does** (v1.37.0, seen twice in one release: the photo check's new Trophy
  Room step passed in probes from fresh saves and failed at every size in the full sweep, where today's gift card lay
  over Main Street; the album's fill left its races with the dev `goHub`, which left the race's tip and HUD dot over
  the room in the pictures). A check leaves a race with 🏠 Home on the pause card, closes a card that pops up with its
  own button, and a new sweep step is probed on the sweep's late save (`__mid()`) as well as a fresh one.
  v1.38.0, the same again: the book's steps passed in `__sweep([steps])` probes and failed at every size in the full
  sweep, since a probe of named steps skips the steps before them, and those left a new car waiting (its card hid the
  pop) and stickers that open the book's first card in the plain room shot. Before the first full sweep, a new step is
  probed once through the whole `__sweep()` at one size (about 8 minutes), not only alone.
- **A thing the drawing reads goes on the tape** (v1.39.0). The Replay draws a race with the race's own drawing, from the
  numbers in `FIELDS` in `src/replay.js`. A new number a drawing reads is added there, a thing a race changes once (a
  coin taken) goes through `tape.mark`, and `scripts/test-replay.mjs` gets the track that shows it. The next box, the
  pet, cheers at a pass and a jump: what it does comes from numbers the tape keeps.
- **A check that scrolls looks first** (v1.40.0). An audit step that scrolls a button into view before it taps it first
  checks, with nothing scrolled, that the buttons a tab or card is for are on the screen when it opens, on the sweep's
  late save (`__mid()`), whose screens are the fullest.
- **A car with new parts is looked at on every card** (v1.44.0). Each card sizes its car for the shapes there were, so the Chomper lost
  its spikes and tail on two of them. New parts go through `carFit` in `src/draw.js`, and the audit reads the picture's edge pixels.
- **A prize is shown, not named** (v1.44.0). A car, a paint or a pet the player wins appears as its own picture, never only as a word beside
  a stock emoji.
- **An audit step cleans up as it leaves** (v1.48.0, the third time: v1.37.0's album, v1.47.0's Best car card). A step that shows a result card first
  sets the save's counts to a new player's and closes any waiting New car! card, and a step that starts a race leaves it with ⏸ and 🏠 Home.
  A check that finds a button covered names the screen that covers it. The first full sweep of v1.48.0 lost 15 minutes to one such step.
  v1.51.0, the fourth time, in the sweep's pictures (`EXTRA`): a new picture step goes right before one that sets the whole save (`__mid()`), and
  `scripts/probes/shots.mjs <folder> all <size>` runs them in the sweep's order first and names one that did not open.
- **A wait is the bot's until its buying rule was turned** (v1.51.0). Before the game is changed to fill a wait in the career, the probe turns off the bot's own
  rule at that spot (what it saves for, what it buys first) and reads the wait again. The last wait before the Moon was the bot saving twice a price.
- **The player's own car is looked at from behind the wheel** (v1.50.0). A thing that is fine as a rival can hide the road as the player's own car. A new car's race
  frame on the classic road shows the road ahead of it, at a tablet's and a phone's size.
- **A cause is a guess until one thing alone was turned** (v1.49.0). A box that names why something is off says "guess" until a probe has changed only that
  thing and seen the effect move (`scripts/probes/ablate.mjs`). A box said tires and grip on Asteroid Alley, and tires were worth 0.0%.
- **Each case in a gate has its own seed** (v1.40.0). A sim gate that races many tracks or cars seeds each one from its
  own name, never from one stream they share, and races a close call at least 40 more times before it says red.
- **A picture of a result card has its 📺 Replay** (v1.58.0). A card made with no race behind it hides that button, and a new thing was placed under it in nine pictures the helper called fine. A new picture of a card
  shows every button a real race gives it (`r-replay`), and a check that finds a thing covered names what covers it, a passing line of text (`#toast`) too.
- **A changed rule runs its old steps too** (v1.56.0). A change to a rule or a card runs every audit step of that card in `sizes.mjs` before the full sweep, not only the new ones. The horns
  came first from Rank 4 on, the older steps of the gift's card stood on a late save and waited for a paint, and a 14 minute sweep came back red at every size for it. A step sets every number its rule reads (here the rank).
- **One script writes one file, and starts when a number is new** (v1.59.0, seen three times in one release). `src/best-table.js` was written by two scripts, and the second dropped the first one's table. A script that writes a file
  the game imports reads it as a whole (`import * as`), or a new table stops the script that would write it.
- **A stronger number runs the gates that guess with it first** (v1.59.0). A change to `statsFor` runs `npm run sim -- best` (7 minutes) before anything is drawn or written up, since the Best rule is a guess about those numbers.
- **A sweep picture of a moment stands still** (v1.59.0). The picture is taken 0.7 s after its step, so a thing that lasts less (sparks, a pop) is gone. The step stops the race (`r.update = () => {}`), and the next one lets it go.
- **A number that changes its meaning is looked up everywhere** (v1.59.0). When a part of a car's speed moved out of `maxSpeed`, everything that reads `maxSpeed` as "how fast this car is" went a little wrong: the Best rule, the rival of
  the week's limit, the Garage's bar. Grep every reader in the step that moves it.
- **Things that take turns are listed in one order** (v1.61.0). What a race can bring comes in this order: a rare friend, a treasure chest, a crazy race or a hat (in turns), nothing. A check or a save that waits for one of them first has everything before it found, or it waits for ever.
  An audit step never loops until luck helps it: it sets the save so the thing comes on the first try.
- **A gate of its own runs last, on the last code** (v1.61.0). A new line that reads within 10% of its limit is read on 24 seeds before the release check, and again after the last edit of any rule, however small: bigger coins moved every seed's luck and cost a 16 minute check.
- **A number taken to another world is read there again, beside the plain race** (v1.62.0). Earth's rival speeds for a crazy race did nothing on the Moon, where the plain rivals drive as fast already. Every check was green, and only the probe's plain line showed it.
- **A number that moves nothing is counted, not raised** (v1.63.0, the third time: v1.43.0's rivals past difficulty 14, v1.62.0's pace on the Moon, and Snowball road). When wins stay the same at a much higher number, a probe counts what holds
  the cars back (hits, share of their own speed) before the number is turned again, and the test that guards it turns the number up and wants losses.
  v1.64.0, the fourth time (Toy Track World, rivals still speeding up): a new world's pace probe starts with the rivals' speed over time (`toy-pace.mjs`), and the pace is read on the first garage there and the last one, not on one in the middle.
- **A reward is worth something at the ranks it comes at** (v1.64.0). Before a reward is built, count what the player there already has of it. Blocks that filled Turbo were worth nothing where Turbo burns 87% of the race.
- **A probe that checked nothing says so** (v1.64.0). `sizes.mjs` said ok at 8 sizes for a step name that does not exist. A tool that takes names fails when none of them ran.
- **A floor under a number is read on the weakest garage** (v1.65.0). A `Math.max` around a pace or a price holds it for one kind of player and nobody sees it in the mean. When one garage does not move with the number, look for the limit before the number is turned.
- **A thing on the road is looked at as the car passes it** (v1.65.0). The chase camera is 7 behind the car, so a tall thing the car drove by stands before the camera. A new thing on a 3D road gets a check of its drawn size right behind the car, and a picture taken there.
- **A world's own tip is not for a race with its own rule** (v1.65.0). A tip shows only where the thing it names is the thing to do. A crazy race has its card, so the world's tips wait for the next plain race.
- **A bot's fallback is a habit too** (2026-12-28, the fifth time a bot's rule stood before the game's). What a bot does when it has nothing left to do (race the last road, buy the cheapest) runs more often the longer it plays. A new stretch is read with that one line turned first.
- **Catching is raced against missing** (v1.66.0, close to v1.64.0's reward rule). A thing on the road the player steers to is raced twice, by a bot that catches every one and a bot that misses every one, at the ranks it comes at. A caught vine was worth 0.3 seconds in a race of 22, and the wins of the kid bot could not show it.
- **A card says the thing to do, not only what comes of it** (v1.66.0). "Hatch baby dinos" beside whole eggs read as eggs to steer around. The line names the driving (Drive into, Stay on, Steer around), and the picture shows the thing as it happens.
- **A claim in a release note is worked out from the reading** (v1.67.0). "Twice as long" was written for 200 races against 280. A note that compares names both numbers in the box first.
- **A list the save keeps has room for all there is** (v1.63.0). The save cut the crazy races met at 900 with 1072 to meet, and nothing would have said so. A `slice` in `src/save.js` on a list that grows with the game has a test that fills it with everything the game can put in it.
- **A thing's shade is not its background's color** (v1.63.0). The snowball's shaded side was the sky's own blue, so it read as a see-through bubble. Two spots side by side on a round thing are eyes: use three uneven ones.
- **A card on the way into a race comes before the engine is picked** (v1.60.0). `engineFor` makes the other engine the one the frame loop draws. A card shown after it, before `setup`, stops the game for good on a device that has driven
  no 3D race yet. A new card there gets the audit step `s-dare:toy` does: `td.race` is the same under the card.
- **A button names what its tap does** (v1.68.0). Not the place, the price or the count behind it. A thing the player cannot have yet shows the way to it, and its button goes there. An audit step taps it and reads where it lands.
- **All screens are judged at once now and then** (v1.68.0). Single picture reads look at what a release changed. A helper that ranked every main screen as one list found that Home was brighter than Again after every loss, which no read of one card had named. Once a milestone.
- **An allowance is counted over the stretch it is for** (v1.70.0). "1 visit in 200 may be empty" counted over 230 visits let 6 through where the 90 visits after the win allow 2. A gate for a part of the game starts its count where that part starts, and is red when it read too little of it.
- **A red is read for the rule that made it** (v1.70.0). A gate was seen red on a broken copy, but by its line for long waits, while its rule for empty visits was switched off by a comment. A broken copy counts only when the line printed is the rule it was made for, and a gate edited after that is seen red again.
- **A check of every one counts them** (v1.72.0). A step that goes through every world, boss or prize asserts which one is on the screen and how many cards it read. The new step for every world read Earth seven times and said ok, since the other worlds were shut on its save (v1.64.0's rule, one level down).
- **A list that is centered is centered safely** (v1.72.0). `justify-content: center` on a list longer than its box puts the first card where no scroll reaches. `safe center` does not.
- **A check waits for what it asks, not for a number of milliseconds** (v1.73.0). A step that sets a state and reads the screen loops until the screen shows it, up to a few seconds, and is red after that. A fixed 0.3 s was enough alone and not beside eleven other browsers, and it held a clean 20 minute sweep.
- **A row of marks shows where the next one goes** (v1.73.0). Dark and bright marks alone were read as lives or a rating. The card before the race puts a ring around the mark that race can win.
- **The number on a card is the number paid** (v1.74.0). A card before a race that promises coins asks the same function the reward does, bonuses and all, and a test plays the win and compares. The cards had left out the Coin Boost for as long as there was one, and every check of the layout was green.
- **A test of a limit stands where the limit acts** (v1.74.0). A `Math.max` hides a broken rule wherever the other side is larger. Its test uses the slow car or the low level.
- **A new button is mashed by a bot** (v1.75.0). A child taps all the time. Before a score, a medal or a prize hangs on a button, a bot presses it at every step and its score is read beside a player who times it. Mashing 🚀 scored as much as stopping in time, and the gate for silver asks for it now.
- **A tab or a button more is looked at on every list of that screen** (v1.75.0). The Moon's fifth tab was tried on its own list only, and it made the cards of the Races list shorter, at one size, with the counter chip at its longest. `s-tracks:stunt-moon-races` does both.
- **An audit step puts back everything it set** (v1.75.0, the fifth time for steps that leave something behind). It keeps the old values in one object at its start and puts that object back at its end, never one field by hand.
- **A step red twice at the same place is no accident** (v1.75.0). It passed alone, and `scripts/probes/stop-at.mjs` played the steps before it and showed why in two minutes.
- **Seeds in a row are not separate luck** (v1.75.0). 1000 runs on seeds 1, 2, 3 and so on read 9.5 in 100 from one start and 17 from another. A probe scrambles its seed numbers (`luck` in `scripts/stuntshow.mjs`).
- **A second copy is part of the game** (v1.76.0). The installed app and a browser tab share one storage. Whatever writes to it as a whole (the save, the album, the ghosts) asks first whether what stands there is what it read.
- **What goes on behind a card is played too** (v1.76.0). A race drives on behind its result card, a song plays on behind a menu, a car that is out still drives. A check of a mode leaves by every button of its cards, the small one too, and looks at what is still running.
- **A new mode is tried with the fastest car first** (v1.77.0). What a player has to do in time (steer to a friend, land a flip) is read with a full garage before its numbers are set. At a full car's speed even a careful player reached only half of the friends.
- **Something the player can lose is counted being lost** (v1.77.0). Scoops could fall and the kid bot never dropped one. A cost that no bot ever pays is not in the game yet.
- **A bot steers as well as the bots before it** (v1.77.0). A new bot is late in what it notices, not in where its own car is. Written the other way it was worse than a car nobody steers, and the game would have been made easier for it.
- **A picture of an effect asks for full effects** (v1.77.0). A machine with twelve browsers drops to Simple by itself, and what Simple leaves out is missing from the picture. The step sets `lite` to false.
- **An audit step that shows a result owns every car first** (v1.77.0, the fifth time a waiting New car! card lay over a step's screen). Steps of one card pass alone: `stop-at.mjs` plays them in the real order on all three saves, in a minute, before the full sweep.
- **What is kept under a key has every input in the key** (v1.78.0). Roads are kept after they are built (`trackCache`). A new way to build one goes into the key, and its test drives the plain race again after the new one.
- **An edit by pattern is read as a diff** (v1.78.0). A replace over a whole file touches lines it was not meant for. The run reads `git diff` of that file before it runs any check.
- **A prize looks like what it is** (v1.78.0, close to v1.44.0's rule). A hat drawn alone beside a bar read as an ice cream. It is shown worn, as the player will have it.
- **A careful player's miss is traced before anything is tuned** (v1.79.0). When the bot that does everything right still misses, one run is printed step by step (place, bend, current, buttons held). Two guesses about the bot and the whirlpools moved nothing, and the trace showed a sharp bend in a minute.
- **What rides with the player leaves the next goal in view** (v1.79.0). Things that gather around the car are looked at with all of them there and the next thing to steer to ahead. The ninth fish lay over the tenth.
- **A search that runs at each start keeps its result** (v1.79.0). Something worked out from a road is kept with that road, and its test asks with a fresh copy, or it would only read the kept one.
- **A picture is made in a state the game gives** (v1.81.0). Three of five top findings were states no player reaches: every world open, coins changed after the prices were drawn, a card over the screen. A step sets the save first and opens the screen after, and asserts the thing its name says.
- **A list that grows by one is looked at full** (v1.80.0). The hats card went from 20 to 22 places and scrolled on two sizes, while every hat could still be tapped. A step that opens a full list asks that its card does not scroll.
- **A red after a sweep is made to happen again before it is called luck** (v1.80.0). A photo step was red once in 48 runs and looked like a slow machine. Turning the one thing the step does (the drag) showed the place in a minute. A check that asks the same rule as the game leaves room on the line itself, or it uses the game's own numbers.
- **A step names the screen it reads** (v1.76.0, the third time after v1.64.0 and v1.72.0). An audit step that opens a list asserts that the list, and not a card over it, is what shows, on a new save as well.
- **A loss is counted by its cause** (v1.82.0). The gate for "loses one now and then" was green while the new thing itself caused 1 fall in 100 runs and trees the rest. A gate for a new rule counts what that rule did, not the sum it is part of.
- **A target's reader is run without the thing it is for** (v1.82.0). The count of days with nothing but races read 4, then 25, with the new job switched off, and the line was 30. Only the third version was red without it. A reader of a target gets a switch that takes the new thing out, and is seen red with it.
- **A picture shows what to do, not the mistake** (v1.82.0). A first card's picture is copied. The falling penguin beside a finger on ▶ told a child to do what makes it fall. The right way is in the picture, and the mistake only in the words.
- **What the camera sees is asked from the camera** (v1.83.0, the third time: v1.45.0's rare friend behind a road's edge, v1.46.0's behind the lap counter). A quick estimate may search for a place. A test with the race's own camera, and everything that can stand in the way, says whether the place is good.
- **A new way into a race is tried on a page that has loaded no 3D yet** (v1.83.0). The loader starts the waiting race only from the screens in its list (`loadToy` in src/main.js), and a new card is not on it. Go! did nothing, once, for the player who came first.
- **Right and wrong are a tick and a cross** (v1.83.0). An arrow in a picture that explains is a way to go. Where not to go is a red cross on the thing, and the right place has a green tick.
- **Never touch a real save.** Browser checks run in a headless browser with a throwaway profile. Never open
  the play server on port 5183 in a browser, and never start, stop or change that server.
- **No stuck gates.** `npm run career` plays the whole game day by day. A release cannot ship if a gate never
  opens.
- **Every release has one thing to see and one thing to use that is new,** listed under "Polish" in the
  changelog. Fix-only releases are for things that are broken right now.
- **No two players on one tablet.** The owner turned this idea down (2026-11-20).
- **The player's name and the home town stay** (owner decision, 2026-11-20). They are part of this game, and
  this rule wins over the "no personal details" rule for every game. Do not remove or rename them. Do not add
  anything new: no other names, addresses, network addresses or family stories in code, docs or commits.
- Nothing is ever for real money. Timers can only be rushed with in-game coins.

## Release checklist (every release; stop and fix on any failure)
1. `npm run check` passes: `npm test`, the drawing budget (`npm run perf`), the picture guard
   (`npm run guard`), the 3D frame gate (`npm run frames`, v1.29), the sim gates (`npm run sim -- start`, `rival`, `boss`, `best`), the whole career run
   (`npm run career`), the strategy bots (`npm run bots`, v1.20.0), the install test and the update test, stopping
   at the first failure. It takes about 17 minutes (991 s at v1.43.0; the browser steps run first, then the computing steps side by side; the Best
   badges, the career and the strategy bots are most of it), so it runs in the background. The times written in this
   checklist are the ones the last release printed: a run that plans around an old time runs out (seen twice: the sweep
   read 20 minutes when it took 40, and the check read 7 when it took 10 to 27). A picture guard failure is looked at in `.guard/` (the new picture and a pink diff): accept it
   (`npm run guard -- --accept`, and say so in the changelog) only when the race picture changed on purpose. A new case gets its budget with `npm run perf -- --write`, which leaves the others alone (v1.70.0). Re-record them all (`npm run perf -- --write --all`) only when the picture gained
   something on purpose, and say so in the changelog. A change to `styles.css` runs `npm run guard` before the release commit (half a minute, v1.72.0: the track list's flat chip stopped the check after the commit was made). Run the full sim for any track, car or physics you changed.
   Write the day of Rank 40 and of each world opening (the career run's last line) in the notes. A change to car
   stats also checks that each sim gate orders cars by `statsFor` (with the home bonus), never by a raw data field.
2. `npm run sweep`: every screen at all 8 sizes in headless Edge with a throwaway save (v1.39.0: three browsers side by side; `--lanes 12` alone on the machine takes 13 minutes (799 s, 2026-12-26), and `--lanes 6` beside the four sims took 50 (v1.51.0); run it in
   the background, and save no source file while it runs: the dev server reloads the page). No overlap, no spill,
   no "null". Pictures land in `.sweep/`. After a change to a car or a track, `npm run sim -- start`, `rival`, `boss` and
   `best` run side by side on a copy of `src` and `scripts` in the scratchpad while the sweep runs, so a red one shows before
   the check (v1.42.1: four processes, the sweep's time did not change).
3. Look at the sweep's pictures of every screen you changed, plus its race frame per world. Then a helper that sees
   only the pictures reads every visible line and flags anything a young player could not follow. Fixes made after
   the sweep are swept again at every size they can touch (`npm run sweep -- 740x360 ...`) before the commit.
4. Bump the version in `package.json`. Add this version's entry at the top of `src/news.js`: `pics` for the
   in-game card (one picture and a few words each, or empty when the player sees no change) and `notes` for the
   owner (2 to 5 plain lines, no quote marks). Add the `CHANGELOG.md` entry and a one-line "shipped" entry in
   `ROADMAP.md`. Look at `.pwa-test/news.png` after the update test when the card changed.
5. Commit. Run `npm run check` again on that commit (`npm run release` refuses a commit the check has not passed
   on), then `npm run release` (it writes the tag from the `notes` in `src/news.js` and builds the home copy). Do
   not make the tag by hand. Then `git push origin main --tags`.
6. Wait for the Pages build to pass. Confirm the live `version.json` shows the new version. Then
   `npm run install-test -- https://jonathanwessel.github.io/turbo-dash/` prints ok.
7. Tell the owner: the pushed tag makes a GitHub release (`.github/workflows/release.yml`, which emails the
   owner). Check it with `gh release view v<version> -R jonathanwessel/turbo-dash`. Do not run
   `gh release create`. Then one push notification, best effort.

Until a tool exists, the box that creates it is the first to use it. Skip the steps for tools that do not exist yet.

## Roadmap

### M0. Safety net (no visible change except "What's new")
Unattended releases need checks that cannot be skipped. v1.11.0 shipped with six road features missing and
every test green.
- [x] **One command for the checks.** `npm run check` runs steps 1 to 4 with `set -o pipefail` behavior: any
  failure stops it with a non-zero exit. `npm run release` refuses to run unless the check passed on this commit.
  Notes: v1.11.2. `scripts/check.mjs` writes `.check-pass` (git-ignored) with the commit, only on a clean tree;
  `release.mjs` compares it with HEAD (it no longer runs `npm test` itself). Rebuilding an existing tag
  (`npm run release -- v1.2.3`) skips the check: it is a rollback to code that already shipped. The sim and the
  career run had only printed tables; both now exit 1 on failure. Decision: the hands-off sim was found placing
  4th or 5th at +2 and +3 in some runs (rivals ease off to 0.93 to wait on the first track), so "finishes last" is
  gated as: never on the podium at any level, always last at +0 and +1, a printed warning at +2 and +3. The
  stricter rule has its own fix box in M1. Proved: a broken drawing budget stops the check at step 2 and no pass
  is written. Career at this commit: Rank 40 on day 550, Moon day 111, Ocean 194, Glacier 285, Toy 413.
- [x] **The sweep as a script.** `npm run sweep`: starts the dev server, drives a headless browser over CDP with
  a throwaway profile, runs `__sweepAll()` at all 7 sizes, saves screenshots, stops the server and the browser.
  Notes: v1.11.2. `scripts/sweep.mjs`: vite on 127.0.0.1:5184, Edge with a temp profile on CDP port 9334, waits
  for the fonts before measuring, 8 main screens per size and one race frame per world at 1280x800, a report.json,
  exit 1 on any problem. `-- 1280x800` runs one size; `--probe "<js>"` evaluates one expression and saves
  probe.png (for chasing a flag). Its first run flagged two things that are drawn that way on purpose: the TURBO /
  DASH lines' text boxes overlap (the letters do not), and the red "!" badge sits outside Main Street's arrow.
  The checker now skips exactly those two (spans of one `.logo`, absolutely placed badges up to 32 px), after
  looking at the pictures. About 140 s per size.
- [x] **Fix the words the v1.11.2 picture review flagged** (all already live, none new in v1.11.2, so that
  release shipped and this box comes next). School: "lap = +10% for 30 min" becomes a picture line a child gets
  ("Do a lap. Get more coins!"). Colons in game text: "Bonus: tricky!", "Next: Rank 17", "Good Student bonus: +71".
  Garage: "More nitro" is jargon. Tracks: "Opens in October" (a month a young child can't read; use a picture).
  Rank: big totals like "Win 640 more races!" (show the next small step). Look again at: Lab tier 3 colored blocks
  over the project names, the Races / Cups / Boss / Trials row at 740x360, the toast covering the Next pill and
  the logo, the "6th" on the checkered banner in Deep Blue, and the Toy World camera at the start. Some flags came
  from the sweep's own made-up save (rank 16 with 0 wins, school laps that pop the bonus toast): fix the sweep's
  pictures first so they show a real-looking save with no toasts, then judge the rest. The player's name and the
  home town stay (owner decision).
  Notes: v1.11.3. Sweep pictures first: `src/dev/mid-save.json` is the career bot's own save on the evening it
  reached Rank 16 (day 62, 574 wins, 13 cars; `CAREER_SNAP=16:src/dev/mid-save.json npm run career -- 12 200`
  writes it again). The sweep's "mid" pass and its screenshots use it, open each screen by its Main Street button so
  it is painted from that save, refresh the coin counter, and hide toasts. Words: School card "Do a lap. Get more
  coins!" with the "lap = +10% for 30 min" line removed (it repeated the card), and the two coach lines that said it
  a third time replaced. Colons gone: "Tricky bonus!", "Next is Rank 17", "Rank 12 opens 🍦 Ice Cream Shop", "School
  bonus +🪙71", "You got 🪙53!", ice cream and picnic toasts, the bank's payday line, and the rank-up card now says
  "You are a Pro!". The Main Street plate drops its "Next" word. Rank hint: the wins to the next multiple of 10
  (`winsStep` in data.js), so 574 of 640 reads "Win 6 more races!". "Longer turbo", "Opens in fall" (the season
  word, with the leaf picture; decision: a season a child knows beats a month name), "More worlds" for "Preview
  worlds". Guards: the sweep's audit flags any colon or semicolon in game text (grown-up pages exempt), and
  `scripts/test-words.mjs` (in `npm test`) checks toasts and race pop-ups, month names, upgrade words and
  `winsStep`. The picture review of this build also found the Rank hint below the gauges on a 360 px screen: the
  hint and the Rank up button now sit above the gauges, and the audit's "must be on screen" check covers them.
  Looked again: Lab tier 3 blocks, the Races / Cups / Boss / Trials row at 740x360, "6th" in Deep Blue (the start
  place) and the Toy World start camera all look right with the real save. The toast over the Next plate is a
  2.6-second pop-up, left as is. The rest of that review became the boxes below and in M1.
  Check on the release commit: career Rank 40 on day 547, Moon 107, Ocean 187, Glacier 283, Toy 410 (no rule
  changed; the bot's luck moves these a few days). Sweep clean at 7 sizes. Not checked on a real tablet.
- [x] **A picture guard.** One fixed, seeded race frame per world and one picture per screen, compared with the
  pictures kept from the last release. A large difference fails until the new picture is accepted on purpose.
  Notes: v1.17.0 (race frames for the four classic worlds; Toy Track World and the screens moved to the box below,
  since this box was too big for one run). `npm run guard` (`scripts/guard.mjs`, a step of `npm run check` right
  after the drawing budget): the dev server on 127.0.0.1:5184 and headless Edge with a throwaway profile
  (`scripts/cdp.mjs`). In the page it imports `src/engine.js` (the same module the game uses), builds its own Race on
  a 640x400 canvas, seeds Math.random, takes fixed 1/60 steps with the kid bot from `perf.mjs`, and keeps the first
  frame (car on the ground) where a boost pad has at least 3 of its 6 pieces in the open band just in front of the
  cars and no rival on the road up to it. All of it runs in one go, so the game's own frame loop can't step in. The
  accepted pictures are `scripts/guard/<world>.png` (83 to 152 KB each, committed). A pixel counts as changed when a
  channel moved by more than 40; a frame fails when more than 0.5% changed or one 8x8 block changed by more than
  30%. Two clean runs give 0.00% on every world. `npm run guard -- --accept` keeps new pictures on purpose; a failure
  writes the new picture and a pink diff to `.guard/` (git-ignored). Decisions on the way: the first try picked a
  frame by distance to the pad, and the pad sat under the cars (Moon, the car mid-jump) or behind rivals (Earth), so
  a missing pad changed too few pixels to fail; the frame is now picked by where the pad is drawn on screen. 16x16
  blocks missed a far pad; 8x8 blocks catch it.
  Earlier notes (2026-11-23, scoping): the classic road already draws a seeded frame headless in
  `scripts/perf.mjs` (Math.random seeded, fixed 1/60 steps, the kid bot steering). The guard can do the same in the
  sweep's headless Edge on the real canvas: seed Math.random, set up the race without starting the frame loop, step
  it a fixed number of times, call `render()`, and read the canvas. Keep the accepted pictures small (for example
  320x200 PNGs under `scripts/guard/`, committed) and compare them in the page (draw both on a canvas, count pixels
  that differ by more than a small amount). `-- --accept` writes new pictures on purpose. Toy Track World needs a
  fixed camera time as well; start with the four classic worlds and add Toy after. Screens are harder to keep
  still (animations, the town's cars): take them only after the race frames work.
- [x] **Tell the owner.** `.github/workflows/release.yml` makes a GitHub release from each pushed tag, using
  the tag message (2 to 5 plain lines). An in-game "What's new" card lists every change since this device last
  played, in pictures and a few words, and closes with one tap.
  Notes: v1.11.4, built by the owner's main session at the owner's request (2026-11-20), ahead of the picture
  guard. `src/news.js` holds one entry per version: `pics` for the card, `notes` for the tag. `release.mjs`
  writes the tag from the notes and refuses a version with no entry. `scripts/test-news.mjs` (in `npm test`)
  fails when `package.json` names a version with no entry, and checks the card's words. The card is on the title
  screen, remembers the version under `turbodash.news` (not in the save, so no save change), shows at most the
  newest three versions, and never shows to a brand-new player.
- [x] **Install and update tests.** Separate maskable icons, a manifest `id`, and two scripts: one checks the
  browser offers "Install app" with no errors, one proves an installed copy picks up a new version.
  Notes: v1.11.4. `npm run install-test` (also takes the live address) and `npm run update-test`, both in
  `npm run check`, both in headless Edge with a throwaway profile over `scripts/cdp.mjs` (shared with Copper
  Gulch). The update test builds the same code as v99.0.0 (`TD_VERSION`), so it also proves the card, the single
  cache and offline start. `npm run icons` redraws the maskable icons from `public/icon.svg`. Not checked on a
  real Android device: the icon crop and the install prompt there still need the owner's eyes.
- [x] **The sweep sees what a playing child sees.** Its race frames use a brand-new save, so every race picture
  shows the first-race lesson and hides the horn; take them from the Rank 16 save instead (one brand-new race frame
  stays, for the lesson). It also never opens a card's sheet (the Lab sheet's colon in v1.12.0 was found by reading
  code): open one sheet or pop-up per screen (Lab project, Garage upgrade, track card) and audit it. Also save one
  Toy Track World frame mid-race on the first sharp curve with a rival close behind the player
  (`scripts/probes/toy-curve.js`, from v1.12.1): the start-line frame could never show the camera problem that
  review found.
  Notes: v1.15.0, rode along with Boss rematches. Race frames now come from the Rank 16 save with the horn tip seen
  (`race-earth` ... `race-toy`), the sweep fails a played-save frame whose horn is hidden, `race-earth-new` keeps the
  brand-new lesson, and `race-toy-curve` runs the curve probe. Each size also saves pictures of cards that only open
  on a tap: the boss tab, a boss rematch intro, a boss result card and a Lab sheet. The audit opens boss intros (first
  meeting, Round 2, after the last round) and boss result cards (won and lost); the Lab sheet was already audited
  (since v1.12.0). Decision: the Garage and the track cards have no sheet (a tap on a track card starts the race,
  a Garage card buys), so the cards that open on a tap are the Lab sheet, the rival card, the boss intro and the
  result card, and all four are now audited filled in. What it found right away, all older than this release:
  the boss result line ran off the card, the tilted title box ran into the line under it on wide cards, the
  boss intro's Race button sat under the card's bottom edge at 740x360 for Major Wind-Up, and after a gift pick
  Next hid under the result card's edge on landscape screens from 360 to 600 px tall (the audit's "needs scrolling"
  check only looked at the screen's edge, now it looks at the card's edge too). All fixed.
- [x] **The picture guard for Toy Track World and the screens.** Toy Track World needs a fixed camera time and the
  three.js view on a canvas the guard reads (WebGL in headless Edge uses SwiftShader, so keep the accepted pictures
  from this machine). Screens need their animations held still (the town's cars, the Garage car's bounce, toasts):
  start with the Garage on the Rank 16 save, then the track list, then Main Street.
  Notes (v1.18.0, progress): Toy Track World is in. `scripts/guard.mjs` imports `src/toy/race.js` and
  `src/toy/view.js` in the page, builds its own ToyRace with its own ToyView on a 640x400 picture (the "light" look a
  tablet gets), seeds Math.random, steps 1/60 with a steer-to-the-middle bot, and keeps the first quiet moment (3 s
  in, on the ground, no pop-up, no shake) where at least 3 coins between 6 and 24 steps ahead are drawn in the open
  middle of the picture (projected with the view's own camera). The camera is snapped, the picture drawn and read in
  one go (a WebGL picture is gone once the browser shows it). The first try picked a frame by distance alone: it had
  four BAM! pop-ups stacked over the road and no coin in sight, so a missing coin would not have failed it; the pick
  is now by what is on screen (the v1.17.0 rule). Proved red: with the coins hidden in `view.js` the guard fails
  (0.53% changed, worst block 100%); put back, two runs give 0.00%. `scripts/guard/toy.png` is this machine's
  SwiftShader picture. Still to do: the screens (Garage on the Rank 16 save first).
  Notes (v1.21.0, done): the Garage, the track list and Main Street, from the career bot's Rank 16 save at 1280x800,
  each opened from its Main Street button. They run in a second page that holds still everything that moves or
  changes by itself: the clock stops at one moment (Date fixed, UTC, so the rival of the week and every timer read the
  same), Math.random seeded, one-time tips marked seen, every CSS animation and transition off (the town's cars and
  flags sit at their rest place), the race behind the menus and toasts hidden, and the frame loop held before each
  picture with the Garage car in one fixed pose (`garage.pose(0)`, a new three-line hook in `src/garage.js`). Three runs
  in a row gave 0.00% on all three. Seen red: with the Garage car's drawing switched off, the rival chip hidden and
  Main Street's ! badges hidden, all three failed (track list 2.09% changed, worst block 100%; Main Street 0.30%,
  100%; the Garage failed too). Put back, all 0.00%. Decision: one size (a tablet) is enough for the guard; the sweep
  covers the other sizes for layout. The guard takes about 80 seconds now.
- [x] **Android back button.** Back closes the open screen or card. On Main Street it asks before leaving.
  Notes: v1.20.0. `src/backkey.js` decides what a back press does, so `scripts/test-back.mjs` (in `npm test`) checks
  every one of the screens in index.html without a browser: a card taps its own button (OK, Not yet, Collect, the
  result card's 🏠 once the gift is picked), the Lab sheet and the Toy World level-up card close first, a race pauses,
  a menu screen does what its ◀ does, and the break and update screens wait. Main Street shows a new picture card,
  👋 "Stop playing?" with **🏁 Play** and **👋 Stop** (and the 🔊 speaker). In `main.js` one extra history step is kept
  while a screen catches back, and popstate runs the rule. Decision: the title screen and the Stop playing? card leave
  back free, so a second back there leaves the game the phone's own way, and nothing is ever lost (the save is
  already written). Stop tries `window.close()` and else shows the title screen. Seen red: a wrong button id and a
  Main Street that does not ask each fail the test. Proved in headless Edge with a real `history.back()`
  (`scripts/probes/back.js`): Main Street to Stop playing?, Play back to Main Street, the track list and the Garage
  back to Main Street, the Lab sheet closed first, a race paused. Not checked on a real Android tablet: the back
  gesture there, and whether Stop closes the installed app or shows the title screen, need the owner's eyes.
- [x] **Target:** with one boost pad's drawing removed on purpose, `npm run check` plus the picture guard is
  red. Put it back and it is green.
  Notes: passed in v1.17.0. With the boost pad drawing switched off in `drawRoad`, the guard failed on all four
  worlds (Earth 0.31% changed, worst block 100%; Moon 0.34%, 100%; Ocean 0.31%, 100%; Glacier 0.37%, 100%). Put back,
  all four were 0.00%. M0 stays open for the two boxes above.

### M1. Rivals with character (v1.12)
- [x] **Turbo Lab in plain words** (v1.11.3 picture review). "Lab tier 1/2/3" is a grown-up word (use a number
  badge or "Row"). Prices like "39k" don't match the coin counter: show the full number. Projects such as Pit Crew,
  Head Start, Reflexes, Map Memory and Brain Chip Socket need a two-word line like the Garage cards ("Start
  faster"). Finished cards say "MAX!" on some and "Done" on others: pick one.
  Notes: v1.12.0. Each project has a `tag` in data.js (one or two words, shown under its name; the longer `desc`
  stays in the card's sheet). Each row shows a round number badge, and a locked row says "🔒 Rank 6". Prices are
  the full number like the coin counter. Decision: finished cards all say MAX!, because the Garage already does.
  Picture review: finished cards looked like gray buttons, so MAX! is now a green badge; "Neon paint", "Grab more"
  and "Robot ready" became "Glow paint", "Bigger magnet" and "Robot plug". The row badges stay (the box asked for
  them). The sheet's "Level 3 of 10: all done!" (a colon the sweep never saw, the sheet is closed in its pictures) is now
  "All done!". `scripts/test-words.mjs` checks every card has a short line and lab.js has no "Lab tier", "k" or
  "Done".
- [x] **Steering arrows stay visible** on snow (Glacier) and on Toy World's pastel colors: a darker rim.
  Notes: v1.12.0. A dark outer rim, a whiter ring, a faint dark fill and a dark edge on the arrow itself, on every
  world (one look everywhere), with the fill darkened after the picture review found the right arrow pale on snow
  and Moon gray. Looked at on Glacier and Toy World at 1280x800 in headless Edge. Not checked on a
  real tablet.
- [x] **Main Street in portrait** fills the screen (v1.11.3 review: at 800x1280 the town sits in the bottom
  quarter under empty sky and its labels are tiny). The game is played in landscape, so this rides along with any
  M1 release, not on its own.
  Notes: v1.12.1. In portrait the town is sized by the screen's height (`min(75vh, 100vh - 140px)`), not its
  width, and its box has the drawing's own shape (2930:900), so at 800x1280 the drawing is 960 px tall (it was 376
  px). The sky above it is the drawing's top blue: the picture review found a hard seam where the page's gradient
  met the drawing's sky. The street scrolls sideways as in landscape. The arrows went back down onto the road (the road band is now taller than they are), with a height
  of at most 6.5vh so they fit the road on a short upright phone too. Looked at in headless Edge at 800x1280 with
  the Rank 16 save. Decision: rode along with other fix boxes in a fix release, see the roadmap note.
- [x] **Lab layout on small screens** (v1.12.0 review): the empty bench slots fill half the screen at 740x360
  and 800x1280 and push the project cards down. Shrink empty benches to a thin row, or put the cards first.
  Notes: v1.12.1. Busy and finished benches keep a full row. Empty and locked benches are 64x56 tiles that wrap in
  one row after them (CSS `order`, so the markup order that collect and rush use by index is unchanged). At
  800x1280 the first row of cards now starts right under the bench row. At 740x360 the left column keeps its width
  for the robot and the benches, with the tiles in one line.
- [x] **Toy World camera on curves** (v1.12.0 review): on the first curve a rival can fill the front of the
  picture and the player's car looks small in the middle. Check the chase camera keeps the player's car big and low.
  Notes: v1.12.1. Found the cause with a probe picture on the first sharp curve: the camera smoothed its place in
  the room, so at race speed it trailed several steps further back than set, and a rival 3 steps behind the player
  filled the front. Now the camera smooths its offset from the car (no speed lag), rides 7 steps back (was 8.5) and
  3.0 up (was 3.4), and looks 8 ahead and 1.0 up, so the car is about 230 px wide near the bottom of a 1280x800
  picture (it was about 130 px in the middle). A rival in the gap between the camera and the player fades to
  see-through (each car has its own materials, so only that car changes). Pictures before and after with
  `node scripts/sweep.mjs 1280x800 --probe` and a script that moves the cars onto the curve. Not checked on a
  real tablet: the closer camera on loops and jumps needs the owner's eyes.
- [x] **Small word polish** from the v1.11.3 review: "Upgrades for Champion X" repeats the car name; "Grip" could be
  "Turning"; tiny "19/25" star counts on track cards have no picture; "Point a phone camera here" on the title
  sounds like a manual; "Beach Boardwalk" wraps and its "11/25" touches the bar at 740x360.
  Notes: v1.12.1. The line over the upgrade cards is gone for an owned car (the picture check found "🔧 Upgrades" under the Upgrades tab said it twice; the Paint tab already worked this way), "Turning" (it matches the Tires card's "Turn better"), the star bar ends in a ⭐
  picture (the numbers moved to the bar's hover title; decision: a bar filling toward a star reads without numbers
  for a young player), and the share box says only "Scan to share!". "Beach Boardwalk" still wraps onto two lines,
  which is fine now that nothing sits right under it.
- [x] **Hands-off is last again at +2 and +3.** Found by `npm run check` (v1.11.2): driving hands-off with the
  starter car at +2 or +3 sometimes passes one or two rivals on Sunny Hills, because rivals ahead ease off to 0.93
  to wait. Rivals should not wait for a car that is not steering (for example, no easing while the player is off
  the road). Then make `npm run sim -- start` strict again: last at every level.
  Notes: v1.12.1. Rivals ahead do not ease off for 3 s after the player's car was on the grass (`wildT` in
  engine.js; rivals behind still catch up). A physics test proves it, and fails on the old engine. Found while
  measuring: the sim's "none" driver never steers but presses Turbo and power-ups at random, and Turbo bumps that
  knock a rival aside cause the passes that are left. Over 60 races at +3: 7 not last on the old engine, 3 on the
  new one, 0 with no Turbo presses, and +2 was 0 on both. Decision, in the open: the target "last at every level"
  is gated on a new "hands" driver that touches nothing (the real hands-off), 12 races per level, strict. The
  "none" driver keeps its gate (never on the podium, last at +0 and +1, a printed warning at +2 and +3), because a
  child who presses Turbo is playing, and a Turbo bump is meant to knock rivals aside. Career on this commit: Rank 40
  on day 552, Moon 108, Ocean 189, Glacier 285, Toy 415 (no real change).
- [x] **Rival of the week.** The named rivals take turns. This week's rival is in every race, and gets a little
  faster each time the player beats them, within a cap. A new week resets it.
  Notes: v1.13.0. Rules in `src/rival-week.js`, used by both engines, the game, the sim and the career run. Calendar
  weeks from Monday (local date), the five rivals in turn, from Rank 3, in races and cup races only (never boss,
  Time Trial, preview or the menu demo). Each finish ahead of the rival (any place) adds 1% speed and pays half the
  track's 1st place prize, up to 5 a week. Decision, found by `npm run sim -- rival` in the run that started this
  box: a plain boost walls tracks off (Space Road went from 8 wins of 8 to 0 with +1.5%), so the boost is held
  under 95% of the player's own top speed and never lowers a rival already faster. A target badge over the car
  (classic road and a sprite in Toy Track World), a red ring on its race-bar dot, a card the first visit of the
  week to the track list (car, shout, five dots), a chip above the track list that opens it again, and a "Beat
  Rosie" coin line on the result card. Save v23 `rivalWeek` with a port and a broken-save fixture. The sweep
  shoots the card (`s-rival`, `s-rival:max`) and the result line. This box was started by a run that stopped
  before releasing (its lock went stale); the next run carried on from its uncommitted work, as the task says.
  The sweep found the card's OK! off a short screen (the card is now sized by the screen's height, title on one
  line) and an old "New track:" colon line ("🔓 Beach Boardwalk is open!"). A badge probe
  (`scripts/probes/week-badge.js`) found the badge floating over the start arch: it now sits on the roof. Picture
  review: the card shows the same badge over the car, the chip's dots are bigger and it matches the difficulty
  buttons' height. Decisions on the rest of that review: "Rival of the week" stays as the title (the 🎯 picture
  carries it), the coin amount is left out (it changes per track), the chip keeps the badge's red rim, and the
  Toy Track World "GO!" over the start grid is a one-second countdown, left as is.
  Not checked on a real tablet: the badge size in Toy Track World needs the owner's eyes.
- [x] **Faces and reactions.** A small face for each rival on the start grid and the result screen: happy when
  they win, grumpy when they lose. Pictures only.
  Notes: v1.14.0. Rules and drawing in `src/faces.js`, shared by both engines and the result card: a round face
  under a helmet in the rival's car colors, three moods (ready, happy, grumpy). A rival who finished ahead of the
  player is happy, one behind is grumpy. During the countdown a face in a white bubble pops up over every rival's
  car (classic road, and the Toy Track World overlay) and fades 0.6 s after GO!; the target badge of the rival of
  the week waits until the faces are gone. The next start grid shows the last race's moods. Decision: the moods
  are kept for the play time only (not in the save), so no save change and a new play time starts "ready". The
  result card has a row of faces in finishing order with the player's car in a gold ring, not in boss races or
  Time Trials; tapping a rival's face honks in that rival's own horn voice (the thing to use; the faces over the
  cars are the thing to see). Found while building: a Time Trial's result card could keep the "Beat Rosie" line
  from the race before, now hidden. `scripts/test-faces.mjs` (in `npm test`) checks moods, the grid, the row,
  that every face draws inside its circle, and that a race with and without faces gives the same places, time and
  distances on both engines, so no sim or career change. `scripts/probes/faces.js` shoots the grid and the row.
  The run that built this stopped during its sweep after committing (the commit-early rule worked); the next run
  released it. Picture review (a helper that saw only the probe pictures): the big 3, 2, 1 and GO! covered the
  middle cars' faces, so the faces now stay 1.4 s past GO! (GO! shows for 0.9 s) and then fade over 0.6 s; the
  face taps on a short screen were 22 px, now 36 px slots (on screens under 430 px tall the row takes the place of
  the small cheer line under the title: with both, a re-sweep found Next 2 px off a 360 px screen); the player's car in the gold ring was a smudge, now
  drawn bigger; "Pick a treasure chest!" named gift boxes, now "Pick a gift!" (and the Lab's "Lucky Gifts").
  Decisions: no place numbers under the faces (the order reads from happy, the gold ring, then grumpy), and the
  older things it found went to the leftovers box below. Check on the release commit: career Rank 40 on day 548,
  Moon 106, Ocean 186, Glacier 282, Toy 411 (no rule changed). Sweep clean at 7 sizes. Not checked on a real
  tablet: the size of the faces over the cars needs the owner's eyes.
- [x] **Boss rematches.** A beaten boss comes back stronger for a bigger prize. The first rematch win gives a
  new paint.
  Notes: v1.15.0. Rules in `src/rules.js` (`bossRound`, `bossLevel`, `bossSpeed`, `bossPrize`, `bossPaintNext`,
  `bossReward`), numbers in `BOSS_ROUNDS` (data.js). After the first win a boss comes back for Round 2, 3 and 4,
  each 4% faster than the last, paying 2000, 3000 and 4000 coins (the first win still pays 5000 and the car). After
  Round 4 the boss stays at its fastest and a win pays 1000, as a repeat win did before. Round 2 gives the boss's own
  paint once: Bronze (Big Bruno), Starlight (Captain Luna), Sea Glass (Captain Kraken), Ice Wolf (Fang) and Gumball
  (Major Wind-Up), shiny, never sold, shown in the Paint tab with a 👑 until won. Decisions: 4% a round, found with a
  probe over the car ladder: with the world kits done each round needs the next car or two up, and the top round is
  beaten by the boss's own car or the next world's (`npm run sim -- boss`, now in `npm run check`, fails if any
  round of any boss has no car that wins 3 of 6). "Round 2" is the word on screen (a child knows rounds; "rematch"
  is a grown-up word). The boss card shows a crown per round won (up to 4), a red "Round N" pill and the next prize,
  with a 🎨 when the paint is next. The intro shows the boss's own rematch line and "Round 2! Win Bronze paint and
  🪙 2000!", and in Round 2 the boss's car is drawn in the paint the player can win. A win's result card says
  "ROUND 2 WON!" with only the prize on the line under it ("🎨 Bronze paint! +🪙2000"), the first win's line is
  "🚗 Thunder King! +🪙5000", and a loss says "Big Bruno wins!". Decisions: the title stays the boss's plain name
  ("Fang the Ice Wolf is back!" was too long for a short screen, and the rematch line already says it). The picture
  review (a helper that saw only the sweep pictures) found the paint dot on the boss card unclear (now 🎨), a lone
  💪 in the intro's corner that said nothing on its own (removed), "a new paint" that did not say which (now the
  paint's name) and a prize line that touched the card's edge at 740 and 800 px wide (shorter). Its other finds
  were already on screen before this release and went to the leftovers box below.
  Save v24: `bosses` counts wins (a v23 `true` is one win, so an old save gets Round 2 right away), with a port and
  two fixtures. The Museum keeps "Won Round N against ..." for Rounds 2 to 4 (its boss count still counts only
  "Beat ..."). The career bot now tries a rematch now and then on the world it races in: it won Rounds 2 to 4 of
  four bosses (Major Wind-Up's rounds are left for after Rank 40 in that run). Career on this build: Rank 40 on day
  542 (548 before, inside 5%), Moon 102, Ocean 184, Glacier 278, Toy 406. Check on the release commit: Rank 40 on
  day 552, Moon 107, Ocean 187, Glacier 281, Toy 413 (the bot's luck moves these a few days). Sweep clean at 7
  sizes, and again after the picture review fixes. Not checked on a real tablet.
- [x] **v1.12.1 picture review leftovers** (all on screen before v1.12.1, so that release shipped). Toy Track
  World start: the player's car blends into a pack of look-alike cars with navy roofs (a marker or a brighter
  outline for the player's car). Turbo Lab: the pip bar and "10/10" say the same thing twice, "MAX!" chips and card
  lines are about 11 px, and "Research makes EVERY car better!" sounds like a narrator. Main Street: "16" shows on
  the tower and in "16 Pro", and the red "!" on Gifts covers the Missions board. At 360x740 the coin counter
  touches the "16 Pro" badge (add 360x740 to the sweep). Garage: "Earth 13/13" has no picture for what it counts.
  Track cards: "Beach Boardwalk" wraps onto the trophy, and 1280x800 has an empty band over the cards. Portrait
  title: the QR box covers the car. The toy power-up boxes show "¿" when they spin upside down. From the v1.14.0
  review: on the result card at 740x360 the coin counter runs over the card's top corner, "Road coins" is a grown-up
  word, and the "Beat Rosie" line has only a small colored dot where Rosie's face (`drawFace`) would say who it is.
  From the v1.15.0 review: the result card shows three coin amounts (Prize, Road coins and a boss bonus) where one
  total would do; the rival of the week chip shows on the Boss and Cups tabs, where that rival never races; the
  green "MAX!" pill in the Garage looks like a button; in Toy Track World "BAM!" and "BOOSTER!" stack on top of each
  other; and the boss intro's car has a small white speed line beside it.
  Notes: v1.15.1, built over two runs (the first committed its work and stopped before the sweep; this run read
  that commit, checked it and released it). Toy Track World: a bouncing yellow arrow over the player's car while
  the start faces show, power-up boxes spin upright with a small wobble, and a newer popup pushes the older ones up a
  row. Lab: no "3/10" beside the bar (the sheet keeps the number), card words 15 px (were 13), the robot's narrator
  line is now "Bubbles! Fizz! Pop!". Main Street: no number on the Rank tower (a star with a shine), the Gifts "!"
  sits over the Gifts roof. Garage world chips read "🚗 13/13". Long track names shrink to one line, and on
  landscape screens 600 px and taller the track cards are taller (no empty band). Portrait title: the share code
  sits in the sky under the logo. Result card: one coin total (prize, road coins and a boss's prize together), the
  boss line only names the car or the paint, the rival line shows the rival's grumpy face, and the coin counter
  no longer reaches the card at 740x360. MAX! is a flat green word in the Lab and the Garage. The rival chip hides on
  the Boss and Trials tabs. The shiny gleam is clipped to the car body (the "white speed line" in the boss intro).
  Added 360x740 to the sweep, as the box asked. Its first run found three more things at that size, all fixed: the
  logo under the Install button, the coin counter and Rank pill side by side (the Rank pill and the Next sign now
  have their own rows on screens up to 500 px wide), and the boss name squeezed into the world picture (taller
  cards). A probe picture also found the race tabs cut at both edges at 360 px (narrower padding) and the rival's
  coin touching the name on the result card. `scripts/test-words.mjs` now checks the coin total, the Lab robot's
  lines, the tower number and the Lab bar's "3/10". Not checked on a real tablet or phone.
- [x] **A horn button.** It honks. Rivals nearby honk back.
  Notes: v1.12.0, taken ahead of its turn: v1.12.0 had to move the game forward (four tool releases in a row) and
  this is the smallest new thing to use. Rules in `src/horn.js`, used by both engines: the two closest rivals
  within about one second of driving answer 0.35 to 0.95 s later in their own voice, with a 📯 over their car
  in a white bubble with a dark rim (drawn on the classic road and on the 3D view's overlay, only over a car fully
  on screen: the picture review saw a bare horn float at the screen's edge over a car that was off it, and an
  orange horn lost on the orange toy track). The button is navy with a yellow rim (the orange horn on yellow was
  hard to see). Rivals wait 1.2 s before answering again, but the
  button always honks (never lock a button). It changes nothing in the race, proved by `scripts/test-horn.mjs`, so
  no sim or career change. It sits above the left arrow; a brand-new player's first race hides it until the arrows
  and Turbo lesson is done, and the next race shows a hand on it once (remembered under `turbodash.tips`, outside
  the save). Not checked on a real tablet: the thumb reach to the horn above the left arrow needs the owner's eyes.
  Check on the release commit: career Rank 40 on day 552, Moon 107, Ocean 188, Glacier 283, Toy 413 (no rule
  changed). Sweep clean at 7 sizes, and again at 740x360 and 800x1280 after the picture review fixes.
- [x] **Target:** the race sim shows every track still has a result the "kid" driver can reach with the car
  one step above the starter, with the rival of the week at its cap. The career run reaches Rank 40 within 5% of
  the day it does today.
  Notes (v1.13.0, progress): `npm run sim -- rival` is in `npm run check` and passes: for each track, the car one
  step above the slowest car that wins it still wins at least 3 of 8 with Rosie at the cap (32 tracks, lowest 5 of
  8 on Earthrise and 6 of 8 on Moonbase). Career with the rival in: Rank 40 on day 550 (552 before, inside 5%),
  Moon 107, Ocean 188, Glacier 284, Toy 412, the rival beaten below the cap 401 times for 215,975 bonus coins.
  Stays open until the rest of M1 (faces, boss rematches) ships, since it gates the whole milestone.
  Notes (v1.15.0, progress): career Rank 40 on day 552 on the release commit (548 before), inside 5%. Faces and boss rematches have
  shipped; the leftovers box is the last M1 box before this target is judged.
  Notes (v1.15.1, passed): every M1 box has shipped. On the v1.15.1 release commit `npm run sim -- rival` passes on
  all 32 tracks with the rival of the week at the cap (28 tracks win 8 of 8, the lowest 5 of 8), and the career run
  reaches Rank 40 on day 549 (Moon 103, Ocean 184, Glacier 280, Toy 410), inside 5% of the 552 measured when this
  target was set. The check on the commit before it said day 544: the bot's luck moves these a few days. M1 is done.

### M2. Cars that feel different (v1.13)
- [x] **Three traits per car, shown as words and pictures:** Fast, Grippy, Tough. A fast car slides more. A
  grippy car is slower on the straight. A tough car loses less speed on a bump. No bare numbers on the card.
  Notes: v1.16.0. Decision: "three traits" read as three kinds of car, one kind per car (a pill with a picture and
  one word), because the card already shows Speed, Power and Turning bars, and three more meters would say the same
  thing twice. `TRAITS` and one trait per car in data.js, the rules in `statsFor` (`slide`, `tough`) and
  `bumpKeep` (physics-common.js), so both engines, the sim and the career run share them. Fast: top speed x1.03,
  curves push it out x1.3. Grippy: curves push it out x0.7, top speed x0.975. Tough: a bump costs half as much speed
  (barriers, guardrails, trees when steering back, puddles, snowbanks, other cars, Toy Track World walls), and it
  speeds up x0.88. Riding the trees hands-off stays a hard stop for every kind. 8 Fast, 8 Grippy, 9 Tough, mixed
  along the ladder (Zippy is Fast). 13 physics tests (each fails on the old engine), word tests for the lines.
  Found by `npm run sim -- rival`: the trait speeds reorder neighbors on the ladder (Grippy Shark Fin is now a bit
  slower on top than Fast Green Machine), and the gate sorted cars by the raw `speed` number, so its "one up" car
  could be one that is really slower. Decision, in the open: the rival and boss gates now sort by the real top speed
  on each track (trait and home bonus); the target itself (3 of 8 with the rival at the cap) is unchanged. With
  that, every track passes (lowest Earthrise 4 of 8 at the cap) and every boss round has a car. Garage: a pill
  beside the name (a tap opens a card of the three kinds, each with a car, the car on show when it is that kind),
  the kind's picture on the All cars grid, and the card once by itself the first time the Garage opens
  (`turbodash.tips`, no save change), after which the pill glows. The sweep and the audit open the card filled in,
  first visit and from the pill. A long name plus the pill wrapped and pushed Drive off a 740x360 screen: a long
  name now shrinks to share the line. Career on this build: Rank 40 on day 548 (549 before), Moon 106, Ocean 185,
  Glacier 278, Toy 408. Picture review (a helper that saw only the sweep pictures): the highlighted tile of the
  car's own kind looked like a choice to pick (all tiles now look the same), a dark car vanished on its dark tile
  (a light spot under each car, lighter tiles), the Fast and Grippy cars did not say their kind (the Fast car shows
  its flames, the Grippy car its wheels turned), "straights" and "Bumps slow it less" were grown-up words (now
  "Zooms on straight roads. Slides on turns.", "Turns well. A bit slower.", "Bumps don't slow it much. Slow to
  start.", each sentence on its own line, so no word is left alone on a line), the yellow bolt vanished on the
  yellow pill (Fast is red now), and the coin counter covered the card's corner at 740x360 (hidden on this card).
  Its older finds (the Garage title by the back button at 360 px, the "🚗13/13" chips, full bars that do not show
  the kind) are in the leftovers box above or belong to the "Best on" box. Check on the release commit: career Rank 40 on day 549 (Moon 105, Ocean 186, Glacier 280, Toy 409), inside 5% of the 549 before. Sweep clean at 8 sizes, and again after the review fixes. Not checked on a real tablet: how the slide feels on the Fast cars needs
  the owner's eyes.
- [x] **A "Best on" badge** on each track card, and a matching badge in the garage.
  Notes: v1.17.0. Decision: "best" means the best of the player's own cars, because at full upgrades the sim's
  fastest car wins on all 32 tracks (Wind-Up Racer), so a badge naming one car for the whole game would say nothing.
  (Making every car the best pick somewhere is this milestone's target, for the strategy bots box.) The rule is in
  `src/best.js`: a car's pace on a track is its top speed there (upgrades, trait, home-world bonus) with a small share
  for a longer Turbo and quicker starts (fitted against whole races; top speed alone matched the sim 94% of the time
  and was up to 5.7% off, the fitted pace 96 to 98% and at most 3.4% off on garages it was not fitted on). The car
  being driven keeps the title unless another is at least 1% faster. A track card shows a yellow Best pill with that
  car's picture beside the medal, only when it is not the car being driven (labels stay quiet; decision after the
  corner badge covered the track picture at 740x360 and the stars at 360x740). The first one opens a picture card
  once ("Best car here!", the track's picture, the car, "Your Champion X is faster on Sunny Hills. Pick it in the
  Garage.", `turbodash.tips`, no save change), then the pill glows. The Garage shows a "🏆 Best" row under the car's
  name with the first five open tracks where that car is the best of the player's cars, and "+N" for the rest. Both
  screens use `chipFor` and `bestTracks`, and `scripts/test-best.mjs` checks they agree on every track for the
  Rank 16 save and 30 random saves (one state, one source). `npm run sim -- best` (in `npm run check`, about a
  minute) races every pick in 25 garages on all 32 tracks: on the first run the pick was the fastest car 771 of 800
  times, at worst 3.0% slower, and no badge asks for a swap to a car that is not faster than the one being driven.
  The Rank 16 save drives its fastest car, so the sweep and audit switch it to Zippy to open the pill and the card
  filled in. No race, prize or price changed, so the career run is unchanged by design. Picture review (a helper that
  saw only the sweep pictures): the pill's car and word were tiny at 740x360 (now at least 26 px and 12 px), the
  Garage's track pictures were about 15 px (now at least 22 px), "+10" had no unit ("+10 more"), the Garage used a
  trophy where the track pill shows a car (both are now a flat yellow "Best" mark, no border, so neither looks like a
  button), and the card said "Pick it in the Garage" with only an OK button, so the child could not act on it. The
  card now says "Champion X is faster here than Zippy." with **🚗 Drive it!** (drives that car and shows the list
  again) and **OK**. Left as is: on an upright phone the pill moves the medal to its own row, so about 1.5 track cards
  fit on screen instead of 2.5 (only when a pill shows). A tap on the pill itself does not switch cars (the whole
  track card starts the race). Check on the release commit: career Rank 40 on day 547 (Moon 104, Ocean 187,
  Glacier 280, Toy 408), inside 5% of the 549 before. Sweep clean at 8 sizes, again after the review fixes, and at the
  three sizes the last text fix touches. Not checked on a real tablet.
- [x] **Explainers read aloud.** games/CLAUDE.md asks for a speaker button on every first-time explainer that reads
  it with an on-device voice only (`speechSynthesis` with a local voice, never an online one), and Turbo Dash has
  none yet. Start with the car kinds card, the rival of the week card and the boss intro. Hide the button when the
  device has no local voice.
  Notes: v1.18.0, built by a run that committed it and stopped before the release; the next run released it.
  `src/speak.js`: `pickVoice` takes only voices the browser marks `localService`, English (US first), and never one
  named Online, Natural or Cloud, and never the browser's default voice (it can be an online one). No such voice
  hides every speaker. A round yellow 🔊 sits at the end of the buttons on the car kinds, rival of the week, boss
  intro, Best car and world preview cards; the words it reads are the card's `[data-say]` parts on screen, with
  coins said as "300 coins" and pictures and quote marks dropped (`sayLine`). It pulses while it talks, a second
  tap stops it, and leaving the card or hiding the app stops it. `scripts/test-say.mjs` (in `npm test`) checks the
  voice pick and the spoken line; `scripts/say-test.mjs` (in `npm run check`) taps the speaker with a real DevTools
  mouse event in headless Edge, because a browser only speaks after a real tap, and on this machine heard "Microsoft
  David" (a local voice) start, pulse, stop on a second tap and stop on leaving the card. The audit flags a picture
  card with no speaker when a voice exists, and counts the speaker in its "must be on screen" check. Decision: the
  sweep shows the speaker even on a machine with no voice (`fakeVoice`, dev builds only), so the pictures always
  have it. No race, prize or save change, so the sim and career numbers move only by the bot's luck: on this
  build's check career Rank 40 on day 544 (Moon 105, Ocean 181, Glacier 277, Toy 405). The sweep found the speaker
  under the boss card's edge at 1024x600 (a smaller face and car there now). Picture review (a helper that saw only
  the sweep pictures): the speaker squeezed its row so "Preview lap" and "Not yet" broke onto two lines (the buttons
  beside it now keep one line, and the speaker moves under them when the row is too narrow), and the gray speaker
  picture was faint on the yellow (drawn darker). Decision: a speaker under the buttons on a narrow card stays,
  centered (a speaker in the card's corner was considered, but it would sit on the big titles at 360 px). Its older finds
  went to the leftovers box at the top of M2. Check on the release commit: career Rank 40 on day 543 (Moon 104,
  Ocean 184, Glacier 277, Toy 405), the Toy guard frame 0.00%. Sweep clean at 8 sizes, then again at the sizes each
  review fix touched (1024x600; all 8; 360x740, 800x1280, 1280x800). Live install test ok. Not checked on a real
  tablet: which voices an Android tablet marks as local, and whether it speaks offline, need the owner's ears.
- [x] **A second special car per world,** earned by play: a Moon hopper that jumps farther, a submarine that
  ignores currents, an ice car that does not slide.
  Notes: v1.19.0. Decision: "per world" read as all four worlds, so Toy Track World got one too (the Boost Buggy,
  boosters fling it farther). The cars are never sold and never a cup or boss prize: each is earned by the world's own
  counter, which old saves already keep (`S.stats`), so no save change. 🦘 Moon Hopper for 500 boost rings, ⚓ Deep
  Diver for 900 pearls, 🧊 Snow Cat for 120 drift boosts, 🚀 Boost Buggy for 80 loops. The powers live in `PERKS`
  (data.js) and `statsFor`: jump x1.35; `fins` 1 (currents can't push it); `studs` 1, and the engine skips the
  ice slide when studs reach 1 (Snow Chains top out at 0.5); booster x1.12. `earnCars` (rules.js) runs after every race
  and Time Trial and when a save loads ("New choices reach old saves": a save with enough rings gets the Hopper on
  load and sees the card on Main Street). Goals measured, not guessed: the first goals (120 rings and so on) gave the
  Hopper one bot day after the Moon opened, so the career run printed the counters every 5 days (about 50 rings, 90
  pearls, 8 drifts, 8 loops a bot day at first) and the goals were set for about 10 bot days into each world. The
  bot drifts little after its first weeks on ice (its count stops near 220), so the Snow Cat goal stays low.
  Balance measured too (48 kid-driver races per car, same seeds with and without the power): the booster power at 30%
  won a whole race by 9%, the others by under 1%, so the booster is 12% (about 2.5%). `npm run sim -- best` then
  failed twice: the Best rule ignored the Buggy's power in Toy Track World (it now counts each power's measured share,
  `PERKS.pace`, on home tracks only), and it named the Buggy (Fast) on a Moon track where it slid slower than Loop
  Legend. Decision: the Buggy is Tough and the Hopper Fast (9 Fast, 9 Grippy, 11 Tough). Seen red: with the powers
  switched off in `statsFor` nine physics checks fail; without the engine's ice change the Snow Cat check fails; with
  the earn rule off by one, 14 of 50 earn checks fail. Look: the Moon Hopper rides on two drawn springs, the others use
  existing bodies in new colors. A "New car!" picture card (car, power picture, one line, 🚗 Drive it!, OK, 🔊) shows
  over the result card, or on Main Street for a save that earned cars on load. The Garage shows "⭕ 137 / 500" on a
  car still to win and the power beside the home line on an owned one. The sweep found the power line pushed the car
  into the title at 740x360 and 915x412 (it now sits beside the home line), and the audit's late-game Garage (cars
  from five worlds) found the world chips running into the upgrade cards at 1024x600, older than this release (with
  more than three chips each shows its world's picture now). Swept again clean at those sizes. Machine: the release
  check's read-aloud step failed with "synthesis-failed" while Windows listed no audio device at all; `say-test` now
  reports that one case as NOT CHECKED in plain sight. Picture review (a helper that saw only the sweep pictures): the
  Garage's Turbo flames sat on the Hopper's springs and looked like spikes (the springs moved inward, swept again at
  740x360 and 1280x800); its older finds went to the leftovers box. Check on the release commit: career Rank 40 on
  day 555 (Moon 107, Ocean 185, Glacier 286, Toy 417), within 3% of v1.18.0's 543; Hopper day 118, Diver 197, Snow Cat
  295, Buggy 423; Best picks the fastest car 775 of 800 times, at worst 2.4% slower; the voice was NOT heard (no sound
  output on this machine). Live install test ok. Not checked on a real tablet.
- [x] **Strategy bots.** Speed first, grip first, coins first and Auto Steer, each over several seeds.
  Notes: v1.20.0. `CAREER_BOT` and `CAREER_SEED` in `scripts/career.mjs` (the default "kid" bot, the release gate's,
  plays exactly as before; `Math.random` is seeded with the physics `rng` when a seed is given). speed: Engine and
  Turbo first, Head Start, Turbo Tanks and Pit Crew first in the Lab, and it drives the fastest car it owns on each
  track by the game's own Best rule (`bestCar`, so not by a raw `speed` field). grip: Tires first, Bumper Shield first,
  and its best Grippy car unless another is more than 5% faster there. coins: Magnet first, Coin Boost, Lucky Gifts,
  Magnet Field and Pit Crew first. auto: the Robot Brain chain and Auto Steer before anything else, and from Auto Steer
  level 20 it stops steering and only taps Turbo and power-ups (the idle player). Decision: the world kits stay at the
  front of every Lab order, so no strategy walls a world off. `npm run bots` (`scripts/bots.mjs`, a step of
  `npm run check`, about 3 minutes) plays 3 seeds of each plus the kid bot side by side and fails when a strategy's
  average day for Rank 10, 20, 30 or 40 is more than 25% after the best strategy's, or any run is stuck. It also
  prints what did the work: races per car and upgrades bought. Seen red: a trap "speed" bot that only drives Zippy
  never reaches the cap and fails all four milestones. Numbers (3 seeds, average day): Rank 10 speed 31, grip 30,
  coins 33, auto 27; Rank 20 90, 89, 92, 89; Rank 30 271, 271, 271, 269; Rank 40 554, 557, 554, 552 (kid 554). The
  slowest is behind the best by 21% at Rank 10, 4% at Rank 20, 1% at Rank 30 and 1% at Rank 40. What it shows: by
  Rank 40 every bot has bought every upgrade on every car (145 of each), so the order of spending only matters early,
  and the late game is paced by the rank gauges and Lab timers, not by coins. Blizzard Wolf, Champion X and Wind-Up
  Rocket do the most racing (about 15 to 20% of races each); no car carries more than 21%. Check on the release
  commit: career Rank 40 on day 554 (Moon 107, Ocean 190, Glacier 286, Toy 416), inside 1% of v1.19.0's 555; bots the
  same numbers as above (the runs are seeded); the voice was NOT heard (no sound output on this machine). Sweep clean
  at 8 sizes after the review fixes. Live install test ok. Not checked on a real tablet.
- [x] **Every car has a place at the end** (added in v1.20.0, the target below found it). Fully upgraded with every Lab
  project, Wind-Up Rocket is the best pick on all 32 tracks by the game's own pace rule (6% ahead of the Boost Buggy on
  Earth, Moon and Deep Blue tracks, 3.3% ahead of Blizzard Wolf on the Glacier Rink), so the end-game garage has one
  car. Make the top cars sidegrades, not a ladder: for example a bigger home-world bonus for each world's top cars so
  each wins at home, and tracks with a character the traits answer (Grippy best on twisty tracks, Tough on bumpy ones,
  Fast on long straights). Measure it with `npm run sim -- best` style races, keep "winning is earned" and the early
  ladder as they are, and re-run `npm run sim`, `npm run career` and `npm run bots`.
  Notes (v1.21.0, done): measured first. `scripts/probes/kinds.mjs` races one car as Fast, Grippy and Tough with the
  trait top speed switched off: on their own the traits change race times by about 1% (curve slide and bump loss
  hardly matter to the kid driver), so they could never decide which car is best. Decision: **track kinds**. Every
  track is a Fast, Grippy or Tough track (`track.kind`, data.js), shown as a round badge on its card in the trait
  pill's color, and a car of that kind is 6% faster there (`kindBonus`, physics-common.js). It replaced the traits'
  old top speed (Fast +3%, Grippy -2.5% everywhere). Kinds were picked from what each trait does on the track's road,
  then shared so each world has more than one kind and each kind has at most 10 or 11 tracks. Sunny Hills became
  Tough, not Fast: as a Fast track the starter car (Fast) won the first race and `npm run sim -- start` went red. The
  home bonus went from 5% to 10%, because at 5% the trio of Toy cars took every kind everywhere (32 tracks cannot
  split three ways into a third each). The Boost Buggy's booster power went from 12% to 5%: measured with
  `scripts/probes/perk.mjs` (the car with and without its power, whole races) it was worth 8.4% of a race at full
  upgrades and took all four Toy tracks, while the Best rule counted 2.5%. Now it is worth 3.0% and the rule counts 3%.
  The same probe shows the other three powers are worth about 0% of a race (hop -1.1%, steady -0.1%, studs +0.1%):
  they change how the car feels, not its time. `scripts/probes/endgame.mjs` (every car fully upgraded with every Lab
  project): the Best rule and real races now agree on every track, Wind-Up Rocket 9, Loop Legend 10, Boost Buggy 10,
  Snow Cat 2, Blizzard Wolf 1 (before: Wind-Up Rocket 32 by the rule, 28 in races). At Rank 16 the save's garage has
  three cars with a place (Champion X on Fast tracks, Thunder King on Tough, Galaxy GT on Grippy). The car kinds card
  says "Zooms on ⚡ tracks" and opens once from the first track list of a player with more than one car (tip `kinds`),
  and the badge in view glows after OK. GO shouts the bonus with its pictures. Read aloud says "Fast tracks". The
  career run now reports which cars are ever the Best pick and fails when one car is the best on more than a third
  of the tracks at the end (seen red on v1.20.0's code: Wind-Up Rocket on 32). Not checked on a real tablet.
  Check on the release commit: career Rank 40 on day 543 (Moon 106, Ocean 181, Glacier 280, Toy 408), 22 of 29 cars
  ever the best pick, at the end Boost Buggy 10, Loop Legend 10, Wind-Up Rocket 9, Polar Bear 2, Blizzard Wolf 1;
  bots 17%, 6%, 2%, 1% apart, kid seeds 24, 23, 22 ever best. Sweep clean at 8 sizes after the review fixes. Live
  install test ok, GitHub release made from the tag.
- [x] **Side cars have a place** (added in v1.21.0, the target below found it). Nine cars are never the Best pick of the
  bot's garage on an open track in some careers, and three in every seeded kid career: Green Machine, Fire Dash and
  School Resource Officer. They are side prizes (a cup, the Fire Station, the School) that arrive slower than the
  cars the garage already has, and Rocket Rex, Gold Rush, Barnstormer, Polar Bear, Toy Racer and Manta Ray are often
  passed by. Give each a place where it is the best for a while: for example a home of its own (the Fire Station's
  truck on a Tough Earth track it is built for), or a speed that puts it just ahead of the cars a player has when it
  arrives. Measure with the career's "Best pick at some point" line over several seeds, and raise the floor in
  `scripts/bots.mjs` (22 now) as it goes up, until it is 29 of 29.
  Notes: v1.22.0. Built by a run that committed it and stopped before the release, with no note here; the next run
  checked it and released it. Decision: **home tracks**. Each of Earth's six prize cars has one Earth track of its own
  (`car.home`, data.js) with the same 10% home bonus a world's cars get in their world (`homeBonus`,
  physics-common.js): Green Machine on Desert Dash, Barnstormer on Autumn Forest, Gold Rush on Pirate Port, Fire Dash on
  Robot Factory, School Resource Officer on the night track, Rocket Rex on County Fair. Each home fits the car's story and,
  where it can, its kind. Polar Bear became Grippy and Toy Racer Fast, so each meets a track kind its neighbors do not
  cover. The Garage line says "🤖 Faster on Robot Factory", the car's name carries the track's picture, the Best
  badge and GO's "🏠 BONUS!" use the same rule. Measured: the career's never line now prints how short each car came
  (the gap to the best car, on which track and day), so a fix aims at the real shortfall. Result: 29 of 29 cars are
  the best pick at some point on all three seeded kid careers in `npm run bots` (24, 23, 22 before) and on the default
  career run, so the floor in `scripts/bots.mjs` is now every car. Tests: the home track physics checks (a home is a
  real Earth track, one car each, the bonus only there, the Garage words, GO's shout) and the Rank 16 save's Best
  chips. Check on the release commit: career Rank 40 on day 551 (Moon 106, Ocean 189, Glacier 284, Toy 414; 547 on the first check), inside 1%
  of v1.21.0's 543 to 555. At the end Boost Buggy 10, Loop Legend 9, Wind-Up Rocket 9, Snow Cat 2, Blizzard Wolf 1,
  Polar Bear 1 of 32. Bots 13%, 5%, 1% and 1% apart at Rank 10, 20, 30, 40 (17%, 6%, 2%, 1% before). Best badges pick
  the fastest car 772 of 800 times, at worst 3.0% slower. The starter car still does not win the first race. Not
  checked on a real tablet.
- [x] **Special car powers help at home** (added in v1.21.0, found by `scripts/probes/perk.mjs`). Measured in whole
  races at full upgrades, three of the four powers are worth nothing to a race: the Moon Hopper's high jump -1.1% (it
  is a little slower with it), the Deep Diver's steadiness -0.1%, the Snow Cat's studs +0.1%. Only the Boost Buggy's
  boosters count (3%). A child who earns one of these cars should feel it win more at home. Give each power a real
  effect where its world has the thing it changes (for example rings collected in the air count double for the
  Hopper, or a current pushes it forward instead of sideways), measure it with the probe, and keep the end-game
  spread (no car the best on more than a third of the tracks).
  Notes: v1.23.0. Measured first: a fully upgraded kid race is under Turbo or a boost 73 to 82% of the time, so the
  first try (a longer boost after a Moon landing, a faster top speed on a current only on the ground, a snowbank that
  boosts) stayed under 1%. Decision: **a kick on top of any boost**. `KICK` (src/engine.js) is 15% more top speed for
  a moment and stacks with Turbo and boosts. 🦘 Moon Hopper: a Moon landing after a jump gives 1 s of kick ("BOING!"),
  Moon only, and the high jump stays. ⚓ Deep Diver: a current carries it forward, 13% more top speed while on one,
  floating too, since it is under water ("SURF!" once per current). 🧊 Snow Cat: no slide stays, and a snowbank slows
  it like any car, then gives 0.45 s of kick ("SMASH!" instead of "POOF!"). The first Snow Cat design also skipped the
  slowdown: 3.2% fully upgraded but 5.6% with no Snowplow research, and `npm run sim -- best` failed on three Glacier
  garages (a pick 4.4% slower than the Snow Cat), so the bank slows it first now (2.9% full, 3.9% at +3 with no Lab,
  the Hopper's 3.9% there too). The Garage and New car lines say it: "Jumps high and springs ahead!", "The water pushes
  it faster!", "Smashes snow and zooms!". The probe was noisy: the race counter that seeds rival lanes and power-up
  luck goes up with every race, so the same car run twice came out up to 1% apart. `scripts/probes/perk.mjs` now pins
  it and runs 8 races a track. Measured with it: Moon Hopper 3.0%, Deep Diver 2.9%, Snow Cat 3.0%, Boost Buggy 3.4%,
  and the Best rule counts 3% for each (`PERKS.pace`). On an early garage (+3, no Lab, `perk.mjs <car> early`): 3.9%,
  3.0%, 3.9% and 0.9%. Five physics checks (spring on the Moon and not on Earth,
  the current ride, the snowbank kick, the kick's size), each seen failing on the v1.22 engine. Check on this build:
  career Rank 40 on day 549 (Moon 105, Ocean 187, Glacier 281, Toy 411), inside 1% of v1.22.0's 551. At the end Boost
  Buggy 10, Loop Legend 9, Wind-Up Rocket 9, Snow Cat 2, Blizzard Wolf 1, Polar Bear 1 of 32 (the same spread). Bots
  13%, 5%, 1%, 1% apart, 29 of 29 cars ever the best on each seeded kid career. The unseeded default career once
  showed 28 of 29 (Manta Ray 1.1% short on Beach, the Deep Diver there) and once 29; the gate is on the seeded runs.
  Best badges pick the fastest car 775 of 800 times, at worst 3.0% slower. Not checked on a real tablet: how the kicks
  feel needs the owner's eyes. Released by the next run: the building run wrote the changelog and roadmap lines and
  stopped before the version bump, the What's new entry, the sweep and the release. Check on the release commit:
  career Rank 40 on day 549 (Moon 106, Ocean 186, Glacier 281, Toy 411), bots 13%, 5%, 1%, 1% apart, 29 of 29 cars on
  each kid seed, Best badges 775 of 800. Sweep clean at 8 sizes.
- [x] **Target:** every car is the best pick on at least one track, no car is the best pick on more than a
  third of them, and the four bots reach Rank 40 within 25% of the best one.
  Notes (v1.20.0, progress): the bots part passes (+1% at Rank 40, gated in `npm run check`). The car part does not:
  Wind-Up Rocket is best on 32 of 32 tracks at full upgrades. Decision, in the open: "every car" cannot mean every one
  of the 29 cars on 32 tracks at the end of the game (Zippy can never be best there, and the ladder is how the game is
  earned). Read it as two lines, measured by the Best rule in the career run: every car is the Best pick of the bot's
  own garage on at least one open track at some point of the career, and at the end no car is the best pick on more
  than a third of the tracks. The box above works on the second line.
  Notes (v1.21.0, progress): the second line passes (the most any car has at the end is 10 of 32, gated in
  `npm run career`), and the bots still pass (17%, 6%, 2% and 1% apart at Rank 10, 20, 30 and 40). The first line does
  not: 20 to 24 of 29 cars are ever the best pick over six seeds (it was 15 of 29 before the track kinds). The box
  "Side cars have a place" above works on it, and `npm run bots` holds a floor of 22 on its seeded kid runs, so the
  count cannot slip back while it does.
  Notes (v1.22.0, passes): all three lines pass on the release check. 29 of 29 cars are ever the best pick (all three
  seeded kid careers and the default run, gated at 29 in `npm run bots`), the most any car has at the end is 10 of 32
  (gated in `npm run career`), and the bots reach Rank 40 within 1% (gated in `npm run check`). Decision: leave this box
  open until the two boxes above it are done (the picture leftovers and the special car powers), because the powers
  box can move the end-game spread. Tick it in the release that closes the last of them, after re-running the gates.
  Notes (v1.23.0, done): the special car powers box is done and the gates were run again on this build: 29 of 29 cars
  ever the best pick on each seeded kid career, at most 10 of 32 tracks for any car at the end (the same spread as
  before the powers), the bots within 13%, 5%, 1% and 1% at Rank 10, 20, 30 and 40. Decision, in the open: the two
  picture leftovers boxes moved out of M2 into their own section below. They are backlogs that each release takes a
  piece of, never a part of this target's measure, and keeping the target open for them would hold M2 open forever.

### M3. Bigger worlds (one world per release, v1.14 to v1.17)
Each new track adds one new thing to see. Each release re-checks the career run.
- [x] **Moon, 4 more tracks.** For example a meteor shower and a crater jump.
  Notes: v1.24.0. Decision, one new thing per track, each placed between two old Moon tracks in
  difficulty (steps of 0.15) and opened by a win on the Moon track just below it, so the Moon Cup, Captain Luna and
  the old chain are unchanged. 🌠 Meteor Shower (7.55, after Crater Hop): stars fall onto the road ahead and stay
  glowing in a lane, and driving through one is a STAR BOOST (a pad's 1.2 s, once a lap). 🚀 Rocket Launch (7.85,
  after Moonbase Loop): rockets beside the road lift off as the car comes near (only to see). 🕳️ Big Crater Jump
  (8.15, after Asteroid Alley): the gaps are deep craters and the ramps throw cars 1.25x faster upward (about 1.6x as
  high, BIG JUMP!). 🔦 Dark Side Dash (8.45, after Earthrise Run): a new `moondark` look with no sun or Earth in a dark sky, so the
  headlights and lamps come on. Kinds from `scripts/probes/kinds.mjs`: Meteor Shower Grippy, Rocket Launch Fast, Big
  Crater Jump Tough, Dark Side Dash Grippy. The Moon goal counts any Moon track now. End-game Best rule: Boost Buggy 11,
  Loop Legend 11, Wind-Up Rocket 10 of 36 (a third is 12). Physics checks for each thing (seen red with each one
  removed) and drawing checks (seen red with each drawing removed).
  The first Meteor Shower race says "🌠 Drive through a ⭐ to zoom!" at GO, once (tip `stars`), the way the first
  races teach steering, Turbo and the horn. Decision: no hint for the rockets (only to see), the big jump (it shouts
  BIG JUMP! by itself) or the dark side (only a look). The sweep has a race frame of each new track where its thing
  is in view (`race-moon-stars`, `-rocket`, `-crater`, `-dark`), and fails when the thing is not on the track.
  The first `npm run check` failed on the Best badges, on Moonbase Loop, a track nothing had changed: the gate's
  races did not pin the race counter, so four more tracks shifted every later race's luck. Pinned now (the v1.23
  rule), and it passes (869 of 900 picks the fastest, at worst 3.2% slower). Other garage seeds fail on v1.23.0 too,
  so that is a box of its own below, not this box's.
  Check on this build: career Rank 40 on day 540 (Moon 106, Ocean 179, Glacier 276, Toy 404; 549 on v1.23.0), so the
  Moon lasts 73 days (the M3 target asks for 7). The unseeded default career once showed 28 of 29 cars ever the best
  (Comet 1.3% short on Sunny Hills), the seeded kid careers 29 of 29 (the gate). Bots 13%, 5%, 1%, 1% apart. At the end
  Boost Buggy 11, Loop Legend 11, Wind-Up Rocket 10, Snow Cat 2, Blizzard Wolf 1, Polar Bear 1 of 36. Sweep clean at 8
  sizes. Not checked on a real tablet: how the stars and the big jump feel needs the owner's eyes.
- [x] **Best badges hold on other garages** (added 2026-11-26, found while adding the Moon tracks). `npm run sim --
  best` races 24 random garages from one fixed seed (`BEST_SEED=1`), and it passes there. On seeds 2 and 3 it fails,
  on v1.23.0 as well as now: a pick up to 7.0% slower than the fastest car (Boost Buggy on Asteroid Alley), Polar
  Bear named on Ice Cave and Aurora Pass when it is not faster than the car being driven, and only 92.0% to 92.9% of
  picks the fastest (93% needed). So the Best rule (src/best.js) fits the garages the gate happens to draw, not
  garages in general. Find what the rule misses on those picks (likely low-upgrade garages, the kid driver's luck
  with the Toy Racer and Polar Bear, or a perk's pace), fix the rule, and make the gate race three seeds so it can
  no longer pass on one lucky draw. The race counter is pinned in the gate since 2026-11-26.
  Notes: v1.24.1. What the rule missed, found with `scripts/probes/best-fit.mjs` (it caches every car's race times for six
  garage seeds, so a rule change is scored in a second). (1) Most failures were luck in the gate itself: three races
  differ by about 1.5% from luck alone, and raced 15 times, five of the eight failing calls flipped (the badge's car was
  faster). So cars within 2% of the fastest after three races, plus the pick and the car being driven, now race 12
  times before a call. (2) A special car's power is worth a different amount on each track and on an early garage
  than on a full one (the Moon Hopper's jump: 1% on Big Crater Jump, whose ramps already throw cars high, 8% on Dark
  Side Dash early; the Boost Buggy's: 0.9% early, 3.4% full), and the rule counted 3% everywhere. (3) A Tough car is
  1% to 3% faster on Glacier tracks than the rule said (half of each snowbank). Seen by racing Snow Cat and Frost
  Runner as Tough and as Grippy, so it is the kind, not the car. Without it Snow Cat lost its badge on Aurora Pass to
  cars 4% slower. Both are a measured table now, `src/best-table.js`, written by `node scripts/probes/best-table.mjs`
  (16 races a number, about two seconds), and `scripts/test-best.mjs` fails when a track of a special car's world or a
  Glacier track has no number (seen red with Dark Side Dash and Glacier Summit removed), so the next M3 tracks must be
  measured. Tried and dropped, each worse on six seeds: a wider swap margin (1.5% to 3%), fitted corrections for
  Toy World cars, Turbo level, grip and speed, and a per-track table of all three kinds measured with one car (fixed
  Aurora, broke seed 2, so one car's kind numbers do not carry to every car). The gate races garages from seeds 1, 2
  and 3 at once (one process each, about 1 minute 40 seconds). Changed in the open: a badge may not ask for a swap to
  a car more than 1% slower than the one being driven (it was "not faster" over three races, which could not see 1%
  through the luck, and the misses left were ties of 0.3% to 0.8%, within a 12-race mean's luck of about 0.6%). The
  93% and 4% lines stay. Result, seeds 1 to 6: the pick is the fastest 98.1%, 95.0%, 97.8%, 97.0%, 96.0%, 95.4% (was
  96.4%, 92.8%, 97.1%, 95.4%, 94.6%, 93.0% with three races), at worst 2.2% to 3.0% slower (was up to 4.4%). Seeds 1 to
  5 pass. Seed 6 (not in the gate) has one call at the line: Boost Buggy named on Glacier Summit, 1.0% slower than
  Blizzard Wolf. The gate was seen red on the old rule (seeds 1, 3, 4 and 6 failed once the calls had 12 races).
  Release check on this tree: Rank 40 on day 541, worlds open on day 107 (Moon), 184 (Ocean), 276 (Glacier), 406
  (Toy). Strategy bots 13%, 5%, 2%, 1% apart at Rank 10, 20, 30, 40. The sweep's new What's new picture failed at
  five sizes on the first try while every line showed: `scrollHeight` rounds a list that ends on half a pixel up by
  one. It now checks that every line sits inside the list's own box (green at every size, seen red with the list
  forced to 120 px). Then the 740x360 picture showed the card itself scrolling, with OK under its bottom edge, while
  the check passed: it only knew the screen's edges. Now a line or button counts as seen only inside every box around
  it that clips (seen red on the old layout at 740x360), and a short landscape screen packs the lines closer so OK
  shows. The picture review also found two old What's new lines unclear ("One coin total after a race" read as one
  coin, "Beaten bosses come back faster"), reworded. Read aloud: the voice start and pulse were NOT CHECKED on this
  machine (Windows itself could not speak through its sound output), the other read-aloud checks passed.
- [x] **Ocean, 4 more tracks.** For example a shipwreck tunnel and a whirlpool. Each world box runs
  `node scripts/probes/best-table.mjs` once its tracks exist (`npm test` fails until the special car's power has a
  number on each new track, and each Glacier track a Tough number), and `npm run sim -- best` after.
  Notes: decision, the Moon box's pattern: one new thing per track, each 0.15 above an old Ocean track and opened by a
  win on it (the last one after Deep Trench), so the Ocean Cup, Captain Kraken and the old chain are unchanged. 🚢
  Sunken Ship (8.75, after Kelp Forest): more and longer tunnels, each through a sunken ship (planks, ribs, glowing round
  windows, a mast and flag on its front). Only to see. 🌀 Whirlpool Way (9.05, after Coral Reef): whirlpools in one lane
  pull a car toward the middle (1.1 lane-widths a second from up to 0.8 away, half for Fins and the Deep Diver); the
  middle spins the car round once and keeps 85% of its speed, once a lap (Turbo or a shield keeps the speed). Rivals slow
  to 90% there. 🐢 Turtle Cove (9.35, after Shipwreck Bay): sea turtles swim across high over the road as the car comes
  near. Only to see. 🦑 Midnight Zone (9.65, after Deep Trench): a new `oceandark` look with no surface light, glowing
  fish and specks, headlights on. Kinds from `scripts/probes/kinds.mjs`: Grippy, Tough, Fast, Grippy. The Ocean goal
  counts any Ocean track. The Deep Diver's power measured with `node scripts/probes/best-table.mjs` on each new track
  (2.5% to 4.8%; old numbers unchanged). The first Whirlpool Way race says "🌀 Steer away from whirlpools!" at GO, once
  (tip `whirl`). Decision: no hint for the ship, the turtles or the dark (only to see). Physics and drawing checks for
  each new thing, each seen red with the thing removed.
  Stopped at: step 1 committed (tracks, physics, drawing, tip, sweep frames `race-ocean-ship`, `-whirl`, `-turtle`,
  `-dark`, `npm test` green). Left: look at the sweep's race frames, `npm run sim` and `npm run career`, the release.
  Step 2 (2026-11-27): the sweep's Turtle Cove frame showed no turtle. It crossed the road's middle 52 segments ahead,
  a speck, the same mistake the Moon rockets made. Now it waits 2.4 road half-widths out and is over the middle about
  32 segments ahead (`TURTLE_FROM` 55 to `TURTLE_TO` 10), drawn 1.5x bigger, and a physics check fails when a turtle is
  over the road farther than 45 segments ahead (seen red on the old crossing, 40 to 65). The sweep frame moved to 32.
  Polish (picture leftovers, v1.24.0): a locked track's "Win 🌑 first!" shows the track to win on a white badge in its
  own colors (the card's gray filter moved to a backdrop under the lock, so the badge keeps its colors).
  Step 3 (2026-11-28): the release sweep failed with OVERLAP on the Moon track list at 740x360 and 1024x600: the new
  white badge made "Win 🌑 first!" wrap onto two lines, which pushed the lock up onto the locked track's own picture
  (a probe showed no overlap with the step 1 styles). The line now stays on one line (`small.need`, a 1.7em badge, 4 px
  padding), clean at all 8 sizes. The audit's OVERLAP check is the guard, seen red on the step 2 layout.
  Released as v1.25.0. Career Rank 40 on day 530 (Moon 106, Ocean 182, Glacier 270, Toy 399; 541 on v1.24.1), so the
  Ocean lasts 88 days. The release check's own career run on the same commit: day 534 (107, 184, 275, 402, so 91 days). 29 of 29 cars ever the best (kid careers), at the end Loop
  Legend 13, Boost Buggy 12, Wind-Up Rocket 11 of 40. Bots 13%, 5%, 1%, 1% apart. Sweep clean at 8 sizes after the fix.
  Not checked on a real tablet: how the whirlpool's pull and spin feel needs the owner's eyes.
- [x] **Glacier, 4 more tracks.** For example an ice bridge and a snowball roll.
  Notes: v1.26.0. Decision, the Moon and Ocean boxes' pattern: one new thing per track, each 0.15 above an old Glacier track
  and opened by a win on it (the last one after Glacier Summit), so the Glacier Cup, Fang and the old chain are
  unchanged. 🌉 Ice Bridge (11.05, after Ice Cave): long bridges of ice over deep blue cracks, ice rails on both sides
  keep the car on, nothing stands beside a bridge. ⛄ Snowball Roll (11.35, after Frozen Lake): every snowbank is a big
  snowball that rolls in from beside the road and stops in its lane, a snowbank to the race (the same slowdown). 🐧
  Penguin Slide (11.65, after Aurora Pass): rows of penguins slide on their bellies toward the road and stand up beside
  it. Only to see. 🌨️ Snowstorm Run (11.95, after Glacier Summit): a new `glacierstorm` look, a gray sky with no sun or
  northern lights, snow blowing sideways and a white haze, headlights on. Kinds from `scripts/probes/kinds.mjs`:
  Grippy, Tough, Fast, Grippy. The Glacier goal counts any Glacier track. The Snow Cat's power and the Tough numbers
  measured with `node scripts/probes/best-table.mjs` on each new track (power 2.1% to 4.8%, Tough 0.6% to 1.7%; old
  numbers unchanged). The first Snowball Roll race says "⛄ Steer around the snowballs!" at GO, once (tip `balls`).
  Decision: no hint for the bridges, the penguins or the storm (only to see, and the rails steer by themselves).
  Physics and drawing checks for each new thing, each seen red with the thing removed. The road's layers now set
  their color only when they fill, so the drawing test sees only what was drawn (the bridge colors showed up on Ice
  Cave before, where nothing was drawn).
  Stopped at: step 1 committed (tracks, physics, drawing, tip, sweep frames `race-glacier-bridge`, `-ball`,
  `-penguin`, `-storm`, `npm test` green). Not swept. Left: the sweep's race frames, `npm run sim` and `npm run career`,
  the release.
  Step 2 (2026-11-29): the sweep at 1280x800 was clean, and its race frames show the bridge, a snowball and the storm.
  The penguins slid only while more than 30 road pieces ahead, specks in the frame, so they now slide until 14 ahead
  (`PENGUIN_UP`), with a check that one still slides at 24 (seen red at 30). Polish (picture leftovers, v1.25.0): the
  headlights throw two bright beams and a pool of light on the road ahead (Dark Side Dash, Midnight Zone, Snowstorm
  Run, tunnels and night tracks), with a drawing check (seen red with the pool removed). `npm run career` on step 1:
  Rank 40 on day 531 (Moon 109, Ocean 187, Glacier 278, Toy 399), no stuck gate.
  Step 3 (2026-11-29): the release check failed at the strategy bots: the speed bot (all 3 seeds) and the coins bot
  (2 seeds) ended with Boost Buggy the best pick on 15 of 44 tracks (a third is 14.7). At the end the top car of each
  kind takes every track of its kind that a Glacier car does not, and these bots never earned the Snow Cat, which
  took three Tough Glacier tracks on v1.25.0. The Snow Cat is earned with drift boosts, which the bots rarely do (the
  speed bot had 125 at the end of v1.25.0, just over the 120 goal, and 105 now with its Glacier races spread over eight
  tracks). Changed in the open: the Snow Cat's goal is 100 drift boosts (was 120), nearer the "about 10 bot days into
  the world" the goals were set for in v1.19.0. Bots pass: 13%, 5%, 1%, 1% apart, 29 of 29 cars ever the best.
  Step 4 (2026-11-29): `npm run check` green on step 3 (career Rank 40 on day 527: Moon 107, Ocean 184, Glacier 273,
  Toy 397; at the end Loop Legend 13, Boost Buggy 12, Wind-Up Rocket 11, Snow Cat 5 of 44), sweep clean at 8 sizes.
  Picture review (a helper that saw only the race frames): the crack under a bridge filled the whole width with
  striped blue and read as flat tiles, so it now ends in snow with a light ice wall and a dark shadow under the bridge;
  the snowball was small and pale on pale ice, so it is bigger (0.38 of the road, a snowbank is 0.3) with a blue rim;
  the sliding penguins are a little bigger; the headlight beams reached the horizon and read as searchlights, so they
  are narrower and shorter. Drawing checks for the ice wall and the rim (the rim seen red). Decided to leave: the
  headlights barely show on Snowstorm Run's white snow (the streaks carry the storm), and a car at the left edge under
  the steer buttons (an older leftover). The reviewer saw a boost pad at the start of a bridge, but no pad lies within
  50 road pieces of one (measured), so nothing to change (the pad in that frame lies before the bridge, on the snow).
  Swept clean at 8 sizes after the fixes (the first try hung when another game's screenshot tool cleared this sweep's
  headless browser, and ran clean on a quiet machine). Released as v1.26.0. Not checked on a real tablet: how the
  snowballs, the storm and the brighter headlights look need the owner's eyes.
- [x] **Toy World, 4 more tracks,** with a double loop. Before the release, count the track kinds (Fast, Grippy,
  Tough): at the end of the game the top car of each kind takes every track of its kind that a world's special car
  does not, so a kind with more than a third of all tracks fails the strategy bots (v1.26.0 had 15 Tough of 44). Run
  `npm run bots` early, not only in the release check.
  Notes: Decision, the Moon, Ocean and Glacier boxes' pattern: one new thing per track, each 0.15 above an old Toy track
  and opened by a win on it (the last one after the Grand Prix), so the Toy Cup, Major Wind-Up and the old chain are
  unchanged (the four old tracks are built exactly as before, compared sample by sample with the old track.js). 🎢 Double
  Loop (12.35, after Bedroom Loop): its loop is two circles back to back, each passing beside the one before, counted as
  two loops ("DOUBLE LOOP!" on the second), and a car too slow on either circle is put back after both. 📦 Toy Box Jump
  (12.65, after Block Tower Run): one jump is a big one, a higher ramp and a 26-long gap over an open toy box full of
  balls and blocks, with a booster before it. On the old jump formula the fastest cars flew for five seconds, so the big
  jump throws a car up at 0.32 x its speed + 2.5, between 9 and 17: every car from a no-upgrade Zippy to a full Toy
  Racer clears it, and a car at 0.8 x the starter speed drops in (the hand). Its coins climb in a line, the way
  the cars fly (most of the 11 are picked up, checked for both cars). "📦 MEGA JUMP!" on landing. 🚆 Choo-Choo Chase
  (12.95, after Cookie Jar Dash): a toy train (an engine and three wagons, smoke puffs from a pool) on a 120-long rail
  on the floor beside the track. It waits until the car is 24 behind it, rolls at 0.6 of the car's pace with a whistle,
  and the car catches and passes it beside the rail (its last wagon is never more than 30 ahead while it rolls, seen red
  with a 60 lead). Drawn 1.5x: the first sweep frame showed it at the real toy size, and it read as more floor toys.
  Only to see. 💤 Bedtime Dash (13.25, after the Grand Prix): the playroom at night, glowing star wallpaper,
  a moon in the window, a night lamp, dim blue light and the player's headlights (two beams and a pool of light). Only
  light colors and strengths change, so every material keeps its shader. Kinds from `scripts/probes/kinds.mjs`: Fast,
  Fast, Fast, Grippy (the kinds are now 16 Fast, 17 Grippy, 15 Tough of 48). The Boost Buggy's power measured with
  `node scripts/probes/best-table.mjs` (0.1% to 0.8% early, 3.4% to 4.9% full). The old Toy rows moved by up to 0.6%
  because the probe's seeds follow the track order, and new tracks now sit between the old ones (the tracks themselves
  are unchanged). Decision: no first-race tip (the booster carries every car over the big jump, and the rest is only to
  see). Checks in `scripts/test-toy.mjs` for each new thing, each seen red with it broken (the fall spot, the train's
  lead, the whistle, the booster, the launch's lower limit and the view's reset), and a check that three.js builds the
  toy box, the train, the night room and the headlights in node and that the view's reset connects them.
  Polish (picture leftovers, v1.22.0): a Toy popup stays solid until near the end of its second, then fades, so
  "BOOSTER!" and "BAM!" at once are both readable (they faded from the start), with a check seen red on the old fade.
  `npm run bots` early, on step 1: 13%, 5%, 1%, 1% apart, 29 of 29 cars ever the best (Rank 40 on day 517 to 526,
  Toy opens on day 388 to 398).
  Stopped at: step 1 (tracks, physics, drawing, tests, sweep frames `race-toy-double`, `-jump`, `-train`, `-night`,
  `npm test` green, the bots green, swept at 1280x800). No screen's layout changed. Left: look at the race frames
  again (bigger train, the jump frame in the air), `npm run sim` and `npm run career`, the release.
  Step 2 (2026-11-29): the second frames show the car in the air over the toy box and the bigger train beside the
  track. `npm run sim` green on every track and level. `npm run career`: Rank 40 on day 525 (Moon 107, Ocean 182,
  Glacier 274, Toy 396; 527 on v1.26.0), no stuck gate, at the end Loop Legend 14, Wind-Up Rocket 14, Boost Buggy 12 of
  48. Step 3 (2026-11-30): the picture review (a helper seeing only the frames) found the train unreadable (on the
  outside of its curve it hid behind the track's edge) and the night room lit like day. Fixed: the rail runs on the
  inside, where the camera looks (the outside also came within 3.4 of another stretch of track: a check now keeps the
  rail clear of every piece, seen red on the old side); a taller chimney and bigger smoke; at night the room
  reflection (it lit the floor more than the lamps: the floor stayed bright with the lamps near zero) goes from 0.35 to
  0.09, the floor and rug are tinted dark blue, the fog closes in, the star wallpaper ignores the fog, and the night lamp
  stands beside the track just after the start (a check, seen red at 0.35). The sweep frames moved where the things read
  (the loop from 45 back, the jump 0.75 s into the air). A second review passed the train. Left as picture leftovers:
  from behind, the double loop reads as one tall pink half-pipe, and a car in the air over the toy box has no shadow.
  Release check on the release commit: Rank 40 on day 529 (Moon 108, Ocean 185, Glacier 276, Toy 401), bots 13%, 5%,
  1%, 1%. Released as v1.27.0. Not checked on a real tablet: the night room, the train and the big jump need the
  owner's eyes on the tablet.
- [x] **Stunt Show in Toy World.** A mode scored on loops, jumps and air time, not on finishing place, with
  three medals per track.
  Plan (2026-11-30, written before any code, so a run that stops early leaves a map). Decisions: the Stunt Show is
  a tab on the track list, "Stunts", shown once Toy World is open, listing the open Toy tracks with a medal each, the
  way Time Trials do. A stunt run is alone (no rivals, like a Time Trial), the track's laps, and the HUD shows the
  points where the place shows in a race. Points: each loop circle, each landed jump by its air time (a faster car
  flies longer, so upgrades matter), and a new thing to use: in a Stunt Show, the Turbo button in the air does a
  flip (on the ground it is Turbo as always), with points when the car lands after a whole flip and a wobble (no
  points, a little speed lost) when it lands mid-flip. Medals pay coins once each (like Time Trials) and two goals
  count them; no rank gauge depends on them, so the career run and the bots stay as they are (checked).
  Steps: (1) the rules in a pure module `src/stunt.js` (points, medal scores, the reward) with node tests, and the
  flip and the stunt mode in `src/toy/race.js` with physics checks (a flip lands upright only after a whole turn, a
  half flip wobbles, rivals are absent, the points add up the same as the events). (2) The medal scores measured with
  the race bot on every Toy track, an early garage and a full one, with and without flips (bronze reachable on an
  early Toy garage without flips, gold needs flips), written here. (3) The screens: the Stunts tab, the HUD points,
  the flip drawn in the 3D view (the car turns over its side axis), the result card with the three medal scores, a
  first-time picture explainer ("🔄 tap 🚀 in the air"), the save (`stunts`, `stuntMedals`, a port and a fixture),
  and sweep pictures of the tab, a run in the air mid-flip and the result card, shown to the picture helper in the
  same step. (4) The release.
  Stopped at: step 1 done (2026-11-30). `src/stunt.js`: 100 points a loop circle, 100 a second of air on a landed
  jump (hops under 0.35 s score nothing), 150 a whole flip, a flip takes 0.6 s, one within 0.12 of whole counts as
  whole (or as not started), a landing mid-flip wobbles (no flip points, 85% of the speed kept, no landing boost),
  and `stuntGoals` is a first guess for step 2 to measure. `src/toy/race.js`: `opts.stunt` makes a run alone with no
  Auto Steer, Turbo in the air queues one flip at a time (mashing never queues more than the next), the points go to
  the HUD and to `onFinish`, and one popup per landing (FLIP! +n, WOBBLE! or +n) in place of the race's BIG JUMP!.
  A normal race runs exactly as before (`npm run sim -- start` green). Checks in `scripts/test-toy.mjs` (section 7),
  each seen red with its part broken (no flip turning, no queue cap, no wobble loss, no loop points, rivals in a run,
  a finish without points). Nothing on screen yet: no tab, no drawing of the flip. Left: steps 2 to 4. The flip's
  picture will need a 🔄 emoji picture (`npm run emoji`), or an emoji already in public/emoji (🎢 is).
  Step 2 (2026-11-30): the stunt bot `scripts/stuntbot.mjs` (ride: the kid's steering, no flips; kid: taps in the air
  now and then; flip: the good steering and a flip whenever one fits before landing), 8 pinned runs each on an early
  Toy garage (Toy Racer +3, no Lab) and a full one (Wind-Up Rocket, every upgrade and Lab project). The medal scores
  are written to `src/stunt-table.js` by `node scripts/probes/stunt-medals.mjs`: bronze is 70% of the lowest run with no
  flip, silver is past every run with no flip (at least one flip), gold is 90% of the lowest run that flips on each jump,
  each from whichever garage scores less, so upgrades never lock a medal away. Measured (bronze / silver / gold, rides
  low to high, flip runs low): Bedroom Loop 400/800/1100 (630-730, 1230), Double Loop 550/1050/1300 (840-960, 1460),
  Block Tower Run 400/800/1050 (620-720, 1220), Toy Box Jump 600/1000/1550 (870-910, 1760), Cookie Jar Dash
  550/950/1250 (800-880, 1410), Choo-Choo Chase 400/750/800 (640-700, 940: one jump a lap, so silver is one flip and gold
  two), Playroom Grand Prix 550/1000/1250 (840-940, 1420), Bedtime Dash 450/900/1100 (660-840, 1260). The kid bot that
  taps at random lands bronze or silver most runs and gold now and then. Found and fixed: a full car on Toy Box Jump
  crosses the finish line in the air on the last big jump and that jump scored nothing, so a jump in the air at the
  finish now scores its air and whole flips there. Not fixed, a decision: on Bedtime Dash a full car clears both close
  gaps in one leap and scores less air than an early car (660 vs 840 riding), which the medal scores absorb by taking
  the lower garage. Decision: stunt medals will pay the same coins as the same track's Time Trial medals (`trialPay`),
  once each, wired in step 3 with the save. Checks in `scripts/test-toy.mjs` (section 7): every Toy track has medal scores,
  they equal what the bot measures today (so a track or points change forces the probe again), bronze needs no flip,
  silver and gold need flips, gold reachable by flipping on both garages, and the finish-in-the-air jump. Each seen red
  (the old finish, a changed table number, a missing track, flips worth 0). `npm test` and `npm run sim -- start`
  green. Stopped at: step 2 done. Left: steps 3 and 4 (screens, save, reward, sweep pictures, release).
  Step 3 (2026-11-30): a "🎢 Stunts" tab on the track list, only in Toy Track World, glowing (outline color only) until
  its first tap. Its list shows the open Toy tracks and the next one to open, each card with one line for the best run
  (its medal and points) and one for the next medal and its coins. A stunt run is the Toy race in its Stunt Show mode
  (no Auto Steer), the HUD shows the points where the place shows (the speedometer hides, as in a Time Trial), and the
  3D view turns the whole car nose first over its side axis around its middle while it flips (the camera follows the
  car's place, not its turn, and the round shadow hides mid-flip). The first stunt runs point the coach's hand at 🚀
  with "Tap 🚀 to flip!" each time the car flies, until a flip lands or after 4 jumps (turbodash.tips, no save change).
  The result card shows the points, a new medal line and the three medal scores. `stuntReward` in `src/rules.js` pays
  each new medal once (`trialPay`, as decided in step 2), keeps the best points, and counts the run's loops (the Boost
  Buggy's counter). Two goals: Earn a Stunt Show medal (5,000) and Gold Stunt Show medal on 4 tracks (20,000), set
  beside toy1 (25,000) and loops25 (10,000). They add at most 2 to the Trophies gauge, and the career run never plays a
  stunt run, so its numbers do not move. Save v25: `stunts` and `stuntMedals` (Toy track ids only), a port and the
  fixture "v1.28 (stunt show, a broken score)". Checks in `scripts/test-toy.mjs` section 8 (the reward, the HUD's flight
  and flip count, and that the tab, the run, the HUD, the result, the coach and the 3D flip are connected), each seen red
  with its part broken, and the save fixture seen red with the port dropped. Sweep pictures: screens
  `s-tracks:stunt-tab`, `s-tracks:stunt`, `s-result:stunt`, `s-result:stunt-again`, pictures `s-tracks-stunttab`,
  `s-tracks-stunt`, `s-result-stunt`, and race frames `toy-stunt-tip` (the hand while the car flies) and `toy-stunt-flip`
  (the car upside down mid-flip). The sweep found: five tabs scrolled sideways at 360 px wide (fixed: a narrow portrait
  rule), the medal row on the track's name and the prize wrapping on short screens (fixed: one line each, no medal row),
  and the lock covering the picture of a locked Stunts card (fixed: a smaller, lower lock on Trials and Stunts cards). The
  audit now names the box a picture sits in (it said only `img.emo` twice). Stopped at: step 3 done, swept clean at
  740x360 after the fixes, the all-size sweep and the picture helper next (step 4, the release).
  Step 4 (2026-12-06): the run before left two uncommitted card fixes (the "no points yet" line dropped so a card shows
  the best run only once there is one, and the prize split so a narrow card breaks before "for", never inside it; "New
  medal!" without the track's name, which the heading below already shows). Decision: kept them, they fit the box.
  The all-size sweep was clean at 8 sizes. The picture helper (pictures only) found the coin count popups ("+5",
  "+10", "+15", every fifth coin) reading as stunt points beside a points counter still at 0, a wrong fact for the
  player, so a stunt run shows none (the coin counter still counts, a race keeps them), with a check in
  `scripts/test-toy.mjs` section 7 seen red on the old popup ("stunt +5"), and the two frames taken again. Its other
  findings are older or look-only and went to the picture leftovers (the backlog rule). Note: step 3's notes said its
  frames went to the helper in that step, but they had not; the helper first saw them here (see the roadmap note).
  Medals pay `trialPay` once each and add no rank gauge, so the release check's career run and bots stay where v1.27.0
  had them. Release check on the release commit: Rank 40 on day 523 (Moon 106, Ocean 182, Glacier 273, Toy 395; 525 on
  the pass before the commit), bots 13%, 5%, 1%, 1%, 29 of 29 cars ever the best. Released as v1.28.0. Not checked on a real tablet: the flip's timing needs the owner's eyes.
- [x] **Hide what cannot run.** On a device that cannot show 3D, Toy World goals, cars and missions are hidden
  and never block a gauge.
  Notes (2026-12-06). Decisions: one switch in the rules, `DEVICE.no3d` in `src/data.js`, so the game, the tests and
  the career run share it. With it on, the 3D worlds (`nextGen`) never open or show, and so are hidden everything only
  they give: their tracks, cars (the Toy Cup's car by the cup's world), cups, bosses, goals (toy1, loops25, stunt1,
  stuntGold4), research (Lab tier 7) and rank unlocks; "Own every car", "Open every track" and "Win on every track"
  count what the device can show; a daily track mission never names a hidden track (one picked earlier moves). The
  rank cap stops at the first 3D world's rank (35): Ranks 36 to 40 came with Toy Track World ("each new world adds
  5"). When: at start the game asks the browser for WebGL (none means no 3D), and it remembers "no 3D" for this
  browser version (`turbodash.3d`, not the save) when the simplest 3D look stops too or the 3D view cannot start; an
  updated browser, or a tap on ✨ Effects, tries again. A failed download of the 3D code is not "no 3D" (it may be the
  network), as before. Settings' version line says "3D off". Checks: `scripts/test-no3d.mjs` (28, in `npm test`): with
  3D nothing changes; with none, exactly the Toy things are hidden, the counts, the cap, the unlocks, the missions, and
  that the start probe, the three failure places, the world bar, Trophies, Racer Rank, the Lab and the Garage use it.
  Each seen red with its part broken (worldOpen, the mission filter, a goal not marked, the cap, the start probe, the
  Lab filter, the moved mission). `npm run check` has a new step, the career run with `CAREER_NO3D=1`: Rank 35 on day
  383, no stuck gate, fronts at the cap Wins 4395/3063, Trophies 863/547, Garage 625/428, Research 160/164. Seen red
  with the cap left at 40: stuck at Rank 36 on Research 168/170 (the Toy research is hidden). Decision: that run gates
  the gauges and the cap only, not the end variety (Snow Cat is the best pick on 15 of its 40 tracks, the Glacier's
  end; variety is the full game's gate, held by the main run and the bots). The main career is unchanged: Rank 40 on
  day 526 (Moon 107, Ocean 183, Glacier 271, Toy 393). Sweep: screens `s-tracks:no3d`, `s-garage:no3d`, `s-lab:no3d`,
  `s-trophies:no3d`, `s-rank:no3d` and pictures `s-tracks-no3d`, `s-garage-no3d`, `s-rank-no3d` (each fails when a
  Toy thing shows), through `__td.no3d()`, which remembers nothing.
  The first try sweep found the track list's header taking three rows on Earth with four worlds or more (the world bar
  wrapped), so the Earth cards' rows ran into each other at 740x360 and 1024x600, and a 360 px phone scrolled sideways.
  It is older than this box (the full game far in shows it, now the screen `s-tracks:allworlds`), found because "no 3D"
  swept a late Earth track list for the first time. Fixed: with four worlds or more the world buttons show only their
  pictures (🌍 🌙 🌊 🧊 🧸, the name as each button's label) below 1200x700. At Racer Rank's cap a device with no 3D
  reads "Top rank for now!" without "More ranks are coming in new versions", which would be a wrong fact there.
  Sweep clean at 8 sizes (the six the rule touches swept again after it). Picture helper (pictures only) on the no-3D
  track lists, Garage and Racer Rank: no overlap and nothing reads like a manual; it found the cap's gauges counting
  toward a rank that cannot come (older, a wrong fact, now a fix box below) and that a picture-only world button does
  not name its world (look only, a picture leftover), and older findings already listed. Release check on the working
  tree: Rank 40 on day 527 (Moon 107, Ocean 186, Glacier 275, Toy 398), no 3D Rank 35 on day 382, bots 13%, 5%, 1%,
  1%. Release check on the release commit: Rank 40 on day 529 (Moon 108, Ocean 184, Glacier 274, Toy 401), no 3D
  Rank 35 on day 382, bots 13%, 5%, 1%, 1%. Released as v1.28.1. Not checked on a real device: no device without 3D was
  at hand.
- [x] **The top rank shows no gauges to fill** (added 2026-12-06 from the v1.28.1 picture review). At Racer Rank's cap
  the screen says "Top rank for now!" above four gauges counting toward a rank that cannot come (574 / 3063 Wins on the
  review's save), so a child fills bars that do nothing. Older than v1.28.1 (Rank 40 does it too), but a device with no
  3D now reaches it at Rank 35. At the cap show the four gauges full with a ✔, or hide them, and add the cap's screen
  to the sweep (both kinds of device), with a check seen red on today's screen.
  Notes (2026-12-07): `rankGauges` in `src/data.js` gives the screen its gauges (at the cap all four full with a
  ✔ and no count), the Racer Rank screen draws from it, `scripts/test-no3d.mjs` checks both devices (34 pass; seen red
  with the old screen and with the cap counting like any rank). Sweep screens `s-rank:no3d` and `s-rank:top` and
  pictures `s-rank-no3d`, `s-rank-top` fail when a gauge at the cap shows a count. With 3D the cap's line reads "Top rank for now! More ranks are coming."
  (shorter, it wrapped to three lines at 360 px). Sweep clean at 8 sizes. Picture helper (pictures only) on the cap
  screens at five sizes and the plain rank screen: "the screen does say there is nothing left to fill" (all four bars
  full with a ✔, no hint), helper: ok. Its other findings: "Win 6 more races!" beside "574 / 640" (older, the v1.11.3
  step to the next ten wins, on purpose; to the picture leftovers, since a grown-up reading both can take it as a
  wrong sum), the top rank differs with and without 3D (on purpose, v1.28.1), and look-only notes already listed.
  Polish in the same release: the oldest have / need leftover, a price the player cannot pay yet was white on the All
  cars grid and pale lilac under paints and stickers; both are red now (gold when the coins cover it, from one test).
  Sweep checks on `s-garage:paint`, `s-garage:grid` and a new `s-garage:grid-short` (coins set to 0, every car price
  red) read each price's drawn color against the player's coins; seen red on the old look (white 1500 and lilac 100
  with 0 coins on the new and late saves). The first try matched "🪙 1500" as text and found nothing, since the game
  draws the coin as a picture: a check with nothing to check said so instead of passing. Pictures `s-garage-prices`
  (2000 coins) and `s-garage-paintprices` (120 coins), swept clean at 8 sizes. Picture helper on them at five sizes:
  every price's color right against the coins, and one wrong signal this change made sharper: "Lab" and "Boss" under
  locked paints were in the same gold that now means "you can pay". They are a soft gray-white now, with an audit check
  (no word in place of a price is in that gold), seen red on the old color ("Lab" and "Boss" on all three saves). That
  is a color only, so it was swept again at the three sizes the helper flagged and the smallest (740x360, 360x740,
  1024x600), clean. The helper's other findings are look-only and went to the picture leftovers.
  Release check on the release commit: Rank 40 on day 526 (Moon 108, Ocean 184, Glacier 274, Toy 398), no 3D Rank 35 on
  day 386, bots 13%, 5%, 1%, 1%. Released as v1.28.2. Not checked on a real tablet.
- [x] **Target:** each of the four worlds takes a fully upgraded player at least 7 days in the career run, and
  every gauge can still be filled.
  Notes (2026-12-07). Decision: "a fully upgraded player" is the career bot, which buys every upgrade and research it
  can afford as it goes, so it is the most upgraded player the game paces for, and "takes" is the days from a world's
  opening to the next world's (the last world, Toy: to the rank cap). The career run now fails when a world past Earth
  lasts under 7 days (`WORLD_DAYS` in `scripts/career.mjs`) and prints each world's days on its last line. Seen red
  with the line at 100 days (Moon 78, Ocean 91). "Every gauge can still be filled": the career run reaches Rank 40 with
  no stuck gate, and the no-3D run Rank 35. Measured on this build: Rank 40 on day 522, Moon opens 100 and lasts 81,
  Ocean 181 and 88, Glacier 269 and 126, Toy 395 and 127 days, far above 7. M3 is done. On the release commit: Moon 76, Ocean 90,
  Glacier 124, Toy 128 days (Rank 40 on day 526), and with no 3D Moon 77, Ocean 93, Glacier 108 (to Rank 35 on day
  386). Released as v1.28.2.

### M4. Cloud Kingdom (v1.18)
- [x] **The world.** In the 3D engine: rainbow roads, bouncy clouds, a side wind. 4 tracks, a cup, a boss, two
  cars, and the rank cap raised by 5. One release (v1.29.0) in four steps, each committed behind its checks with a
  `Stopped at:` line (planned 2026-12-07, after M3's target):
  1. **A frame gate for the 3D view** (a gap: Toy Track World shipped with no case in a frame gate, which the rules for
     every game ask of each new map). Headless Edge with the processor slowed 4x at 740x360, the 3D view on its low
     and its default look, one seeded Toy race stepped in game time from a held clock, frame and script time against
     a written line, run by `npm run check` or the release checklist. Seen red with a heavy scene on purpose. Cloud
     Kingdom gets its own case in step 3.
  2. **The rules.** `cloud` in WORLDS (`nextGen`, after Toy, with its Lab kit), four tracks a step above Bedtime Dash
     (each with its one new thing: rainbow road, bouncy clouds that launch the car, a side wind that pushes it, and a
     storm or a mix), the wind and the bounce in the pure race code with physics checks (slowest and fastest full car,
     a ceiling on the launch, the push near the car), a cup, a boss, two cars, goals, research, Racer Rank 41 to 45.
     Hidden (`soon`) until step 4, so the game a player sees does not change while it is built. `npm run sim` and
     `npm run career` re-run with the world on: it opens after Toy, every gauge fills to 45, the no-3D run still stops
     at 35, and each world lasts at least 7 days.
  3. **The look.** A sky scene in the 3D view: rainbow road pieces, clouds that squash when the car bounces, wind
     streaks near the car, a frame per track in the sweep, its frame gate case, and the picture helper's verdict on
     the frames in the step's `Stopped at:` line.
  4. **The screens and the release.** The world button and preview, a first-time picture card for the wind, cup and
     boss cards, What's new, the sweep's full world bar (`s-tracks:allworlds`) at every size, then the release.
  Since v1.36.1 the browser starts with its frame limit off and the lines are median 16.7 ms and 90% 25 ms (the
  notes under M5's target say why); the numbers below are the first lines, under an 18 ms frame clock.
  Notes (2026-12-08), step 1: `npm run frames` (`scripts/frames.mjs`), a step of `npm run check` after the picture
  guard. Headless Edge at 740x360 with the processor slowed 4x, the game's own frame loop held, a seeded Toy race on
  Bedroom Loop with the Toy Racer and the kid bot, stepped 1/60 s of game time per browser frame from a held clock,
  shaders built while the case loads, 300 measured frames. Two cases: the tablet's default look ("light") and the
  lowest the game goes ("min" with Simple effects). Each prints where its fight starts (2 s into the race) and fails
  when the race moved while the case was held (seen red: the race stepped on a timer during the hold, both cases).
  Lines: frame median 25 ms and 90th percentile 34 ms for both (headless frames come every 18.0 ms here, a frame that
  misses one is about 36 ms), script 16 ms (default) and 13 ms (low). Readings over 5 runs: frame median 18.0-18.1,
  90% 18.5-18.6, script 7.1-8.3 (default) and 5.3-6.0 (low); the same cases read 4.0-5.1 and 2.6-3.1 in an earlier
  session, so the machine's load moves script time by about 2x and the lines sit about twice over the higher reading.
  Each run prints a "machine" reading (a fixed loop in the same slowed page, 13-25 ms here) to tell a busy machine
  from a slow game. Seen red with `--heavy` (2000 extra meshes): default 72.5 / 91.0 / 62.3 ms, low 36.4 / 54.5 /
  32.8 ms, every line crossed. The graphics are the machine's real chip through ANGLE (not SwiftShader), so the GPU's
  time shows only when it holds up the next frame. Decision: no 1280x800 case yet; the rules ask for phone size.
  Notes (2026-12-08), step 2, the rules (all hidden behind `soon`, so the game a player sees does not change):
  `cloud` in WORLDS (Rank 40, kit Sky Balloon, nextGen), PHYSICS.cloud on the 3D engine, `is3d(track)` in
  `src/data.js` picks the engine everywhere (engine.js, main.js, the race bot). Four tracks a step above Bedtime Dash:
  Rainbow Bridge 🌟 (13.4, rainbow stretches), Cloud Bounce 🎈 (13.55, bouncy clouds), Windy Heights 💨 (13.7, side
  wind), Whirlwind Way 🌀 (13.85, all three, wind in gusts). The mechanics are pure (RAINBOW, CLOUD, WIND, `rainbowX`,
  `windAt` in `src/toy/track.js`, used by `src/toy/race.js`): a car on the rainbow band gets 8% more top speed and
  a quicker pick-up, a cloud in one lane throws the car up at 4 + 0.22 x speed, held between 9 and 13 (a ceiling), and
  it lands with a boost; the wind pushes 1.5 units a second, less in the air. Cloud Cup (Rank 41, prize Sky Streak),
  Queen Nimbus 🌧️ (Rank 43, Whirlwind Way, prize Storm Crown, paint Thundercloud), shop car Sky Glider (700,000),
  goals Win a race in Cloud Kingdom (40,000) and Win on every Cloud Kingdom track (30,000), research tier 8 (Sky
  Balloon, Wind Shield, Rainbow Shine, Cloud Springs, Sky Engine), rank unlocks 40, 41, 43, RANK_CAP 45, and
  `rankCap()` stops at the first world a device does not show (40 while Cloud is coming soon, 35 with no 3D).
  Decisions: three cars, not two (every world before has a shop car, a cup car and a boss car); only emoji the game
  already has pictures for (no downloads in an unattended run), so no 🌈; the second goal counts tracks won, not
  bounces, so the save's shape does not change; a Cloud track has one loop and one jump, so its new thing has room
  (with two of each, two of the four tracks got no clouds or wind at all); the rainbow weaves slowly (one wave every
  160, 1.3 each way), since at one wave every 44 it moved sideways faster than a car can steer; the Cloud rivals are
  10% faster than the Toy ones (at the Toy speed hands-off driving placed 3rd and 4th on Cloud Bounce and Windy
  Heights, since rivals never slow in loops and the player does). A boss's paint is hidden while its boss is hidden
  (`src/garage.js`), which also fixes an older leak: Major Wind-Up's Gumball paint showed on a device with no 3D.
  Checks: `scripts/test-cloud.mjs` (39, in `npm test`): each track has its thing and no Toy track has any, the launch
  ceiling with a stock Zippy and a full Storm Crown (seen red with no ceiling: 1.92 s and 15 high), the rainbow against
  the same path with no rainbow (seen red with no bonus), the wind's push and Wind Shield (seen red with each removed),
  steering beats the wind, hands-off Sky Glider last on every Cloud track (seen red at the Toy rival speed). Toy geometry
  checks run on Cloud tracks too, and `scripts/test-no3d.mjs` checks Cloud hidden while coming soon and, turned on, cap
  45 with 3D and 35 without. Toy races are unchanged: the same seeded races give the same times on v1.28.2 and now.
  Found on the way: the career bot moved to Hard only once every track in the list had a Normal win, and the hidden
  Cloud tracks never get one, so its Toy era ran 30 days slower (Rank 40 on day 553-559 against 523-529 on 4 seeds);
  it counts the tracks a player can see now, and seeds 1 and 2 give the same days as v1.28.2 (526, 523).
  Numbers with Cloud on (`CAREER_CLOUD=1 npm run career`): Rank 45 on day 761, Cloud opens on day 575 and lasts 186
  days (Moon 76, Ocean 89, Glacier 123, Toy 181), every car the best pick at some point; with no 3D Rank 35 on day 362;
  strategy bots within 13% at Rank 10 and 1% at Rank 40; boss gate: Queen Nimbus Round 1 needs a Wind-Up Rocket, Rounds
  2 to 4 a Boost Buggy; the rival and Best gates hold (Best on 52 tracks, 3 seeds). With Cloud hidden the game's numbers
  are v1.28.2's.
  Notes (2026-12-08), step 3, the look (`src/toy/view.js`): Cloud tracks race in the sky, not the playroom
  (`skyland`): clumps of cloud under the track where the playroom has stilts (no stilts or loop posts), clumps floating
  around and below, a pink castle on a cloud far off, a sky-blue background and fog. `rainbowBands` paints six stripes on
  the road where the race's band weaves, `cloudPads` puts a puffy cloud in its lane that squashes when the player
  bounces (`race.bounceAt`), `windFlags` stands small red and yellow pennants on poles along each wind stretch,
  pointing the way the wind blows, and the overlay blows curling gusts across the picture while the wind pushes the car.
  In the air the car's round shadow now stays on the road below it (none over a gap), and on a cloud bounce the camera
  rises less, so the car climbs in the picture. Sweep frames `cloud-rainbow`, `cloud-bounce`, `cloud-wind`,
  `cloud-storm` (started by their track while the world is hidden). Frame gate: two Cloud cases on Whirlwind Way,
  starting 30 before its first new thing (they drive through the wind and a cloud bounce): frame 18.0 / 18.5 ms, script
  2.5 ms (default) and 1.9 ms (low), the same as Toy. Picture guard unchanged (all frames 0.00%).
  Picture helper (pictures only), four passes. First: bright and friendly, but Cloud Bounce's blue road was nearly the
  sky's blue, and the white flags "look like sails or tents", one "cuts across the road ahead" (fixed: a coral road,
  small red and yellow pennants high on their poles, farther out). Second: road and sky apart, flags read as flags, but
  the car "does not look like it bounced" and the straight wind lines read as "speed or skid lines on the road" (fixed:
  the launch is 11 to 15, capped by a flight of at most 56 so a fast car hops lower, the shadow stays on the road, and
  the gusts end in curls higher up). Third: the wind "looks like wind swirls", the flags like pennants, the bounce still
  read as "parked in a cloud" (fixed with the shadow and camera). Fourth, on the bounce frame: "The car is in the air
  ... The car's dark shadow sits on the road well below it", helper: ok. Its other findings are older and go to the
  picture leftovers (the coins, every pass).
  Physics changed on the way (re-measured): a full Storm Crown with a boost flew about 90 off a cloud on the old
  ceiling alone, past the next loop, so a flight is capped at 56 and a cloud keeps 46 + 12 free after it (a check seen
  red with the room at 10, and with no cap); Cloud Bounce has no plastic jump (its clouds are its jumps; with one it had
  room for only two clouds). With Cloud on: Rank 45 on day 759, Cloud opens on day 570 and lasts 189 days; bots 13%, 5%,
  1%, 1%; Queen Nimbus every round needs a Boost Buggy; rival, start and Best gates hold.
  Notes (2026-12-08), step 4, the screens and the release: `soon` is gone, so the world bar, the More worlds preview,
  the cup and boss lists, the Lab's tier 8 and Racer Rank show Cloud Kingdom through the same code as every world
  (`worldShown`, `shown`). The first race with a rainbow, a cloud or wind says what it does at GO, once per device
  (`turbodash.tips`), like the Moon, Ocean and Glacier track things: "🌟 Stay on the rainbow to zoom!", "🎈 Drive onto a
  ☁️ to bounce up high!", "💨 Wind pushes your car. Steer back!". Decision: toasts at GO, the pattern each world since
  the Moon uses, not a new card. A player already past Rank 40 finds the Sky Balloon in the Lab (its tier opens by rank)
  and Cloud Kingdom under More worlds, and the Racer Rank gauges count toward Rank 41 again (`scripts/test-no3d.mjs`);
  the Rank 40 unlock card they passed is what the What's new card replaces. Sweep: `s-tracks:allworlds` now fills all
  six worlds, `s-tracks:moreworlds` holds five and More worlds (it found the words "More worlds" keeping the bar on
  three rows and the Earth cards running into each other at 740x360 and 1024x600; in the picture-only bar it shows a 🔒
  now), `s-rank:top` and `s-rank-top` set the new cap 45 (they failed at 40), a race frame of the wind tip at GO, and
  pictures `s-tracks-sky` and `s-tracks-more`. Full sweep clean at 8 sizes after the fixes. Picture helper on the
  changed screens: the wind tip "is good"; fixed after it: the white track name on the Cloud card's white lower half (the
  card's grass is lavender now) and the What's new line "Clouds bounce you up" shown with a balloon (🦘, the game's hop).
  Swept again at 740x360, 1024x600 and 1280x800. The rest of its findings are older (picture leftovers below).
  Decision: Cloud Kingdom's special car is its own box below (a save counter and a new power, each needing its own
  measuring), and `scripts/test-earn.mjs` skips Cloud with a pointer to it. Not checked on a real tablet.
  Release check on the release commit (a1d2200): Rank 45 on day 763 (Moon 105, Ocean 182, Glacier 272, Toy 395, Cloud
  576, Cloud lasts 187 days), no 3D Rank 35 on day 362, bots 13%, 5%, 1%, 1%, frame gate green. Released as v1.29.0.
  Step 4 has to remember: a player already at Rank 40 or more when Cloud Kingdom ships gets its Rank 40 unlock card
  (new choices reach old saves), and the release removes `soon`.
- [x] **The Best gate reads lucky garages** (added 2026-12-08, a fix box found by v1.30.0's check; do it first, then
  release v1.30.0 from the box below). `npm run sim -- best` judges "the pick is the fastest car in at least 93 of
  100" on 25 random garages from each of seeds 1, 2 and 3. The garages were drawn from one random stream in car-list
  order, so the Cloud Puff, a new car at the end of the list, redrew every garage: the gate went red on seeds 1 and 2
  (92.0% and a 2.0% swap call, neither about the Puff). v1.29.0's exact garages with the Puff added read the same as
  without it (95.2, 94.2, 94.8, 94.8% on seeds 1, 2, 4, 6 against 96.0, 94.4, 94.0, 95.8%). The draw is now pinned per
  car and garage (uncommitted step in `scripts/sim.mjs`, kept in the v1.30.0 commit), and on those stable garages
  **v1.29.0's own code fails 3 of 6 seeds** (95.3, 90.3, 95.6, 92.6, 89.9, 93.5%, and a 5.1% call on Asteroid Alley
  for the Kraken Cruiser), while v1.30.0 reads 95.4, 92.6, 93.8, 91.9, 91.8, 93.1% (mean 93.1 against 93.2). So the
  rule's accuracy sits at about 93% with garage luck of about 3 points either way, and the old line passed on lucky
  garages. Do: (1) measure the garage luck (12 seeds, same code), (2) find what the misses are (`bestmiss` style tally:
  on one seed Wind-Up Rocket picked over Sky Streak 22 times, Glider over Storm Crown 10, i.e. 3D-world cars racing
  classic tracks), and improve the rule there (`src/best.js`, measured, not guessed), (3) set the line so its luck is
  well under it, in the open, or race more garages, and see the gate red on the bug it guards (a rule with no kind
  bonus). Do not lower the 93% to make v1.30.0 green.
  Notes (2026-12-09): **found first: the 3D races' luck was never pinned.** The race bot keeps one engine per kind
  (`race`, classic, and `toyRace`, 3D), and every Best script pinned only `race.raceSeq`, so a pinned Toy or Cloud race
  gave another time after other 3D races (12 of 12 3D tracks, `scripts/probes/race-order.mjs`). `pinRaces(k)` in
  `scripts/racebot.mjs` pins both; the gate, `best-fit`, `best-table` and `perk` use it, and `scripts/test-pace.mjs`
  checks a pinned race reads the same alone and after other races (seen red with `PIN_CLASSIC_ONLY=1`). The Best table
  measured again with it: no number moved more than 0.010 (the Boost Buggy's early Grand Prix 0.999 to 1.009), the
  Cloud Puff's power reads 2.7% full and 3.4% early (the changelog said 2.8%).
  (1) Garage luck, 12 seeds of the same code (stable garages from `scripts/best-garages.mjs`, now shared by the gate and
  `scripts/probes/best-fit.mjs`): "fastest outright" 89.5 to 98.2% (mean 93.1%), so the old line passed on lucky
  garages and failed on others with nothing changed. (2) The misses: 1,075 on 12 seeds, 416 under 0.25% slower, 678
  under 0.5%, 905 under 1%, the most common the Toy Racer against the Wind-Up Rocket (both Fast, a near tie in every
  world). Two 12-race means of the same car land a median 0.29% apart (90% within 0.77%, `scripts/probes/race-luck.mjs`,
  400 cars), so most misses are ties the races cannot call. The rule itself: its error per car is 1.15% (about three
  races' own luck), and fitting what it leaves out (tire and Turbo levels, grip, kind, 3D or not,
  `scripts/probes/best-resid.mjs`) only takes that to 1.07%. Decision: no rule change, since a fit that small would be
  tuning to race luck; the biggest per-car leftovers on 3D tracks follow the pace ladder (slow cars slower, fast cars
  faster than the rule says), which changes no pick on one track. (3) The line, changed in the open: a pick within
  0.5% (`TIE`) of the fastest is a tie, and the share is judged on the three seeds together (3,900 picks): **96 in 100
  fastest or a tie**. On 12 seeds: 96.2 to 99.2% a seed and 97.5 to 97.6% for each group of three, so the luck between
  groups (0.1) is 15 times under the 1.5-point margin. The gate on the release code: 97.7% (94.0% outright), 4% and
  swap lines green. Seen red on the bugs it guards (`BEST_RULE=<module>` races another rule): no Turbo term: red, on the
  swap line on seed 3, and on the share line alone on seeds 1 and 2 (95.2%, every pick within 4%; the old metric read
  it 89.7%), no Turbo and no quick-start term
  91.2% and picks 5.9% slower, no kind bonus 69.0%, no special-car powers fails the 4% line (5.2%). Why this is not
  a lower bar: the old line could not tell a good rule from a bad one on one set of garages (the good rule read 89.5%
  on seed 7, under the no-Turbo rule's 89.7% on seeds 1 and 2 by only 0.2), and the new one separates them by 2 points with 0.1 of
  luck.
- [x] **Cloud Kingdom's special car** (added 2026-12-08, split from "The world"): every world before it has a special
  car earned by doing that world's own thing (rings, pearls, drifts, loops), with a power and a chip on the track list.
  Cloud Kingdom's is earned with cloud bounces: a `bounces` counter in the save (a port and a fixture in
  `scripts/test-saves.mjs`), `addRaceStats` counts it, a power measured with the same seeded races with and without
  it (an early and a full garage), its chip, and `scripts/test-earn.mjs` stops skipping Cloud Kingdom. Moved out of
  v1.29.0 because the save change and the new power each need their own measuring, and the world was ready without it.
  Notes (2026-12-08): **the Cloud Puff** 🎈 (`puff`, a pink Tough sport car, speed 1.12 between the Sky Streak and the
  Storm Crown like the Boost Buggy, the Sky Glider's upgrade prices), earned with 35 cloud bounces (`stats.bounces`,
  counted by `addRaceStats` from the race's `runStats.bounces`; every older save loads with 0 through the stats port,
  fixture "v1.30 (cloud bounces)"). Its chip on the Cloud track list and its Garage counter are the shared `earnLine`
  (☁️), and `scripts/test-earn.mjs` no longer skips Cloud Kingdom. Power `zoom` ("Every landing zooms it ahead!"):
  a landing in Cloud Kingdom (a jump or a cloud, air time over 0.35 s, no wobble) flings it like a booster and kicks it
  past a boosted car's top speed for 1 s. Measured with `scripts/probes/perk.mjs` (8 pinned races a track, the same
  car twice 0.0%): a landing that only added boost time was worth 0.2% full (a full car is boosted most of a race), so
  the Toy engine got the classic engine's kick (`KICK` moved to `src/physics-common.js`); 2 s of kick 4.0% full and
  5.0% early, 1.5 s 3.6% and 4.3%, 1 s 3.0% and 3.5% (2.8% and 3.4% as Tough), the middle of the other four (2.4% to
  3.4% full). `src/best-table.js` rewritten by its probe (one old Toy number moved 0.001; 36 seeded Toy and Cloud
  races of other cars give the same times before and after, so it is an older drift). Checks: one special car per world
  (five), the power is `zoom` (test-physics: a Cloud landing kicks the Puff and a plain one does not, seen red with
  the kick removed; not in Toy Track World, seen red with the world test removed), a race's bounces earn it (seen red
  with `bounces` left out of `addRaceStats`), the save keeps the count (seen red with no default).
  Decisions: Tough, not Fast. As Fast the career found the Sky Streak never the best pick (the Puff, earned first and a
  step faster, took all of its tracks); as Tough every car is the best at some point (33 of 33) and the Puff ends best
  on 2 tracks, like the Boost Buggy. Goal 35, not 60: at 60 the career earned it 14 days into Cloud Kingdom, at 35 on
  day 582, 7 days after Cloud Bounce opens (the other four come 2 to 9 days in). A save from before v1.30 starts its
  bounces at 0 (the game never kept them), so a player already in Cloud Kingdom bounces 35 more. Its "🎈 ZOOM!" takes
  the jump's own popup's place, so two words do not stack. Polish: 3D coins are a bright gold (metalness 0.85 with no
  reflection read as brown in every picture review), the oldest leftover seen on every pass.
  Stopped at (2026-12-08): built and committed locally as v1.30.0, **not released**. `npm run check` passes tests,
  drawing budget, the picture guard (the Toy frame accepted for the coins, only the coins changed) and the 3D frame
  gate (Toy and Cloud, both looks, green), then stops at the Best gate (the box above). Career with the Puff (run
  alone, not on the commit): Rank 45 on day 765, Cloud opens on day 575 and lasts 190 days, the Puff on day 582, 33 of
  33 cars the best pick at some point. Not yet run on the commit: the sims after Best, the bots, install and update
  tests. Next run: the box above, then `npm run check` on a new commit and the release checklist from step 1.
  Found 2026-12-09: the line above said "committed locally", but the run had left all of v1.30.0 uncommitted in the
  working tree (main was level with origin). The next run carried it on, since it fits this box.
  Release review (2026-12-11): the Dec 9 run committed v1.30.0 and passed `npm run check` on it, then stopped before
  the sweep, the picture helper and the release (its lock was left behind). This run swept it at 8 sizes (every
  screen fits; the race frames timed out once loading the game while a career run shared the machine, and passed
  when run again alone) and gave the new frames to the picture helper: "not ok". (1) The 3D coins still read as flat
  orange or peach discs, not gold coins (the release's own polish, so fixed here): their faces are now a painted coin
  like the counter's (dark gold rim, bright middle, ring, shine) on an unlit material, so no light or tone mapping
  turns them orange, the edge a lit darker gold, the twinkle in the face's color; the picture guard's Toy frame
  accepted (only the coins changed). (2) "Every landing zooms it ahead!" did not say landing from what: now "Jumps and
  bounces make it zoom!" (three of the four Cloud tracks have a jump, two have clouds). Left as leftovers: the earn
  chip's dim car silhouette is the locked look of every world's chip since v1.20; the "?!" in the zoom frame is the
  mystery box's popup; older What's new lines. Career on 7e45bc9 (no rule changed since): Rank 45 on day 762, worlds
  open moon 105, ocean 179, glacier 271, toy 395, cloud 573 (Cloud lasts 189 days), the Puff on day 579, 33 of 33 cars
  the best pick at some point; no 3D: Rank 35 on day 362.
  The fixes swept again at 8 sizes (clean) and read by the same helper: "ok" on both (the coins read as shiny gold
  and match the counter's coin, at night too; the power line reads on the first try, nothing cut off). Release check
  on the release commit (54e36c7): Rank 45 on day 763 (moon 103, ocean 182, glacier 272, toy 393, Cloud 575, Cloud
  lasts 188 days), no 3D Rank 35 on day 360, bots within 13%, 5%, 1%, 1%, 33 of 33 cars the best pick on every kid
  seed, frame gate green (Toy and Cloud, both looks, medians 18.0 ms against 25). The default career is unseeded, so
  one more run of the same commit read Rank 45 on day 760: a few days between runs is its own luck. Released as
  v1.30.0 (Pages live, install test ok on the live site, GitHub release made from the tag).
- [x] **Target:** the career run opens Cloud Kingdom after Toy World and fills every gauge to the new cap. The
  frame budget for the 3D view holds on the low tier.
  Notes (2026-12-11): met on v1.30.0's release check. `npm run career`: Cloud opens on day 575, after Toy (day 393),
  Rank 45 (the new cap) on day 763 with every front for the next rank filled (wins, trophies, garage, research), no
  stuck gate, each world at least 7 days. `npm run frames` low (min, Simple) cases: Toy 18.0 ms median and 18.1 ms
  90th percentile, Cloud 18.0 and 18.5 ms, against lines of 25 and 34 ms (script 2.3 and 1.9 ms against 13). M4 done.

### M5. Make your own (v2.0)
- [x] **Track builder prototype.** Five piece types (straight, curve, ramp, loop, booster) snapped together on
  the playroom floor. Race it right away.
  Plan (2026-12-11, read from `src/toy/track.js`): a Toy track is a closed plan curve through control points
  (`planCurve`), then loops, jumps and boosters placed at plan indices, then one path every Toy system reads (physics,
  coins, the view, the race bot). So a built track replaces only steps 1 and 2 of `buildToyTrack`, and everything after
  them stays the same code. Steps, each committed behind its checks with a `Stopped at:` line:
  1. **The rules** (pure, no screen). A built track is a list of pieces on a square grid (straight, left, right, ramp,
     loop, booster; a curve is a quarter turn, the cell big enough that its bend stays under the plan's 0.055 limit).
     `pieces -> plan points and feature indices`, fed to the same `buildToyTrack` (a `track.pieces` field, cached by
     its pieces, not only by `id`). A pure check says whether the pieces close into a loop, never cross, are long
     enough, and leave the room a loop or a jump needs, and names the first piece that breaks it. Tests: a square of
     pieces builds and closes, each piece type lands where it was put, a crossing and an open end are refused with
     the piece named (each seen red), and the kid race bot finishes a few hand-made tracks. Hidden (no screen yet).
  2. **The screen.** The playroom floor from above as a grid, a tray of piece pictures (one tap puts the piece on the
     open end, a turn piece shows its arrow), a 🔙 that takes the last piece away, and a big 🏁 that shows only when
     the loop closes and starts a race on it at once. A picture explainer the first time. Entry: a 🔧 tab on Toy Track
     World's track list once Toy World is open. No coins or rank from a built track (it is for play), so no price or
     prize to measure. Sweep frames of the builder (empty, half built, closed) at every size, and the helper's verdict.
  3. **Release v1.31.0** with the checklist. The builder box after it adds saving up to 10 tracks and undo for any
     piece (the save change and its port go there, not here).
  Step 1 notes (2026-12-11): `src/toy/build.js` holds the rules: pieces are letters (S straight, L, R quarter turns, J
  ramp, O loop, B booster), laid on an 8 x 6 grid of 50-unit squares (`CELL` in track.js; a quarter turn bends 1/25,
  under `MAX_BEND` 0.055; 8 x 6 x 50 fits inside the 300-radius rug), from START (square 2, 5 on the near row, heading
  east). The first piece is always the start straight, the start line in its middle, so the grid slots behind the line
  sit on it. `checkTrack` refuses start / piece / edge / cross / open / short (fewer than 8) and names the piece to
  change (`at`). `builtTrack` makes a Toy track as easy as Bedroom Loop (diff 12.2), three laps under 600 units of plan,
  two above. `buildToyTrack` is split in three: `randomLayout` (the old steps 1 and 2, moved whole), `pieceLayout`
  (exact straights and quarter arcs from `piecePlan`, sampled so the end meets the start) and `finishTrack` (the old
  step 3 on, unchanged); the cache key is the pieces for a built track and keeps the last 8 built ones. All 12 game
  tracks hash the same before and after the split (every array and list of the built track, a scratch probe).
  Decision: no "room" refusal between pieces. Each piece holds its whole feature in its own square (ramp +4 to +16, gap
  to +32, landing to +46; a loop's circle in the middle with its sideways drift and its own booster at +3; a booster in
  the middle), and a probe found no speed from 20 to 140 that drops a full Toy Racer into a gap on ramp then ramp, ramp
  then straight then ramp, or ramp then loop. A full car flying from a ramp lands on the next loop's climb, the same as on
  the game's own Bedtime Dash (a full car flies 100 to 160 units off a plain ramp).
  `scripts/test-build.mjs` (in `npm test`, 40 checks): a rectangle closes and builds smooth (largest step 0.5, bend under
  the limit, the start line in the start square's middle), each ramp, loop and booster lies in its own square, nine
  refusals name the right piece, 3000 random rows never accept a square used twice or off the floor, and the kid race
  bot finishes four hand-made tracks in Zippy with nothing (64 s on the 3-lap rectangle) and a full Toy Racer (18 s).
  Each seen red: the crossing rule off, the edge rule off, a ramp and a booster moved out of their squares, a plan
  that does not meet its start (step 2.58), and 60 laps (the bot never finishes).
  Step 2 notes (2026-12-11): the screen `s-build` (board canvas sized by a ResizeObserver, drawn only on a change, in
  `src/build-draw.js`), a tray of six piece pictures, an undo button (a piece with an arrow pulling it away) and a broom
  (start again), a glowing square on the next square (pulses in opacity only), and 🏁 Race! once the track closes, which
  starts a race at once (`run.kind` "built": rivals as on Bedroom Loop, no coins, no rank, no last-track, no Good
  Student line; its own result card `s-bdend` with Again and Build). Entry: a 🔧 Build tab on Toy Track World's track
  list, glowing with a red "!" until the first visit, then the picture card `s-buildtip` (Tap a piece, Back to the
  start, Race it!, with 🔊). Back key: OK on the card, Build on the result. The track lives in memory until the game
  closes (saving is the next box). Decision: the tray offers only pieces after which the track can still close
  (`closable` in build.js: the shortest path of free squares back to the square before the start, and a longer one when
  that is under 8 pieces). Measured first: tapping only pieces that fit, 74 in 100 random builds ended with every piece
  grayed out. Now 600 of 600 random tray builds close and are accepted (a check, seen red on the old rule). Each turn's
  road is checked to be a quarter circle (the first picture drew every left turn as three quarters, seen red).
  Sweep frames: the tab, the card, the board empty, half built, closed, with every piece, the result card (won and 4th),
  and race frames on a built track (start, and a loop ahead). The audit proves the tab, OK, the tray and Race! are on
  screen and on top before it taps, and that the glowing square lies on the next square. Picture helper, two passes: the
  first found a faint glowing square, a ramp and booster that did not read, the loop sharing the booster's mark,
  "Make a loop" clashing with the loop piece, unclear undo and start-over icons, a gray Build button, and the tab shot
  hidden by the Rival card; all fixed, and the second pass read them fixed ("ok" on the card, half built and closed).
  Its last finding (the new tab did not read as new) got a red "!" dot on every fresh tab (Stunts too). Left for the
  leftovers list: ramps on the board are small on a 360 px phone, the result card has no 🔊 (it is a result, not an
  explainer, like the preview's end card), and a gray bar shows through the panel on a 360 px phone (the menu race's car
  behind it). Six tabs did not fit 360 px (384 in 360): a smaller tab size when Build shows.
  Step 3 (release): `npm run check` on the release commit 9613a4f passed: Rank 45 on day 772 (moon 105, ocean 183,
  glacier 275, toy 400, cloud 582; the default career is unseeded, v1.30.0 read 760 to 763), no 3D Rank 35 on day 360,
  strategy bots within 13%, 5%, 1%, 1%, frame gate medians 18.0 ms against 25, picture guard unchanged (0.00% on every
  frame: no game track changed). The full sweep at 8 sizes found the red dot (added after the three-size sweep for the helper's last finding) spilling every fresh tab; it is painted inside the tab now, swept clean at 8 sizes with the race frames (43 minutes), and the check passed again on 19f116d: Rank 45 on day 762 (moon 107, ocean 184, glacier 274, toy 396, cloud 574), no 3D Rank 35 on day 364. Released as v1.31.0 (Pages live, install test ok on the live site, GitHub release made from the tag).
- [x] **The builder.** Save up to 10 built tracks (a save change: a port and a fixture in `scripts/test-saves.mjs`),
  each kept as its pieces and shown as a small picture of its board (`drawBoard` with `crop`); pick one to race or to
  change. More pieces: a hill, and once Cloud Kingdom is open a bouncy cloud and a rainbow (each one measured with the
  slowest and the fastest full car, the launch rule). Undo and the refusal that names a piece exist since v1.31.0; a
  saved track is checked with `checkTrack` when it loads, and a refused one opens in the builder on the piece it names.
  Rewritten 2026-12-11 from "All pieces, undo, save up to 10 tracks": undo, the six pieces and the refusal shipped in
  the prototype.
  Plan (2026-12-11), two releases, each step committed behind its checks with a `Stopped at:` line:
  1. **Kept tracks, the rules** (pure): `S.myTracks` (save v26, a port and a fixture), `keepTrack` (the one raced last
     first, at most 10), `openPieces` (a refused one cut back to the piece it names, and further while the tray could
     not close it).
  2. **My tracks, the screen**: a shelf of small board pictures and a ＋ card, a first-time picture card, a shelf button
     in the builder, the Build tab opening the shelf once a track is kept. Sweep frames and the helper's verdict.
  3. **Release v1.32.0** with the checklist.
  4. **More pieces**: a hill, and once Cloud Kingdom is open a bouncy cloud and a rainbow, each measured with the slowest
     and the fastest full car (the launch rule), then their own release.
  Step 1 notes (2026-12-11): `src/toy/build.js` gained `KEEP` (10), `isPieces`, `keepTrack` and `openPieces`. Decision:
  a track is kept when it is raced (Race!), not when it closes, so undo and close again does not fill the shelf with near
  copies. The shelf keeps the ten raced last, a track raced again moves to the front, and an eleventh pushes off the one
  raced longest ago: no delete button for a child to tap by mistake, and a favorite raced often is never pushed off.
  The save port keeps rows of known pieces that fit the floor, each once, at most 10, and keeps a refused row (it opens
  cut). Tests: `scripts/test-build.mjs` section 7 (keep order, cut points of six refusals, 2000 random rows open on a
  start the tray can finish), seen red with the further cut off (4 fail) and with 11 kept (2 fail); the v1.32 fixture in
  `scripts/test-saves.mjs`, seen red with the port taking any row.
  Step 2 notes (2026-12-11): the screen `s-mytracks` (a grid of board pictures drawn once when it opens, the green +
  card first, a thin yellow scrollbar), the first-time card `s-mytip` (Your tracks wait here, Tap one, then Race!,
  Tap + for a new one, with 🔊), and a My tracks button beside undo and the broom (hidden until a track is kept), drawn
  as the same fanned stack of tracks as the card's first picture. Decision: a tap on a kept track opens it in the builder
  closed, with 🏁 Race! as the brightest thing, rather than racing at once, so the same tap serves race and change. The
  Build tab opens the shelf once a track is kept, unless a track is being built and not raced yet (then the builder).
  ◀ and the back key go back one step without piling builder and shelf on the stack. Polish: the built race's result
  card shows the track raced and has a 🔊. Found by the first two-size sweep and fixed: the list kept its old scroll
  while hidden (now set after it shows, and the audit fails a list that opens scrolled, red on the old code), and the
  builder's buttons waited for the board's size, so a builder opened from the shelf kept the last track's buttons
  until the resize observer ran (the sweep picture's check was red on it). Audit: the tip opened from the real button,
  the shelf's 11 cards with the + and newest on top, a kept track opening whole, Race! racing it (the HUD shows) and
  moving it to the front, and the refused SSSL opening as SSS, every tap on screen and on top first. Helper, first pass:
  "Tap one to race it" promised a race where a tap opens the builder, the three tiny tracks did not read, the My tracks
  button (one track) did not read as my tracks, the + card's empty board had a stray start piece, and 🔧 Build was as
  bright as 🔁 Again. All five fixed and swept at 8 sizes; the second read found them fixed, and "kept" a grown-up
  word ("Tracks you race are kept" became "Your tracks wait here", swept at 8 sizes again). Decided to leave: the
  yellow 🔊 is the same on every card in the game, and 🔧 Build wears the calm second-button look the other result
  cards use (🏁 Races on the preview's end card). Left for the leftovers list: the shelf's pictures have different
  shapes (each is cropped to its track), pink rings and boost arrows are tiny on a 360 px phone, the undo picture is a
  guess for a young child.
  Step 3 (release): `npm run check` on e6a88d6 passed (Rank 45 on day 764), the helper's fixes went into d918d69,
  swept clean at 8 sizes, the helper read the wording fixed, and `npm run check` passed again on d918d69: Rank 45 on day
  764 (moon 106, ocean 181, glacier 270, toy 395, cloud 575), no 3D Rank 35 on day 362, strategy bots within 13%, 5%,
  1%, 1%, picture guard and frame gate green (no race picture changed). Released as v1.32.0 (Pages live, install test
  ok on the live site, GitHub release made from the tag). Not checked on a real tablet.
  Step 4 plan (2026-12-12): 4a the rules (H hill, C cloud, W rainbow, all straights; the tray offers C and W once
  Cloud Kingdom is open), 4b the pictures, the tray (two rows when it has more than six pieces) and a first-time picture
  card for new pieces, 4c release v1.33.0.
  Step 4a notes (2026-12-12): `src/toy/build.js` knows nine pieces (`PIECES`, `trayPieces(cloudOpen)`, `SKY_PIECES`),
  `openEnd` in build-draw.js takes the tray's pieces, and `pieceLayout` in track.js places each in its own square
  (`BUILT`): a hill 8 high from +3 to +47 (the game's hills are 4 to 9), three clouds side by side at +3 (one in each
  lane, so every car bounces; the race now finds the cloud in the car's lane, the same result on every game track, where
  no two clouds share a stretch), and a rainbow band from +4 to +46. Measured with a stock Zippy and a full Storm Crown
  (every research), `scripts/probes/new-pieces.mjs` and `cloud-next.mjs`: a hill launches nothing at any speed from 20
  to 140 (the race keeps cars on hills), the Zippy keeps 83% of its speed over it (h 10 kept 75%, h 6 90%); a cloud
  flies 0.78 to 0.89 s and lands at most 63 units after the cloud, 7.5 units or more before the next piece's gap or
  loop at every speed from 20 to 140, never falling (126 flights; the flight's ceiling `CLOUD.reach` is what keeps it
  there); a rainbow square is 6% faster for the Zippy (1.88 s against 2.00) and 9% for the Storm Crown. Tests:
  `scripts/test-build.mjs` section 8 (21 checks) and a track with every new piece for the kid bot; seen red with a hill
  30 high (the Zippy kept 15%), the old cloud lookup (only the left lane bounced), a cloud at +20 (5.5 units into the
  next loop), no rainbow, and the cloud always on the tray. Decision: the new pieces are straights only (a hill or a
  rainbow on a turn is a later box if wanted), and the save keeps rows with H, C and W (no shape change, the v1.32
  fixture's rule widened). Not on screen yet.
  Step 4b notes (2026-12-12): three tray buttons (⛰ a side-view hump with a car on its crest, kept upright on the screen
  whichever way the road runs; a big cloud with bounce lines; six rainbow stripes down the road), hidden until their
  world allows them; the tray is two rows, more across when it has more than six pieces (`--cols`, and a wider side
  in landscape). A picture card `s-piecetip` the first time the tray has pieces not seen (one row per piece, upright as
  on its button: Up and down a hill, Bounce up high, Go fast on a rainbow; "New piece!" for one), and the 🔧 Build tab
  wears its red dot until then; a first visit's builder card marks the tray's pieces seen. Polish: the builder's picture
  cards balance their lines (no word alone, "Your tracks wait here"). Audit: the hill card opened from the Build tab, the
  tray of seven, the sky card and the tray of nine, every piece on screen and on top, and a closed track with every new
  piece; sweep pictures for each and three race frames (the hill ahead, a cloud bounce, a rainbow ahead). Helper, first
  pass: the hill button (a green mound from above) read as a bush or a pond, the cloud borrowed the ramp's dashed arc
  (two jump buttons), "Ride the rainbow" did not say what it does, and the one-piece card said "New pieces!" with an
  empty card. All fixed (the hill's first redraw read as a cone, and its card collapsed narrow; both fixed again).
  Left for the leftovers list: the rainbow band covers a third of the road in the race and the playroom rug has rainbow
  bands too, a sideways cloud on the board can read as a wall, a faint "?" box shows through the builder's panel.
  The full sweep at 8 sizes with the race frames was clean (48 minutes), and the helper's second read found the hill
  button, the cloud button, the ramp and cloud pair on the board, the rainbow words and the one-piece card fixed.
  Left for the leftovers (new in its second read): the card pictures are small on an upright phone, the race's cloud
  frame caught the car before it lifted, and a car on every hill on the board could read as parked.
  Step 4c (release): `npm run check` passed on 1dc71ea in 631 s: Rank 45 on day 763 (moon 101, ocean 181, glacier 269,
  toy 392, cloud 574), no 3D Rank 35 on day 361, strategy bots within 13%, 5%, 1%, 1%, frame gate medians 18.0 ms against
  25, picture guard unchanged (0.00%: the race's cloud lookup changed nothing on the game's tracks). Released as v1.33.0
  (Pages live, install test ok on the live site, GitHub release made from the tag). Not checked on a real tablet.
  Decision: the What's new card uses 🏔️ and 🌟 (🌟 is the race's own rainbow mark), pictures the game already has; a new
  emoji needs `npm run emoji`, which downloads its picture.
  Notes: done in v1.31.0 to v1.33.0 (pieces, undo, refusals, My tracks, and the hill, cloud and rainbow).
- [x] **Share a track** as a code or a picture code. No server, no accounts.
  Plan (2026-12-12), each step committed behind its checks with a `Stopped at:` line:
  1. **The rules** (pure, `src/toy/share.js`): a code is the track's pieces, one letter each, and a check letter, in
     fours ("SSSL-SLSS-SLSL-W"); a link is the public address with the code after `#t=`; reading a code takes small
     letters, spaces, dashes and a zero for O, and refuses a typo (never another track). The picture code is a QR code
     of the link (`src/share-qr.js`, the `qrcode` package's core bundled with the game, so no request to another host).
  2. **The screens**: a share button on the builder once the track closes, opening a card with the track's picture,
     the picture code and the code; a code box on My tracks for a grown-up to type a code (the board draws as it is
     typed, and Add shows when it reads); and a link that opens the game puts its track first on My tracks and, once
     Toy Track World is open, opens the builder on it after ▶ PLAY. Sweep frames and the helper's verdict.
  3. **Release v1.34.0** with the checklist.
  Step 1 notes (2026-12-12): `readCode` says why it refuses (empty, letter, check, track), `readLink` reads `t=` from
  the page's hash beside other words, `dropLink` takes it out once read. Decision: the check letter is one of the nine
  piece letters, chosen so the weighted sum of the whole code (weights 1, 2, 1, 2 ...) is a multiple of nine, so every
  one-letter typo and every swap of two neighbors is refused; the first try weighted only the pieces and let the last
  piece swapped with the check letter through (46 of 86256 typos read as a track, the check's first red). The link
  uses the public address, as the title screen's "Scan to share!" code does, so it works from any phone. No price or
  prize: a built track pays nothing. Tests: `scripts/test-build.mjs` section 9 (11 checks): 400 tracks the tray closes
  read back from their code and link, 86000 typos and swaps refused, the longest code 43 letters (49 at most), the QR code holds the
  link (37 squares across at most). Each seen red: no zero for O, no link decoding, no check letter, the code left in
  the address, no track check. Stopped at: step 1 done; next the screens (step 2).
  Own slip in step 1: its commit ran behind `npm test | tail`, the pipe hid a red emoji check (a 📤 in a comment has no
  picture), and a second commit fixed it. Every chain since runs with `set -o pipefail`.
  Step 2 notes (2026-12-12): a share button (a small picture code, the same mark as the title screen's "Scan to share!")
  joins undo, the broom and My tracks once the track closes, and opens the card `s-share`: "Share your track!", the
  track's picture, the picture code with "📱 Scan with a phone", the code in groups of four (a long code breaks between
  groups), OK and 🔊. In landscape the picture code stands on the right of the rest, so the card fits a 360 px high
  screen. My tracks has a "Type a code" button after its title (the coin counter covers the head's right end), opening
  `s-code`: a code box, ➕ Add (lit once the code reads), a line that says why it does not (Type the letters from a
  friend's track, Only the letters S L R J O B H C W, One letter is wrong, These pieces make no track), and the board
  drawing the pieces as they are typed. Add puts the track first on the shelf and opens the builder on it; ◀ goes back
  to the shelf. A page opened with `#t=` puts the track first on the shelf at once, takes the code out of the address,
  and after ▶ PLAY, once Toy Track World is open, opens the builder on it with a 🎁 toast and confetti (the builder's
  first cards first, if new). Decisions: no share sheet of the phone (a child could send messages from it), the picture
  code is drawn with a white border of 4 squares (a node check compares it square for square with the library's own
  drawing, seen red on a border of 2 and on a turned picture), a shared track races with every piece in it even before
  Cloud Kingdom opens on that tablet (a built race pays nothing), and Main Street's gift waits for the next visit when
  a link opens the builder at once. A probe, `scripts/probes/share-prod.mjs`, opens a production build from a link
  with a Rank 37 save, taps ▶ PLAY and the share button: the builder opened on the link's track, kept it first, and the
  card drew the picture code (the dev server's sweep could not prove the bundled library works in a real build).
  Found by the first sweeps and fixed: the coin counter covered "Type a code" at the head's right end, the share card
  scrolled at 740x360, and on a 360 px phone the turned title lay over the middle of ◀ on every screen with a long
  title, so a finger on ◀ tapped the title (only the script's click had ever pressed it). ◀ is above the title now, and
  the audit checks that every ◀ takes a tap on its middle (seen red on the builder at 360x740 without the fix).
  Helper, first read: the code box cut the code off on a phone, the code was spelled with spaces on the card and dashes
  in the box, "picture code" was a grown-up word, a friend's track arrived with no sign it was new, and the new button
  pushed "My tracks" onto two lines on a phone; all fixed. Not new: the My tracks button's stack of tracks does not say
  what it does (the v1.32 leftover), and "One letter is wrong" cannot say which (the check letter only knows that one is).
  Second read (two-size sweep, clean at 740x360 and 360x740 with the new ◀ check on every screen): the wording, the
  spaces and the two-line title read fixed; the code box was still cut on a phone (the portrait rule came before
  `.cd-in`'s own `flex`, which won), and a friend's track still did not look new (the 🎁 toast was gone before the
  picture). Fixed: the portrait rule moved after it, and the builder's title says "🎁 A new track!" while it shows a
  track that came from a link or a code, until it is raced (the toast went, so the screen does not say it twice). The
  audit checks the title on both.
  Step 3 (release): `npm run check` passed on a752b32 in 640 s: Rank 45 on day 767 (moon 107, ocean 184, glacier 274,
  toy 396, cloud 577), no 3D Rank 35 on day 361, strategy bots within 13%, 5%, 1%, 1%, frame gate medians 18.0 ms
  against 25, picture guard unchanged (no race picture changed). The full sweep at 8 sizes with the race frames was
  clean in 3064 s, with the new ◀ check on every screen at every size. The helper's third read found the code box and
  the new title fixed. Released as v1.34.0 (Pages live, install test ok on the live site, GitHub release made from the
  tag), and `scripts/probes/share-prod.mjs` on the live site opened the builder from a real link and drew the picture
  code. Not checked on a real tablet or with a real phone's camera.
  Notes: done in v1.34.0 (a picture code and a typed code, a link that opens the builder, ◀ above long titles).
- [x] **Car painter.** Colors per part and stickers placed freely, from the paints and stickers the player owns.
  Plan (2026-12-12), each step committed behind its checks with a `Stopped at:` line:
  1. **The rules** (pure, `src/paint.js`, save v27): a look is a paint for each of three parts (the body, the roof,
     the wheels) and up to six stickers, each placed on the back of the car; an old look keeps its paint on the body,
     and its one sticker (a pattern across the back) becomes the marks the pattern drew. The 2D car and the 3D toy car
     draw each part and each sticker. Garage taps keep working (a sticker tap puts one on at the next free spot).
  2. **The painter screen**: the Garage's 🎨 tab gets three part buttons drawn as the car with that part lit, the
     swatches paint the part picked, the big car stands still while the tab is open, a sticker is dragged anywhere on
     the car's back and dragged off to take it away, and a picture card the first time. Audit and sweep frames, and the
     helper's verdict.
  3. **Release v1.35.0** with the checklist.
  Step 1 notes (2026-12-12): `src/paint.js` holds the rules: `portLook` (owned paints and stickers only, stickers
  kept on the panel, at most six), `addStamp` (the next of six spots with no sticker near it), `moveStamp` (a drag
  stops at the panel's edge, and well past it takes the sticker off), `stampAt` (the top sticker under a finger) and
  `applyLook` (what `drawCar` needs). Save v27 with a port and a fixture (`v1.34`: a pattern sticker becomes two
  marks, an unowned paint is the car's own). `drawCar` draws a painted roof in its color, painted wheels as a rim in
  the paint's color (a monster's tires get one too), and each sticker where it was placed, on top of the stripes and
  lights. The 3D toy car gets hubs in the wheels' paint, a roof cap in the roof's paint, and a picture at the back
  with the stickers where they sit on the 2D car. Unpainted parts draw exactly as before, so the race pictures of the
  game's own cars do not change. Decisions: the body keeps the old `paint` key, so every save's paint stays on the
  body; the old checkers band becomes two small checker flags (one mark per sticker, like the others); a rainbow roof
  or wheels shine in the rainbow's colors in 2D and in its pink in 3D (only the body's paint is animated there).
  No price or prize changes (the paints and stickers keep their prices; painting a part is free once the paint is
  owned, as painting the body was). Tests: `scripts/test-paint.mjs` (65 checks, in `npm test`) and the save test's
  look checks, each seen red: no pattern port, no clamp to the panel, no drag-off, no cap of six, the roof drawn in the
  body's shade, a monster's rim not drawn, a sticker size too big for its area (the size is one constant, `STAMP_R`,
  that the 2D and 3D drawings and the test read), and a port that drops the stickers.
  Stopped at: step 1 done (npm test green, not swept: no screen changed but the paint tab's sticker taps); next the
  painter screen (step 2).
  Step 2 notes (2026-12-12): `src/painter.js` is the screen `s-paint`: the car big and still on a canvas sized by a
  ResizeObserver and drawn only on a change, three part buttons (the car in gray with the part lit in cyan; the wheels'
  picture also rings each wheel, since a rim is small from behind), the paints for the part picked (bought with a tap
  as before; the Original swatch shows that part's own color), and the stickers beside the car in two columns (a row
  under it in portrait), with a 🧹 that takes them all off. A finger on a sticker drags it (a dashed box shows where
  stickers stay on, and a sticker dragged out of it is drawn faded and comes off when let go). The Garage's 🎨 Paint
  opens the painter on a car the player owns, and shows the locked paints on one not owned yet, as before; ◀ comes
  back to the Garage on the painted car (`garage.carId()`). The first time, the picture card `s-painttip` (Pick a
  part, Pick a color, Drag a sticker, 🔊), its OK on the back key. Decision: its own screen, not the Garage's tab,
  because on the Garage's small car a sticker was about 14 px across on a phone, too small for a finger to drag; and
  the stickers moved beside the car after the first look, where a long list of paints had pushed them below the fold.
  Audit: the first card from the real Paint button, every part and sticker button on screen and on top, the paint
  prices have / need, two parts painted and six stickers put on by taps, each sticker found by `elementFromPoint` on
  the canvas where it is drawn (seen red with the canvas not taking a finger), ◀ back to the Garage on the painted car
  (seen red with ◀ opening the driven car; the first try painted the driven car, so it could not be red, and now paints
  Blue Bolt), and a car not owned still showing its locked paints. Sweep pictures: the card, the painter, a monster
  truck painted in three parts with six stickers, and two race frames (`earth-painted`, `toy-painted`). A probe,
  `scripts/probes/painter.mjs`, drags a sticker with real mouse events and drags it off the car. Swept clean at
  740x360 and 360x740.
  Stopped at: step 2 built and swept at two sizes; the picture helper's read is next, then the release (step 3).
  Helper, first read: the roof button and a painted roof read as no change (on most cars the window and the spoiler
  hide all but a thin frame of the cabin), the mud covered the stickers in the 2D race, and painted wheels showed as
  specks in 3D. Fixed: a painted roof gets a cap above the spoiler, stickers are drawn over the mud, and painted wheels
  get a wider hub in 3D (two node checks, each seen red). Decided to leave: it read the short-of-coins prices as gold,
  but they are the game's red for every price since v1.28.2 (pink-red on small text) and the audit checks each one's
  color. Left for the leftovers: below.
  Step 3 notes (2026-12-12, the next run): the helper's second read, on frames swept after the fixes: the roof, the
  stickers over the mud and the 2D wheels read as fixed, but the 3D wheels still showed only a green sliver (the wider
  hub sits on the wheel's side, and the chase camera sees the tread). Fixed with a band of the paint around the middle
  of each tire's tread (`carMesh` is exported so test-toy builds it in node: the band reaches past the tire, plain
  wheels have none, seen red without it), and the new frame shows four green bands. The same read mixed up the body's
  and the roof's part buttons (only the roof's thin frame was lit), so the roof's button rings the cabin as the wheels'
  rings each wheel (test-paint section 7: body no ring, roof one, wheels two, seen red with no roof ring). And for the
  second review in a row it read the short-of-coins prices as gold: the pixels are the pink-red `#ff8a80`, which next
  to a gold coin at 12 px reads as gold (it did to this run too). Decided to fix it now (two misreads are the rule's
  "seen twice"): a stronger red (`#ff5c5c`) on the painter and the All cars grid, and the audit's two color checks
  with it (they compare the computed color exactly, so the new color against the old stylesheet is red by
  construction; no separate red run). Swept clean at all 8 sizes after the fixes (3163 s).
  Notes: done in v1.35.0 (a paint for the body, the roof and the wheels, up to six stickers dragged anywhere, shown in
  2D and 3D races). Not checked on a real tablet: a finger's drag of a sticker was proved only with mouse events.
  Released 2026-12-12 and live (Pages, version.json and the live install test ok). Check on the release commit:
  741 s, Rank 45 on day 764 (worlds: moon 106, ocean 183, glacier 269, toy 394, cloud 574), no 3D Rank 35 on day 361,
  strategy bots within 25% (Rank 10 +13%). No speed, prize or price change.
- [x] **Photo mode.** Pause, move the camera, save a picture.
  Plan (2026-12-12), each step committed behind its checks with a `Stopped at:` line:
  1. **The rules** (pure, `src/photo.js`, no save change): a shot is three numbers (turn, up, far), each moved by a
     finger and held inside its limits. `cam2d` turns a shot into the classic road's camera (a slide sideways, a height
     and a distance behind the car; the first shot is exactly the race camera) and `cam3d` into the toy camera's place
     around the car (a full circle, never under the track, never inside the car). The classic road draws the car
     where the moved camera sees it (only while a photo is open: the race picture does not change) and the 3D view
     puts its camera on the shot with nothing drawn on top. Tests in `scripts/test-photo.mjs`, each seen red.
  2. **The screen**: a 📷 on the pause card opens the race picture with no buttons on it but ◀, ➕ ➖ and a big 📸; a
     finger drags the camera around the car (sideways and up on the classic road), two fingers pinch it closer, and 📸
     flashes and saves a picture file to the device (a download: a picture file is what a tablet's gallery shows, and a
     share sheet is too many choices for a young child). A picture card the first time. Audit and sweep frames (the
     photo screen on the classic road and in 3D, a moved camera in each), and the helper's verdict.
  3. **Release v1.36.0** with the checklist.
  Step 1 notes (2026-12-12): `src/photo.js` holds the rules. On the classic road a pseudo-3D camera can only look down
  the road, so a shot there slides the camera sideways (the car moves up to 30% of the screen's width from the middle,
  following the finger), lowers it (the car rises toward the middle) and moves it back (log scale, 0.75 to 4 times the
  race distance, so a pinch grows the car by the pinch). The engine draws the car and what rides with it (dust, lights,
  shield) at the road's spot under the moved camera, shrunk with the distance (`carSpot2d`), and the first shot is the
  race picture call for call. In 3D the camera circles the car all the way round, from just over the track to nearly
  over the car, 3.5 to 20 units away, in the car's own directions, so it works upside down in a loop
  (`photoCamera` in view.js, exported for node), and the overlay (speed lines, word pop-ups) is left empty. Both race
  classes have `photo(shot)`; null puts the race camera back. No save change, no speed, prize or price change.
  Tests: `scripts/test-photo.mjs` (23 checks, in `npm test`), each seen red on purpose: no shrink with distance, the
  camera's height or distance not moved, the 3D side the wrong way, the 3D camera not looking at the car, no limit on
  the distance, photo(null) keeping the shot, the 2D drag the wrong way. The 2D check measures where the engine really
  paints the car (the player's rims get a paint no other car has) against the road the engine projected at the car's
  place, not through `carSpot2d` (its first version did, and stayed green with the shrink removed).
  Stopped at: step 1 done (npm test green; not swept: no screen changed); next the photo screen (step 2). The 3D hook's
  wiring (`this.shot` read in `draw`) is proved only by step 2's audit and frames.
  Step 2 notes (2026-12-13; built by the run of 2026-12-12, which stopped before committing, and finished by the
  next): `src/photo-screen.js` is the screen `s-photo`: 📷 Photo on the pause card shows the paused race with only ◀,
  ➕ ➖ (bottom left) and a big 📸 (right in landscape, bottom right in portrait, where the race picture is a band
  across the middle). One finger drags the camera, two fingers pinch, and 📸 plays a click, flashes, saves a PNG named
  `turbo-dash-<date>-<time>.png` as a download (the 3D layer, the 2D layer and the classic road's tint, as the screen
  shows them), and pops the picture up for a moment. ◀ and leaving the screen any way put the race camera back. The
  first time, the picture card `s-phototip` (Drag to look around, Tap ➕ to come closer, Tap 📸 for a picture, 🔊).
  The race's buttons, tips and coin counter hide on both. Fixed in this run from the probe's and the sweep's pictures:
  the coin counter lay over ◀, the dark ➕ ➖ could not be seen on the dark race buttons (now white buttons, and the
  card's ➕ sits on a white dot), the race's horn tip and its finger lay over the first card, and the rival of the
  week's target badge showed in photos (now hidden in 2D and 3D, test-photo check 8, seen red without the fix).
  Audit (`__photoCheck`, once per size): 📷 from a real pause, the card's three pictures and no race tip over it, every
  button on screen and on top before its tap, a drag that changes both the shot and the pixels, ➕ closer, 📸 saves a
  PNG as big as the canvas with the right name, ◀ back to the pause card with the race camera and its buttons, then the
  same in Toy Track World, where a drag must move the 3D camera. Seen red on purpose (a throwaway runner of only
  `__photoCheck`): the 3D view ignoring the shot (moved 0.00), the race's buttons not hidden, 📸 saving nothing, the
  coin counter over ◀, and the horn tip over the card. The sweep counts the PNG files 📸 saved in its own downloads
  folder (6 at 2 sizes). `scripts/probes/photo.mjs` drives it with real touch (one-finger drag, two-finger pinch) and
  the mouse, on the classic road and in 3D, at 740x360, 360x740 and 1280x800: all moved the shot. No save change, no
  speed, prize or price change.
  Stopped at: step 2 built; swept clean at 740x360 and 360x740 before the last two fixes (the card's ➕ dot and the
  tips hidden over the card); the full sweep and the picture helper's read are next, then the release (step 3).
  Helper, first read (17 pictures from the full sweep, clean at 8 sizes in 3519 s, 24 picture files saved by 📸): the
  tip card's lines and pictures read right; in 3D the rivals between the camera and the player's car filled the
  picture and the player's car could not be told apart. Fixed: in a 3D photo a rival in the way of the photo camera
  turns see-through, as one between the chase camera and the car does in the race (`inTheWay` in src/photo.js: within
  1.6 of the line from the camera to the car's middle and more than 1.5 nearer the camera; four node checks, seen red
  with no gap and with every car in the way). The audit puts a rival between the camera and the car, checks on the
  screen that a rival over the car and nearer is see-through and one away from it is solid, before and after a swing
  (seen red with every car solid and with every car faded; green at 740x360, 1280x800, 360x740 and 1920x1080). The
  drag picture's finger now touches the arc's end. The sweep also shoots the pause card, which gained 📷 Photo (it had
  no picture). Decided to leave: a marker on the player's car in a photo (a photo is the scene as it is, and the car
  is where the camera points); the empty bands above and below the race in portrait (the race itself shows them, and
  the game is played in landscape); the tip pictures are small on a 360 px phone (the card is the shared picture card
  every first-time card uses). Not in this box: a way to see the pictures again in the game (the tablet's gallery
  shows them); added below as a small delight. A save during the pause-picture sweep reloaded its page and spoiled it
  (the rule in step 1 above); swept again after the fixes.
  Swept clean at 740x360, 360x740 and 1280x800 after the fixes (1182 s, 9 picture files saved).
  Helper, second read (the 3-size sweep's pictures, the pause card's first): the drag finger, the ➕ on white and the
  2D photo read right. Fixed from it: the race's horn tip lay over "Paused" on the pause card at 740x360 (the second
  time a race tip lay over a card, after the first card's, so the pause card hides the race's tips too, an audit check
  seen red); the see-through car in a 3D photo read as a glitch or a double image in a still picture, so a car in the
  photo camera's way is now left out of the picture (the race keeps its see-through car; the audit check, seen red
  with every car shown and with every car left out); and two findings both reads made the same way are fixed, not
  argued: the first card's pictures were small on a 360 px phone (in portrait they now stand above their words, about
  twice as big), and the empty dark bands above and below the picture in portrait (white corners now frame the
  picture like a camera's screen, placed over the race canvas on open and on every resize, an audit check seen red
  with the corners not placed). The yellow car near the camera at the bottom of the 3D frame is left: it is not over
  the player's car, and a photo shows the cars that are there.
  Helper, third read (the 4-size sweep's pictures, clean in 1577 s): the pause card has nothing on it now, the first
  card's pictures read at 360 px, the corners make the portrait picture read as a camera's screen, and no car looks
  like a ghost. It found, as the second read had, that a rival right in front of the 3D camera (its roof across the
  picture's bottom edge) was the biggest thing in the picture, so the eye went to it and not the player's car. Fixed
  (two reads, the same finding): a car within 4 of the photo camera and nearer than the player is left out too. The
  sweep after it still showed the car: the sweep's pack stood differently from the audit's, and that rival was just
  past 4. So the rule that matches what the reads saw was added: a car nearer the camera than the player whose middle
  is off the picture (cut by its edge) is left out, measured by projecting it with the photo camera (`offPicture`).
  Node checks for both and audit checks for both, measured on the screen by the audit's own projection; the edge rule
  alone hides the audit's near rival, and with both rules off the audit is red. Decided to leave: the race's rocket
  button showing past the pause card's corner at 740x360 and the pause button missing in portrait (both the race's own
  layout, older than this box, put on the polish list), no corners in landscape (there the picture fills the screen,
  and corners would sit under ◀ and ➕ ➖), the dark strip under the portrait picture (the buttons sit in it, as on a
  phone's camera).
  The fixed near line then became a share of the player's distance (0.65: a car that near looks over 1.5 times as big
  as the player's car), since a fixed 4 units missed the rival in the sweep's own frame, which paused with the pack a
  little differently from the audit's (the node check seen red with the near rule off). The sweep's 3D frame then
  showed the player's car alone in front: swept clean at 740x360 and 360x740 (786 s). Helper, fourth read (those
  frames and the pause card): the player's car is the clear subject in both 3D frames, nothing blocks it and nothing
  looks broken. It found the 📷 on the pause card's Photo button dark gray on dark blue, the third dark picture on a dark
  ground in this box (after ➕ ➖ on the buttons and the ➕ in the card's words), so it now stands on a white dot like
  the card's ➕, and a rule under the owner's rules says so (the helper's verdict on the new frame: good contrast, the
  camera reads clearly). Swept clean at 740x360 and 360x740 after it (787 s); the
  larger sizes were not swept again for that one button (the row has more room there, and they were swept clean at
  all 8 sizes before the second and third reads' fixes, which were swept at the four sizes they touch). Left for the
  leftovers: the player's spoiler bar reading as a floating stripe from behind (the race's own drawing).
  Stopped at: step 2 done; the release (step 3) next: entries written, then `npm run check` on the release commit.
  Notes: done in v1.36.0 (📷 Photo on the pause card: a finger moves the camera round the car on the classic road and
  in 3D, ➕ ➖ and a pinch bring it closer, 📸 saves a PNG to the device). Not checked on a real tablet: the drag and the
  pinch were proved with emulated touch, and where a tablet's browser puts the downloaded picture (its gallery or only
  its Downloads folder) is not checked. No save change, no speed, prize or price change.
  Released 2026-12-13 and live (Pages, version.json and the live install test ok, the GitHub release made from the
  tag). Check on the release commit: 703 s, Rank 45 on day 763 (worlds: moon 104, ocean 181, glacier 269, toy 394,
  cloud 573), no 3D Rank 35 on day 360, strategy bots within 25% (Rank 10 +13%).
- [x] **Target:** a bot builds 50 random tracks. Every one the builder accepts can be finished by the "kid"
  driver, and every one it refuses names a piece.
  Working on (2026-12-13): `scripts/buildbot.mjs` (`npm run buildbot`, a step of `npm run check`). It builds 50
  tracks by tapping only what the tray offers (half with Cloud Kingdom's pieces), and 50 rows a grown-up could type as
  a code (random letters, and tray tracks with a piece swapped, cut or added). Every accepted one is raced by the kid
  bot in the slowest car (a stock Zippy) and the fastest full car, seeded; every refused one must name a piece whose
  pieces before it still walk the floor. The verdict prints its counts and the worst case beside its allowance.
  Step 1 notes (2026-12-13): `scripts/buildbot.mjs` passes on seeds 0 to 11 (`BUILDBOT_SEED`; the check runs 0). Seed 0:
  50 tray tracks from 50 builds (none stuck, none refused), 50 typed rows (8 accepted, 42 refused: 19 edge, 14 open, 5
  cross, 3 piece, 1 start), 58 accepted tracks raced 116 times, every piece used. Each accepted one must finish at an
  average speed of at least 60% of the same car's on Bedroom Loop (the worst: 83% on seed 0, 73% over 12 seeds) and
  with at most 0.5 falls a lap (0 on every seed; `scripts/probes/build-falls.mjs` finds 0 on all 12 of the game's 3D
  tracks too). Each refusal must name a piece in range with a known reason, the pieces before it must walk the floor,
  and the builder must open it cut back to a start the tray can finish; a typed code must read the same as the rules.
  Found while building it: a Toy fall puts the car down past the gap, so a kid always finishes and a speed line alone
  missed a track full of falls (gaps made 40 long: 316 falls, every track still at 84% speed). Hence the falls line.
  Seen red: tray offers pieces that cannot close (401 failed: stuck builds), a refusal naming the piece past the end
  (15 failed), a crossing named one piece late (5 failed), gaps 40 long (54 failed on falls), and gaps 40 long with a
  fall sent back before the gap (103 failed: falls and never finishing). Not red: a hill 60 high and a loop with no
  booster (the kid still finishes both at speed, so they are not walls). In `npm run check` after the boss rounds
  (about 1 s).
  Stopped at: step 1 done (the bot, in the check). Next: a polish piece from the v1.36.0 leftovers, then the release
  as v1.36.1.
  Notes: done in v1.36.1, with the race's ⏸ kept on screen as its polish (the v1.36.0 leftovers below). The target
  passes in `npm run check` on the release commit. No save change, no speed, prize or price change.
  The run of 2026-12-14 committed the release and swept it clean at all 8 sizes, then stopped before the check on the
  release commit. The run of 2026-12-23 ran it: the 3D frame gate was red on every case at exactly 31.2 ms with 2 to 4
  ms of script. The machine was on Remote Desktop, whose screen runs at 32 Hz (a blank page's frames came every 31.2
  ms too), so the gate now starts the browser with its frame limit off, prints a blank page's frame clock first and
  stops with "the machine" past 20 ms (seen red with the old start), and its frame lines are tighter to match (median
  16.7 ms, 90% 25 ms; readings 3.3-6.3 and 4.7-8.6 over 3 runs, `--heavy` red on both). The game itself already judges
  slow frames against the screen's own frame time (src/quality.js), so a 30 Hz phone is not taken for a slow one.
  Released 2026-12-23 and live (Pages, version.json and the live install test ok, the GitHub release made from the
  tag). Check on the release commit: 664 s, Rank 45 on day 771 (worlds: moon 107, ocean 186, glacier 277, toy 400,
  cloud 581), no 3D Rank 35 on day 360, strategy bots within 25% (Rank 10 +13%).

### M6. Things to find and keep (v1.37 on, one box per release)
Planned 2026-12-14, after M5's target: every milestone before this one is done, and the Small delights list held the
ideas nobody had picked up. Each box is one release that moves the game forward, built in steps with `Stopped at:`
lines like M5's. Each new thing gets its picture card the first time, its sweep frames and the helper's verdict in the
step that adds it.
- [x] **Photo album.** The last 12 pictures 📸 took hang on a wall in the Trophy room, newest first, and a tap opens
  one big (v1.36.0's picture read: a child cannot find a picture again in the game). A small copy of each picture is
  kept under its own `turbodash.photos` key, never in the save, so a full album never stops the save from writing; the
  oldest falls off when a 13th is taken. Node checks for the list rules (keep 12, newest first, a broken entry
  skipped), an audit that takes a picture and finds it on the wall, and a sweep frame of a full wall.
  Working on (2026-12-23): `src/album.js` (pure: keep 12 newest first, skip broken entries, a 640 px JPEG copy, store
  under `turbodash.photos` dropping the oldest when the device is full, never the save). 📸 hands each picture's small
  copy to it. The Trophy Room gets a wooden wall above the goals (above the shelf in portrait) that scrolls sideways;
  a tap opens one big over the room with ◀ ▶ and OK (the Android back closes it). The first time the wall has a
  picture, a picture card drawn with the player's newest picture ("Your pictures hang here", "Tap one to see it big").
  The audit fills the wall with 12 of the game's own pictures, checks the card, the wall, the big view and each tap;
  the photo check finds its two new pictures first on the wall and none in the save. Sweep frames: the card, the full
  wall, one big.
  Stopped at (2026-12-23): step 1 built. `src/album.js` with 13 node checks in `scripts/test-photo.mjs` (seen red with
  no 12 cap and with a store that never drops the oldest); the wall, the big view and the first card in the Trophy
  Room; the Android back closes the album's pop-ups (main.js now finds the open pop-up from `BACK_OVERLAYS` itself, a
  test-back line says so). Audit steps `s-trophies:albumtip`, `:wall`, `:big`, `:closed` (each overlay audited by its own
  root, as the Lab sheet is) and `s-trophies:photos` in the photo check, green in probes at 740x360, 360x740 and
  1280x800; seen red with 📸 keeping no copy (both photo lines) and with the wall drawn oldest first. Not swept at
  every size yet; the full sweep, the helper's read of the three new frames and the release are next.
  Full sweep at 8 sizes (4073 s): every screen clean but one line at every size, the photo check's new Trophy Room
  step: the sweep's save had today's gift waiting, and its card covered Main Street (the probes' fresh saves had none).
  The check now closes a card Main Street opens by itself with that card's own button on top (`BACK_BUTTON`), as a
  child would; green in a probe with a gift waiting. The album's fill left its races with the dev `goHub`, which left
  the race's steer tip and its HUD dot over the room in the frames; it now leaves with 🏠 Home on the pause card, as a
  child does (probe: no tip, no HUD over the room).
  Helper, first read (the first card, the wall and the big view at 5 sizes): the photos read as snapshots on a wall,
  the big view as one of them, and the card's drawings explain it with no words. Fixed from it: on a phone the first
  card covers the wall it points at (the wall now glows a moment after OK, an audit line seen red); the wall's yellow
  scrollbar read as a goal's bar (hidden, the picture cut at the wall's edge says there are more); the big view said
  nothing of which picture or how many (a row of dots under it, the open one white, an audit line seen red); the 📸 sign
  before the pictures is the race's camera button and could read as one (gone); "OK" there, "OK!" on the card (now both
  "OK!"). The black and gold ring over the wall was the HUD dot the old fill left (fixed above). Decided to leave: the
  arrows sit under the picture in portrait (no room beside it on an upright phone); a portrait picture "cuts" cars at
  its edge (it is the race as the phone showed it, a band across the middle, not the big view cropping it).
  Swept clean at all 8 sizes after them (3760 s). Helper, second read: five of its findings fixed (the ring, the
  scrollbar, the dots, the sign, OK!). Two the reads made the same way, fixed: the first card still covered the wall on
  a phone and the glow had faded before any shot (the card now sits low on an upright screen, under the wall, and the
  wall stays lit until a picture is tapped; audit lines for both, seen red); on an upright phone four pictures filled
  the wall exactly and nothing said it scrolls (◀ ▶ at the wall's two ends, beside the pictures as on Main Street,
  each shown only when pictures are that way; arrows laid over the pictures first, and the audit caught the overlap and
  a last picture under ▶; audit lines seen red). Measured, not argued: the portrait big view does not crop (at 360x740
  the picture is 360x378 and shows at 324x340, the same shape; it is a different picture from the landscape one, shot
  on an upright phone, where the race shows less to the sides).
  Swept clean at all 8 sizes after them (3776 s, no race frames: no race code changed since the full sweep before).
  Helper, third read: both open findings fixed (the card sits under the wall on upright screens, the lit wall and its
  ▶ show in every wall shot; it took back the crop finding given the measurement). At 740x360 the card still covers
  the wall, and the wall lit after OK points the child to it (decided: no room for both on a landscape phone). Its new
  notes went to the leftovers below (look only, nobody stuck).
  Notes: done in v1.37.0. Not checked on a real tablet: where the wall's pictures come from is the same picture 📸
  saves, but a tablet's storage room for the album (about 50 KB a picture, 12 at most) is not measured on a device.
  No save change (the album is its own key, `turbodash.photos`), no speed, prize or price change.
  Released 2026-12-23 and live (Pages, version.json and the live install test ok, the GitHub release made from the
  tag). Check on the release commit: Rank 45 on day 769 (worlds: moon 103, ocean 184, glacier 275, toy 399, cloud
  580), no 3D Rank 35 on day 361, strategy bots within 25% (Rank 10 +13%).
- [x] **Sticker book.** A book in the Trophy room fills as the player sees new things: each roadside animal, each
  boss, each kind of weather, each world. A new sticker pops up small at the race's end ("New sticker!") and the book
  shows the empty spots as gray shapes, so there is always one more to find. The things are counted by the race code,
  so the career run fills the book too. A save port and a fixture (the book is in the save).
  Working on (2026-12-23): `src/book.js` (pure): the stickers in four rows, Worlds (the six world pictures), Weather
  (☔ rain, 🌨️ snow, 🌠 shooting stars, 💨 wind, 🌈 rainbow), Bosses (each boss's own picture) and Friends (the
  animals and other friends beside the road: 🐄 🦜 ⛄ 🛸 🦆 👻 🦇 🐠 🪼 🐢 🐧), each carrying its `world` so `shown()` hides
  the 3D ones. `raceStickers(track, opts)` says what a race shows; both race engines put it on the finish as `seen`.
  `addStickers(S, ids)` keeps the new ones (save v28, `book: { got, fresh }`); the port fills an old save's book
  from what it already raced (worlds, tracks, bosses beaten), so nothing it saw is lost. Decided: no 🤖 robot friend
  (Major Wind-Up wears 🤖) and ☔ for rain (Queen Nimbus wears 🌧️), so no two stickers share a picture. Measured
  before tuning: in the career (v1.37.0, day by day) every Earth track is open by day 18 and Big Bruno falls on day
  24, and nothing new opens until the Moon on day 105, so no sticker can come in days 25 to 104.
  Stopped at (2026-12-23): step 1 built. `src/book.js` (29 stickers: 6 worlds, 5 weather, 6 bosses, 12 friends, with
  🐦 the day birds every bright Earth sky draws, so the first race gives two) and `src/book-screen.js`; both engines put
  `seen` on the finish; save v28 with two fixtures (an old save's book filled from what it raced, a v28 book with bad
  ids repaired), seen red with a port that drops it and one that ignores a saved book; `scripts/test-book.mjs` (71
  checks: each friend a track claims is beside its built road and none beside it goes uncounted, every sticker can be
  found in its own world, both engines' finish), seen red with a missing cow, an engine that drops `seen` and one that
  forgets the weather. The career run keeps the race code's stickers and gates the target (kid bot only); `npm run
  bots` prints the kid seeds' book. Screens: the book on top of the trophy shelf (newest three on its cover, have /
  all, lit while new ones wait), the book open (a row each, found ones on white round stickers, the rest gray shapes in
  dashed rings, new ones popping on with a gold ring, a tap names one), its first card (two pictures), the "New
  sticker!" pop beside the result card (placed from the laid-out boxes: read mid-pop, the card looked narrow and the
  pop landed over it on an upright tablet), and the Trophy Room's "!" on Main Street lit by new stickers. Audit steps
  `s-trophies:booktip`, `:booktile`, `:book`, `:bookname`, `:bookclosed` and `s-result:sticker`, each line seen red
  (the card over the book upright, fresh marks kept, the glow kept, the "!" not lit, the pop over the card), green in
  probes at 360x740 and 740x360 (fresh and late save), 800x1280, 1024x600 and 1920x1080. Not swept at every size yet.
  Measured (career, the race code's own stickers): 29 of 29 by day 670 (Rank 45 day 766), no 3D 23 of 23 by day 319
  (Rank 35 day 361); the longest wait while Earth opens 9 and 11 days unseeded, 7 to 17 (mean 10) on seeds 1 to 10.
  Full sweep at 8 sizes (3967 s): two new lines at every size. The plain Trophy Room shot met the book's first card (a
  race earlier in the sweep had found stickers; the step now marks that card seen, and it keeps its own shot). The
  result pop was gone at every size: the sweep's save had earned a car, and the "New car!" card opened 0.9 s after the
  result and hid the pop (a probe that logged each hide found it; a real player who earns a car and a sticker in one
  race would see the pop for under a second). The car's card now waits 2.6 s when stickers popped, and the step checks
  the pop is still up at 1.8 s (seen red with the old 0.9 s).
  Helper, first read (the first card, the shelf, the open book at 3 sizes, the result): the card and the book read with
  no words, and "9 / 29" matches the book. Fixed from it: the pop's white stickers with gold rings outshone the gifts
  the child taps next (smaller now, no gold ring, a white word); black shapes of square pictures (🧊, 🌠) read as blank
  boxes and some shapes looked alike across rows (Queen Nimbus's 🌧️ and the weather, Captain Luna and the ghost), so the
  spots still to find are the picture in gray, faded (the audit's gray line follows); at 740x360 the coin counter lay
  over the book's top corner (on a short wide screen the book now sits left with its name and OK! right; an audit line
  that the counter covers neither, seen red with the old layout). Decided to leave: the gold ring on a new sticker
  (it is the book's own "new" mark, not a selection; the book has no selection). The goals' coin pills reading as buy
  buttons and the tiny goal counters were there before this release (leftovers below).
  Helper, second read (the book at 4 sizes, the result at 4): the pop is quieter than the gifts and the counter clears
  the book and OK! at every size. Not yet: gray spots still read as blank (a square star, the flat UFO, the moon too
  faint at 360x740), and the Bosses' cloud still looked like the snow sticker. Two reads, the same finding, fixed: the
  gray is stronger (62%), and a boss's sticker is a rounded square, so the row of bosses has its own shape. Audit
  lines for both (the gray never fainter than half, the bosses' spots not round and the others round), seen red with
  the step 2 styles. Its other notes were there before this release: green "?" boxes behind the card at 1000x448 are
  the road's item boxes at the start line behind the check's result (a real result shows the finish), and the
  confetti over the gifts and the result card's scrollbar at 1000x448 go to the leftovers.
  Helper, third read: the square boss frames work, but pale pictures still faded into the page (the moon, a cloud,
  ice, the snow cloud), the 🌠 was a dark square tile, and the snow cloud 🌨️ was still Queen Nimbus's rain cloud 🌧️
  with other dots. Fixed: snow is ❄️ and shooting stars 💫 (no tile), and the gray spots have a thin dark edge (an audit
  line, seen red without it). Fourth read: readable, the star and the snowflake a shade pale at the small sizes (now
  75%). Decided to leave: Queen Nimbus's gray cloud beside Cloud Kingdom's at 360x740 (the boss row's square frames and
  its name tell them apart, and the boss's picture is the one the child sees on the boss's tab).
  Done in v1.38.0 (2026-12-23): the full sweep clean at 8 sizes (4021 s) after the fourth read. Save v28. No change to
  speed, prizes, prices or tracks; the career numbers are the release check's (ROADMAP.md's shipped line). Not checked
  on a real tablet.
- [x] **Replay.** The result screen's ▶ Replay plays the last 5 seconds of the race again from the chase camera, at
  real speed, on the classic road and in 3D. The race keeps the car and rival places of those seconds in a ring, a node
  check that the replay's frames match the race's, and the frame gate gets a replay case.
  Working on (2026-12-23): `src/replay.js` (pure): a tape both race engines write at the end of every step, a fixed ring
  of rows (the numbers the drawing reads: the player, each rival, the timers, the camera), an undo log for the things a
  race changes once (a coin taken, a ? box, a fallen star, a cloud's bounce), and the birth of each popup and flying bit.
  The race runs at 3/4 speed after GO (PACE), so 5 seconds on the clock are 3.75 of race time, and 0.75 more shows the
  car over the line. The replay puts a moment of the tape back on the race itself and calls the race's own `render()`,
  so there is one drawing, in 2D and in 3D, and puts the finished race back after. Between two rows it blends, so
  nothing hops on a screen faster than the tape. Screens: a small Replay button in the result card's top corner (a race,
  a cup, a boss, a Time Trial, a Stunt Show and a built track), a picture card the first time, then the race with a
  Replay tag, a bar and ◀. Checks: each engine's drawing calls from the tape equal the race's own.
  Stopped at (2026-12-23): step 1 built. `scripts/test-replay.mjs` compares every drawing call of the last seconds on the
  classic road (sunny in rain, snow, crater, meteor, kelp, icecave, fair, a Time Trial) and every number the 3D view
  reads (four 3D tracks), and reads the view's own source for a number the tape does not keep; seen red with a coin not
  kept, the camera's number left out, a flip left out and the wrong speed. The frame gate has a replay case (median
  6.1 ms, line 16.7). `__replayCheck` plays it as a child would, in 2D and 3D, green at 740x360, 360x740, 1000x448 and
  1280x800; its first run read the button over a long title (now one line beside the medal). Found on the way: a ramp at
  the very end of the view was drawn from last frame's places (now not drawn until all of it is in view), and a replay
  with nobody listening to its sounds never came back (a test now). The full sweep and the helper's read are next.
  Tools: the sweep runs in three browsers side by side, `npm test` and the check's computing steps in six.
  Helper, first read (18 frames at 3 sizes): the lit Replay button outshone the gifts, the replay could pass for a live
  race to steer, the "+5" words read as new coins, the card's "Tap ◀ to stop" read like a manual and ◀ beside a TV as
  rewind, and the upright picture looked cut off. Fixed: the button is dim until a gift is picked and lit after it, the
  race plays inside a TV's white frame with the button's own 📺 on its tag, coin words are left out, and the card is one
  picture and one line. Second read: all five fixed; the new frame lay over the edges of ◀ on a tablet, and the game
  showed outside its round corners. Fixed (◀ sits inside the frame and over it, the corners are dark), with an audit
  line that the whole of ◀ is over the frame, seen red. Left: the frame trims the tires on the classic road (the car
  stands at the picture's bottom edge in the race too), and no 🏠 on a built track's card (leftovers below).
  Third read: ◀ whole and the corners clean. Full sweep at 8 sizes in four lanes (1292 s, 4000 s before): six sizes
  clean, and at 740x360 and 915x412 the button met the medal on a card with a short title ("3rd place!"). The card has a
  least width there now, and both sizes were swept again in full.
  Notes: done in v1.39.0, released 2026-12-23 and live (Pages, version.json and the live install test ok, the GitHub
  release made from the tag). Check on the release commit in 824 s: Rank 45 on day 763 (worlds: moon 106, ocean 181,
  glacier 271, toy 393, cloud 572), no 3D Rank 35 on day 359, strategy bots within 25% (Rank 10 +13%), replay frames
  5.3 ms median. No save change, no speed, prize, price or track change. Not checked on a real tablet.
- [x] **A pet that rides along.** A small pet (a choice of three, picked in the Garage) sits on the car's back and
  cheers at a jump, a pass and the finish. It is drawn in 2D and 3D, never covers the car's number or stickers, and is
  bought with coins at a price the career run measures.
  Working on (2026-12-23): `src/pet.js` (pure: the three pets, the price, when a pet cheers, and its drawing). A puppy,
  a kitten and a bunny, sitting on the ledge under the rear window and facing the player, so the back panel (stickers,
  lights, plate) stays clear. All three cost the same and each next one costs more, so the first pick is a real choice.
  It cheers from numbers the replay's tape keeps (in the air, a pass timer `cheerT`, the race done). Save v29
  (`pets`, `pet`). Garage: a third tab, Pets, from Rank 2, with a picture card the first time.
  Stopped at (2026-12-23): step 1 built, release texts in (v1.40.0). `scripts/test-pet.mjs` (102 checks: buying, whole
  races step for step the same with and without a pet in both engines, a cheer at every pass and none when a rival
  passes, the reads on the tape, the pet above the back panel on every car), seen red on a cheer not on the tape, a
  cheer when passed, a pet that adds speed and a pet drawn over the stickers. Save v29 with three fixtures, seen red
  with a riding pet that is not owned. Audit steps `s-pettip`, `s-garage:pets`, `:petride`, each seen red (no glow, a
  bought pet that does not ride, a cheering pet cut off), green at 9 sizes in probes. The frame gate races with a pet.
  Prices measured on the career, seeds 1 to 4: at 800/4,000/12,000 the third came by day 15. At 1,000/25,000/55,000 the
  pets come on days 1, 26 to 41 and 61 to 63 and every car as early as with no pets, so that ladder ships. The career
  now gates it (the first by day 3, the last before the Moon).
  Helper, first read (5 race frames, 3 Garage pictures at 4 sizes): the animals read at once in 2D. Fixed: the first
  card's two puppy pictures read as two pets to pick (now three pets with one ringed, then the pet cheering), the 3D
  puppy with raised paws over its ears read as a teddy (darker, wider ears, an eye patch, an open mouth, paws out), and
  the shots' purse showed 0 beside gold prices (the shot set the coins behind the counter's back, not the game).
  Second read: all three fixed; the paws a little too flat for a cheer (raised a little since). The paw 🐾 is drawn for
  this game. Full sweep clean at 8 sizes in five lanes (1328 s). Its own picture of a late save at 360x740 showed the
  pets' buttons half under the screen's edge: the audit scrolled to each button before it tapped it, so it could not
  see that. Fixed (the tab brings the buttons onto the screen), with an audit line that measures them before any scroll,
  seen red on the old build; then the pet steps green at 8 sizes.
  Left as it is: at 740x360 the car on the Garage's stage is small, so the pet on it is too (the pets' own cards are
  big), and on the classic road a tall pet covers a little of the road's far end.
  The release check went red once: the bots' kid seed 2 never had the Manta Ray as its best pick. Run on 12 seeds to
  day 300 with and without pets: 3 of 12 missed it with pets, 0 of 12 without. Cause: the pets' 81,000 coins bring the
  Turbo Sub a few days later, so the Ocean Cup's Manta Ray can come after the Deep Diver, which was a hair faster
  everywhere (1.1% short on Beach, as v1.23.0's unseeded career once showed). Fixed in the game, not the gate: the Manta
  Ray's speed 0.60 to 0.63, ahead of the Deep Diver outside the ocean, where the Diver's power keeps it ahead. 0 of 12
  miss it now, Best badges 97.8% (96% needed).
  That speed then turned the rival of the week's gate red on Earthrise (Turbo Sub, a car nobody touched) and Snowstorm.
  Its luck came from one stream, so one car's change dealt every later track other races, and 8 races decided a track
  whose real share sits near the line: on 7 seeds it failed 1 with the old speed and 2 with the new. The line stays (3
  wins of 8); now each track has its own seed, and a close call is raced 40 more times, today's car and the next one up
  alike. All 7 seeds pass with both speeds, and it is red on all 4 seeds tried with the bug it was built for (a boost with no limit).
  Notes: done in v1.40.0. Save v29. No change to prizes or tracks, one car's speed. Not checked on a real tablet.
  Released 2026-12-23 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag).
  Check on the release commit in 849 s: Rank 45 on day 771 (worlds: moon 111, ocean 188, glacier 278, toy 400, cloud 581),
  no 3D Rank 35 on day 364, pets on days 1, 41 and 63, strategy bots within 25% (Rank 10 +15%), 33 of 33 cars on each
  kid seed, toy frames with a pet 6.1 ms median.
- [x] **Target:** the career run finds its first sticker on its first day, a new one at least every 21 play days while
  Earth's tracks open (to Big Bruno's race), each world's own sticker by the day after it opens, and the book full by
  the day of Rank 45 (Rank 35 with no 3D). Every clause is read by `npm run career` (it prints each line beside its
  number and fails past it, for the kid bot), and `npm run bots` prints the kid seeds' book.
  Notes: moved in the open on 2026-12-23 with the Sticker book's first step, once measured. The first guess was "a new
  sticker every 3 play days in the first 60 days". Measured on the career: every Earth track opens by day 18 in clumps
  (days 1, 3, 13, 17 to 18), Big Bruno falls around day 25, and no track, boss or world opens again until the Moon
  around day 105, so no sticker for a thing seen can come in days 25 to 104, and while Earth opens the longest wait is 7
  to 17 days (mean 10, seeds 1 to 10). 21 sits above that luck. The empty stretch after Bruno is a content gap, not a
  tuning one: a Small delights box below (rare friends) is the way to fill it. Passing since v1.38.0, ticked with
  v1.40.0 (the first on day 1, full before Rank 45 on every kid seed).

### M7. Always something to look for (v1.41 on, one box per release)
Planned 2026-12-23, after M6's target. The career still opens no new track, boss, world or sticker between Big Bruno
(about day 25) and the Moon (about day 105). Two pets fall in that stretch now (about days 35 and 61). These boxes give
its races something new, in steps with `Stopped at:` lines like M5's and M6's.
- [x] **Rare friends.** On Earth's tracks now and then a rare friend shows beside or above the road (a hot-air balloon, a
  deer, a rainbow after rain), each in about one race in twenty, each a sticker in the book. The race code picks it from
  the race's own seed and puts it on the finish as `seen`, so the career run fills the book too. It is near enough and big
  enough to read from the car (the rule above), and the replay shows it. The career prints the longest wait for a new
  sticker after Bruno, and the target below gets its number from that reading.
  Working on (2026-12-24): `src/rare.js` (pure: six friends, the rank each arrives at, which race shows one, how it runs
  along, its drawing). At one race in twenty from day 1 the career would find them all in its first weeks, before Bruno,
  so each friend arrives at its own rank from 10 to 20 (days 31 to 94 on the career), at home on some of Earth's tracks.
  A friend waits beside the road, then runs along with the car for a few seconds, so it is seen near and long enough.
  No rainbow: that sticker is the Cloud Kingdom's.
  Stopped at (2026-12-24): built, release texts in (v1.41.0), `npm test` green. `scripts/test-rare.mjs` measures from the
  race's own render how long each friend is seen on every home track at 3 sizes (1.9 s at the least). The career's
  longest wait for something new before the Moon: 42 to 47 days without the friends, 15 to 21 with them, over seeds
  1 to 12; gated at 28.
  Seen red on broken copies: a friend never drawn, one before its rank, a finish that does not tell the book, a friend
  that stands still like a tree (1.0 s in view), none in the career (a 48 day wait), and a game that does not pass the
  friend to the race (`s-hub:rare` in the audit). Chances: 1 in 10 for a new friend, 1 in 30 for one in the book (1 in
  20 for both left 20 day waits to luck). The pick hangs on the races raced, not the race counter, which starts over
  with each visit and would have shown the same first races every day. Decided: no first-time card in a race (its name
  is over it, and the sticker pops up after), one picture for the owl in Word Laps too, and balloon as 🪂's picture.
  Helper, first read (9 frames): all six named at first glance. Fixed: a "+5" lay over the elephant as its name showed
  (coin words slide to the other side of the road while a friend is near), and the name stays until it is closer. Before
  it, the run's own look: the deer's long neck read as a giraffe. Second read: fixed, all gray shapes in the book told
  apart, only looks left (the car hides the deer's feet in a jump). Full sweep clean at 8 sizes in five lanes (1352 s).
  Notes: done in v1.41.0. No save change, no speed, prize, price or track change. Not checked on a real tablet.
  Released 2026-12-24 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag).
  Check on the release commit in 870 s: Rank 45 on day 768 (worlds: moon 109, ocean 182, glacier 275, toy 400, cloud
  580), no 3D Rank 35 on day 364, the longest wait for something new 17 days in both, strategy bots within 25% (Rank 10
  +15%), 33 of 33 cars on each kid seed.
- [x] **Every car's place, without luck** (found with v1.40.0). On 12 career seeds to day 300 the Comet once (1.3% short
  on Sunny Hills behind the Moon Hopper) and the Shark Fin once (2.1% short on Beach behind Champion X) were never the best
  pick, with and without pets for the Comet. The gate reads seeds 1 to 3, where all 33 pass. Give each a place that does
  not hang on which car comes first, as the Manta Ray got, and widen the gate to 6 seeds.
  Measured first with a new probe (`scripts/probes/places.mjs`: how many days each car holds a track, on each seed). On 24
  seeds to day 300 the Shark Fin held one for 0 to 15 days (never on seed 6) and the Comet for 0 to 4 (never on seed 9):
  their places hung on luck on every seed, not only on the two that missed. The Shark Fin got a home track (Beach
  Boardwalk, 5% like the other Earth cars'), and the Comet's speed went from 0.42 to 0.45 (accel 0.36 to 0.38, grip 0.35
  to 0.36), just ahead of the Moon Hopper, which keeps the Moon with its spring. Now 93 days or more and 37 or more on 12 seeds. 0.46 gave the same
  days, so the smaller change stayed. The Lunar Rover's fewest days went from 5 to 3, the next to watch.
  The gate reads 6 kid seeds (seed 6 is the one the old game missed), 14 careers at a time in place of all at once.
  Notes: done in v1.42.0. Strategy bots within 25% (Rank 10 +14%, 20 +4%, 30 +2%, 40 +1%), 33 of 33 cars on all 6 kid
  seeds, Best badges 97.8% (96% needed), start, rival and boss gates green.
- [x] **The pets' small things.** A pet in the Car Wash and on the result card beside its car, a pet's own sticker in the
  book, and a bigger car on the Garage's stage at 740x360 (the pet on it is about 20 px there).
  Notes: done in v1.42.0. The pet's sticker comes with the pet, not from a race, and a pet from before joins the book as a
  new sticker when the save loads (no save change, a check on every fixture). The sticker is the game's own drawing
  (`scripts/pet-pics.mjs`), since the first read said the book's puppy was another dog. A tap on the pet on the result card
  makes it hop and call. Short screens and upright phones have the four bars two by two, which gave the car the room.
  Polish, from the read: the Car Wash has a hand that rubs the mud, and its two manual lines are one short one.
  Seen red on broken copies: no pet in the Car Wash, no pet on the card, no sticker with a bought pet, a cheering pet cut
  off at the picture's top, and a tap on the pet that does nothing.
  Helper: first read found another dog in the book, nothing that shows rubbing and the cut ears on an upright phone. Second read: fixed, the book's pets small and the hand on the plate. Third read: both fixed.
  The first full sweep found what the probes had not: the book's sixth row under the coin counter at 1024x600, and the Garage's
  button under the edge for a special car with cars from three worlds (2 to 13 px, at 1000x448 and 1024x600 too). Both
  fixed, and the audit now opens that fullest page (seen red on the old rule).
  Swept clean at 8 sizes in five lanes (1393 s). The picture guard's track list accepted (the Best chip on Beach Boardwalk
  is the Shark Fin's now).
  Released 2026-12-24 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag).
  Check on the release commit in 858 s: Rank 45 on day 765, Moon 112 (Moonbase Loop), Ocean 184, Glacier 277, no 3D Rank 35
  on day 366, the longest wait for something new 19 days in both, 33 of 33 cars on each of 6 kid seeds.
  Not checked on a real tablet.
- [x] **Target:** the career finds something new (a sticker, a pet, a car, a track or a boss) at least every N play days
  from day 1 to the Moon, N set in the open from the career's own reading once the rare friends are in. Read by
  `npm run career` and gated for the kid bot.
  Notes: N is 28, set on 2026-12-24 with the rare friends: 15 to 21 days read on seeds 1 to 12, 42 to 47 without them.
  The career prints and gates it since v1.41.0. Ticked with v1.42.0: 21 days at most on kid seed 2 (days 65 to 86), 47 without the friends.

### M8. Dino Jungle (v1.43 on)
Planned 2026-12-24, after M7's target. `ROADMAP.md` names Dino Jungle as the next world. The career reaches the Rank 45 cap
around day 768 with nothing after it, and Cloud Kingdom was the last new world (v1.29). Work it like M4: hidden from players
until the box that opens it, in steps with `Stopped at:` lines, each release with one thing the player can see and use.
The rules for a 3D world, the world bar and new things near the car (above) all apply.
- [x] **Look before building.** Read how Cloud Kingdom was built (M4's notes) and write here: the list of files a world
  touches, the world's own physics idea in one line (first guess: mud that slows and vines that swing the car over gaps),
  classic road or 3D and why, its rank, and the track difficulties the sim says the best car at Rank 45 needs. The phone
  frame gate decides 3D or not, by a measured frame of a first jungle scene, not by a guess.
  Notes: done 2026-12-24 (v1.42.1).
  **Physics in one line:** grab the vine to swing over the mud. A puddle in one lane slows a car, and a vine in one lane
  swings it over a pool as wide as the road. A Tough car feels half the mud, and a shield keeps it off.
  **3D,** on the engine Toy Track World and Cloud Kingdom use. The first scene (trees, a volcano, long-necked dinosaurs, a vine,
  two muds) reads 4.5 ms a frame on the default look and 3.7 on the lowest, at 740x360 with the processor slowed 4x (line
  16.7 ms), under Toy Track World's 6.0 and 4.9.
  **Rank 45.** **Difficulty 15.2 to about 17**, not a step above Whirlwind Way's 13.85: with every upgrade and Lab project the Cloud
  cars win 12 of 12 up to 15 (`scripts/probes/jungle-diff.mjs`), a full Sky Glider 10 of 12 at 16.5 and 17, and the same car
  at +3 wins 7 at 15 and 1 at 17. The jungle's cars will be faster again, so its last track may need more than 17: measure it with them.
  **What a world touches:** `src/data.js` (WORLDS, PHYSICS, TRACKS, KIND_OF, THEMES, CARS, TRAIT_OF, PERKS, CUPS, BOSSES, PAINTS,
  GOALS, RANK_UNLOCKS, RANK_CAP, RESEARCH), `src/stats.js` (Lab projects and the power), `src/toy/track.js`, `src/toy/race.js`,
  `src/toy/view.js` with the world's own `*-view.js`, `src/replay.js` (each number the drawing reads), `src/book.js` (friends,
  weather), `src/save.js` (the special car's counter), `src/main.js` (SKY_TIPS), `src/best-table.js` (its probe).
  Scripts: `career.mjs` (LAB_ORDER, KITS, the stats line), `sweep.mjs` (frames, `s-tracks:allworlds`), `audit.js`, `frames.mjs`,
  `test-<world>.mjs`, `test-no3d.mjs`, `test-book.mjs`, `test-replay.mjs`, `test-earn.mjs`, `endgame.mjs`.
- [x] **The Rover's place.** The Lunar Rover holds a track for only 3 days at the fewest (12 seeds, v1.42.0). Give it a place that is
  not a gap between two purchases, and gate the fewest days in `npm run bots`, with the number set from the probe.
  Notes: done in v1.42.1. On 24 seeds to day 300 it held a track 3 to 5 days, until the Moon Cup's car came. It was only a little
  short on the Moon's two Tough tracks, so its speed went from 0.36 to 0.41: 0.40 gave 24 to 27 days, 0.41 and 0.42 both
  60 to 63 (every day from the purchase to the probe's end, day 170), so the smaller stayed. The Comet, Starfire and
  Moon Hopper kept theirs. Whole careers on 6 kid seeds: 33 of 33 cars, the fewest days Green Machine 8, Frost Runner 12, Turbo Sub 28, the Rover
  over 55. The gate asks 5 days of every car but the ladder's first three (under 5,000 coins, replaced within days on
  purpose). Seen red on the old Rover: 3 days. Strategy bots +14%, +4%, +1%, +0%.
- [x] **One jungle track, hidden,** with the world's own physics idea in both the race and the bots, a node test for the
  mechanic, and a frame case in the frame gate.
  Stopped at (2026-12-24, v1.42.1): Vine Swing is built and hidden (`soon` on its world): the rules in the race code, the
  bots' and rivals' races through it, `scripts/test-jungle.mjs` (37 checks), two frame gate cases, the replay's numbers, five sweep
  frames. Seen red on broken copies: mud that does not slow, a vine that does not grab, a swing with no landing, a loop or gap
  inside a swing (on 40 other layouts, since this one was clear by luck), a shield that does not help, a replay without the vine.
  Helper, first read: the swing read as a jump, the vine as a pole, the mud as a hole. Fixed: two straps hold the car, a
  wavy vine with big leaves, a lighter wet mud, no word over the ring. Second read: the swing reads as hanging from the ring.
  Left for the look: the puddle and the pool look the same, the ring can read as a coin or hoop (try a handle bar), the pool
  looks flat, the vine is thin from far off, a trunk crowds the tilted view. The straps were made thinner after that read.
  Third read (the release's sweep): the car is seen hanging from the vine by its ring. It still asks for a car shadow on the
  mud and less trunk on the right.
  Released 2026-12-24 with v1.42.1, hidden (Pages, version.json and the live install test ok, the GitHub release made from the
  tag). Swept clean at 8 sizes in five lanes (1409 s), after the commit whose message says "not swept". Check on that commit
  in 879 s: Rank 45 on day 766 (moon 105, ocean 184, glacier 274, toy 396, cloud 576), no 3D Rank 35 on day 361, the longest
  wait for something new 16 and 18 days. Not checked on a real tablet.
  Decided: 🥚 and 🌿 stand in as the world's and the track's pictures, since 🦖 and 🌴 have none in the game. The world needs
  its own, drawn by the game, before it opens.
- [x] **The world opens:** four tracks or more, a shop car, a cup car and a special car, its Lab kit, its stickers, its
  picture on the world bar, and the preview card. The rank cap goes to 50. Split into steps (2026-12-24), each committed
  behind its checks with a `Stopped at:` line, all hidden until step 4:
  1. **The look, finished.** A puddle that does not look like the pool, a handle bar in place of the ring (it read as a coin or a
     hoop), a shadow on the mud under a swinging car, the trunks out of the tilted view. The world's and the tracks' own
     pictures, drawn by the game with a script and a test (the sticker rule), in place of 🥚 and 🌿.
  2. **The tracks.** Three more, from 15.2 to about 17, each with one new thing (a dinosaur stampede beside the road, a log
     bridge, a volcano at night). Then `jungle-diff.mjs` again with the world's own cars.
  3. **The cars and the Lab.** The shop, cup and special cars (a `swings` counter in the save, with a port and a fixture), the
     kit `mudTires` and four projects, goals, rank unlocks 45 to 48. The career and the bots with the world on.
  4. **The screens and the release.** `soon` goes, the first-race tips for mud and vines, What's new, the full world bar.

  Working on (2026-12-24, second run): steps 1 and 2 together. The pool is a green swamp with lily pads, a trapeze bar hangs
  in place of the ring, the gate's trees stand farther out. New in `src/toy/track.js`: a log bridge (`LOGS`: two big logs
  make the road narrow over a river, `limitAt` is the farthest a car can go sideways) and a herd (`HERD`: small dinosaurs run
  beside the road with the car, `herdAt`, placed from the car's own distance like the toy train). Three tracks: Dino
  Stampede, Log Bridge, Volcano Night (all of it, at night, with a volcano that throws lava). Pictures from
  `scripts/jungle-pics.mjs`.
  Stopped at (2026-12-24, v1.43.0's build): all four steps are in the code and `npm test` is green (76 jungle checks). Not swept
  yet, and the check has not run. Left: the careers with the last prices, the full sweep, the release.
  Found on the way: at difficulty 15 to 19 the kid won 12 of 12 whatever the number, since a 3D rival speeds up so slowly that a
  25 second race ends before it reaches its speed. The jungle's rivals speed up twice as fast (`rivalAcc`), and now a stock Dino
  Digger wins 0 of 12 on Volcano Night and a full one 12. Difficulties 15.2, 16, 17 and 17.6, by `jungle-diff.mjs` with the
  jungle's own cars. The Jungle Jeep's first power (a kick after a vine) was worth 0.0% on two of four tracks, so it zooms in mud.
  Helper, first read of the frames: all four things named. Fixed: the bar read as a barrier with no coins to lead to it (a row
  of coins leads in), the vine's small picture (bolder), the logs' ends (they read as pipes), the tip's "Grab" (now "Drive into").
  Left: GO! and DRAFT! over each other at the start (older).
  A seventh world broke the track list again (sideways scroll at 360x740, cards run together at 740x360 and
  1024x600), so from seven buttons on the world bar is one 🗺️ button that opens a Worlds screen, a card per world with the
  tracks won there.
  Notes: done in v1.43.0. Swept clean at 8 sizes (1493 s in five lanes; the one red, the Lab under the ◀ at 800x1280, came from the
  Lab opening where it was last scrolled, fixed, and that size and both phones swept again). Seen red on broken copies: logs
  that stop no car, rivals through the logs, a herd that stands still, slow rivals, a Jeep with no power, bridges placed
  anywhere, swings not counted, a save without them. Frames in the gate's four new cases: 4.1 to 5.3 ms (line 16.7).
  The Best gate went red on Dino Stampede (4.8% off): a Tough car feels half of the mud, as it does of the snowbanks, so
  `TOUGH_ICE` is measured on the jungle's tracks too. Strategy bots +14%, +4%, +1%, +1%, 36 of 36 cars on 6 kid seeds, the
  fewest days Green Machine 8. Helper, screens: the one Worlds button was yellow like the picked tab (blue now), and a locked world
  did not say where its kit is (now "from the Turbo Lab"). Left: the track list's 🎯 and special car chips explain nothing.
  Released 2026-12-24 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on
  the release commit in 991 s: Rank 50 on day 970 (moon 110, ocean 185, glacier 274, toy 397, cloud 577, jungle 767), no 3D Rank 35
  on day 360, the longest wait for something new before the Moon 18 and 16 days. Not checked on a real tablet.
  Careers on 3 seeds: Rank 45 on day 769 to 774 (766 before), the jungle opens the day after, Rank 46 to 50 in 31 to 53 days each,
  Rank 50 on day 983 to 990, no stuck rank, 36 of 36 cars. The first prices gave ranks of 60 to 80 days. Lab: a kit of 300,000 and
  five projects from 135,000, two of them held back to Ranks 48 and 49, where only Auto Steer was left to fill the gauge.
- [x] **Its boss,** a dinosaur racer with a car and a paint to win. On the career nothing new comes between Log Bridge (about day
  776) and the Dino Digger (about day 813), 37 days, so the boss opens at Rank 45 or 46 on a track open by then, and the
  wait is measured again with it. 🦖 is free for it: the world wears a long-neck.
  Working on (2026-12-24, v1.44.0): King Chomp 🦖, on Volcano Night, with his car and the paint Dino Skin. Decided: **Rank 48, not
  45 or 46.** Measured first on v1.43.0's career (3 seeds): the 37 days are gone, since the Jungle Jeep (day 779 to 786), Volcano Night
  (779 to 792) and the Digger (800 to 807) now fill them. The long wait is after the Jungle Cup (day 816 to 826): no new car, track or
  boss until the last rank (972 to 977). Rank 48 (day 891 to 897) is its middle, and three ranks after the world like every boss.
  Steps: the data and the speed (turned both ways first), the car's own look in 2D and 3D, 🦖 drawn in `scripts/jungle-pics.mjs`,
  the career's reader for the wait after Rank 45, sweep frames, release.
  Stopped at (2026-12-24): all built, `npm test` green. **Speed 4.0,** turned both ways: at 3.1 every full car wins, at 5.8 none. In 40
  races of Round 1 a full Raptor Racer wins 12 to 18, a full Jungle Jeep 36 to 40, a stock Raptor none. In Round 4 a full Chomper wins
  22, a full Jeep 12 to 20. Bots beat him 0 to 5 days after Rank 48. **The Chomper's speed 1.27:** at 1.3 it took all 15 tracks the Jeep led
  at the end of the career. At 1.27 it leads 14 of 56 tracks and the Jeep, the Boost Buggy and the Cloud Puff keep theirs.
  Found on the way: the career bot took Glacier Rink for the newest world, so no Toy, Cloud or jungle boss got a rematch. The cards cut
  the Chomper's spikes and tail off (`carFit`, and an audit step that reads the picture's edge, seen red without it). Both boss and cup
  cards said "Win:" with a colon. DRAFT! waits for GO! to go. Left: the helper's read, the full sweep, the check, the release.
  Notes: done in v1.44.0. Swept clean at 8 sizes in 1537 s (five lanes, with the bots beside it). Helper, first read (seven pictures):
  the boss reads as a T-rex and his car as a dinosaur monster truck, in 2D and 3D. Fixed from it: a boss's car won had only a line with
  a plain 🚗, so now any boss's car opens the New car! card, and the Brain Chip message waits for that card to close (both seen red
  on the old code). Left, look only: a mystery Chomper's shape reads as an animal and its ❓ is dim, 🧠 Brain Chip explains nothing.
  Strategy bots +16%, +4%, +1%, +0%, 37 of 37 cars on 6 kid seeds, the fewest days Green Machine 8. Careers on 3 seeds, with the bot's
  rematches working: King Chomp beaten on day 890 to 904, his paint 1 to 2 days later, Round 4 by day 897 to 913, Rank 50 on day 971 to 982.
  The first check went red on the picture guard, after the sweep: moving the DRAFT! word shifted the seeded race's random numbers. Proven by
  putting that one line back (0.00% on all four), then accepted. A change to `src/engine.js` runs `npm run guard` (20 s) in its own step.
  The second check went red on the boss gate: Round 4 had no car that won 3 of 6. The Chomper went from 1.3 to 1.27 after that gate had
  passed at 1.3, and only the bots were run again. **Final speed 3.9,** in 80 races: Round 1 a full Raptor 43 to 48 and a full Jeep 80, Round 4
  a full Chomper 55, a full Jeep 37 to 52. The gate now seeds each boss and round by itself and races a close round 60 more times.
  Green on 4 seeds, seen red with the boss at 4.3. Any change to a car's number runs `npm run sim -- boss` again (15 s), not only the bots.
  Released 2026-12-24 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the
  release commit in 989 s: Rank 50 on day 976 (moon 110, ocean 184, glacier 275, toy 397, cloud 578, jungle 769), no 3D Rank 35 on day 363.
  The screens were swept with the boss at speed 4.0. After that only his speed, a gate, a test and the guard's pictures changed. Not
  checked on a real tablet.
- [x] **Something new inside the last ranks.** The career now prints the longest waits for something new from Rank 45 to 50 (3 seeds):
  46 to 47 days before the last rank, 43 to 44 before King Chomp, 30 to 33 around Ranks 47 and 49. First idea: rare friends for the jungle,
  like Earth's (v1.41.0), one from each of Ranks 46, 47, 48 and 49, each a sticker. They fill waits by luck, as they did on Earth (47 days to
  21), and `raceStickers` in `src/book.js` gives the 3D worlds no friends yet.
  Working on (2026-12-24, v1.45.0): four jungle friends, one from each of Ranks 46 to 49 (a horned dinosaur, a flying one, a monkey, an
  egg that runs), each at home on some jungle tracks. One list of 3D shapes (`src/toy/wild.js`) makes both the animal beside the road
  and its sticker (`scripts/wild-pics.mjs`). It runs along like the herd, on a stretch every jungle track keeps clear for it.
  Measured first: six kid careers on v1.44.0.
  Notes: done in v1.45.0. On v1.44.0 six kid careers waited 46 to 48 days before the last rank and 43 to 44 before King Chomp. A friend from the
  start of each rank at 1 race in 10 (then 1 in 5) still left 32 to 45: the bot, like a child who has won everything, is seldom back on one
  jungle track, so luck moved a friend by weeks. Now a friend arrives when the player is 0.5 or 0.55 of the way to the next rank
  (`rankShare`, the gauge the farthest behind) and shows in 1 of 2 races on its home tracks until it is in the book: 30 to 34 days on six
  seeds. At 0.4 it was 34 to 40, at 0.65 26 to 35 on twelve.
  Seen red on broken copies: a friend before its time, one that does not move or is not drawn, one that slows the car, no sticker, a finish that
  does not tell the book, another color than its sticker, a number the tape does not keep, a stretch picked without looking (0.5 s in view),
  a game that gives the jungle race no friend, and a career with no friends (47 days).
  Found on the way: "in the picture" was not "seen". A banked road lifts its outer edge, and a friend ran behind it, or behind a booster gate.
  `findStroll` now asks the camera. Weakest: 0.6 s on Dino Stampede on an upright phone (its herd and loop leave no better place), 1.2 s or more
  on the other tracks, 1.5 s or more on every wide screen.
  Helper, first read: all named, but "SPLAT!" and "?!" lay over two faces (words slide aside now) and "THREE HORNS!" showed no horns (it says
  its name now). Second read: nothing stuck or wrong. Left, look only: the egg's shell hat reads as a chef's hat, the monkey's tail as a
  braid, the upright phone's monkey is small, and the gray flying dino in the book is hard to name.
  The first full sweep found the book's new row under the coin counter on an upright phone (seven stickers in a row now, and the book has a
  ceiling), and the second one the boss card too tall on short wide screens with its new line. Swept clean at all 8 sizes: five in the second
  sweep (1559 s, race frames too), 740x360, 915x412 and 1000x448 again after the last style rule, which only those sizes use.
  Released 2026-12-24 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release
  commit in 1035 s: Rank 50 on day 973 (moon 109, ocean 185, glacier 275, toy 397, cloud 578, jungle 768), no 3D Rank 35 on day 363, the longest
  wait from Rank 45 to the cap 28 days, a friend's frame 4.0 to 4.6 ms (line 16.7), 37 of 37 cars, strategy bots +16%, +4%, +1%, +0%. No
  save, speed, prize or price change. Not checked on a real tablet.
- [x] **Target:** on the career the jungle lasts at least 7 days, every track in it is won on Normal with a car the player
  can have by then, every car still has a place, and something new comes at least every 38 days from the Rank 45 day to
  the new cap. Read by `npm run career` and `npm run bots`.
  Notes: ticked with v1.45.0. The number was 28, M7's, written as a guess for a stretch not built yet, to be measured and moved in the open. Moved
  to 38: a rank takes 31 to 47 days there, so one new thing in the middle of each rank and one at its start leave 16 to 24 at best, and luck
  adds up to 10. Read: 26 to 35 over 24 careers with the friends, 46 to 48 without. `npm run career` now gates it, and that every
  jungle track is won on Normal by the cap. The jungle lasts about 200 days, and `npm run bots` holds every car's place.

### M9. The long middle (v1.46 on, one box per release)
Planned 2026-12-24, after M8's target. Read from the six kid careers of v1.45.0, counting a sticker, a pet, a car, a track, a boss (and its paint)
and a first cup win: the longest waits of the whole career are not at its end. Cloud Kingdom opens after 100 to 104 days with nothing new, Dino
Jungle after 91 to 99, Toy Track World after 66 to 71, Queen Nimbus after 64 to 67, and the Ghost sticker after 52 to 57 (day 217 to 273).
Lab projects are not in that count (M8's reader counts them), so the first box makes one count for all.
- [x] **One reader for the whole career.** `npm run career` prints the longest waits for something new from day 1 to the cap, counted as M8's
  reader counts (Lab projects too), and says which world each falls in. The gates at the start (28) and the end (38) stay.
  Working on (2026-12-25, v1.46.0): `newThings()` in `scripts/career.mjs`, one list for both readings (the end's gate reads it too), with the
  longest waits from day 1 to the cap and each world's own longest. Read on eight kid seeds before the next box is built.
  Read (v1.45.0, 8 seeds, Lab projects counted): Cloud Kingdom 90 to 98 days (Queen Nimbus to Dino Jungle), Toy Track World 78 to 82 (Major
  Wind-Up to Cloud Kingdom), Glacier Rink 49 to 55, Deep Blue 42 to 48, the Moon 23 to 33, Dino Jungle 30 to 34, Earth 15 to 20. In every world the
  longest wait is the one before the next world's kit.
- [x] **Something new in the middle of Toy Track World and Cloud Kingdom.** First idea: rare friends there too, arriving by `rankShare` like the
  jungle's (`src/toy/wild.js` holds the shapes and `findStroll` finds a place, so a 3D world's friend is mostly its shapes). A cloud track
  has no ground, so its friends fly or sit on a cloud.
  Stopped at (2026-12-25, v1.46.0's build): eight friends built. Toy: a rocking horse (Rank 37), a toy soldier (38), a jumping frog and a toy plane
  (39). Cloud: a flying pig (42), a butterfly (43), a sky whale and a dragon (44). On 12 seeds the longest wait is 28 to 40 days in Toy Track World
  and 30 to 45 in Cloud Kingdom, and `npm run career` gates both at 50. `npm test` green, the book and the chip tried at all 8 sizes. Seen red on broken
  copies: a sky friend counted from the ground, a horse that does not rock, a name over the friend's face, the bends and the top bar not
  counted, a friend before its time.
  Found on the way: on the Toy tracks that bend all the time an upright phone sees a friend beside the road for 0.0 to 0.4 s wherever it stands
  (`scripts/probes/stroll.mjs`), so the plane flies over the road there. Helper, first read: the pig's white wings read as clouds (yellow now), the
  butterfly as a bee (round wings now), flags crossed the whale (its stretch keeps away from the wind). Second read: all eight named, small on a
  phone and as stickers.
  Notes: done in v1.46.0. The full sweep (1610 s in five lanes) was clean but for one screen: at 740x360 the counter chip's new words pushed
  Toy Track World's cards together. The chip is slim there now, the audit fills it with its longest count (it only ever saw 0 of 80), and all 8
  sizes swept clean again. The new gate was seen red with the friends taken out (82 and 98 days). Left, look only: the ? boxes can stand in
  front of a friend's feet, and the small dragon sticker is busy.
  Released 2026-12-25 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release
  commit in 1014 s: Rank 50 on day 977 (moon 110, ocean 186, glacier 275, toy 397, cloud 578, jungle 770), no 3D Rank 35 on day 363, the longest
  wait in Toy Track World 27 days and in Cloud Kingdom 36, a friend's frame 3.9 and 4.2 ms (line 16.7), strategy bots +16%, +4%, +1%, +0%. No save,
  speed, prize or price change. Not checked on a real tablet.
- [x] **The same for the Moon, Deep Blue and Glacier Rink,** on the classic road, with the drawings of `src/rare.js`.
  Working on (2026-12-25, v1.47.0): an alien and an astronaut (Ranks 23 and 24), a crab, a dolphin and a seahorse (27 to 29), a seal, a yeti and a
  mammoth (32 to 34), drawn like Earth's and arriving by `rankShare`. On 6 seeds the longest wait falls to 20 or 21 days on the Moon, 19 or 20
  in Deep Blue and 26 or 27 on Glacier Rink.
  Stopped at (2026-12-25, v1.47.0's build): all built, `npm test` and the picture guard green, the release texts in. Seen red on broken copies: a
  friend before its time, the track an upright phone hardly sees one on, a sticker in another color. Found on the way: the sweep's picture of the
  boss tab showed the Best car card (fixed).
  Notes: done in v1.47.0. Swept clean at 8 sizes in 856 s (eight lanes). Helper: nothing stuck or wrong, all named but the seahorse, which read as a
  bird with one boot (one body with a curled tail now, looked at in its two race pictures), and the mammoth's trunk read as a fifth leg (curled up
  now). Left, look only: a lamp post or a sign can stand over a friend, a yeti may read as a purple monster, and on a phone a far friend is small.
  Released 2026-12-25 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release
  commit in 1009 s: Rank 50 on day 977 (moon 110, ocean 185, glacier 277, toy 402, cloud 583, jungle 773), no 3D Rank 35 on day 363. The longest
  waits: Earth 17 days, the Moon 20, Deep Blue 19, Glacier Rink 26, Toy Track World 28, Cloud Kingdom 33, Dino Jungle 32. Strategy bots +16%, +4%,
  +1%, +0%. No save, speed, prize or price change. Not checked on a real tablet.
- [x] **Target:** no wait for something new longer than N days anywhere in the career, N set in the open from the first box's reading and what a
  rank takes there. Read and gated by `npm run career`.
  Notes: ticked with v1.47.0. **N is 50.** The longest wait of the whole career was 90 to 98 days before M9 and is 31 to 45 now (12 seeds for Toy Track
  World and Cloud Kingdom, 6 for the rest). A rank takes 30 to 50 days in the late worlds, and luck moves a friend by up to 20, so a lower line
  would go red by luck. Seen red with v1.46.0's friends taken out: 82 and 98 days.

### M10. A new way to race (v1.48 on, one box per release)
Planned 2026-12-25, after M9's target. The last three releases (v1.45.0 to v1.47.0) were all things to see. The book has 60 stickers and every world has
friends, so the next milestone gives the player something new to do. The last new ways to play were the Stunt Show (v1.28) and the track builder
(v1.31). The track list's tab row is full, so a new way opens from a tab that is there.
- [x] **Look before building.** Write here, in one line each, three ways to race the game does not have, and pick one by three questions: can a child
  tell from one picture what to do, does it work on the classic road and in 3D with the race code there is, and can the bots play it. First
  ideas: a team race (three cars in the player's color against three others, the places add up), a treasure race (find the
  chests on the road before the lap ends), and a last-car-out race (each lap the last car drops out). Say what it pays, measured
  against a normal race's coins a minute, so it is neither the only thing to play nor a waste of time.
  Notes (2026-12-25): the three ways.
  - **Team race:** a picture shows it (blue against red), but the bot teammates decide most of it, and a sum of places is hard to follow.
  - **Treasure race:** easy to see, but it needs a new thing on every road in both engines, and it is close to coins and the Stunt Show.
  - **Last Car Out (picked):** five lines along the race, and at each the last car is out. One picture tells it, both engines run it with the
    cars there are, and the bots play it with no new driving.
  Measured first (`scripts/probes/knock.mjs`, the bot's garages at Ranks 5 to 27): with each track's own rivals the bot won 30 of 30 on nearly every
  open track, so the mode has levels of its own. A level's rivals drive as on a track 0.3 harder than the level below. Three rules were tried:
  easing after a loss (about 1 win in 10 once the level settled), down a level only from 4th (1.3 to 3), and **1st goes up, 2nd stays, 3rd or
  later goes down (2.8 to 4.3)**, which ships. No gift boxes: a loss is short, so a gift at each would pay for losing.
- [x] **The rules, hidden,** in the race code with a node test for each, and the kid bot and the four strategy bots playing it in `npm run career`.
  Working on (2026-12-25, v1.48.0): `src/knock.js` (lines, levels, pay), `knockReward` in `src/rules.js`, save v31, a card on the Boss tab (the
  difficulty buttons are hidden there, and the mode has its own levels), a sign over each line (`src/knock-draw.js`), a paint at the 5th win.
  Two things the probe changed: 3D rivals needed quicker pick-up past level 50, and with their whole speed from GO the bot was out at the first
  line in 1 race of 4, so they build it up over the race.
  Notes: done in v1.48.0, not hidden: rules, screens and bots were ready in one run. `scripts/test-knock.mjs` holds the rules, seen red on ten
  broken copies. Two slipped through at first (the 3D last-car mark, the rivals' build-up), and one new check had been swallowed by its own
  comment, found only because the broken copy stayed green.
- [x] **The mode opens:** a first card made of pictures, its button, its result card, a goal or two and a sticker or a prize, and sweep pictures of each.
  Notes: done in v1.48.0. On the Boss tab of every world from Rank 11 (a free rank, in Earth's long stretch). Two goals and the Blaze paint at the
  5th win. Swept clean at 8 sizes in 895 s (eight lanes). The first full sweep was red with 480 lines from one cause: the new audit step ran a
  result card on a new save that still held a late save's counts, which queued New car! cards over every later screen, and it left its race
  with `goHub`, whose tips stayed too. Helper, two reads: understood the race from the first card both times. Fixed: a win that said "last",
  no word for the last car, a level lost shown in gold, a paint that did not read as one, see-through words. Left, look only: the burst on the
  sign can read as a thing to avoid, the first card does not show that there are several signs, small lines on the card at 740x360.
- [x] **Target:** the kid bot wins it 3 to 7 times in 10 with the car a player has when it opens, it pays within 25% of a normal race's coins a minute,
  and Rank 50 comes within 5% of the day it came on v1.47.0. Read by `npm run career` (`npm run sim` was named too, but the career plays it with
  a real garage at every rank, which the sim has not).
  Notes: ticked with v1.48.0. Ten kid seeds: 3.6 to 3.9 in 10 over the career, 4.8 to 5.3 over the first 40 races, about 90% of a normal race's coins
  a minute, out at the first sign in 0.4 to 1.7%, Rank 50 on days 959 to 967 (977 on v1.47.0). `npm run career` gates the wins, the pay and the
  first sign. Seen red once, on 15 races of its first ranks (7.3 in 10), too few to read, so it reads the first 40 races.
  Released 2026-12-25 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release
  commit in 996 s: Rank 50 on day 967 (moon 109, ocean 184, glacier 274, toy 396, cloud 574, jungle 765), no 3D Rank 35 on day 360, strategy bots
  +16%, +7%, +1%, +1%. Save v31. Not checked on a real tablet. **Watch:** the no-3D career reads its pay at 79% (75 at least); if it goes red, read
  it on six seeds before touching the pay. The first check stopped at the picture guard (the Boss tab lit, on purpose): a change to a screen the
  guard shoots runs `npm run guard` in the step that makes it.
  Found on the way: a rare friend not met yet came by a 1 in 10 chance, and with this mode in the mix one seed waited 30 days before the Moon (28
  at most). The chance is 1 in 5 now: 14 to 20 days on 14 seeds.

### M11. The empty stretch on Earth (v1.49 on, one box per release)
Planned 2026-12-25, after M10's target, from a seeded kid career (seed 3) read day by day. All of Earth's open tracks are open by day 18, the last cup is
won by day 23, and from day 45 to day 108 (Rank 13 to the Moon at Rank 21) what comes is a car on day 52, the fire truck on day 55, a pet on day 61
and Auto Steer levels. Then all eight Moon tracks open within two days (110 and 111). This is where a player is after two months, so it matters more
than another world at the far end.
- [x] **The Coin Truck.** A chase: a truck full of coins drives ahead. Each bump makes coins fly out and it speeds away, and the fifth bump empties it and wins.
  If it reaches the finish line it is gone. From Rank 14, on the Boss tab of every world, with levels of its own like Last Car Out.
  The three questions of M10: one picture tells it (a car bumps a truck, coins fly), it works on both roads with one rival like a boss race, and
  the bots can play it (the kid bot steers at the truck).
  Measured before anything was drawn (`scripts/probes/chase.mjs`, garages at Ranks 14, 20, 27 and 36, 90 chases each). Five rules were tried. With a speed that
  holds, 1 chase in 3 ended with no bump at all. A truck that tires after each dash fixed that. "4 bumps stay on the level" settled where 1 in 10 was
  won, so a win goes up and a loss goes down. On the Moon a fast car sailed over the truck and won 1 in 10, so a truck that was passed comes by in the
  player's own lane. And a dash that was a share of the car's speed left a Rank 36 car no time for five bumps, so it is a set amount. What ships: 5 in
  10 on every world at every rank, 4 or 5 bumps in 9 chases of 10.
  Notes: built for v1.49.0. `test-chase.mjs` seen red on 16 broken copies (the 3D lane slipped through at first). Four career seeds (one with no 3D): caught 5.2 to
  5.6 in 10, 4.5 bumps a chase, 92 to 96% of a normal race's coins a minute, Rank 50 on days 949 to 958 (967 on v1.48.0). The first pay read 72% and
  was raised. The Chocolate paint is at the 15th win (day 66 to 73), not the 5th, which came within a week and put two counts "of 5" on one card.
  Helper, two reads: understood the chase from the first card both times. Fixed: a bare 2/5 read as second of five (the truck stands beside it now),
  a lost card with two counts, nothing about the finish, no coins flying in 3D (`race.fx` sparks are made there and never drawn). Left, look only: BOOSTER! is
  bigger than the count, a lost card's gold headline is close to a win's, the pirate track's skull under the truck.
  The first full sweep was red at 8 sizes with 3 causes: an audit step with the old number of wins, a truck picture a little taller than an emoji, and a
  fourth What's new line that did not fit a short phone. The second was clean. Not checked on a real tablet.
  Released 2026-12-25 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 977 s:
  Rank 50 on day 952 (moon 96, ocean 179, glacier 265, toy 385, cloud 557, jungle 746), no 3D Rank 35 on day 351, strategy bots +16%, +5%, +1%, +0%.
- [x] **The Coin Truck as a car to win.** The truck itself, after some number of wins, with a place of its own (a home track, or a kind it is best at), so
  it is not only for show. Measured with `npm run sim -- best` and the career before it ships.
  Read first (v1.49.0, six kid seeds): the longest wait left from Rank 13 to the Moon runs from about day 76 to day 93. 15 wins come on day 66 to 73, so
  about 24 wins puts the car near day 85, in the middle of it.
  Working on (2026-12-25, v1.50.0): the car `coinTruck` in `src/data.js`, earned by `S.chase.wins` at 24 through `earnCars` (so old saves get it
  on load), a home track picked by the career probe, its own box in paints and with a pet, the count on the chase's card once the paint is won.
  Measured first: six home tracks on 12 kid seeds to day 130 (`scripts/probes/places.mjs`). The truck holds a track for 13 to 14 days at the fewest on a
  Fast or Grippy one (farm, candy, river, lava) and 39 on a Tough one (Crystal Caves, Sunny Hills). Crystal Caves it is. It comes on day 81 to 92.
  Full sweep: its only fault was a new audit step that
  looked for an emoji in a button's text, where it is a picture by then. Helper: "You got it!" over "21 / 24" read as the truck won, and the Garage's
  bare "16 / 24" as nothing to do. Both reworded, and those steps are clean at every size. One more fault, older:
  the truck's drawing was taller than the picture small cars get, so a truck far ahead lost its top coin.
  Released 2026-12-25 and live. Check on the release commit in 982 s: 38 of 38 cars are the best pick at some point on every seed, Rank 50 on day 949 (moon 107,
  ocean 182, glacier 269, toy 387, cloud 558, jungle 748), no 3D Rank 35 on day 357, strategy bots +16%, +5%, +1%, +0%. Caught 5.2 in 10. Not checked on a real
  tablet. Left, look only: a pet on the truck covers part of the truck ahead in 3D.
- [x] **The Moon opens bit by bit.** Eight tracks in two days is a feast after a famine. Read what each Moon track waits for and spread them over
  the ranks the Moon lasts, with no wait past the 50 days and no Rank later by more than 5%.
  Working on (2026-12-25, v1.51.0): a `rank` beside `after` on the four tracks of v1.24 (22, 23, 24 and 25). The chain is no brake: each track waits for one
  win, and the garage that opens the Moon wins them all. Tried on kid seeds 1 to 3 to day 215: the four open on days 119 to 122, 131 to 134, 144 to 147 and 163 to 166
  (all by day 111 before), and Ranks 21 to 27 come 0 to 4% later. Cup, Captain Luna and the Moon Hopper keep their days.
  Notes: done in v1.51.0. The same days on seeds 4 to 6. The track list shows one locked track, so it now shows one a win opens before one that waits for a
  rank (`nextLockedIn`), or Meteor Shower's lock would have hidden the chain. Tests seen red on two broken copies. A track open in a save stays open.
  Full sweep: every screen clean at 8 sizes in 1564 s (eight lanes, alone on the machine). Its 16 reds were pictures only: the new picture step stood before
  King Chomp's and left the game on the Moon. Moved, and clean at 740x360, 360x740 and 1280x800. Helper: not stuck. Not checked on a real tablet.
  Released 2026-12-25 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 968 s: the four
  open on days 118, 130, 144 and 162, the longest wait on the Moon is 19 days, Rank 50 on day 956 (949 on v1.50.0), worlds on days 102, 181, 271, 391, 564 and
  752, no 3D Rank 35 on day 364, strategy bots +16%, +5%, +1%, +0%.
- [x] **Target:** on six kid seeds, from Rank 13 to the Moon no wait for something new is longer than 14 days (v1.49.0 reads 14 to 17, and 16 to 19 without the chase),
  and the Coin Truck is won 3 to 7 times in 10 and pays within 25% of a normal race's coins a minute. Read by `npm run career`.
  Read first (2026-12-25, 12 kid seeds with the truck as a car): the longest wait is 11 to 16 days, and on 9 of 12 it is the last one, from Rank 20 (day 92 to 96) to
  the Moon (day 101 to 109). That wait is the bot's, not the game's: it starts a Lab project only with twice its price saved (`cost <= S.coins * 0.5` in
  `spend`), so it waits for 100,000 coins to buy Moon Tires for 50,000. With only that rule off for the world kits (`KITS`), the Moon opens on day 93 to 97 and
  the longest wait on seeds 1 to 6 is 12, 12, 11, 15, 12 and 13 days by the same count. A child buys the key to a new world the day it can. So: make that
  change in the bot, read what it does to every later world's day (each opens sooner, and the lines were set with the old bot), then look at seed 4's 15
  days from the Chocolate paint (day 66) to the truck (day 81), and add the gate, seen red.
  Notes: ticked with v1.52.0. The bot buys a world's kit the day it can pay for it. That alone, on seeds 1 to 6 played to the end: the Moon on day 93 to 97 (101 to 109
  before), every later world 3 to 30 days sooner, Rank 50 on day 942 to 953 (952 to 960). Ten of 12 seeds were under the line then. Seeds 4 and 7 still read 15 and
  16, around Ranks 17 to 19, where luck sets the days of the dinosaur and the truck. So two pets come with a rank, a panda at 17 and a chick at 19 (a date
  comes from progress, not from a chance). Two price ladders were raced: at 75,000 and 90,000 the bot could not pay when they came and four seeds read 15 or 16,
  at 60,000 and 65,000 all 12 read 7 to 13. The gate is in `scripts/career.mjs` for seeded kid runs, which `npm run bots` plays (seeds 1 to 6). Decision: the check's
  career with no seed only prints it, since luck could take one run past a line this near. Seen red on a copy without the pets (15 and 16 days).
  Full sweep clean at 8 sizes in 1576 s (eight lanes, alone on the machine).
  Helper: every pet named right, also the smallest. Found by looking first: on a short phone the second row was cut, so cards are smaller there. Left, look only: a chick still to come is olive, the Garage does not show the player's own rank beside "Rank 19", a yellow chick before a gold coin in 3D. Not checked on a real tablet.
  Released 2026-12-25 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 972 s: the
  longest wait from Rank 13 to the Moon on kid seeds 1 to 6 is 10, 7, 10, 12, 10 and 8 days, Rank 50 on day 951 (moon 97, ocean 167, glacier 257, toy 373, cloud 541,
  jungle 749), no 3D Rank 35 on day 356, strategy bots +16%, +6%, +2%, +0%. Last Car Out pays 79% in the no-3D career, as before.

### M12. The first hour (v1.53 on, one box per release)
Planned 2026-12-25, after M11's target. The waits from the second week to the last rank are read and gated now, but nothing has ever read the first hour, in minutes. The
rules for every game ask for no more than about 3 minutes there with nothing to do and nothing new to see, and for a newcomer bot. Turbo Dash has neither.
- [x] **A newcomer and a clock.** A bot that steers later than the kid bot, misses Turbo and uses only what is on screen, played from a new save on six seeds. It prints
  the first 60 minutes: each race with its place and length, each new thing with its minute (counted as `newThings` counts, plus each first card and each button
  that opens), and the longest stretch with nothing new. Only the reader and a probe, no change to the game.
  Notes: done 2026-12-25, a tool only, with no release (nothing in `src` changed). `node scripts/first-hour.mjs` (2 s) plays `scripts/career.mjs` with `CAREER_HOUR` and a "new" driver in
  `scripts/racebot.mjs` (sees the road 0.35 s late, a third of the kid's Turbo and power-ups). A minute is a real one: race seconds at the game's pace, and 35 s of cards
  after each race, which is a guess. First cards and first upgrades are not counted yet, and the bot buys as the career's bot does.
  **Read on six seeds:** 36 races in the hour, the first win at minute 4 or 5, 12 to 17 wins, up to 8 losses in a row, Rank 3 at the end. The longest stretch with nothing new is
  13 to 24 minutes on every seed (3 is the rule), always after about minute 26, once Earth's first tracks have opened. Before that the longest is 5 to 12.
- [x] **Fix what it shows.** (First look: which gauge holds Ranks 3 and 4 back after minute 26, turning one thing at a time.) The longest stretch with nothing new.
  Notes: done in v1.53.0. Read first, on six newcomer seeds with one gauge of Racer Rank turned off at a time. Trophies, garage and research move nothing. Wins hold every rank: with
  no wins asked, Rank 3 comes at minute 26 to 31 and not 37 to 58. Cheaper ranks would only move the stretch, so the ranks stay. The fix: a surprise in the
  gift (`src/surprise.js`). After a second race in a row with nothing new, the gift picked holds one of the 9 cheap paints or 5 car stickers besides its coins, and a
  picture card puts it on the car. Save v33 (`gifts`).
  Read on 12 seeds: 3.4 to 3.7 minutes at most (13 to 24 before, on six), the first win at minute 2 to 5. The first try left waits of 5 minutes: a rank or a car that came between two races was counted
  with the next race, so the count is taken before a race too (`surpriseBefore`). First cards and first upgrades are still not counted, so the reading is on the
  strict side. `npm run check` gates it (`scripts/first-hour.mjs`), seen red with the surprise off (12 to 24 minutes). `test-surprise.mjs` seen red on 10 broken copies.
  Decisions: Chrome, Gold and Rainbow are never given, so there is still paint to save up for. From Rank 4 a surprise takes five quiet races, so the last few last. The pick comes from the
  save (races so far), never from `Math.random`, so the seeded careers keep their luck. The painter's sticker tray is full on a phone, so no new stickers were made for it.
  Helper: read the card right at once. It took OK for "yes, put it on", so that button says Later. Left, look only: the flames on the car are small on a phone.
  Full sweep clean at 8 sizes in 1005 s (eight lanes, alone on the machine). Not checked on a real tablet.
  Bots on the change: Rank 50 on day 949 to 954 on six kid seeds, 38 of 38 cars have a place, the wait from Rank 13 to the Moon is 8 to 12 days, strategy bots +17%, +5%, +1%, +0%.
  Released 2026-12-25 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 912 s: the first hour 3.7 minutes at most,
  Rank 50 on day 952 (moon 97, ocean 164, glacier 256, toy 372, cloud 538, jungle 748), no 3D Rank 35 on day 359.
- [x] **Runs of losses.** The newcomer loses up to 8 races in a row on two of 12 seeds (3 to 6 on the others). Read already, turning only the bot's pick: it goes for the hardest open track again and again. Going to a
  track it has won after two losses, or to Easy on the same track, gives 2 to 5 losses in a row on 12 seeds and 0 to 6 more wins. So the way out is there, and the game never shows it. The result card says
  "Make your car faster" with no way there. Show one after the second loss in a row, with a picture and one tap, and gate the streak with a bot that takes it. Keep "winning is earned".
  Notes: done in v1.54.0. `src/ways.js` holds the rule: after the second race in a row without a win, the hardest easier track already won at this level, else the same track one
  level down. On the result card the green Next becomes a green Easier with that track's picture (and the level's, when it is a level down). 🔧 Faster car goes to the Garage when the
  coins cover an upgrade, and the words "Make your car faster" come only with that button.
  Read on 48 newcomer seeds: 4 losses in a row at most with the button, 8 without it (`CAREER_WAYS=0`). The first win comes at minute 5 at the latest, and the longest stretch with nothing new is 3.7 minutes.
  `npm run check` gates 4 on 12 seeds. `test-ways.mjs` seen red on 12 of 13 broken copies (one came from the first try passing a lost track as won, tightened). The 13th changes nothing: past the
  last upgrade the price is not a number. The audit's new steps seen red on four broken copies of the game.
  Decisions: the race from Easier leaves the player's own level as it was. Bosses, cups, Time Trials and the other ways to race have no Easier. No explainer card: the button wears its own picture.
  Helper, first read: the words said a faster car beside a green Easier, and the gray wrench was faint on the dark button. Both fixed and read again as clear. Left, look only: the two gifts
  not picked look tappable, and the picked one nearly touches the buttons.
  Full sweep clean at 8 sizes in 1056 s (eight lanes, alone on the machine). Not checked on a real tablet.
  Released 2026-12-26 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 927 s: the first hour 3.7 minutes and 4 losses in a row
  at most, Rank 50 on day 951 (moon 96, ocean 166, glacier 258, toy 374, cloud 541, jungle 748).
- [x] **The sweep's audit in parts.** Each size's audit took 679 s of its 900 s limit in v1.54.0 (620 before v1.53.0), so a few more steps would time every size out. Split it by its saves
  (`__sweepAll` runs every step on three, one after the other), each part in a page of its own, with the same steps in all and a count that proves none was lost. Seen red on a lost part.
  Notes: done 2026-12-26, a tool only, with no release. Each size is four jobs, one for each save and one for the checks that race, each on a fresh page with a fresh save. The same 715 steps at every size as in one
  go, the slowest part 220 s of a 450 s limit, and the whole sweep 799 s at `--lanes 12` (1056 s at 8 lanes before). 12 lanes use half to two thirds of the processor and leave 3.6 GB of memory: not more.
  Seen red with parts lost. The pictures follow the "now" save on its page: alone on a fresh page the Best car card lay over the track list and the photo step failed. Behind some cards another road shows now.
- [x] **An Easy win that leads nowhere.** Found 2026-12-26 by the walk through a new player's first screens. After Easier and a win on Easy, the result card has no Next, Again stays on Easy, and the
  next track still says "Win 🌳 first!", which the player just did. An Easy win opens no track, and nothing says so.
  Notes: done in v1.54.1. `keyRace` in `src/ways.js`: after such a win the green button goes to the same track on Normal, and a line says which track that opens. The lock on the list shows the track and 🚗
  (`heldByEasy`), and Main Street's sign says "on Normal". "on Normal!" in words spilled out of the lock on six of eight sizes, so it is the picture the Normal button wears.
  The dead end is older than v1.54.0 for a player who picks Easy, but Easier made it one tap away. Test seen red on 17 of 18 broken copies (the last one changes nothing), the audit's steps on three.
  An Easy win still opens nothing ("winning is earned").
  Full sweep clean at 8 sizes in 817 s (12 lanes, 724 steps a size). Released 2026-12-26 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release
  commit in 1156 s: Rank 50 on day 952 (moon 100, ocean 169, glacier 261, toy 375, cloud 541, jungle 748), no 3D Rank 35 on day 360. Not checked on a real tablet.
- [x] **Fresh eyes on the first hour.** Pictures of every screen a new player sees in order, on a tablet and a phone, read by a helper that sees only them. Take the
  picture leftovers that fall on those screens with it (a "Rank 22" lock that says no way to rank up is the first).
  Read 2026-12-26, `scripts/probes/first-screens.mjs <folder> <size>` (a minute a size). Its first two findings were the box above. What is left, in the reader's order, each to be looked at in the game before it is fixed:
  (1) On the first track list the bonus track Downtown has the only gold frame, so it looks like the one to tap, not Sunny Hills. (2) The coin pills there (150, 390) look like prices, as in the Garage.
  (3) Racer Rank for Rank 2 shows "Research ✓ 0 / 0" before the lab opens, and "Trophies 4 / 5" beside one cup in the Trophy Room. (4) A tap on Gifts with none left shows nothing.
  (5) The first race teaches steering, and nothing teaches 🚀 or the lightning button. (6) 💪 stands on the first track before its card has explained it, and the first car is a Fast one. (7) A locked Missions board
  says its rank, a locked Lab opens Racer Rank, and neither says how to rank up. (8) A child who cannot type is held at the name card, since OK stays gray. (9) "Mastery star" is a hard word, and its pop-up lies over the cup.
  Notes: done in v1.55.0. (4) was the probe's fault: it closed the "Come back tomorrow!" card before its picture. (7) A tap on any rank lock opens Racer Rank (`lockTap`, `rankLine`), whose bars and hint are
  buttons to the place that fills them (`FRONT_GO`). That also answers the "Rank 22" leftover. (1) The gold frame is on the track Main Street's sign names, from one rule (`goalTrack` in `src/ways.js`). (2) Prizes have a
  plus. (3) A bar with nothing to fill is not shown. "Trophies" counts medals, goals and bosses while the Trophy Room shows cups: still open, on the polish list. (5) A hand at the first power-up; Turbo had its own hand
  already, which the probe's short race never reached. (6) The kind badges wait for their card. (8) Four racer names to tap, and no keyboard until the box is tapped. (9) A new star is a line on the card.
  Found on the way: on an upright phone the first Main Street had no RACE! on it (the walk had never been taken at 360x740), and the name card's OK lay under the edge at 1024x600.
  Helper, first read: "Rank 7 opens Missions" over "Win 3 more races!" read as three wins away, the ⚡ was lost on the yellow sign, ◀ had no "!" and the rank circle was squashed. All fixed, and read again.
  The audit's six new steps seen red on six broken copies (12 breaks). Not checked on a real tablet, above all the name card, where a real keyboard opens.
  Full sweep clean at 8 sizes in 863 s (12 lanes, 742 steps a size). The first check was red on the picture guard, for the plus on the prizes (accepted: only the prize pills had changed).
  Released 2026-12-26 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 998 s: Rank 50 on day 951 (moon 99, ocean 168, glacier 261,
  toy 376, cloud 542, jungle 751), no 3D Rank 35 on day 361.
- [x] **Target:** on six newcomer seeds (13 to 24 minutes today), no stretch in the first hour longer than 4 minutes of play with nothing new, and a race won within the first 15 minutes. Read by
  `scripts/first-hour.mjs` in `npm run check` (v1.53.0, on 12 seeds). Changed in the open from 3 minutes, which was written before anything was read: a race and its cards take 1.7 to 1.9
  minutes and nothing new can come in the middle of one, so 3 would ask for something new after nearly every race. 4 allows two races, never three.
  Notes: passed at v1.55.0 on 12 seeds: 3.7 minutes at most with nothing new, the first win at minute 5 at the latest, 4 losses in a row at most. M12 done.

### M13. The first week (planned after M12, one box per release)
Planned 2026-12-26. The first hour is read in minutes and the career in days. Nothing reads the visits between them, when a new player decides to come back.
- [x] **Read the first seven visits.** The newcomer bot of `scripts/first-hour.mjs` plays seven visits of 15 minutes on 12 seeds. It prints for each visit what was new, what was bought, the races won and what the player was close to
  when the visit ended. A tool only, no change to the game. Then write the boxes for what it shows, and this milestone's target with its number.
  Notes: done 2026-12-26. `node scripts/first-week.mjs` (4 s), with `CAREER_VISITS` in the career. Two habits of the bot were turned first (`CAREER_GOAL`, `CAREER_MAIN`). It raced Candy Land 190 times for 12 wins and never
  tried Farm Fields on Normal, so half its races are now on the track with the gold frame. And it sat on 3000 coins, because its cheapest upgrade was for a car it did not drive, so its own car comes first now.
  **Read:** visits 1 to 4 have 4 to 14 new things each and 3.7 minutes at most without one. From visit 5 the 14 paints and stickers in the gifts are gone, Rank 5 needs 40 wins and the next car costs 9000 coins: up to 16.6
  minutes with nothing new, and visit 7 has nothing new at all on most seeds, with every setting of the two habits.
- [x] **Funny horns in the gifts.** Ten horns (`MY_HORNS` in `src/horn.js`) as a third kind of surprise, a card to pick one from the Garage, and the race's horn button wears it.
  Notes: done in v1.56.0. From Rank 4, or once no paint or sticker can be given, every third quiet race. Read on 24 seeds: 6.8 minutes at most with nothing new in the first seven visits, and at least 2 new things in each.
  The first try left visits empty at Rank 3: a red car is never given Red paint, so "all gone" never came true. Save v34 (`horns`, `horn`), three fixtures. 13 broken copies seen red by the node tests and the week's gate, and 4
  broken screens by the audit's six new steps. The step for a name wider than its tile was red on its own first run (Spaceship on an upright phone, now UFO).
  Decisions: the button stands beside ✔ Driving, since on the car's stage it lay over the arrow on a phone. No explainer card: the gift's card shows the car honking. The sounds are made in code and nobody has listened to them.
  Helper: a duck alone in the Garage read as a pet, so the button has a little 📯 on it. Left, look only: the horn button is close to the steering arrow in a race, as before.
  The first full sweep was red: five older steps of the gift's card (a rule above now), and the little 📯 lay over the duck on the two short phones (smaller there now).
  Full sweep clean at 8 sizes in 839 s (12 lanes, 760 steps a size). Not checked on a real tablet.
  Released 2026-12-26 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 986 s: the first hour 3.7 minutes at most, the first week 6.8, Rank 50 on
  day 958 (moon 98, ocean 170, glacier 262, toy 379, cloud 545, jungle 753), no 3D Rank 35 on day 356.
- [x] **The second week.** Read already with `node scripts/first-week.mjs 12 14`: the horns are all found by visit 8 or 9, and visits 9 to 14 read about 15 minutes with nothing new again (17 at most), while Rank 4 to Rank 5 (Cups) takes from
  visit 6 to visit 12 or so on wins alone (40). Find what holds it by turning one thing at a time (the wins asked, the price of the Shark Fin, more to find in the gifts), then fix that. More of the same in the gifts is the last choice, not the first.
  Turned already (2026-12-26, 12 seeds, one thing at a time in a copy): 30% fewer wins asked brings Rank 5 at visit 8 and helps visits 9 and 10 (9 and 11 minutes in the middle), then 15 to 16 again from visit 11. The Shark Fin at 5000
  coins moves nothing much. A horn every fifth quiet race makes the horns last to visit 11 but visits 7 to 11 read 10 minutes. So the first weeks lack things to find, not speed. Not read yet: the bot's Cups are
  tied to Rank 5 in `scripts/career.mjs` (a number of its own, not `OPEN_RANK.cups`), so turning that rank in the game moved nothing. Make the bot read the game's number first, then try Cups at Rank 4.
  Notes: done in v1.57.0. The bot reads `OPEN_RANK.cups` now. Cups at Rank 4 filled visits 6 to 8 a little and left 9 to 14 at about 15 minutes, so the ranks stay. The fix is a thing to do and not more in the gifts: a
  treasure chest on legs (`src/treasure.js`) runs down an Earth road ahead of the car from Rank 4, after two quiet races, and driving into it finds one of 24 treasures, a new row in the sticker book.
  Read on 24 seeds: something new in each of the first 14 visits, and 7.0 minutes at most without, but for one seed a hair over the line in visit 9 (two races, a Time Trial and the chest's race, which cannot come sooner).
  The gate's 12 seeds pass. From visit 18 on it reads 11 minutes and more again (12 seeds, 18 visits).
  Turned on the way: treasures bound to their track ran out while others waited on roads nobody picked, so a road with nothing of its own left gives any. Two chests to a horn, so that a horn is there in the gift when a chest gets
  away: with one to one the horns ran out first and a miss read 8.4 minutes. A Time Trial counts as a quiet race now. The chest picks a stretch that ends straight and is seen at least 2.0 s on every Earth track at three sizes.
  `node scripts/probes/chest.mjs` reads the catches: the newcomer 94 in 100, the kid 100.
  Decisions: it changes nothing in the race (no coins, no speed). No picture card before it: the first one says what to do as it comes near, with an arrow over it, like the other things on the road. No save change, the treasures are stickers.
  16 broken copies of the game and its rules, each seen red. The audit found two faults in the book with one more row (the coin counter over its page, OK pushed out), in the minute of `sizes.mjs` before the sweep.
  Helper: the chest and what to do read at once. The "golden" ticket was red (Fair ticket now) and the space goo could not be named (a fallen star now). Left, look only: a "?!" or BOOST! under the found treasure.
  Full sweep clean at 8 sizes in 859 s (12 lanes, 766 steps a size), then those two swapped and the book checked again at every size. Not checked on a real tablet.
  Released 2026-12-26 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 986 s: the first hour 3.7 minutes at most, the first 14 visits 6.9, Rank 50 on
  day 954 (moon 97, ocean 167, glacier 259, toy 375, cloud 541, jungle 750), no 3D Rank 35 on day 359, strategy bots +12%, +4%, +1%, +0%.
- [x] **A track to almost win, at every garage.** `node scripts/probes/newcomer-wall.mjs` (45 s) reads wins in 100 by car, upgrades and track. A Mega Monster at level 2 wins Pirate Port 92 times, Snowy Peaks 5 and
  Autumn Forest 8, and one level more wins both nine times in ten. So a track is all won or all lost, and one upgrade is the whole race. Read what the next track up looks like for each garage (the places too), and whether a
  closer field (rivals that hang back a little more on a first try) gives races lost by a little and not by a lot. Keep "winning is earned" and run every sim gate.
  Notes: done in v1.58.0. A race on the next track up was lost by 1.3 to 3.1 seconds in the middle, and two tracks up by 4 to 6. On Normal a rival far ahead now eases to 86% of its speed (`WAIT_AHEAD`), and the
  next track up is lost by 0.5 to 1.0 s. Turned both ways first (92% and 86%, and 60% in the new test): wins move by a few in 100 at every number, so winning is still earned. Hands-off driving places as before on 21 tracks (1 race of 504 moved, and it was still 3rd at best with Turbo pressed at random).
  `scripts/test-gap.mjs` gates five garages at 1.6 s, and fails if they win more than 3 races in 10 there. Seen red at the old 98%.
  The other half: the player sees it. The result card draws the way to the winner as a small road (`src/gap.js`), and says "So close!" at 1 s or less, not at random.
  The cliff in the box was partly the probe's: a level in it is four purchases. One at a time (`WALL_GARAGES`), Engine alone is the step (Mega Monster on Snowy Peaks 5 in 100, 83 with one Engine more), and Tires or Turbo
  move little. A box of its own below.
  Decisions: every Normal race and not only a first try, so a track does not change under the player after a win. Last Car Out keeps its old numbers, since its levels were tuned with them.
  Helper: the road reads as "how far behind the winner I was". A title that broke as "So / close!" is fixed.
  Found on the way: the first pictures of the card had no Replay button, which every real race has, and it lay over the road at every size. The audit knew. The card is wider now, and on an upright phone the road goes under the button.
  Read on a copy before the sweep: first hour 3.7 minutes at most, first 14 visits 6.9, Rank 50 on day 951 (moon 98, ocean 168, glacier 260, toy 376, cloud 540, jungle 749), no 3D Rank 35 on day 352, strategy bots +17%, +6%, +2%, +1%.
  Full sweep clean at 8 sizes (869 s, 12 lanes, 775 steps a size): four sizes at once, and the four landscape ones again after the check learned to wait for a passing line of text.
  Not checked on a real tablet.
  Released 2026-12-27 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 989 s, after one red picture guard (the Moon's far rivals stand nearer, accepted):
  the first hour 3.7 minutes at most, the first 14 visits 6.9, Rank 50 on day 955 (moon 96, ocean 169, glacier 261, toy 377, cloud 543, jungle 752), no 3D Rank 35 on day 359, strategy bots +17%, +6%, +2%, +1%.
- [x] **Turbo and Tires that a player can feel.** One Engine level takes a car from 5 wins in 100 to 83 on the track it almost wins, one Turbo level from 5 to 5, and one of Tires from 88 to 85. On a Blue Bolt at County Fair Turbo is worth 53 to 70 (newcomer bot, 40 races, `engine turbo tires` in `WALL_GARAGES="monster:222 monster:322
  monster:232 monster:223" node scripts/probes/newcomer-wall.mjs 60 new,kid`). They cost the same coins, so two of the three upgrades look like a trap. Read each one alone on more garages and tracks first (the kid and the good
  bot too, and curvy tracks), then make Tires and Turbo worth a real part of an Engine level, with Engine a little less if it must be. It touches every gate: `sim`, `best`, `career` and the bots.
  Read already (2026-12-27, 40 races each, 24 s): one Engine level beats three of Turbo nearly everywhere (newcomer, Mega Monster on Snowy Peaks 5 in 100, 83 with Engine 3, 23 with Turbo 5). And **three levels of Tires make the newcomer
  win less**: Blue Bolt at County Fair 75 to 48, Shark Fin on Piqua River Run 85 to 33 and on Snowy Peaks 73 to 40. The kid and the good bot read about the same with them. An upgrade that makes a car worse is a fault, so start there. Guess, not turned
  yet: the newcomer steers a third of a second late, so a car that turns harder swings past the middle. Read its time on the grass with Tires 2 and 5 first, and whether that is the bot's steering or what a young player does too.
  Notes: done in v1.59.0. Turned alone, the guess was half right: the grass time hardly moved, but Tires made the steering quicker (`handling`), and with a hand a third of a second late that alone cost 1.5 to 2.5 s a race and
  twice to four times the bumps into trees. The other half (`grip`) was worth about nothing. A level read 4.3% to 4.9% of the race for Engine, 0.7% for Turbo and 0% to -1.5% for Tires (`scripts/probes/upgrades.mjs`).
  Now one table (`UPS` in `src/stats.js`): Tires add speed in turns (4% of a starter car's top speed a level, by how sharp the turn is, in both engines), Turbo fills and lasts more, Engine gives 4.5% and not 6%, and quicker steering is
  0.02 a level and not 0.07. A level is worth 3.2% to 3.6% / 0.7% to 1.4% / 1.1% to 1.5% of a race. Five sets of numbers were raced side by side. More than this for Turbo and Tires made a full garage 6% to 10% faster.
  A car with even upgrades is 1% to 4% faster. One with only Engine was 3.7% slower, so save v35 brings Tires and Turbo of every car from before up to one level under its Engine, and then none of 48 such cars is over 0.5% slower.
  `scripts/test-upgrades.mjs` gates all of it (9 s), seen red on 8 broken copies, and the save test on a ninth. The Best rule counts each track's share of turns (`TRACK_CURVE`): it says 5.4% to 6.7% for five levels of Tires, and races say 5.2% to 6.6%.
  The Best gate went red with the stronger Turbo (93.3% right, 5.3% off at worst): the rule counted Turbo as a straight line, the same on every track. It levels off (`turboShare`), and its worth is measured for a slow car and a
  fast one on each track (`TRACK_TURBO`), since pads, rings and jumps boost a fast car for much of the lap already. On two sets of garages the rule went from 93.7% to 96.9% and from 96.5% to 97.6%.
  Two faults came out of the gates, both fixed in the game and not in the gates. **Moon:** the last badges off by 4% to 5% were cars braked by the Tractor Beam for being too fast (they flew over a gap's ramp and came down in the gap, up to 4
  times a race, about a second each), so a Chomper with Engine 3 was slower than with Engine 2. Such a car keeps its speed now (`overRamp`), and every level more is at least 0.5% faster on Asteroid Alley and Meteor Shower.
  This was the swing of 1.5% to 2% "with where it comes down after each gap" of the Asteroid Alley box below. **Ice:** the bots never earned the Snow Cat (100 drifts), since a car passes a bend sooner now and a third of the drifts
  were lost. The hold is 0.72 s and not 0.8 (`DRIFT`): 250 drifts where v1.58 made 201. Both are in `scripts/test-upgrades.mjs`, seen red on the old rules.
  The Green Machine held its track for 3 days on some seeds (8 in v1.58, 5 needed). At speed 0.16 and not 0.12 it holds it for 58 or more on 12 seeds, and no other car moved (`places.mjs 12 90`).
  The first release check was red on the rival of the week, and hid a third fault: the rival is held under 95% of the player's top speed, that number no longer holds all of a car's speed, and Rosie got no boost at all on some tracks
  (Snowy Peaks with a full Rocket Rex). The limit counts 0.4 of the Tires' speed now (`lapTop`), with a test seen red. The red itself was Raptor Racer on Log Bridge, 23 wins in 100 with the rival and 23 without (0 in v1.58): it slides there. The gate's
  next car up must win half its races without the rival, the same rule today's car has had since v1.40. Changed in the open, green on 3 seeds, and red with the limit taken away and a rival 40% faster.
  Decisions: sparks at the back wheels in a turn show Tires at work, on the classic roads only (the 3D worlds have the speed, no sparks yet). A rare friend's name shows from 52 pieces ahead, not 48, since cars come nearer faster.
  Helper: the first sparks read as scratches and whiskers on a phone, the second as sparks at every size. The sweep's own picture of them showed none, since it is taken 0.7 s later: the race stands still for it now.
  Full sweep clean at 8 sizes in 881 s (12 lanes), then "Boost more" for Turbo and the Garage checked again at every size. Not checked on a real tablet.
  Released 2026-12-27 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 992 s, the second one after a red rival gate: the first hour 3.7 minutes at most, the
  first 14 visits 6.8, Best badges 98.4% right (3.2% off at worst), Rank 50 on day 940 (moon 93, ocean 162, glacier 254, toy 365, cloud 530, jungle 736), no 3D Rank 35 on day 349, strategy bots +10%, +1%, +1%, +0%, 38 of 38 cars.
  Read once and worth a look later: a full Champion X won Moon Launch 3 times in 40 in v1.58 and 40 in 40 now, so full garages reach one track farther. The career's days hardly moved.
- [x] **Target:** on 12 newcomer seeds, something new in every one of the first 14 visits, and 7 minutes at most in a visit with nothing new. The first seven are gated since v1.56.0 (`scripts/first-week.mjs` in `npm run check`).
  7 minutes and not the first hour's 4: it is three races, or two and a Time Trial, which has no gift.
  Notes: passed at v1.57.0 and gated for all 14 visits. The box above it (a track to almost win) was done in v1.58.0.
- [x] **The third week.** From visit 18 on the newcomer reads 11 minutes and more with nothing new again (treasures and horns are found by then, at Rank 5 to 6). Read visits 15 to 28 first, with what Cups, their cars and Lab tier 2
  bring, before anything is made. Then its own target here.
  Notes: done in v1.60.0. **Read** (12 seeds, 28 visits): from visit 18 the middle visit goes 15 to 16 minutes with nothing new, and visits 22 to 26 have nothing at all on most seeds. The bot's habit was turned first: it never saves for the
  20000 coin Rocket Rex. With saving it gets that car and loses more races, and the waits stay at 16 minutes. So the game lacks things there.
  **Hats** (`src/hats.js`): a rival brings a hat to a race or cup race, and finishing ahead of it wins the hat. A thing to do in every race, that needs no win. From Rank 6, after four quiet races, 18 hats. 12, 16, 18 and 20 hats and 3, 4
  and 5 quiet races were read side by side. In races only, cup days had none, so cups count too. After a lost dare a slow rival has the hat: the longest stretch went from 12.7 minutes to 9.2.
  Read with the game's own rules: something new in each of the first 25 visits, 6.8 minutes at most in the first 14 and 9.2 after them. On 24 seeds one visit of one seed reads 11.0 (seed 18, visit 20).
  Decisions: the card shows each time a new hat comes, and not again for a second try. When a pet rides, the pet wears the hat, since its head stands before the roof. In 3D the hat is its 2D drawing on a card that faces the camera. The rival
  of the week shows no target in a race with a hat (the helper saw two cars to chase).
  A fault found by looking at a picture, with every test green: the card before a 3D race stopped the whole game when no 3D race had been driven yet, since `engineFor` came first. The first audit step for it stayed green on the broken copy
  (the step itself had driven a 3D race), and asks now that the engine is the same one under the card. Seen red. 14 broken copies of the rules seen red too.
  Helper: every card and mark read right, the hats named but three guessed (propeller, alien eyes, builder), its two real findings fixed. Left, look only: the hat button in the Garage is small and has no word.
  Full sweep in 934 s (12 lanes, 808 steps a size): seven sizes clean, one overlap at 1000x448 (the lost hat's line), fixed and the result card's steps run again at all 8. Not checked on a real tablet.
  Released 2026-12-27 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 1006 s, green the first time: the first hour 3.7 minutes at most, Best badges 98.4% right (3.2%
  off at worst), Rank 50 on day 944 (moon 92, ocean 161, glacier 253, toy 366, cloud 532, jungle 742), no 3D Rank 35 on day 351, strategy bots +13%, +1%, +1%, +1%.
- [x] **Target:** on 12 newcomer seeds, something new in each of visits 15 to 25, and 10 minutes at most in one with nothing new. 10 and not 7: a hat comes in the race after four quiet ones, and a visit there holds two.
  Notes: passed at v1.60.0 and gated (`scripts/first-week.mjs` in `npm run check`).
- [x] **The fourth week.** From visit 26 on the newcomer reads 15 minutes and more with nothing new again, at Rank 8 to 9, with Big Bruno near. The first rare friend comes at Rank 10. Read visits 26 to 40 first. Two guesses to turn alone: the rare
  friends one or two ranks sooner, and what a kind of thing that does not run out could be (a hat race for a hat already won pays nothing today). More hats is the last choice.
  Read already (2026-12-27, `first-week.mjs 12 40`, 20 s): visits 30 to 40 have 0 new things in the middle and 15 to 16 minutes without one, with Ranks 9 to 12, so it is a stretch of 11 visits and more. A pile of things to find would need 20 or
  more again. Look for something to do each visit that is new by itself.
  Notes: done in v1.61.0. **Read** (12 seeds, 40 visits): both guesses were turned alone on copies, and neither helped. Rare friends two ranks sooner, and a bot that races Hard once its open tracks are won, both still read 15 minutes.
  At Rank 8 the newcomer also wins 11 races of 11, so there was no race left in it.
  **Crazy races** (`src/crazy.js`, the classic engine): after three quiet races, a race on an Earth track already won has a twist. Eight twists alone, then 21 pairs on a road that had all eight, on 15 roads: 435 races. Hats and crazy races take turns while hats are left.
  Its rivals drive at a share of the player's own top speed (`pace`), so it is close: `scripts/probes/twists.mjs` (40 s) read eight speeds, wins in 100 going from 100 to 1. Newcomer 60 to 85 in 100, kid bot 85 to 99. With single twists only, one seed in three still
  had empty visits, since a player with a favorite road had met all eight there: the pairs came from that trace.
  Read with the game's own rules: something new in each of 40 visits, 6.8 minutes at most in the first 14, 9.2 to visit 25 and 12.9 after, on 24 seeds too but for seed 18 visit 20 at 11.0 (known since v1.60).
  The first release check was red on this: with four quiet races the longest wait stood at 13.3 to 14.3 against a line of 14, and the last change to the coins moved the luck to 14.2. Three quiet races, and not a wider line. The cost: a favorite road has had all its crazy races by visit 48, not 53.
  Decisions: Earth only for now. Only on a track won on that level, so a twist opens nothing. Not in cups (three races in a row, so a cup is the longest wait left). Not now starts the normal race and the next one comes later. No prize of its own.
  Treasure chests come first, so an older save with chests to find meets few crazy races until they are found.
  A new audit step looped for 90 seconds and failed: its save still had treasure chests to find, which come first. It is one try on a save with them found now. 15 broken copies seen red. A line that made Hard rivals wait as on Normal moved nothing when it was turned alone, so it was taken out.
  Helper: every card read right the first time. Fixed after it: coins too thin on the road, giants not giant enough, a line that said the title again. The coin road took three reads: its coins kept clear of the normal rows, so it has two weaving rows of bigger coins in their place now, and the third reader named them first. Left, look only: the target over the rival of the week has no words.
  The career moved by 3 days (Rank 50 on day 943 and 945 with them, 946 and 948 without, seeds 1 and 2). Full sweep clean at 8 sizes (12 lanes, 847 steps a size), then the coins changed and the crazy steps run again at every size. Not checked on a real tablet.
  Released 2026-12-27 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 1037 s, after one red week gate: Rank 50 on day 941 (moon 93, ocean 162, glacier 254, toy 367, cloud 531, jungle 739),
  no 3D Rank 35 on day 346, strategy bots +13%, +2%, +0%, +0%. The home play server did not answer at the end of the run, and a run never starts it.
- [x] **Target:** on 12 newcomer seeds, something new in each of visits 26 to 40, and 14 minutes at most in one with nothing new. 14 and not 10: a cup is three races in a row, with no twist and no hat in the middle one's wait.
  Notes: passed at v1.61.0 and gated (`scripts/first-week.mjs` in `npm run check`).
- [x] **Crazy races on the Moon.** (Was "in the other worlds": one box for each world now.) They were on Earth's roads only, and a player past Rank 20 races mostly elsewhere.
  Notes: done in v1.62.0. **Read** (6 seeds, 260 days): 213 to 231 crazy races from Rank 20 on, all on Earth, and none in about 700 races on the Moon. Now 142 to 172 there, 80 to 99 of them never met before on that road.
  Each world names its own twists and pace numbers (`PACES` in `src/crazy.js`). The Moon has giant, tiny, coins, pads, boxes, turbo and Star road of its own, and 14 pairs. Moon jumps are nothing new there, and long flights would miss the next ramps of a Jump road.
  At Earth's pace numbers a Moon crazy race was the plain race (kid bot 94 and 94 in 100), since the Moon's rivals are as fast already. Read at six speeds (`WORLD=moon node scripts/probes/twists.mjs`, 30 s): 95 in 100 at 1.22, 63 at 1.32, 24 at 1.42.
  At 1.28 to 1.30 the kid bot wins 94 in 100 in a Moon car, over all twists. The garages are the career's own at Ranks 20, 22 and 24.
  Decisions: the kid bot is the one tuned for, since Rank 20 is three months in. The Star road is the one met first there. No change to the save.
  9 broken copies: 8 red, and one green (Earth's pairs on the Moon), so the test asks now that every twist met is that world's own, and it is red too. The audit step was seen red on a road with no stars.
  Helper: two halves of the double card read as two roads to pick from (a plus now, first red on white like a first-aid sign, then dark on yellow), and tiny cars on it were specks on a phone (bigger now). Read again: both together.
  Look only, left: the target over the rival of the week has no words, and the farthest tiny cars are still small on a phone.
  Full sweep clean at 8 sizes (12 lanes). Not checked on a real tablet.
  Released 2026-12-27 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 1036 s, green the first time: Rank 50 on day 941 (moon 94, ocean 162, glacier 253, toy 367, cloud 531, jungle 738), no 3D Rank 35 on day 354,
  the first 40 visits as before (12.9 minutes at most), Best badges 98.4% right, strategy bots +13%, +2%, +1%, +1%. The home play server did not answer at the end of the run, and a run never starts it.
- [x] **Crazy races in Deep Blue and Glacier Rink.** The classic engine too, so the work is each world's own twist, card look and pace. Read each world's pace beside its plain race first (a number from another world may do nothing there). Guesses for the own twist:
  bubbles all over the road in Deep Blue, and snowballs on the ice. A new thing on the road keeps clear of vents, currents, whirlpools and snowbanks (`free` in `crazyRoad` does not look for them yet).
  Notes: built as v1.63.0. **Read** (`WORLD=ocean` and `WORLD=glacier` with `scripts/probes/twists.mjs`, the career's own garages at Ranks 26 to 35): at Earth's and at 1.2 the kid bot won 100 in 100 in both worlds. Deep Blue is at 1.27 (92 to 95 in 100, 78 at 1.3), Glacier Rink at 1.34 to 1.37 (86 to 97, 40 at 1.5).
  Deep Blue has giant, coins, pads, tiny, turbo, boxes and Bubble road, and 14 pairs. No Moon jumps and no Jump road there: a car floats half the way already. Glacier Rink has Earth's eight and Snowball road, and 25 pairs. The kid bot wins 94 and 90 in 100 over all of them.
  Snowball road did not react to its number at all (100 in 100 from 1.1 to 1.7). `scripts/probes/balls.mjs` counted why: a rival hits about 17 balls and drives at 52% to 66% of its speed, and a player with Turbo loses nothing. A ball costs a rival 3% there now, not 12%, and a test turns the number up and wants losses.
  Rivals that steer around the balls were tried first and taken out: they hit as many as before.
  Bubble road paid 944 coins with three pearls on each vent (221 on the plain road), so it has one (487). The save kept 900 crazy races at most and there are 1072: it keeps 4000 now, with a test. No new save version.
  The career, 330 days on two seeds: 132 crazy races in Deep Blue and 104 on the ice (none before), 52 to 62 of them never met on that road in each world, and the worlds open on the same days.
  11 broken copies: 10 red the first time, and one green (the 12% ball), which got its own check. `test-crazy.mjs` runs its worlds side by side (51 s before, 15 s now).
  Found by looking: a vent right before the car drew thick white rings over the view (older), a snowball read as a soap bubble (its shade was the sky's own color), then as a face (two spots side by side), and balls lay right behind boost stripes. All fixed, with the last one a check.
  Helper, four reads: no child stuck and no wrong fact. Full sweep clean at 8 sizes (12 lanes, 1009 s). Not checked on a real tablet.
  Released 2026-12-27 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 1076 s, green the first time: Rank 50 on day 943 (moon 94, ocean 161, glacier 253, toy 368, cloud 532, jungle 739), no 3D Rank 35 on day 352,
  the first 40 visits as before (12.9 minutes at most), Best badges 98.4% right, strategy bots +13%, +2%, +1%, +1%. The home play server did not answer at the end of the run, and a run never starts it.
- [x] **Crazy races in Toy Track World.** (Was "in the 3D worlds": one box for each world now.) The 3D engine needs sizes, coins and boxes of its own.
  Notes: built as v1.64.0. Giant, tiny, coins and boxes, and two of its own: Block road (towers of toy blocks, a smash gives 0.7 s of more top speed) and Pillow road (Cloud Kingdom's bounce as pillows, not counted toward the Cloud Puff). 8 pairs, 112 races.
  The road is a copy of the plain one with its own things on it (`crazyToy` in `src/toy/track.js`). No Moon jumps, Jump road or Boost road (a long flight would cross the next loop, and a booster is a whole gateway).
  **Read:** the pace did nothing at first (100 in 100 from 1.0 to 1.3). `scripts/probes/toy-pace.mjs` counted why: a rival was 60 to 140 behind after 12 of the 26 seconds, still speeding up, as in the jungle in v1.43. They speed up 2.5 times as fast in a crazy race.
  Turbo burns 87% of a race at these ranks, so Turbo party and blocks that fill Turbo changed nothing (25.4 s either way). Turbo party is out, and a smash gives speed instead (2 s a race).
  At one pace the first car there lost 9 in 10 where the last one always won. `scripts/probes/toy-even.mjs` finds the pace each garage breaks even at: Booster Tune is worth 0.08 and Turbo time 0.025 a second, Loop Grip and the Wind-Up Motor nothing.
  With those two in the pace (`lift3d`) every garage breaks even at 1.29 to 1.34, on every twist. At 1.265 (Block road 1.42) the kid bot wins 89 in 100, at least 70 in each garage.
  13 broken copies seen red in the end. Two were green at first: a line that did nothing went out (and came back as a clamp on the lane when giants grew, found by its test), and the pace test asks every garage now.
  Helper, three reads: giants read as plain cars twice (2.2 times now, with the player's own car at 0.75), pillows side by side read as an open book (never side by side now), and a giant's target mark floated far over it (on its roof now).
  A giant holds the player up for 0.5 s a race, less than plain rivals do (0.8).
  Full sweep clean at 8 sizes (12 lanes, 1125 s), then the giants changed and the toy steps run again at every size. The four new frame cases read 6.6 to 7.6 ms (line 16.7). The sims and the career ran green on a copy beside the sweep. Not checked on a real tablet.
  Released 2026-12-28 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit green the first time: Rank 50 on day 942 (moon 94, ocean 164, glacier 254, toy 367, cloud 533, jungle 738), no 3D Rank 35 on day 350,
  the first 40 visits as before (12.9 minutes at most), strategy bots +13%, +2%, +1%, +1%. The home play server did not answer at the end of the run, and a run never starts it.
- [x] **Crazy races in Cloud Kingdom.** As in Toy Track World, with a twist of its own. Read the pace beside its plain race first.
  Notes: built as v1.65.0. Giant, tiny, coins and boxes, and two of its own: Balloon road (balloons in rows of three, POP 1, POP 2, ZOOM!) and Rainbow ride (one rainbow over 80% to 84% of the road, weaving wide enough that a car that only holds the middle leaves it). 8 pairs, 56 races.
  The balloons are kept in `T.blocks`, so the tape and the replay know them already. No Pillow road: the sky's own clouds bounce a car (and count toward the Cloud Puff in a crazy race too).
  **Read** (`WORLD=cloud`, the career's own garages at Ranks 40, 42 and 45): the plain race is won 100 in 100, the rivals 80 to 340 behind. The pace moves the wins at once here (100 at 1.24, 73 at 1.28, 21 at 1.32, 3 at 1.4 with giants).
  The Wind-Up, the car a player comes with, won every second race on Cloud Bounce at any number. Counted why: a crazy race was never slower than the track's own rivals, and those are fast in the sky and speed up 2.5 times as fast in a crazy race. The 3D engine goes under that floor now (0.8), and every garage breaks even at 1.28 to 1.34, a sky car with no upgrades too.
  Rainbow Shine is worth 0.05 on a Rainbow ride and the Cloud Puff's zoom about 0.045 everywhere, so both are in the pace (`lift3d`). At 1.257 to 1.262 (balloons 1.375, rainbows 1.27) the kid bot wins 96 in 100, at least 68 on every road.
  17 broken copies seen red. One was green at first (the pace without Rainbow Shine), and got its own check.
  Found by looking: a balloon the car drove past stood between the camera and the car and filled the whole screen (it shrinks away behind the car now, with a check that reads the drawn size). Helper: "Drive onto a cloud", with a balloon in it, lay over a Rainbow ride (a crazy race shows no world tip now), and nothing counted the pops.
  The three new frame cases read 4.3 to 5.9 ms (line 16.7). Not checked on a real tablet.
  Helper, three reads: no child stuck. The card's three balloons read as four, then two, then three. Look only, left: a coin on the rainbow can hide half of the player's car for a moment, and the player's cars on the double card are tiny on a phone.
  Full sweep clean at 8 sizes (12 lanes alone, 1078 s). The first try timed out with the strategy bots beside it: only the four sims or one career run go beside a sweep. The career ran green on a copy (Rank 50 on day 945).
  Released 2026-12-28 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit green the first time: Rank 50 on day 951 (moon 96, ocean 166, glacier 256, toy 370, cloud 537, jungle 747), no 3D Rank 35 on day 350,
  the first 40 visits 12.9 minutes at most, strategy bots +13%, +2%, +1%, +0%.
- [x] **Crazy races in Dino Jungle.** The same: the pace with both ends of its garages (`toy-even.mjs`), and a twist of its own. Vines, mud, log bridges and the herd are on its roads already, so `clear` in `crazyToy` has to keep off mud pools, vines and bridges first (flags 64 and 128, `T.bridges`).
  Notes: built as v1.66.0. Giant, tiny, coins and boxes, and two of its own: Egg road (a hit hatches a baby dinosaur that runs beside the wall for 1.5 s, and the car has more top speed for just as long) and Vine road (4 to 11 vines a lap, each over its own pool, in place of the road's own vines and mud). 8 pairs, 56 races.
  Eggs are kept in `T.blocks`, so the tape and the replay know them. Coins, boxes and eggs keep off mud, swings and log bridges (`clear` in `crazyToy`). An egg hops over a rival, since only the player hatches them.
  **Read** (`WORLD=jungle`, the career's own Lab at Ranks 45 and 47): the pace moves the wins at once here (100 in 100 at 1.2, 80 at 1.3, 6 at 1.4 with giants), since jungle rivals speed up twice as fast already.
  `toy-even.mjs` with 13 garages: even at 1.27 in the Wind-Up and at 1.40 in a full Jungle Jeep. It follows the home bonus (0.6 of it), and on a Vine road Mud Flaps and the Jeep's love of mud too, so all three are in the pace (`lift3d`). After it: 1.25 to 1.31, eggs 1.40 to 1.48, vines 1.26 to 1.35.
  A caught vine was worth nothing at first: a player who steered to them was 0.3 s ahead of one who missed them all, since Mud Flaps take most of the pool away. A swing on a Vine road gives 1.2 s of more top speed now.
  At 1.2 to 1.225 (eggs 1.32) the kid bot wins 97 in 100, at least 70 in every garage.
  19 broken copies seen red but one: a rule that kept a vine's trees off the road never fired on 84 layouts, so it went, and its test stayed.
  Helper: "Hatch baby dinos to go faster" did not say how, with whole eggs in the picture. It says "Drive into the eggs" now, and the card shows a baby in a broken egg. A baby ran in front of the next egg (it takes the other side now, with a check).
  The three new frame cases read 5.0 to 7.2 ms (line 16.7). Helper, two reads: no child stuck. Look only, left: see the polish list.
  Full sweep clean at 8 sizes (12 lanes, 1103 s). The career ran green on a copy beside it (Rank 50 on day 946). Not checked on a real tablet.
  Released 2026-12-28 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 1094 s, green the first time: Rank 50 on day 944 (moon 95, ocean 164, glacier 253, toy 365, cloud 532, jungle 740), no 3D Rank 35 on day 353,
  the first 40 visits 12.9 minutes at most, strategy bots +13%, +2%, +1%, +1%. The home play server did not answer at the end of the run, and a run never starts it.
- [x] **The seventh week.** From visit 48 on some newcomer seeds have visits with nothing new again (12 seeds, 60 visits, read 2026-12-27): their favorite road has had all 29 of its crazy races. Turn one thing alone first: the bot goes to Space Road for half its races, which
  may be its own habit and not a child's. Then read what a crazy race there could still offer.
  Notes: done 2026-12-28, tools only, no release. It was the bot's habit. With every open road won, one line of `pickRace` in `scripts/career.mjs` raced the last road every second time, so Space Road had its 29 crazy races by visit 48.
  Turned alone on a copy (12 seeds, 75 visits): 26 empty visits from 47 to 60 the old way and 64 to visit 75, none when any won road is picked. A newcomer who has won everything open picks any of it now. `CAREER_FARM=1` plays the old way.
  The gate reads 60 visits now, not 40 (`scripts/first-week.mjs`): something new in every one on 12 and on 24 seeds, and red with the old habit.
  **One line changed in the open:** a visit may run over its line of minutes in 1 of 200, by 2 minutes at most, and the last line names each one. On 24 seeds the old bot broke the line once in 40 visits too (11.0 minutes against 10), and the new one twice in 60 (11.0 against 10, 14.4 against 14),
  where a race for a hat was lost. 12 seeds had only been lucky. A visit with nothing new is still red every time.
  Left open: a real child who does race one road every second time still runs out there. That is the first box of M14.

### M14. The favorite road, and the months after (planned after M13, one box per release)
A crazy race in every world fills the first 60 visits. Two stretches nothing has read yet: a child who loves one road, and the visits from 61 on, where the bot moves to the Moon and past it.
- [x] **A favorite road.** Some children race one road again and again. Read it first (`CAREER_FARM=1`, 12 seeds, 75 visits): what the last new thing on that road was, and how many races it had by then. Guesses, none turned yet: a crazy race on another road after the favorite had all of its own
  (the card names the road and shows it, and Not now keeps the favorite), or a mark on the road for every twist met, so a full set is a prize of its own. Never take the favorite away.
  Notes: built as v1.67.0. **Read** (`CAREER_FARM=1`, 12 seeds, 75 visits): the last new thing on the favorite (Space Road, all 29 twists) came in visit 46 to 57, after 162 to 225 races there, and 3 to 8 visits after it had nothing new on every seed.
  Three twists at once (`TRIPLES` in `src/crazy.js`) keep the child on the road: 22 on every Earth road, 8 on the Moon and in Deep Blue, 27 on Glacier Rink, none in the 3D worlds (each pair there is a size and a road already). They come once a road had every pair.
  With them the last new thing there comes in visit 65 to 75, after 250 to 302 races, and no visit before 65 is empty on 24 seeds. The same bot is gated at 60 visits now ("favorite road" in `npm run check`), and it was red without them.
  A child who races one road 9 times in 10 (`CAREER_FAV=farm:0.9`, new) has something new in each visit to 46, after about 390 races there. After that about half of the visits have none. That is a box of its own below.
  Another road offered in place of the favorite was not tried: it takes the favorite away, and a child who wants it would tap Not now.
  **Pace** (`THREE=1` with `twists.mjs`): added up from the three, and a pair with a number of its own keeps it. The newcomer wins 72 to 93 in 100 on Earth (100 in the plain race), the kid bot 85 to 98 in the other worlds. Turned up by 0.12 the wins fall by more than 25, so the number does something.
  No change to the save's shape: 1992 crazy races fit in its 4000, with a test.
  9 broken copies, all red the first time. Helper, three reads: the flying car read as a tiny car behind the giants (higher now, with a dashed trail from the road, and the giants lower), and "boosts" beside "Turbo" read as one thing ("fast stripes" now).
  Look only, left: giants on the card can read as cars that are nearer, and the planets and saucers beside Space Road clutter the far road (older).
  Full sweep clean at 8 sizes (12 lanes, 1105 s), then the card's flying car changed and the crazy steps run again at every size. Not checked on a real tablet.
  Released 2026-12-28 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 1167 s, green the first time: Rank 50 on day 936 (moon 93, ocean 162, glacier 250, toy 363, cloud 526, jungle 733), no 3D Rank 35 on day 351,
  the first 120 visits 14.4 minutes at most, the favorite road's 60 visits 12.9, Best badges 98.4% right, strategy bots +13%, +3%, +1%, +0%. The home play server did not answer at the end of the run, and a run never starts it.
- [x] **Read visits 61 to 180.** The same newcomer (`first-week.mjs 12 180`), through the Moon and into Deep Blue. Which visits have nothing new, and what the bot was saving for. Turn the bot's own habits first (this box's lesson came four times). Write fix boxes from it.
  Notes: done 2026-12-28, no change to the game. 12 seeds, 180 visits (72 s): something new in every visit, 14.5 minutes at most without (3 of 2160 visits over their line, 10 may be). v1.66.0 was the same to visit 120, so the crazy races in every world did it and not the threes. No fix box came out of it.
- [x] **A polish release.** The leftovers under "Picture leftovers" hold 18 lists. Judge them as one list with fresh eyes: take the five a child would notice most, and drop the ones that later releases fixed.
  Notes: built as v1.68.0. A helper ranked 46 pictures as one list. Taken: Home brighter than Again after a lost race, the panda that read as a skull on Racer Rank, the mystery car's four upgrade cards nobody can buy, "BOING!" over "A FLYING PIG!", and the line across Main Street's sky.
  Small ones with them: the gear, the Bank's red mark, padlocks on cars the coins cover, a star on rank locks, a level that went down, and the glass wall across the 3D roads (read by helpers since v1.29.0).
  The glass wall's cause was guessed wrong first: softer joints changed nothing. With the floor alone in one color from piece to piece it was gone, in every toy, sky and jungle frame.
  The way to each car (`carWay` in `src/ways.js`): cup, boss, special car, School, building, shut world, or coins, with a test over every car at 14 ranks, and 8 audit steps that tap the button and the card and look where they land.
  Decision: a car the player does not have has no Upgrades and Paint tabs. Nothing under them could be used, and two reads took the car's price for an upgrade's. The Garage's own paint list went out with them (the painter has it since v1.35.0).
  Helper, reads two to four: "Fire Station, Rank 15" on the button named a place that is shut, "137 / 500" named nothing to do, and a gray price did nothing. The buttons name what the tap does now (Rank up, Get rings, Win coins).
  6 broken copies, all red. The street's and the toy road's reference pictures changed on purpose. Look only, left: see the list below.
  Full sweep at 8 sizes (12 lanes, 1200 s): two audit steps still asked for the old words and an old state, fixed and run again at all 8 sizes, and the 3D photo check failed once at 800x1280 and ran green twice after (its race drives by the wall clock). The car list and the 44 3D race frames were shot again after the last two edits, all clean. No change to speed, prizes, prices or the save. Not checked on a real tablet.
  Released 2026-12-28 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 1120 s, green the first time: Rank 50 on day 944 (moon 94, ocean 162, glacier 254, toy 367, cloud 533, jungle 743), no 3D Rank 35 on day 349,
  strategy bots +13%, +3%, +1%, +0%. The home play server did not answer at the end of the run, and a run never starts it.
- [x] **One road and nothing else.** From v1.67.0's reading: a child who races one road 9 times in 10 has met all 51 of its crazy races after about 390 races, and about half of the visits after that have nothing new (`CAREER_FAV=farm:0.9`). Read first what such a child still gets there (treasure, hats, ranks).
  Read 2026-12-28 (3 seeds, 75 visits): the first empty visit is 48 to 53, then 14 to 18 of the next 25 are empty. What still comes there is hats, gifts and ranks. Rank stands at 14 to 16, held by Research (51 / 54 for ten visits), with 10000 to 26000 coins in the bank and every open track won.
  Turn the bot's own habit first: it saves for a car of 40000 while Research waits. A guess, not turned yet: a prize for a full set, shown on the road's own card on the track list. Also read a favorite in a 3D world, whose roads have 14 crazy races and no threes. Low: few children race one road 400 times.
  Working on (v1.69.0): dress-up races. The favorite road wears the look of another Earth road the player has raced (`LOOKS` in `src/crazy.js`, theme only, the same bends, coins and ramps). 14 or so on every Earth road, in turns with the pairs,
  and each with the 8 single twists after the threes. So most children see one, and the one-road child has more than 100 left.
  Notes: built as v1.69.0. **Read** (`CAREER_FAV=farm:0.9`): the first empty visit came at 48 to 53, and comes at 108 now (6 seeds, 120 visits). On 12 seeds, 90 visits, 1 visit is empty (three cups in one visit, the bot's luck), and 186 on 6 seeds were without the looks.
  Gated as "one road" in `npm run check`, 90 visits, where 1 visit in 200 may be empty and the last line names it. The favorite road's gate (60 visits) and the newcomer's (120) stay green.
  135 more races on each of the 16 Earth roads: 15 looks, then each with 8 twists. A look takes the theme only, so bends, coins, ramps, rivals and speed are the plain road's, and there was no pace to tune (`scripts/probes/looks.mjs`).
  Decisions: only looks of roads the player has raced, so none gives a road away. No rain on a dress-up race. No stickers of the other road (its player has them). Earth only: the other worlds have one or two themes each.
  The first order gave one look eight times in a row, found by reading the bot's list of races. Each next one has another look and another twist now, with a test. The save keeps 6000 crazy races (4152 there are).
  13 broken copies, all red. Helper, one read: no child stuck. "Crystal trip" could pass for space and is "Crystal cave" now. Look only, left: lollipops in Candy Land look like the target mark.
  Full sweep clean at 8 sizes (12 lanes, 1159 s). No change to speed, prizes, prices or the save's shape. Not checked on a real tablet.
  Released 2026-12-28 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 1196 s, green the first time: Rank 50 on day 947 (moon 94, ocean 164, glacier 255, toy 369, cloud 534, jungle 741), no 3D Rank 35 on day 351,
  strategy bots +13%, +2%, +1%, +0%. The home play server did not answer at the end of the run, and a run never starts it.
- [x] **Target:** on 12 newcomer seeds, something new in each of visits 61 to 120, by the same line as visits 26 to 60. If the reading shows the new things run out first, the number moves in the open.
  Notes: passed at v1.67.0 and gated: `first-week.mjs` in `npm run check` reads 120 visits now, not 60.

### M15. Favorites everywhere, and the first year (planned after M14, one box per release)
A regular newcomer finds something new in every visit to 330 (2 seeds, read 2026-12-28, 13.3 minutes at most without). The child with one favorite road does too on Earth, to visit 108. Off Earth that child does not.
- [x] **A favorite road on the Moon, in Deep Blue and on Glacier Rink.** Read 2026-12-28 (`CAREER_FAV=crater:0.9 node scripts/first-week.mjs 2 260`): empty visits from 145 on, 190 in all on 2 seeds. A Moon road has 23 crazy races and an Earth road has 186.
  A guess, not turned yet: Earth's looks on those roads too (Crater Hop in Candy Land, with the Moon's own jumps), since a look is only the theme. Look first at what hangs on the theme there: gaps and craters, water, ice, headlights, and the names on the cards.
  Working on (v1.70.0): Earth's looks on Moon, Deep Blue and Glacier Rink roads (`DRESSED` in `src/crazy.js`), each with that world's own twists. Physics, gaps, currents and snowbanks stay the road's own. No tunnels from the look off Earth.
  Notes: built as v1.70.0. **Read** (`CAREER_FAV=crater:0.9`, 4 seeds, 260 visits): the road is won at visit 129 to 132, the first empty visits come at 144 to 147, and about 57 visits a seed are red.
  Looks alone and with one twist moved the first empty visit to 198, 69 visits after the win, short of the target's 90. A look with a pair of twists (`LOOK_THREES`, the Moon and Deep Blue only, which have 14 pairs) closed it: nothing empty to visit 240 on 6 seeds.
  Deep Blue (2 seeds, 330 visits) and Dark Side Dash (2 seeds, 260 visits) have no empty visit either, and Glacier Rink had none to visit 400 with looks and one twist, so it has no pairs. Kelp Forest had one stretch of 16.0 minutes in visit 287.
  Decisions: gaps, rings, currents, vents, ice and snowbanks are the road's own. A look brings no tunnel off Earth: it moved Ice Bridge's bridges, and a Moon jump would go through the roof. No space look on the Moon and no snow look on Glacier Rink. The sea's muffled sound is off in a look.
  The save keeps 12000 crazy races (10808 there are, 285 KB if a player ever met them all). No pace to tune: a look has the pace of its twists.
  6 broken copies: 5 red at once, and the card's one was green (the kelp and craters lay over the look) until its check was written. Helper, one read: nothing a child is stuck on. Look only, left: far snowballs in the lava look read as ghosts.
  Polish: ⏸ is 68 px on tablets, not 48, with a line in the audit. This box said 23 crazy races on a Moon road. There were 29, and there are 359 now (381 in Deep Blue).
  Full sweep clean at 8 sizes (12 lanes, 1149 s). No change to speed, prizes, prices or the save's shape. Not checked on a real tablet.
  Released 2026-12-29 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit in 1206 s: Rank 50 on day 943 (moon 95, ocean 164, glacier 254, toy 369, cloud 534, jungle 740), no 3D Rank 35 on day 352, strategy bots +13%, +2%, +0%, +0%.
  **Found after the release:** the four visit gates (first week, favorite road, one road, one Moon road) ran in that check with two of their rules off, no empty visit and not too many long waits. A `//` comment written into the middle of a line switched them off.
  What the check printed was inside both rules on all four, and all four ran green again with the rules on, so the release holds. The home play server did not answer at the end of the run, and a run never starts it.
- [x] **A favorite road in the 3D worlds.** Each has 14 crazy races and no threes. The 3D worlds draw no theme from `THEMES`, so a look there is another floor, sky and time of day. Read first when such a child runs out (`CAREER_FAV=kitchen:0.9`, from the visit that world opens).
  Read 2026-12-29 (`CAREER_FAV=kitchen:0.9 node scripts/first-week.mjs 2 620`, 150 s): Cookie Jar Dash is won at visit 528 and 529, the first empty visits come at 535 and 536, and 140 visits are empty on 2 seeds in the 92 after the win. The child saves for a Toy Racer of 400000 there, with 210000 to 290000 in the bank, and Research at 160 / 164.
  Turn that saving first (the bot's own habit), then the looks. A gate for it needs a start near visit 528, or it plays 500 visits to read 90.
  Working on (v1.71.0): Earth's looks in the three 3D worlds too (`DRESSED` and `PAIRED` in `src/crazy.js`). The road, its loops and its clouds stay. In place of the playroom, the sky or the jungle stands the look's own land (`src/toy/dress.js`):
  its sky and hills on a round wall, its grass, and Earth's own roadside drawings as standing cutouts beside the road.
  Notes: built as v1.71.0. **Read** (`CAREER_FAV=kitchen:0.9`, 2 seeds, 700 visits): the road is won at visit 517 to 529, and the first empty visit comes 106 to 111 visits after it, not 7. The bot's saving was turned first (`CAREER_LAB_SHARE=1`): the empty visits started at 524 all the same, so it was not that.
  Gated as "one Toy road" in `npm run check`: 6 seeds, 105 visits from a save of the bot's own at visit 512 (`CAREER_SNAP=v512:<file>`, `WEEK_START=<file>`), 88 or 89 of them after the win, none empty, 11.7 minutes at most without. It takes under a minute alone and 157 s beside the check's other steps. The same gate without the looks reads 398 empty visits.
  240 more races on each of the 16 roads (16 looks, each with 6 twists and 8 pairs). No pace to tune: a look has the pace of its twists. The save keeps 16000 crazy races (14648 there are).
  Decisions: the road keeps its own color, so it stays the favorite one, on the card too. A bright look on Bedtime Dash or Volcano Night is by day, and the five dark looks have headlights.
  Broken copies, all red: no looks (the gate), cutouts close to the road and hiding it (`scripts/test-dress.mjs`, new), the land not built (the audit), the old limit of the save. The card of a look with a pair stopped with an error on 3D twists, found by the card test before any picture.
  Drawing: 5.5 ms a frame in the frame gate beside 6.0 in the playroom (3 new cases). Helper, one read: nothing a child is stuck on. Fixed from it: vines too faint on the card, and things at the bends so close that they were cut off. Look only, left: lollipops look like targets (older).
  The other two worlds, read from the same save (2 seeds each): Rainbow Bridge opens at visit 749 and its first empty visit is 851, and Vine Swing opens at 1014 to 1016 and its first is 1109 to 1113. Both are past the 90 visits of the Moon's target.
  Helper, second read on the swept frames: the vines are seen, nothing new to fix. Full sweep clean at 8 sizes (12 lanes, 1196 s). No change to speed, prizes, prices or the save's shape. Not checked on a real tablet.
  Released 2026-12-29 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit, green the first time: Rank 50 on day 944 (moon 95, ocean 165, glacier 256, toy 369, cloud 533, jungle 741), no 3D Rank 35 on day 348,
  strategy bots +13%, +2%, +0%, +0%. The home play server did not answer at the end of the run, and a run never starts it.
- [x] **Boss cards** from the picture leftovers: one big scene and one prize, and a car on Last Car Out's card. The worst line of that list.
  Working on (v1.72.0): `src/boss-scene.js` paints one scene for each card on the Boss tab (the boss over the horizon with his car, the last car bursting, a bump of the Coin Truck) on the road it is raced on. Under it the name and one row for the prize. Crowns still to win are dark, in place of the Round pill.
  Notes: built as v1.72.0. The land of a crazy race's card is a function of its own now (`drawLand` in `src/crazy.js`), and 744 crazy cards were compared stroke for stroke with the ones before, all the same.
  Decisions: one row under the name. Boss: the car, then the paint, then coins. The two modes: the wins toward a paint or the truck, then coins. The road's picture went out, since the scene is that road. The rival's and the counter's chips are flat (the second line of the leftovers), and the counter hides on the Boss tab.
  **Found on the way:** on an upright phone the first boss lay 254 px above the top of the list, where no scroll reaches (a centered list that is longer than its box). It was so before this release, and no check had read it: a card out of reach is not cut off, covered or off the screen's edge. The audit asks for it now, on the Boss tab.
  Broken copies: 5 of the node test, all red. Of 5 in the audit, one stayed green (a prize too long for its card): no step had ever shown "Win this paint!". And "every world" had read Earth seven times, seen only in the pictures. Both steps say what they read now, and were seen red after.
  Helper, four reads: the upright list, a coin prize that read as a price (it has a plus now), and a red "Level 15" that read as the level a child needs, named in both reads. "You are level 15" beside "You are level 25" was a new wrong fact in a third read, so it is "Your level 15" in green. Look only, left: a locked card's rank is under the fold on an upright phone, and "Rank" stands with no word on how to get it.
  Full sweep clean at 8 sizes (12 lanes, 1261 s). Its pictures showed the tab opening where it was last scrolled, 528 px past the boss (the rule of v1.43.0). It opens at the boss now, with a check seen red, and the tab's 8 steps ran again at every size. No change to speed, prizes, prices or the save's shape. Not checked on a real tablet or phone.
  Released 2026-12-29 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). The first check stopped at the picture guard (the flat chip, changed on purpose), and the check on the release commit was green in 1276 s: Rank 50 on day 947 (moon 91, ocean 162, glacier 253, toy 367, cloud 530, jungle 741),
  no 3D Rank 35 on day 350, strategy bots +13%, +2%, +0%, +0%. The home play server did not answer at the end of the run, and a run never starts it.
- [x] **Read visits 181 to 400** on 12 seeds, as a gate only if it stays near a minute. Write fix boxes from it.
  Notes: done 2026-12-29, no change to the game. 2 of the 2640 visits had nothing new (seed 4 in visit 364, seed 1 in visit 365), and no more long waits than the line allows. Both came the day after the Snow Cat opened 5 to 7 roads at once, and were spent winning those roads for the first time, which the reader does not count as new. So no fix box.
  Not a gate: it takes 3 minutes by itself, and the release check has five readers of visits already.
- [x] **Target:** a child with one favorite road on the Moon has something new in 199 of 200 visits for the first 90 visits after winning it, by the "one road" gate's line.
  Notes: passed at v1.70.0 and gated as "one Moon road" in `npm run check` (6 seeds, 230 visits, 99 to 102 of them after the win, none empty). The allowance counts only the visits after the win, and a seed read for fewer than 85 is red.

### M16. More from the bosses (planned after M15, one box per release)
A boss has four rounds, and after the fourth crown nothing about him is new again. Last Car Out and the Coin Truck change their level and their road only. The crazy races gave every road months of new things, and these three have none of them.
- [x] **Every list can be reached to both its ends.** The first boss was out of reach on an upright phone for as long as the list was centered. One audit rule for every screen: each list that scrolls shows its first item whole at its start and its last one at its end, at all 8 sizes, seen red on the old Boss tab. Small: it goes with the next box's release.
  Notes: done with v1.73.0. The audit measures each thing in a scrolling box from the box's own start, on every screen, so nothing had to scroll. The end was checked already (CAN'T SCROLL TO).
- [x] **Crazy bosses.** After the fourth crown a boss comes back with a twist of the crazy races (a giant boss, a moon night, all the boost stripes), another one each time, and his card shows it. Read first with the bot how often a child goes back to a boss at all, and what he pays then.
  The pace comes from `npm run sim -- boss` with each twist, on the first garage that meets it and the last one. A mark for each twist beaten, so there is something to fill.
  Working on (v1.73.0): the next twist of a boss follows his fourth crown (`src/boss-crazy.js`, wins kept in the save as `bossCrazy`), his speed is a share of the player's own top speed as in a crazy race,
  his card and his intro show the twist on his own road, and a row of marks fills up. Order: read the career, the pace, the rules and tests, the pictures, the audit.
  Notes: built as v1.73.0. **Read** (career, 4 seeds): the bot wins the fourth crown 3 to 28 days after it first beats a boss, and never went back after it, since its own rule stopped there. So how often a child goes back cannot be read from it. A win paid 1000 coins, where a won race pays 1050 on Space Road and 3390 on Volcano Night.
  49 twists: Bruno 8, Luna 7, Kraken 7, Fang 9, and 6 in each 3D world. The first win of each pays 3000, then 1000. The wins against crazy bosses have their own number in the save (v38), so an old save with 23 wins has every twist still to win. The pairs and threes are not used yet, if a child runs out.
  **Pace:** a share of the player's own top speed (`BOSS_PACE`). At 0.9 to 1.2 every boss lost every race, and at 1.4 Fang still did: on the classic roads he sped up at a fixed rate and was not at his speed in time (the trap of v1.63.0). His pickup follows the car's now, and a longer Turbo counts (`tankLift`).
  Gate: `scripts/crazyboss.mjs` in `npm run check` (31 s alone, one process per boss): 61 to 87 wins in 100 on the garage that meets him, 37 at least with another car of that day, 53 at least with the last garage, which wins up to 100 in the 3D worlds.
  Career with them: 46 of 49 won, Rank 50 on day 947 as before. Broken copies, all red: always the same twist, a plain boss's speed, a pace too low, a save that keeps broken counts, and the old centered Boss tab (found by the new rule for every list alone).
  Helper, two reads: the marks said nothing (a gold ring shows the one this race can win), "Steer around them" named nothing, and the crowns hid the face on a phone. All three fixed and read again, nothing a child is stuck on. Look only, left: Queen Nimbus is a cloud with no face, and the card after a win does not show which boss it was.
  Polish: the paint to win on Last Car Out and the Coin Truck is the player's own car in that paint. Full sweep clean at 8 sizes (12 lanes, 1243 s) but for one check that gave a frame 0.3 s beside eleven other browsers. It waits for the frame now, was seen red on a broken copy, and ran again at every size. No speed, prize or price of anything else changed. Not checked on a real tablet or phone.
  Released 2026-12-29 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit, green the first time in 1241 s: Rank 50 on day 936 (moon 92, ocean 161, glacier 250, toy 363, cloud 528, jungle 734),
  no 3D Rank 35 on day 348, strategy bots +13%, +1%, +0%, +0%. The home play server did not answer at the end of the run, and a run never starts it.
- [x] **Crazy Last Car Out.** The same for the two modes with levels, if the boxes above show that a child notices it. Look first at which twists break the lines or the truck (tiny cars and the truck's bumps, jumps at a line).
  Working on (v1.74.0): `src/mode-crazy.js`, the twists of the crazy races in 💥 Last Car Out and 🚚 the Coin Truck, once each mode has given all its prizes (5 wins, and 24). The next twist comes after each win, counted for each world on its own, and a loss keeps it.
  The level stays what makes a race close. Each twist moves the level's number by what it is worth (read by a probe), not the pace of a crazy race. Order: the rule in both engines, the probe, the rules and tests, the career bot, the cards, the audit, the pictures.
  Notes: built as v1.74.0. **Read first** (`scripts/probes/mode-levels.mjs`): the bot goes up and down the levels with each twist, on two garages in each world. No twist breaks the lines or the truck. 85 of 98 are worth less than about a level, since the level settles where the race is close anyway.
  13 have a number (`EASE`): eggs, balloons, vines, rainbows and blocks are worth 3 to 9 levels, long Moon jumps against the truck 4 to 7 the other way (the car sails over it). With the number the same level is as close with a twist as without.
  Decisions: no pace of a crazy race here, the level says it all. The twists start after a mode's last prize (5 wins, and 24), and each world counts its own. No extra coins for a first win, since the modes pay by level already. A giant truck is hit as wide as it is drawn. Save v39 (`crazy` in `knock` and `chase`), with a fixture.
  Gate: `scripts/modecrazy.mjs` in `npm run check` (47 s alone): every twist is won 10 to 80 times in 100 on the level the bot holds with plain races, and within 25 in 100 of those. The farthest read 22.
  Career with them (4 seeds): 49 of 49 won in Last Car Out and 41 to 49 with the truck, won 3.5 and 5.2 in 10, coins a minute 92% and 96% of a normal race's, all as before. How often a child goes back to them cannot be read from the bot, which races each mode by a fixed chance.
  Broken copies, all red: always the same twist, a crazy race's pace, an unscaled truck, twists too early, a save that keeps junk, no numbers for the jungle, no card before the race, no ring, a prize with no Coin Boost. The pace one was green at first: at a high level the rivals were faster than that pace already, so the test races a low one.
  Helper, one read of 14 screens: the card said "Win 4430" and the win paid 6645, since the cards left out the Coin Boost of the Lab. It was so on the track list too, since the Coin Boost came. One function says it now (`trackPrize`, `modePrize`), read by a node test and the audit. And "Shrinking down to toy size" lay over a card of the dinosaur road.
  Not taken: the helper missed the rules of the two modes on the card. A child who sees it has won 5 or 24 of them.
  Polish: a power-up box says what it gave, not "?!" (from the leftovers). The picture guard showed the longer word lying under the power's own, so it leaves when the power is used, and the replay test caught that the tape did not know (`Tape.drop`). Both came after the sweep: a race's words only, no screen changed.
  Released 2026-12-30 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). The first check stopped at the picture guard (the word and the coins, changed on purpose). The check on the release commit was green in 1265 s: Rank 50 on day 941 (moon 93, ocean 161, glacier 252, toy 363, cloud 529, jungle 736),
  no 3D Rank 35 on day 351, strategy bots +13%, +3%, +1%, +0%. The home play server did not answer at the end of the run, and a run never starts it. Full sweep clean at 8 sizes (12 lanes, 1292 s). No change to speed, prizes or prices. Not checked on a real tablet or phone.
- [x] **Read visits 401 to 700** on 12 seeds from a save of the bot's own (`CAREER_SNAP`), so it takes about a minute.
  Notes: done 2026-12-30 with the rules of v1.74.0, no change to the game. None of the 3600 visits is empty, and the longest wait is 14.3 minutes (14, and 1 visit in 200 may be 2 over). Rank 31 to 39, so Glacier Rink and Toy Track World. Not a gate, for the same reason as visits 181 to 400.
  How: `CAREER_HOUR=15 CAREER_VISITS=401 CAREER_SEED=1 CAREER_JSON=<file> CAREER_SNAP=v400:<save> node scripts/career.mjs 200 402 0` (one visit more than the save, or nothing is written), then `WEEK_START=<save> node scripts/first-week.mjs 12 300`.
- [x] **Target:** every boss has something new in each of his next 6 wins after the fourth crown, and the kid bot wins between 40 and 90 in 100 of those races on the garage that meets them, read by `npm run sim -- boss` and a node test.
  Notes: passed at v1.73.0, by `scripts/test-boss-crazy.mjs` (every boss has 6 or more, each another one) and `scripts/crazyboss.mjs`. It is a step of its own in `npm run check`, not part of `sim -- boss`, so the two run side by side.

### M17. Something else to do (planned after M16, one box per release)
Since v1.61 nearly every release gave more twists of the same races. The readings find something new in every visit to 700, so more twists are not what is missing. This milestone gives a new thing to do, and looks at what the last 15 releases left behind.
- [x] **A stunt show on the Moon.** The Stunt Show is only in Toy Track World, three months or more after the Moon. The same rules on the classic engine: alone on a Moon road, points for each jump, ring and landing, medals from the bot's own points (`scripts/stuntbot.mjs`). No seventh tab (the rule of v1.31.0): look first at where it opens. Read what a full jump is worth before a medal gets a number.
  Working on (v1.75.0): the stunt run on the classic engine (`opts.stunt` in `src/engine.js`), with the rules of `src/stunt.js` and one new thing, 100 points for a ring. It opens from the 🎢 Stunts tab that Toy Track World has already: the Moon shows five tabs, Toy Track World six, so no new one.
  A flip is a roll in the picture (the car is seen from behind). A car that falls short of a gap scores nothing for that jump. Order: the engine and its tests, the medal scores from the bot, the target's probe, the tab, the goals and the save, the audit and the pictures.
  **Read** (`scripts/stuntbot.mjs`, 200 runs a road and garage): a full jump is 2.1 to 2.9 s (3.6 over the big crater), so 290 points of air and up to four flips of 150. Driving alone makes about 3000 to 3900, every flip landed 7200 to 8700.
  Tapping all the time made as much as stopping in time, since a wobble only lost the flip it landed in. Now a wobble loses every flip of its jump, and a flip still waiting at the landing is a wobble (Big Crater Jump lasts exactly 6.0 flips with a full car, so mashing landed clean there on every flip length tried). Both worlds have the rule. No Toy medal score moved.
  Medals: bronze 70% of the lowest ride, gold 70% of the lowest run that flips all it can, silver a quarter of the way from the best run that mashes to gold. A run ends when its last jump lands.
  Built: rules, bot, tab, goals (they show without 3D now), save v40 with a fixture, audit steps and picture steps written. `npm test` green, five broken copies red.
  Helper, one read of 14 pictures: the lock "Win 🛰️ first!" stood beside that road's own stunt medal and read as done, so on the Stunts and Trials lists it says "Win 🛰️ race!" now. "Land on your wheels to keep your flips!" sounded like a manual (four words now). Two ring words lay over each other (the second takes the first one's place, in the replay too).
  The full sweep at 8 sizes found one fault, twice the same: at 740x360 the fifth tab no longer stood beside the world buttons, the extra row made every Moon card 35 px shorter, and the lock lay on the picture. The short checks had opened the Stunts list only.
  Fixed: the tabs stand closer together on a short phone, and a race card's lock is smaller there. New audit step: the Moon's road list with a shut road and the ring counter at 499, with two worlds and with all of them. New tool: `scripts/probes/stop-at.mjs` plays the audit in its real order and stops at one step, on this build or another copy, side by side.
  Swept again at 740x360 and 915x412, the two sizes that change can touch: only the new step's own slip (it left every world open, so the builder's tray had two pieces more). Fixed, and the 35 steps from there on ran clean at all 8 sizes. No change to races, prizes or prices. Not checked on a real tablet or phone: how easy a flip is to stop in time needs a real finger.
  Released 2026-12-30 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit, green the first time in 1305 s: strategy bots +13%, +3%, +1%, +0%, no 3D Rank 35 on day 351, the kid's Rank 50 on days 939 to 947. The home play server did not answer, and a run never starts it.
- [x] **The sweep's parts near their limit.** Each audit part takes 357 to 365 s of the 450 s it may (v1.75.0, 12 lanes), so a few more steps turn a clean sweep red. Split the longest part in two, each with a page of its own, and check that no step is lost (the sweep counts them). Small: it goes with the next box's release.
  Notes: done with v1.76.0. All three long parts are cut in two where the save is put back as it was (`half = 2` in `__sweep`): 182 s and 185 s at one size, 186 and 161 steps, the 344 of before and the new ones. The second half starts with the first cards seen that the first half opens.
- [x] **The way to each mystery car** in All cars: the worst line of the picture leftovers. Each tile shows the one thing to do, as the Garage's own card does since v1.68.0.
  Working on (v1.76.0): `tileWay` in `src/ways.js` gives a tile its picture, words and count from `carWay`, the rule the Garage's card and button use. A shut world says its lock once, in its heading, and its tiles show each car's own way.
  Notes: built as v1.76.0. A tile is the dark shape with a big ?, a round picture of what wins the car (the cup on its own color, the boss, the ring), the words of the car's own card and its count. A price in a shut world says "Buy with coins".
  Decisions: the locked face of a boss says "Rank up first", as his card does. Three broken copies of the rule, all red (390, 156 and 18 checks). The audit opens every tile's car and compares the words and the count.
  Helper, two reads: "Fire Station", "School laps" and "Rank up" did not say what to do, and the gray pictures were faint. Fixed and read again, nothing a child is stuck on. Look only, left: the Green Cup and the Country Cup are both gold on green.
  Full sweep, two runs at 8 sizes (12 lanes, 1330 s). The first had every screen clean and stopped at one page that did not load in 60 s among the race pictures. Its cause was not found: 79 pictures taken right after and the whole second run loaded fine. A page that hangs says what it was doing now and is tried once more.
  The second run had one fault, in the check and not the game: a rival behind the photo camera is hidden, and the check called him see-through. Read by a probe (`scripts/probes/behind-cam.mjs`: 5 of 363 places, all behind the camera), fixed, seen red on a copy with see-through rivals, and that part run again clean at all 8 sizes.
  No change to speed, prizes, prices or the save's shape. Not checked on a real tablet or phone.
  Released 2026-12-30 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit, green the first time in 1280 s: strategy bots +13%, +3%, +1%, +1%, the kid's Rank 50 on days 936 to 944 (moon 94, ocean 163, glacier 253, toy 366, cloud 531, jungle 737). The home play server did not answer, and a run never starts it.
- [x] **A fresh code review** of v1.60 to v1.74 by helpers that see only the code (`ROADMAP.md`: one every few releases finds real bugs, and the last is long ago). Fix what a player would meet.
  Notes: done with v1.76.0. Three helpers side by side on a frozen copy (races, screens, rules and the save), 5 to 7 minutes each, 17 faults, and the replay box under "Found on the way" made 18. 16 are fixed, each with a check seen red on the old code (`scripts/test-review.mjs`, `test-saves.mjs`, `test-replay.mjs`, `test-photo.mjs` and four audit steps). The other two are boxes below.
  The worst: with the game open twice on one device, the older copy wrote its whole old save over the newer one as it closed, and the backup followed. A copy writes only over the save it read or wrote last now, and loads the newer one when it is looked at again.
  Two were older than the span, and two came with the crazy cards (a card that opens from a result). One audit step had read the wrong screen on a new save for as long as it stood there (the week's rival lay over the track list).
- [x] **Read visits 701 to 1000** on 12 seeds, from a save of visit 700. Cloud Kingdom opens there.
  Notes: done 2026-12-30 with the rules of v1.75.0, no change to the game. None of the 3600 visits is empty, and the longest wait is 13.0 minutes (14, and 1 visit in 200 may be over). The commands are under "Read visits 401 to 700", with full `C:/` paths: a `/c/` path inside `CAREER_SNAP` is not found.
- [x] **Target:** the kid bot wins a new Moon medal in at least 5.5 of its first 10 shows, and gold on the first Moon road takes it 5 shows or more on the garage that opens the Moon.
  Moved in the open (v1.75.0): it said 6, written before there was a show. The two halves pull against each other. Four roads are open that day, the bot never learns, and with gold in 3 shows it reads 6.2 at most, with gold in 5 to 7 shows 5.9 to 6.0 (1200 runs a road, 45 settings of the medals). Gold that takes a while is worth more to a child than a tenth of a medal, so that half stayed.
  Gate: `scripts/stuntshow.mjs` in `npm run check` (10 s): 5.9 to 6.0 and 5 shows on six seeds, a player who stops in time wins gold on all 8 roads, and tapping all the time wins no silver.

### M18. The ice cream run (planned after M17, one box per release)
Every way to race so far is about being first, or points. A young child also likes to do a job. Main Street has an Ice Cream shop that gives a few coins a day and nothing else, and Earth is where a player spends the first three months.
- [x] **Ice cream run, the rules.** Alone on an Earth road, with ice cream on the roof and friends who wait beside it, each on one side. Drive close to a friend on their side to hand one over. Bumps and hits drop a scoop, and nothing else can go wrong. Pure rules in a file of their own, as `src/stunt.js` is.
  Read first: how many friends a road holds so that one comes every 5 to 8 seconds, how close a car of the first week and a full car must steer, and what a bot scores that never steers, that steers to each one, and that taps at random (the rule of v1.75.0). Medals get their numbers from that.
  Working on (v1.77.0): `src/icecream.js` with the rules (friends at fixed places on each road, one scoop each and two spare, a BONK! drops one), `opts.ice` in `src/engine.js`, a bot in `scripts/icebot.mjs` that prints the readings above, then the shop's screen, the drawing and the save.
  **Read** (`node scripts/icebot.mjs`, 16 roads, three garages). With the car's own speed a friend came every 2.2 to 4.1 s on a full garage and a careful player served only 52 in 100, so every car drives a run at a calm top speed (1.1 of the first car's). A friend comes every 4.3 to 8.3 s now, and a careful player serves all 10 with any car.
  Without cones nobody who stayed on the road ever lost a scoop, so the scoops meant nothing. One road cone stands between two friends, and there are exactly 10 scoops, not two spare.
  On the shop's garage: never steering 30 in 100, one side all the way 49, buttons at random 10, the kid bot 77, a careful player 100. Medals at 5, 8 and 10. The kid bot was first written seeing its own car late too, which no other bot does, and it weaved onto the grass (29 in 100).
  Friends stand inside bends (the road pushes a car nobody steers to the outside), never behind a hill, a ramp or a tunnel, in the same places every time. The scoop flies half a second before the car is there, so the cheer is seen. Each friend is in the picture for 1.1 s at least before that, on a tablet and both phones.
- [x] **Ice cream run, the game.** It opens from the Ice Cream shop on Main Street (its tap gives the day's treat first, as now), with a card of three pictures the first time. No new tab. The friends are the rare friends of the sticker book and the rivals, drawn already. They wave from far away, cheer when served, and the scoops left stand on the car's roof.
  A thing beside the road is measured in seconds seen (the rule of v1.41.0). Pay as a Time Trial pays, and a sticker for the first run on each road.
  Notes: built. The friends are the five pets (they look at the road and wave already, and the rare friends stand sideways and are up to 2700 wide). The sticker moved to the next box, with the other things to win.
  Helper, one read: it told the whole game from the pictures alone. Fixed: "5 friends for 260" read as a price (+260 now), the words lay over the road and the next bubble (higher now), "So close" beside "New medal!" read as losing, the bubbles were small from far away, and the card with a new medal scrolled on a short phone.
  Look only, left: the treat's words lie over two road cards for 2 seconds, and a served friend is very large for a moment as the car goes by.
  The career plays a run a day from Rank 12: bronze and silver by day 39, gold on day 46. A run a day until the last gold put Rank 50 on day 988, one alone turned (once a week after every road has silver) put it on 945, and with no runs at all it is 943. So it was the bot's habit, not the game.
  Six broken copies red, and a seventh (the car's own speed). Full sweep, the first run: 82 problems, one cause for 72 of them (a New car! card over the result in the audit), the count 3 px over the edge on the tall sizes, and a picture of tire sparks gone at one size because a loaded machine drops to Simple effects. All fixed.
  Not checked on a real tablet or phone: whether friends are easy to spot in time needs a real child.
  Released 2026-12-30 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). The second full sweep was clean (8 sizes, 1313 s). Check on the release commit, green the first time in 1378 s: strategy bots +13%, +3%, +1%, +1%, no 3D Rank 35 on day 355, the kid's Rank 50 on day 951 (moon 95, ocean 165, glacier 255, toy 371, cloud 534, jungle 745). The home play server did not answer, and a run never starts it.
- [x] **Something of its own to win:** an ice cream cone to wear on the roof (a hat), a sticker for the book, or a truck in the shop's colors, after a number of friends served that the career run says takes two to three weeks.
  Working on (v1.78.0): two hats that only the Ice Cream shop gives (`ice` in `HATS`, src/hats.js), an ice cream cone after 50 friends and a sundae after 150, counted over all runs (`S.ice.served`, in the save since v41, so runs already driven count). No rival brings them (`DARES`).
  The shop and the result card show the next hat and how many friends are left, from one function (`iceHatNext`). With it: a newer save in an older game, no tunnels on Moon jumps roads, and two lines of the picture leftovers.
  **Read** (career, six seeds, one run a day from Rank 12): the cone after 8 runs and the sundae after 21 or 22, so about one week and three. The rivals' last hat comes on days 23 to 28, before the shop opens, so nobody has a rival's hat and the shop's to win at once. Gate: `scripts/icerun.mjs` holds the kid bot's runs to each hat (7 and 20, with 4 to 9 and 14 to 22 allowed).
  Decisions: no truck and no new sticker (the hats card, the Put it on! card and the drawing were there already). One hat a run, so each has its card. The shop's hats show pale on the hats card, since the shop shows them anyway. No change to the save's shape.
  Six broken copies: five red on the rule they were made for. The sixth (the tunnels) could not run in its copy, but its test had been red on the same fault in the game itself: a road is kept under a key, the key left the new flag out, and one Moon jumps race took the tunnels out of every later race on that road.
  Helper, two reads: a bar and an ice cream did not say that a hat is won (it sits on the player's own car now), the two tiles on the hats card were alike, and "8 of 10" was pale on sand. Fixed and read again, nothing a child is stuck on.
  Not checked on a real tablet or phone.
  Full sweep clean the first time (8 sizes, 1445 s).
  Released 2026-12-30 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit, green the first time in 1354 s: strategy bots +13%, +4%, +1%, +0%, no 3D Rank 35 on day 355, the kid's Rank 50 on day 952 (moon 96, ocean 165, glacier 255, toy 371, cloud 537, jungle 748). The home play server did not answer, and a run never starts it.
- [x] **Target:** the kid bot serves 50 to 80 in 100 friends on the garage of the day the shop opens (Rank 12), one that never steers serves under 35, and the first bronze comes in the first run in at least 9 of 10.
  Notes: `scripts/icerun.mjs`, in `npm run check` (15 s). The kid bot 77 in 100, never steering 30, bronze in the first run 99 times in 100, gold after about 20 runs, one side all the way no silver, buttons at random no medal.
  This box came before "Something of its own to win", since the gate was needed to set the medals. That box stays open and is the next release.

### M19. A look at the whole game (planned after M18, one box per release)
The last 18 releases each added something, and most of them on Earth and the Moon. Before the next big thing, look at what a child meets where little was added, and at the lists that have grown.
- [x] **A job in another world.** The ice cream run is the first thing to do that is not about being first, and it ends with Earth. Read first, from the career run, which world has the longest stretch of nothing but races and twists. Then one job there with that world's own things, on the rules of `src/icecream.js` (things to reach on one side of the road, something to lose). Bots before drawing, and it opens from a place that is there already.
  **Read** (career, seed 1, races and their twists, rounds, cups and trials left out): the longest stretch with nothing else is 35 days on the Moon (of 70), 46 in Deep Blue (of 92), 53 on Glacier Rink (of 115), 74 in Toy Track World (of 164), 98 in Cloud Kingdom (of 210) and 98 in Dino Jungle (of 222).
  Decision: **Deep Blue**, not the longest one. Cloud Kingdom and Dino Jungle have twice the days, but a player gets there on day 538 and 748. Deep Blue (day 167) is the first world with nothing of its own to do, and half of its time is like that. The other worlds stay on the list.
  Working on (v1.79.0): the baby fish run. Ten lost baby fish wait beside the road, each on one side. Drive close and they swim along around the car, and a spiky sea urchin on the road scares one away. The fish that come home are the score. The rules are `src/icecream.js` with a job for each world (`FISH`), and `opts.ice` on a Deep Blue road.
  It opens from a fifth tab in Deep Blue (four there now, five on the Moon). Order: the rules and the bots' readings, the engine's drawing, the tab, save v42, the audit and pictures.
  **Read** (`node scripts/icebot.mjs 12 fish <garage>`, 8 roads): with the height limit of the ice cream run a careful player got 7 of 10, since bubbles and jumps float the car past a fish. Fish swim up now, and it gets all 10 with the first car, the career's own car and a full one.
  On the career's garage of Rank 25: the kid bot brings home 75 in 100, never steering 3, one side all the way 28, buttons at random 1. An urchin costs the kid bot a fish in 54 of 100 runs. A run is 82 to 102 s, a fish every 4.6 to 12.8 s.
  Two places were unfair and only a trace of one run showed why: an urchin in a sharp bend, where the first car slides outward with the wheel held over, and one in a current. Neither has one now. A bend hides one side of the road and not the other, so the place and the side of a fish are looked for together (0.7 s in view on Whirlpool Way before, 1.2 s at least now).
  Helper, three reads: it told the whole game from the pictures alone. Fixed: the ninth fish lay over the next one to drive to, the house sign was behind the lap sign on a short phone, no home to be seen (two houses at the finish), and the fish there read as two more to catch (their mother, big and blue).
  Look only, left: a waiting fish near the middle of the road is partly behind the car's fish, and its sign is what tells it apart.
  Career, seed 1: Rank 50 on day 965 (954 without the runs), no stuck gate. First bronze on day 167, first gold on day 171. Seven broken copies, all red on the rule they were made for.
  Not checked on a real tablet or phone: whether the fish are easy to spot in time needs a real child.
  Full sweep clean the first time (8 sizes, 1488 s).
  Released 2026-12-30 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit, green the first time in 1391 s: strategy bots +13%, +4%, +1%, +0%, no 3D Rank 35 on day 353, the kid's Rank 50 on day 959 (moon 96, ocean 164, glacier 256, toy 372, cloud 541, jungle 751). The home play server did not answer, and a run never starts it.
- [x] **Something to win with the baby fish.** The ice cream run got its hats one release after it (v1.78.0), and the fish run gives only medals and coins. The count is in the save already (`S.fish.served`), so runs driven now will count. Read first how many fish the career's bot brings home a week.
  Working on (v1.80.0): two hats from the sea (`fish` in `HATS`, src/hats.js), a fish bowl with one of the baby fish swimming in it after 50 fish home, and an octopus after 150. The rules are the ones of the Ice Cream shop's hats, turned for both jobs (`iceHatNext`). The next one shows on the Fish tab, where the levels stand on the Races list, and on the result card.
  **Read** (career, seeds 1 to 3, day by day): Deep Blue opens on day 164 to 167. About 8 fish a run, a run a day until every road has silver (17 to 20 runs), then one a week. 50 fish are home after 6 or 7 runs, about a week in, and 150 after 20 or 21, on day 192 to 206, in the middle of the 46 days with nothing else.
  Gate: `scripts/icerun.mjs 60 fish` holds the kid bot's runs to each hat too (7 and 20). Three broken copies, all red: fish counted from the shop's runs, the sea's hats brought by rivals, a bowl wider than its sheet.
  Found by the audit: with 22 hats the hats card had hats off its edge at 1000x448 and scrolled at 740x360. It has 8 places in a row now, 11 on a short phone, and its step is red when the card scrolls (seen red at 1000x448).
  Helper, first read: nothing a child is stuck on. Fixed: the car in the prize picture was larger than its hat (the picture shows the roof only now, in the Ice Cream shop too).
  Helper, second read: the hat is the main thing in the picture now, but both readers said that nothing says hat. The line reads "42 fish to a hat!" (and "28 friends to a hat!" in the shop) instead of "42 more fish!".
  Full sweep (8 sizes, 1503 s): the new screens clean, and two problems at 800x1280, both from one photo step. Not the machine's load: `behind-cam.mjs` with the audit's own drag made it at will. A rival off the picture stood on the very line of the rule, where the game and the check measure a car's middle a little differently. The check lets that thin band be, and is red on a copy that hides the rivals beside the car.
  The new words and the photo step were run again after it, at every size they touch. The picture guard matches. Not checked on a real tablet or phone.
  Released 2026-12-31 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit, green the first time in 1401 s: strategy bots +13%, +4%, +0%, +0%, no 3D Rank 35 on day 356, the kid's Rank 50 on day 960 (moon 97, ocean 166, glacier 258, toy 373, cloud 540, jungle 752). In the career the bowl comes on day 171 or 172 and the octopus on day 185 to 199. The home play server did not answer, and a run never starts it.
- [x] **What is new, in one look.** What's new with many releases is a lot of lines (the first of the picture leftovers). A child who was away sees the three best things as pictures, and the rest behind one button.
  Working on (v1.81.0): the first picture of each of the newest three releases, large and side by side (`newsCard` in src/news.js), so an entry names its best thing first. More opens every line since the last look as a list that scrolls, each line once. Until now a device got the newest three releases only, and the rule for every game asks for every change.
  Built, looked at in six sizes (nothing cut, the three with the longest words fit a 740x360 phone). Then the next box, in the same release.
  Full sweep of both boxes clean the first time (8 sizes, 1513 s). Not checked on a real tablet or phone.
- [x] **All screens judged at once** (the rule of v1.68.0, once a milestone): a helper ranks every main screen as one list. The top five are fixed, and the picture leftovers are gone through again.
  Notes: 44 pictures, 36 screens. Its five: a world preview that said "Opens with ." (only in the sweep, whose save had that world open; the line hides itself now, and the picture is of a shut world), "Win 6 more races!" beside a bar 66 short, no locks on the Worlds list (a save with every world open; shut worlds have a lock and a rank), goal prizes that read as prices, and paints that do not show what the coins can pay (prices were red all along, the picture drew them before it set the coins; paints one can buy are bright now).
  In place of the two that were no fault: the cup card's four round buttons (named by two readers) and OK beside Drive it!, against the rule of v1.53.0.
  It could not judge three result pictures, since a New car! card lay over them. Those steps close it now and are red when the result does not show.
  Second read, 17 pictures: nothing a child is stuck on. "Win 6 races!" without "more" still clashed with the bar, so the hint names a number only when the bar needs just that (10 or fewer). The preview's line was long, and is one short line now.
  Released 2026-12-31 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit, green the first time in 1391 s: strategy bots +13%, +4%, +0%, +0%, no 3D Rank 35 on day 355, the kid's Rank 50 on day 960 to 964 (moon 97, ocean 166, glacier 258, toy 373, cloud 540, jungle 752). The home play server did not answer, and a run never starts it.
- [x] **Read visits 1 to 60 again** with the ice cream runs in them. The readings by the minute leave the runs out (`!HOUR` in `scripts/career.mjs`), so no gate says what a run a day does to the waits for new things.
  Notes: read with v1.79.0 (`CAREER_ICE=1 node scripts/first-week.mjs 12 60`, 12 seeds, 25 s). A run every day from Rank 12 empties no visit. The longest waits are the same as with none: 6.8 minutes to visit 14, 9.2 to 25, 14.4 after it, 1 visit of 720 over its line. Crazy races met go from 72 to 68. It is a gate in `npm run check` now.
- [x] **Target:** the new job's kid bot serves or finds 50 to 80 in 100, one that never steers under 35, and no visit from 1 to 60 is empty with the runs in.
  Notes: met with v1.79.0. `node scripts/icerun.mjs 60 fish`: the kid bot 75.2 in 100, never steering 3.2. Visits: the box above. The two boxes left are the next releases.

### M20. A job in every world (planned after M19, one box per release)
The ice cream run (Earth) and the baby fish run (Deep Blue) are the two things to do that are not about being first, and the readings of v1.79.0 say where they are missed most. Days with nothing but races and their twists: 53 on Glacier Rink (of 115), 74 in Toy Track World (of 164), 98 in Cloud Kingdom (of 210) and 98 in Dino Jungle (of 222). The Moon has its Stunt Show.
- [x] **A job on Glacier Rink.** The next world a player reaches (day 257) and the first with none. The rules of `src/icecream.js` with a job of its own (`jobOf`), on the classic engine as the other two. It must not feel like the third copy: read first what ice does to steering to one side (a careful bot on the garage of that day), then pick what is new in it. One idea to try first: penguin chicks that slide along behind the car in a line, so a sharp turn or a bump loses the last one.
  Bots before drawing, medals from the bots, no sixth tab beyond what a 360 px phone holds, and a picture explainer of three.
  Working on (v1.82.0): the penguin chick run. A line behind the car would be under the picture's edge (the camera is right behind the car), so the chicks ride on the roof in a tower. The tower leans as the car slides, more with each chick, and a hard turn drops the top one. No cones: what is new is how to steer, not what to steer around.
  `CHICK` in src/icecream.js, from a fifth tab in Glacier Rink. Order: the rules and the bots' readings, the drawing, the tab, save v43, the audit and pictures, then its hats.
  **Read** (`node scripts/icebot.mjs 5 chick`): with each car's own tires the first car slid wide in every bend and a careful player got 1 of 10, so every car drives a run with the same tires as well as the same calm speed.
  The first numbers passed every gate and were wrong: 24 runs in 100 lost a penguin, and `scripts/probes/tower.mjs` counted the tower as the cause in 1 of them (the rest were trees). A test that held the button across the road was red and showed it. The gate counts falls of the tower itself now.
  Two more from traces: a sharp bend pushed the car the way it steered and tipped the tower of a careful player (it feels only the steering now), and the Snow Cat flew over a penguin after a ramp (they hop up to a car in the air).
  Now (`node scripts/icerun.mjs 60 chick`, 8 roads): the kid bot 59 in 100, never steering 21, one side all the way 40, buttons at random 0, a careful player 100 with any car. The tower drops one in 73 of 100 runs of the kid bot. With ten on the roof a held button always drops one, with five never.
  Gold is a new kind of target here: a kid who holds the button never gets it. A bot that has learned short taps (`taps`) brings home 83 and gets gold in 6 runs of 100, so the gate reads gold on that one.
  Helper, 40 pictures: it told the whole game from the pictures. Fixed: nothing showed how to keep them up (a finger on ▶ in the third picture, and "Tap to steer, do not hold!"), and the igloo's door hung under its rim. Left, the same in all three jobs: on a hill the next bubble can go behind the lap sign, and the count reads a little like a place in a race.
  Six broken copies, all red on the rule they were made for.
  Career, seeds 1 to 3: the igloo after 7 runs (day 261 to 265) and the penguin after 20 (day 274 to 278), Rank 50 on day 967 to 969 (961 without the runs). A run a day until every road had silver put it on 995: the bot's habit once more, so a job is driven daily 40 times at most, then once a week.
  Longest stretch on Glacier Rink with nothing else to do: 7 days (51 and 52 with `CAREER_NOJOB=chick`, red). The reader's first two versions were green without the job too.
  Full sweep clean the first time (8 sizes, 1569 s). A second reader then said that the third picture showed the mistake (one falling beside the finger), and a child copies pictures: it shows a tower that stands and a tap now. The result card says "Some fell!", since "They fell!" stood under "6 of 10 penguins are home". Both run again at all 8 sizes.
  Not checked on a real tablet or phone: whether short taps feel right needs real fingers.
  Released 2026-12-31 and live (Pages, version.json and the live install test ok, the GitHub release made from the tag). Check on the release commit, green the first time in 1434 s: strategy bots +13%, +4%, +0%, +0%, no 3D Rank 35 on day 357, the kid's Rank 50 on day 965 (moon 95, ocean 163, glacier 256, toy 374, cloud 541, jungle 754). The home play server did not answer, and a run never starts it.
- [x] **Something to win with it,** in the same release if it fits (the hats came one release later twice). At the runs the career's bot drives, the last one in the middle of the 53 days.
  Notes: done with v1.82.0, an igloo after 40 penguins home and a penguin after 110 (day 261 to 265 and 274 to 278 in the career). That is before the empty stretch (day 322 on), not in its middle: a later hat would be more than three weeks of runs away. The runs themselves fill the stretch.
- [x] **A job in Toy Track World,** the first one on the 3D engine. Read first which rules of `src/icecream.js` hold there (places beside a banked road, `strollSeen`), and whether Cloud Kingdom and Dino Jungle can use the same code with their own things.
  Working on (v1.83.0): the teddy run. Ten lost teddies sit on top of the track's walls, each on one side. Drive close and one hops onto the car, but a touch of the wall knocks one off: near the edge and never on it, which only a road with walls can ask.
  `BEAR` in src/icecream.js, the places in src/toy/bears.js, the drawing in src/toy/bear-view.js. The tab row is full there (six), so it opens from a card on the Stunts tab. Order: the rules and the bots' readings, the engine, the drawing, the list, save v44, its two hats, the audit and pictures.
  **Read** (`node scripts/icebot.mjs 12 bear`, 8 roads): with a wide band beside the wall the kid bot never touched it, so the wall was not in the game. What touches it is a child who holds the button until the teddy hops, and the kid bot does that at 3 teddies in 10 now.
  With each car's own tires and bonuses a full car got 37 in 100 where the first one got 60, so every car has the same tires, motor and no bonus in a run, as with the penguins.
  Now (`node scripts/icerun.mjs 60 bear`): the kid bot 74 in 100, never steering 5, one side all the way 50, buttons at random 1, a careful player 100 with any car, a wall costs one in 28 of 100 runs, gold after about 13 runs.
  The search for places counted only walls between the camera and a teddy (`strollSeen`). A test with the race's own camera read 0.3 s for one behind a jump's ramp. The road counts too now: 1.7 s at least, on a tablet and both phones.
  Career, seeds 1 and 2: the sleepy hat after 6 runs, the teddy after 17 or 18 (day 412 to 419), Rank 50 on day 969 to 979 (967 to 969 without the runs). Longest stretch in Toy Track World with nothing else to do: 7 days (73 and 75 with `CAREER_NOJOB=bear`, red).
  The audit found a dead button: Go! on the first card did nothing for a player whose 3D had never loaded, since the loader starts a race only from the screens in a list.
  Four broken copies, all red on the rule they were made for (no wall, the road left out of the view, the dead Go!, each car's own tires).
  Helper, 19 pictures: it told the whole game from the pictures alone. Fixed: a green arrow between car and wall read as "steer here" (a tick over the car and a cross on the wall now), the bubble read as "the bed is here" (a thought now), the list was headed "Pick a track" (Teddy run), and two teddies sat behind a gate's post or a ? box.
  Look only, left: the beds at the finish are the only sign that the finish is bed, and a waiting teddy is small from far away, so the bubble is what shows it.
  The hats card scrolled at two short sizes with 26 hats. It has 10 and 13 places in a row there now, and room for 30.
  3D frame gate with nine teddies on the car: median 5.1 ms, and 3.9 ms on the lowest look (16.7 at most).
  For the next two worlds: the rules, the places and the drawing ask only for walls beside the road, and Cloud Kingdom and Dino Jungle have them. What is still for the toys alone is the drawing of the teddies and the beds, and `bearRoad`.
  Not checked on a real tablet or phone: whether the teddies are easy to spot in time needs a real child.
  Full sweep clean the first time (8 sizes, 1628 s).
- [ ] **The five small lines** added to the picture leftovers in v1.81.0 (the School's box, the Boss tab's faces, the Lab's socket, Main Street's ▶, the two heights of track names), one or two with each release above.
  Notes: two of them went out with v1.83.0 (the School's box, the heights of track names). Three are left, and go with the releases of M21.
- [x] **Target:** on Glacier Rink the longest stretch with nothing but races and twists is under 30 days in the career (53 now), the kid bot brings 50 to 80 in 100, one that never steers under 35, and no visit from 1 to 60 is empty.
  Notes: met with v1.82.0: 7 days (51 without the job), the kid bot 59, never steering 21, and the visits are "first weeks with a job" in `npm run check`. The two boxes left are the next releases, Toy Track World's job first.

### M21. A job in the sky and in the jungle (planned after M20, one box per release)
The two worlds left with nothing but races and their twists for the longest: 98 days in Cloud Kingdom (of 210) and 98 in Dino Jungle (of 222) in the reading of v1.79.0. Both run on the 3D engine, and their tab rows have four tabs, so a job has its own tab there.
- [ ] **A job in Cloud Kingdom,** on the rules of the teddy run (`BEAR` in src/icecream.js, `bearStops`, src/toy/bear-view.js). Read first the longest empty stretch with today's career, and what a bounce, wind and a rainbow do to a careful bot near a wall. It must not be the teddies again in white: pick what is new in it from the sky's own things. One idea to try first: baby stars that float over the road at two heights, so a bouncy cloud is the way to the high ones.
  Bots before drawing, its two hats in the same release, and the audit's steps from the list of jobs (`J` in src/dev/audit.js). The hats card has room for 30.
- [ ] **A job in Dino Jungle,** the same way, with what the jungle has (vines, mud, log bridges, eggs). The Egg road has eggs on the road already, so not eggs.
- [ ] **Target:** the longest stretch with nothing but races and twists is under 30 days in Cloud Kingdom and in Dino Jungle in the career (`CAREER_NOJOB` reads each without its job, red), the kid bot brings 50 to 80 in 100, one that never steers under 35, and no visit from 1 to 60 is empty.

### Found on the way
- [x] **A newer save in an older game** (code review, v1.76.0). `port()` drops what it does not know and writes its own lower version, so a save code or Google Save from a newer version loses its newest things there. Refuse a save with a higher version with a word that says to update first. It protects later versions only. Google Save itself stays as it is (see "Waiting for the owner").
  Notes: done with v1.78.0 for save codes (`importSave`, a test seen red). Google Save still loads a newer save into an older game, as the box says.
- [x] **Over the roof of a tunnel** (code review, v1.76.0, look only). Long Moon jumps on an Earth road with a full car and Big Ramps at 5 fly above a tunnel for up to 0.9 s in a race. The state was read, the picture was not looked at. A picture first, then no tunnels on that road or a lower jump under a roof.
  Notes: done with v1.78.0, no tunnels in any race with Moon jumps. The picture was not taken: with no roof there is nothing to fly over. The bends, ramps, boosts and coins are the same, by a test.
- [x] **A Best badge 4.5% off on Asteroid Alley.** `BEST_SEED=5 npm run sim -- best`: garage 21 names Storm Crown, and the Dino Digger there is 4.5% faster
  (4% allowed).
  Notes: closed with v1.49.0. The first guess here (tires and grip on a track with rings) was wrong: tires 0 to 5 move a car by 0.0% on Asteroid Alley.
  The gap is real (3.4% over 144 races on 12 kinds of luck), but no rule can carry it: over all cars a trait is worth -0.5% to +0.3% there
  (`scripts/probes/traits.mjs`), while one car swings by 1.5% to 2% with where it comes down after each gap (Moon tracks 0.6% to 2.2%, Earth 0.3% to 0.8%).
  This pair stands at the two ends of that swing. The 4% line stays, and seeds 1 to 3 hold it. A lone miss under 5% on a Moon track on another seed is this.
  Found on the way: the Tough number for snow and mud was measured on two cars at +3, and was 2% to 3% too low on Vine Swing and Volcano Night for the
  others. It is the mean of every car at +1, +3 and +5 now (`best-table.mjs tough`, 20 s): seed 5 went from 97.6% to 98.2% right.
  The gate's picks are split over child processes, with the same numbers as before.

- [x] **A replay that did not match on a Block road.** `scripts/test-replay.mjs`, kitchen with `blocks`: when the bot used no power-ups and never honked, the replay showed a tower hit 3.75 s before the line that the race had not drawn. With them it matches. Seen once by accident (v1.75.0), cause not looked for. Drive that race with `usePower` and `honk` left out to see it.
  Notes: a real fault, fixed with v1.76.0. The race drives on behind the result card, and what it smashed there was on no tape, so the replay showed it smashed from its start. The tape keeps those late changes apart now. The test drives on for 5 s, not 0.25, and the old code is red on both Block runs.

### Small delights (take one as the "Polish" piece of any release)
- The pet, the sticker book, the replay and the photo album moved to M6 as boxes of their own (2026-12-14).
- Rare friends on Earth's tracks moved to M7 as a box of its own (2026-12-23).
- [x] Holiday decorations on Main Street by the calendar.
  Notes: v1.22.0's polish. `src/holiday.js` picks the holiday from the date, any year: fall (pumpkins, orange trees and
  a scarecrow, 1 October to 30 November), winter (snow, string lights, snowmen and a big tree with a star, 1 December to
  6 January) and summer (flags and fireworks, 28 June to 7 July). Most of the year has none. The big decoration stands
  in the widest gap, between the School and the Bank, behind the buildings so a building's tap always wins, and a tap
  makes it jump with a little tune and confetti. Main Street is drawn again when the calendar moves into another
  holiday while the game is open. No save change. `scripts/test-holiday.mjs` checks the windows (seen red with winter
  running to 7 January, the picture guard's day), one holiday a day, every building still there to tap, and each
  drawing. The audit taps each decoration at every size, and the sweep shoots Main Street for each holiday.
  Decision: no explainer card. It is a decoration with one tap that only plays, and a card would block the street.
  The release run's full sweep found the Garage's Drive it! under the edge at 1024x600 on every home-track car (the
  home line is one more row; the run that built it never ran the sweep): that size now gets the smaller car picture
  and tighter rows. Picture review (a helper that saw only the pictures): fall did not read as fall (the hills and
  grass turn gold now), and the summer fireworks reached the coin counter at 1000x448 (lower now). Both are node
  checks in `scripts/test-holiday.mjs`, seen red on the old drawing. Decided to leave: the scarecrow's arms pass
  behind the School and Bank roofs (it stands behind them on purpose, so their taps win), and the Garage's home line
  and Best row both name the home track (two facts: faster there, and the best of the player's cars there).

### Picture leftovers (take one or two as any release's polish)
One list since v1.68.0, judged by a helper that saw all the screens at once. The 18 lists before it are in this file's history (`git show c47b1f7:PLAN.md`): what later releases fixed went out, and so did every look-only line a child would not notice.
A picture review adds to this list only what a child would notice, in one line, and a line goes out when it is done. Worst first:
- [ ] **On an upright phone ⏸ and 🤖** are the same dark square side by side.
- [ ] **Volcano Night:** the headlight beam has a jagged edge.
- [ ] **A coin or a pearl** can hide a friend, a rival's target mark or half of the player's car for a moment.
- [ ] **The car painter:** nothing says a sticker can be dragged once its first card is closed.
- [ ] **The Boss tab's row of eight faces** does not say what it counts.
- [ ] **The Lab's Brain Chip Socket** is nearly black on a dark card.
- [ ] **Main Street's ▶** scrolls the street, and ▶ means go on every other button.
- [ ] **The Stunts result:** on the card after a show the medals won are gold pills while the gold medal's is dark.
- [ ] **The Green Cup and the Country Cup** are both a gold cup on green, in All cars and on the cup list.
- [ ] **The album's first card** on an upright screen points at a dark wall.

## Waiting for the owner (do not act on these)
- **Saves across devices, for every game** (owner, 2026-11-20: wanted at some point, not now). Google Save
  stays as it is, behind Parent Corner, until the owner picks this up. Do not remove it and do not extend it.
- **Play Store.** The developer account, the site repository that lets Android trust the game, the signing key
  and the 12 testers are the owner's steps. `android/ANDROID.md` has the walk-through.
- **A real tablet check.** No release has been checked on a real device by the task. Say so in each release note
  when a change needs one.

## Roadmap notes
- 2026-11-20: plan written from the owner's review of enhancement ideas. "Race together on one tablet" was
  turned down. Pace set to one run every 4 hours.
- 2026-11-20 (v1.11.2): M0 boxes 1 and 2 done. Checklist rewritten around `npm run check` and `npm run sweep`,
  with the check run again on the release commit (the release script now insists). Added the M1 box "Hands-off is
  last again", found when the sim had to pass or fail instead of print. Rule learned: a check that only prints is
  not a check; every script in the checklist exits non-zero when its target is missed.
  Also: British spellings had come back in the changelog, roadmap and comments (the -our and -re forms), so
  `npm test` now runs `scripts/test-spelling.mjs`, which fails on them. The sweep's first full run left 28 headless
  Edge processes behind and was cut short by a source file saved during it; the script now closes the browser and
  everything using its profile, and says so when the page reloads under it. Never edit files under `src/`,
  `index.html` or `styles.css` while a sweep runs. Pacing: v1.11.1 and v1.11.2 were fix and tool releases. At most
  one more M0 release (v1.11.3, the picture guard plus "What's new" and the release workflow) before the next
  release must move the game forward; if M0 is not finished by then, the rest of M0 rides along with M1 work.
- 2026-11-20 (v1.11.3): the words box shipped as v1.11.3. That makes three fix or tool releases in a row (v1.11.1,
  v1.11.2, v1.11.3), so **the next release must move the game forward (v1.12.0)**: the rest of M0 (picture guard,
  release workflow and "What's new", install and update tests, back button) now rides along with M1 boxes, one
  or two per release. Added four boxes from this build's picture review at the top of M1 (Lab words, steering
  arrows, portrait Main Street, small word polish). Rule learned, seen twice (v1.11.2's flags from a made-up save,
  and pictures taken with `show()` that never repainted the screen): pictures for review come from a real save
  and open each screen the way the player does. Also: the audit's "must be on screen" check only knew green
  buttons, so the Rank hint could fall off a short screen; it now names the hint and the Rank up button too. When
  a screen gains its one action line, add it to that check.
  Seen once: a sweep run alongside `npm run check` timed out loading the page at its 4th size; the same commit
  swept clean alone. If it happens again, give `load()` in sweep.mjs one retry and never run the two together.
- 2026-11-21 (v1.12.0): the first release that moves the game forward after four tool releases: a horn button
  (taken ahead of its turn as the smallest new thing to use), Turbo Lab in plain words and darker steering rims.
  The rest of M0 still rides along, one box per M1 release. Added an M0 box so the sweep's race pictures come from
  a played save and the sweep opens one sheet per screen: two v1.12.0 finds (the hidden horn in every race picture,
  a colon in a closed sheet) were things the pictures could never show. Rule kept from v1.11.3: a one-time tip goes
  in `turbodash.tips`, not the save, so it needs no save port. Next: Main Street in portrait or small word polish
  can ride along, but the next release's main piece is Faces and reactions or Rival of the week (after the
  hands-off fix), so the game keeps moving forward.
- 2026-11-21 (v1.12.1): a fix release from the M1 boxes in order: portrait Main Street, Lab benches, the Toy Track
  World camera, small words, and hands-off last at every level. The run started late: the scheduled run stopped
  at its very first command on a permission prompt nobody was there to answer. The owner asked for a lasting fix:
  `.claude/settings.local.json` (git-ignored) in the games folder and each game repo now allows the tools a run
  needs and denies force pushes and hard resets. Rule learned (seen with both the hands-off gate and the camera):
  first check that a tool measures what its name says. The "hands-off" bot pressed Turbo, and the camera's
  "8.5 steps back" was really about 12 at race speed. A probe picture of the exact moment (`--probe` with a script
  that moves the cars) found the camera cause in two tries. Keep such probes in `scripts/probes/`, and the sweep
  box above now asks for the curve frame. Pacing: v1.12.1 is one fix release, so the next release must move the
  game forward. Its main piece is **Rival of the week** (now unblocked by the hands-off fix), with **Faces and
  reactions** if it fits. The M0 picture guard and the sweep box keep riding along one per release.
- 2026-11-22 (v1.13.0): Rival of the week shipped, the main piece the last note asked for, so the game moved
  forward after one fix release. It came from a run that wrote the whole box, sim gate included, and then stopped
  before committing or releasing; its lock went stale and this run found the work uncommitted. Seen twice now (the
  v1.12.1 run stopped on a permission prompt): **commit each working step locally as soon as `npm test` passes**, so
  a run that stops leaves a commit with notes, not a dirty tree the next run has to judge. Next: **Faces and
  reactions** as the main piece (it reuses the rival card's car drawing), with the M0 sweep box riding along.
- 2026-11-22 (v1.14.0): Faces and reactions shipped, the second release in a row that moves the game forward. The
  run that built it committed its work and then stopped in its sweep, so this run only had to check, review and
  release (the commit-early rule paid off). This run's sweep timed out at 1280x800 while another game's headless
  smoke test was running; the same sizes swept clean right after. That is the second sweep timeout from a busy
  machine (2026-11-20 was the first), so `npm run sweep` now waits, up to 20 minutes, until no other headless Edge
  runs, and says so (probes do not wait). Rule: **a sweep or check timeout is first checked against other
  headless browsers on the machine, never "fixed" in the game.** The picture review again found a thing only a
  moving picture shows (the countdown covering faces): probes for a new on-screen thing take one frame in the
  countdown and one just after GO!. Also seen in this run: a review fix (a taller face row) was checked with a probe
  picture only, and the next sweep found it pushed Next off a short screen. Rule: **every change made after the
  sweep is swept again at the sizes it touches before the release commit.** The M0 sweep box did not ride along this time (the run went into finishing
  v1.14.0); the next release takes **Boss rematches** as its main piece and the M0 sweep box with it, since the
  sweep still opens no sheets and shoots no result card.
- 2026-11-22 (v1.15.0): Boss rematches shipped as the main piece, with the M0 sweep box riding along, as the last
  note asked. Third release in a row that moves the game forward. The sweep's new pictures of cards that open on a
  tap found four layout problems that were already live (a boss line off the card, a tilted title box into the
  line under it, Wind-Up's Race button under the card's edge, Next under the result card's edge after a gift pick
  on screens 360 to 600 px tall). Rule learned, seen twice now (the rival card in v1.13.0 and these): **a card that
  opens on a tap is not checked until the sweep opens it filled in**, so every new card gets a sweep step with real
  content the release it appears. The audit's "needs scrolling" check also only looked at the screen's edge; it now
  looks at the edge of a card that scrolls. Two sweeps timed out mid-run when another game's headless test started
  after the sweep had checked for a quiet machine (the third and fourth sweep timeouts from a busy machine, after
  2026-11-20 and v1.14.0); the same sizes then swept clean. `npm run sweep` now waits for a quiet machine and runs a
  timed-out size once more, instead of failing the whole run. Also, this run once saved a source file while a sweep
  was running (the existing rule says never): the sweep was already red, but the rule stands. Next: the
  **v1.12.1 picture review leftovers** box (it now also lists the v1.15.0 review's older finds), which closes M1
  with its target, and the M0 picture guard riding along.
- 2026-11-23 (v1.15.1): the M1 leftovers box shipped as a tidy-up release and the M1 target passed, so M1 is done.
  The run that started the box committed its work and stopped before the sweep; this run checked, finished and
  released it (the commit-early rule paid off again). This run was also paused once by the owner mid-run and carried
  on when asked. The new 360x740 sweep size found three layout problems at once that had been live for many
  releases, and the picture review found two more at that size. Rule (it follows the "phone first" rule in
  games/CLAUDE.md): **the sweep's sizes cover every screen shape the rules name**, so an upright phone is now one of
  them. Seen once in this run: a background `npm run sweep` failed with "command not found" while the same call had
  worked an hour earlier; `node scripts/sweep.mjs` worked. If it happens again, call the scripts with node in
  background runs. Pacing: v1.15.1 is one fix release after three that moved the game forward, so the next release
  must move the game forward: **M2's first real box, three traits per car**, with the M0 picture guard riding
  along (scoped in its notes). The new v1.15.1 leftovers box sits at the top of M2; take one or two of its items as
  the release's polish, not as a release of its own.
- 2026-11-23 (v1.16.0): M2's first real box, car traits, shipped as the main piece, so the game moved forward after
  one fix release, as the last note asked. Seen twice now (v1.12.1's "hands-off" bot that pressed Turbo, and this
  run's car ladder sorted by the raw `speed` field, which put a slower car "one up"): **a gate is only as good as what
  it measures. When a change touches car stats, check that every sim gate orders and judges cars by what they really
  do (`statsFor` plus the home bonus on that track), not by a data field.** The checklist's step 1 now says so. The
  picture review again found grown-up words and a tile that looked like a choice on the new card: the helper that
  sees only pictures earns its place every release. Gap found while reading games/CLAUDE.md: Turbo Dash has no
  speaker button on its explainers, so M2 has a new box for it. The M0 picture guard did not ride along this time
  (the traits box filled the run). Next: **the "Best on" badge** as the main piece (it needs the per-track best car,
  which the sim ladders now compute honestly), with the picture guard or the read-aloud box riding along.
- 2026-11-24 (v1.17.0): the "Best on" badge shipped as the main piece with the M0 picture guard (race frames for the
  four classic worlds), so the game moved forward for the second release in a row and the guard finally rode along
  after five releases of waiting. The guard box was too big for one run, so it was split: Toy Track World and the
  screens are a new M0 box. The M0 target (a missing boost pad turns the check red) passed. Seen a third time now
  (the "hands-off" bot that pressed Turbo, the car ladder sorted by a raw field, and this run's first guard frames,
  where the boost pad sat under the cars or behind rivals): **a check must be shown to see the thing it guards.**
  Every new check is run once with the thing broken on purpose before it counts, and its sample is picked by what is
  on screen, not by a distance or a count. The checklist's step 1 now names the guard and the four sim gates. Also
  found: the Rank 16 save drives its fastest car, so a new thing that depends on the car (the Best pill) never showed
  in the sweep until the sweep set up a save that shows it. That is the v1.15.0 rule ("a card is not checked until
  the sweep opens it filled in") again, so no new rule. Next: **Explainers read aloud** as the main piece (games/
  CLAUDE.md asks for it and Turbo Dash has none), with the guard's Toy Track World frame riding along.
- 2026-11-24 (v1.18.0): Explainers read aloud shipped as the main piece with the guard's Toy Track World frame, as
  the last note asked. Third release in a row that moves the game forward. Again a run built the box, committed it
  and stopped before releasing (its lock went stale after 8 hours), but this time it also left the Toy guard step
  uncommitted with no accepted picture: the next run had to judge a dirty tree. The commit-early rule (v1.13.0) holds;
  it now also covers half-done tool steps: **commit a tool step only once it has been run green and seen red, and
  stash anything that has not**, so a dirty tree always means "work in progress from this box". The Toy guard's first
  frame was picked by distance again and showed no coins: the v1.17.0 rule (pick by what is on screen) caught it
  before it counted. The sweep found the new speaker under the boss card's edge at 1024x600, a size between the two
  the old boss card rule covered; the audit's on-screen check caught it because the box added the speaker to it.
  Next: M0's picture guard for the screens (Garage first) and the Android back button can ride along, and the main
  piece is **a second special car per world** (M2), so the game keeps moving forward.
- 2026-11-24 (v1.19.0): a second special car per world shipped as the main piece, the fourth release in a row that
  moves the game forward. The M0 screens guard and the back button did not ride along (the box, its balance work and
  a machine problem filled the run); the next release takes the screens guard with it. Two numbers set by feel were
  wrong and only a measurement showed it: the first earn goals (a car one bot day after its world opened) and the
  first booster power (9% of a whole race). With the boost pad guard frame (v1.17.0) and the trait ladder (v1.16.0)
  that is the same lesson again, so it is now a rule: **a new goal, price or power gets its number from a
  measurement (the career run's counters, or the same seeded races with and without it), written in the notes.**
  Also new: this machine had no sound output during the check (Windows listed no audio device), and the read-aloud
  step failed on that alone. Like a timeout on a busy machine, it was checked against the machine first, and the
  test now names that case instead of failing; nothing in the game was changed for it. Gap found: the special car's
  counter only shows in the Garage, so a child racing on the Moon never sees the rings add up; it is in the leftovers
  box below. Next: **Strategy bots** (M2) as the main piece, with the M0 screens guard riding along.
- 2026-11-24 (v1.20.0): Strategy bots (M2) shipped with two boxes riding along, the M0 Android back button and the
  special car counter from the leftovers box, so the release has something new to see and to use and the game moved
  forward for the fifth release in a row. The M0 screens guard did not ride along again (second time); the next
  release takes it first. What the bots showed: at Rank 40 all four strategies are within 1%, because every bot has
  bought everything by then. A pacing target read only at the end hides where choices matter, so the gate also reads
  Rank 10, 20 and 30 (21% apart at Rank 10, inside the 25% rule). Rule (fits every game, added to games/CLAUDE.md):
  **strategy bots are compared at several milestones along the way, not only at the end.** The M2 target's car half
  failed as written (Wind-Up Rocket is best on all 32 tracks at full upgrades), so a fix box sits above it and the
  target's wording was made measurable in the open (its notes say why). Seen again (the v1.16.0 rule): the career's kid
  bot still picks its main car by the raw `speed` field. It is a player model, not a judge, so it stays for now, and
  the new "Every car has a place" box moves it to the Best rule when it changes the cars. The picture review saw a
  sideways bar in the Garage at 360 px that the audit had never flagged (it only looked at the screen's edge). The
  audit now flags any panel that scrolls up and down and also sideways; seen red, it found the Word Lap's answers cut
  off on an upright phone too. Also learned: a new sweep step can change what later steps measure (the Moon step
  marked the rival card seen, so the boss tab was measured with the rival chip for the first time, and a squeezed
  boss card showed up); that was a real older bug, not noise. Next: **the M0 screens guard** and **Every car has a
  place** as the main piece.
- 2026-11-25 (v1.21.0): the M0 screens guard and **Every car has a place** (M2) shipped, as the last note asked, so M0
  is done and the game moved forward for the sixth release in a row. The design came from measuring first (the
  v1.19.0 rule): a probe showed that traits on their own change race times by about 1%, so no trait could ever decide
  the best car, and that the Boost Buggy's power was worth 8.4% of a race while the Best rule counted 2.5%. Track
  kinds (a 6% bonus for the matching trait) and a 10% home bonus spread the end game to five cars, at most 10 of 32
  tracks each. The target's first line still misses (20 to 24 of 29 cars are ever the best), so a fix box sits above
  it, and `npm run bots` holds a floor so the count can only go up. A second new box: three of the four special car
  powers are worth about 0% of a race (the Moon Hopper's is -1.1%). Seen once in this run, and it breaks the
  commit-early rule (v1.13.0): a step commit went in with `npm test` red, because the commit was chained with `;`
  after the test, not `&&`. It was fixed in the next commit, before anything was pushed. Rule: **a step commit is
  always chained to a passing `npm test` with `&&`**, the same idea as `set -o pipefail` for releases. Also learned:
  the default `npm run career` is not seeded, so its Rank 40 day moves by a few days from run to run (549 to 555
  here). A gate on one of its counts belongs on the seeded runs in `npm run bots`, where it repeats exactly. The picture
  helper found that the sweep's two new pictures showed the wrong screens (the rival card opened first), which is the
  v1.17.0 rule again (a check must see what it guards): a sweep picture step now returns whether its screen opened,
  and a false fails the sweep. Next:
  **Side cars have a place** as the main piece, with a Small delight (holiday decorations, the season is near) as its
  polish.
- 2026-11-25 (v1.22.0): **Side cars have a place** (M2) and the holiday decorations (Small delights) shipped, as the
  last note asked. A run built both, committed them, and stopped before the release with no note in either box; this
  run found three commits ahead of origin, ran the whole check and the sweep on them, and released. The check was
  green, but the sweep was red (Drive it! under the edge at 1024x600 on every home-track car), so the commits had
  never been swept, and nothing in them said so. That is the second time a run stopped with no note (v1.18.0 too), so
  step 1 of "How the task works" now asks for a `Stopped at:` line in the box with every step commit, naming the
  checks that have run. The M2 target's three lines all pass now (29 of 29 cars ever the best, at most 10 of 32 at the end, bots
  within 1% at Rank 40), but the target stays open until the two boxes above it are done, because the special car
  powers box can move the end-game spread. The game moved forward for the seventh release in a row. Next: **Special
  car powers help at home** as the main piece (the first leftovers box is a backlog that each release takes a piece
  of), with one or two lines of the v1.21.0 picture leftovers as its polish.
- 2026-11-25 (v1.23.0): **Special car powers help at home** shipped as the main piece, with one line of the v1.21.0
  picture leftovers (the Best card's picture of the car being driven) as its polish, as the last note asked. M2 is
  done: its target passed on this build, and the two picture leftovers boxes moved to their own section under Small
  delights, because they are backlogs each release takes a piece of and kept the milestone open with nothing left to
  measure (decided in the open in the target's notes). The game moved forward for the eighth release in a row. What
  kept coming back: measurements that do not repeat. v1.21.0 found the default career unseeded, and this run found
  the perk probe 1% off for the same car (the race counter seeds rival lanes and luck), which hid every 1% effect it
  was meant to measure. It also measured only fully upgraded cars, so the first Snow Cat power (worth 5.6% with no
  Lab) reached `npm run sim -- best` before anything caught it. Rule, in "Measure a number before it ships": pin every
  random source, show 0.0% for the same car twice, and measure an early garage as well as a full one. Next: **M3, Moon
  4 more tracks** as the main piece (a meteor shower and a crater jump), with a line of the picture leftovers as polish.
- 2026-11-26 (v1.23.0 and v1.24.0): this run found v1.23.0 built but unreleased (changelog and roadmap said "shipped",
  no version bump, no What's new entry, never swept) and released it, then built and released **Moon, 4 more tracks**
  (M3's first box). What kept coming back: a run that stops part way leaves a release that looks finished (v1.18.0,
  v1.22.0, v1.23.0). `npm test` now fails when the newest changelog entry and `package.json` disagree, so the
  changelog, the bump and the What's new entry land in one commit (rule in step 1 of "How the task works"). The same
  stopped run also left its sweep and a dev server on 5184 running for nine hours. The next sweep's "is it up?" check
  was answered by that old server. The sweep now stops a dev server on 5184 and any sweep Edge before it starts
  (seen red with a stand-in server, which the first version, matching by path, missed). Randomness again (the second
  time after the perk probe): the Best badge gate did not pin the race counter, so adding tracks flipped a call on
  an old track. Pinned, and trying other garage seeds showed the Best rule only fits the gate's seed (v1.23.0 too),
  so **Best badges hold on other garages** is now the next box, ahead of the Ocean. Tooling lesson, written here so it
  is not repeated: never link `node_modules` into a git worktree with a junction. A forced `git worktree remove`
  followed the link and emptied the real `node_modules/.bin`, and `npm ci` (after stopping the leftover sweep that
  held a file open) put it back. The game moved forward in both releases. Next: the Best badges box as the main
  piece, with the What's new card's 🔊 speaker and its place in the sweep (picture leftovers) as polish.
- 2026-11-26 (v1.24.1): **Best badges hold on other garages** done as the main piece, with the What's new card's 🔊
  speaker, two columns and its place in the sweep (picture leftovers) as polish, as the last note asked. A fix and
  tools release after eight that moved the game forward, so the next one is new game. What kept coming back, now the
  fourth time: a measurement whose own luck is as big as what it judges (v1.21.0's unseeded career, v1.23.0's perk
  probe, v1.24.0's unpinned race counter, and now the Best gate's three races, where five of eight failures were
  luck). Rule in games/CLAUDE.md ("A check's luck stays smaller than its line"): measure the luck of two runs of the
  same thing, race close calls again until it is well under the line, race a failing call many more times before
  blaming the game, and pass on more than one seed. Also learned: a world average can hide a big swing (the Moon
  Hopper's power is worth 1% to 8% by track), so per-track numbers live in a measured table with a test for every
  track, and the next M3 tracks must run `node scripts/probes/best-table.mjs`. Written into the Ocean, Glacier and Toy
  boxes' first step. Tooling slip, written so it is not repeated: `git checkout <file>` to drop one experiment threw
  away the rest of the uncommitted work in that file. Commit a working step before trying an experiment on top of it.
  Next: **Ocean, 4 more tracks** (a shipwreck tunnel and a whirlpool), with a line of the picture leftovers as polish.
- 2026-11-26 (v1.24.1, second run): the run before stopped with v1.24.1 made but not committed (bump, notes and What's
  new written, lock left 7 hours old) because its sweep was red: the new What's new picture check failed at five sizes
  on one pixel of `scrollHeight` rounding while every line showed. This run fixed the check (it measures where the
  lines sit), saw it red on purpose, and shipped. Seen before: v1.18.0, v1.22.0 and v1.23.0 were also left built and
  unreleased. New rule in "How the task works" step 1: a new sweep check runs green at all 7 sizes before the commit
  that adds it. Also seen again: the read-aloud voice start can't be checked on this machine (Windows itself cannot
  speak through its sound output), so it has said NOT CHECKED for two releases. A real tablet check of the 🔊 is in
  the release notes. And the new check only knew the screen's edges, so OK hidden under the scrolling card's edge at
  740x360 passed it, though games/CLAUDE.md already says a button under a card's edge counts as off screen. Only the
  picture review caught it. The check now walks every clipping box around each line and button. Next is still
  **Ocean, 4 more tracks**, and it must move the game forward.
- 2026-11-28: Ocean released as v1.25.0. Seen twice now, a step that changed a screen's layout was committed without
  the sweep, and only the release sweep found the break (v1.22.0's Garage at 1024x600, and this box's white badge,
  which wrapped "Win 🌑 first!" and pushed the lock onto the track's picture). New rule in "How the task works": a
  step that changes `styles.css` or a screen's markup runs the sweep at every size before its commit, or its
  `Stopped at:` line says "not swept". Also seen: two career runs of the same commit gave Rank 40 on day 530 and 534
  (the default career is unseeded), so a note quotes the release check's run. Next is **Glacier, 4 more tracks**.
  The v1.25.0 review's Midnight Zone headlight point is in the picture leftovers.
- 2026-11-29: Glacier released as v1.26.0 (the run before built the tracks' data and drawing and stopped before any
  check, with nothing in the box; this run continued from it). What came back: (1) a thing that moves far ahead is a
  speck in the picture, now the third time (rockets, turtles, penguins), so it is a rule under "Rules from the owner".
  (2) The strategy bots, not the default career, caught one car on more than a third of the tracks at the end: the
  top car of each kind takes its kind's tracks, and the bots had not earned the Snow Cat (its drift goal sat right at
  what a bot drifts). The Snow Cat goal moved from 120 to 100 in the open, and the Toy box now says to count kinds and
  run the bots early. (3) A drawing check could not tell a color set from a color drawn (the road's layers set every
  color every frame), so the layers set a color only when they fill. Also seen: another game's screenshot tool cleared
  this sweep's headless browser mid-run, so the sweep hung; stopping it and sweeping again on a quiet machine worked.
  Next is **Toy World, 4 more tracks**, then the Stunt Show. Two releases in a row moved the game forward.
- 2026-11-29 (v1.27.0): Toy World's four tracks released (Double Loop, Toy Box Jump, Choo-Choo Chase, Bedtime Dash),
  built, checked and shipped in one run, with `npm run bots` run early as the box asked (green the first time, the
  kinds counted: 16 Fast, 17 Grippy, 15 Tough of 48). What came back: the first sweep frame of a new thing showed it
  too small to read, now the fourth time (rockets, turtles, penguins, the train), so the "moves near the car" rule now
  also says big enough to read. New: a launch that grows with speed had no ceiling, and only a probe with the fastest
  full car showed it, so a rule says to check a new launch at both ends. Also learned: the Best table's probe seeds
  follow the track order, so adding tracks between old ones moves the old rows by luck (up to 0.6% here) while the
  tracks themselves are unchanged (checked sample by sample). Three releases in a row moved the game forward. Next is
  **Stunt Show in Toy World**, with a picture leftover as polish.
- 2026-11-30 (v1.27.0 shipped): the run before built and checked v1.27.0 and stopped with the release uncommitted, its
  notes already saying "Released". This run committed it, and the picture helper then found the train unreadable and
  the night room lit like day, so both were fixed before the push (the room reflection lit the floor, not the lamps;
  the rail moved to the inside of the curve, which also cleared another stretch of track it came within 3.4 of). New
  rules: a new thing's frame goes to the picture helper in the step that adds it (the third release in a row whose
  review found its new things reading wrong), and "Released" only after the push. New tool: `npm run sweep -- --race
  <frames>` takes only those race frames, about 12 s each, for picture fixes. Also seen: the career run's world days
  move by a few days between two runs of the same commit (Toy 398 and 401), so a release's notes quote the check on
  the release commit. The Stunt Show box now has a plan in four steps. Next is **Stunt Show in Toy World**, step 1.
- 2026-12-06 (v1.28.0): the run before built all of the Stunt Show and stopped before its release with two small card
  fixes uncommitted. This run kept them, swept every size clean, and showed the frames to the picture helper, which
  found the coin count popups ("+15") reading as stunt points beside a points counter at 0: an old popup took a new
  meaning in a new mode, a case of "one name, one meaning". Fixed before the push, with a check seen red. Rule
  strengthened: a step that adds a sweep frame quotes the helper's verdict in its `Stopped at:` line, or it is not done
  (the fourth release whose new frames reached the helper only at the release). The review's older and look-only
  findings went to the picture leftovers. Three releases in a row moved the game forward. Next is **Hide what cannot
  run**, then the M3 target.
- 2026-12-06 (v1.28.1): **Hide what cannot run** built and checked in one run, for v1.28.1. A device with no 3D hides
  Toy Track World and all it gives, and its rank cap stops at 35, proved by a new no-3D career step in `npm run check`
  (seen red: stuck at Rank 36 with the old cap). What came back: a fuller state than the sweep's saves broke a screen
  for the third time (the world bar with four worlds pushed the Earth cards into each other; before it, v1.22.0's home
  line and v1.24.1's What's new card), so a rule says the world bar is a bar that grows, swept full (`s-tracks:allworlds`).
  Also a rule that a 3D world's things carry their world, so the next 3D world (Cloud Kingdom) hides the same way. Own
  slip: a source file saved during a sweep reloaded its page, as the checklist warns; the sweep ran again. New fix box
  from the picture review: the top rank's gauges. One fix release after three that moved the game forward. Next is
  **The top rank shows no gauges to fill**, then the M3 target.
- 2026-12-07 (v1.28.2): **The top rank shows no gauges to fill** and the **M3 target** in one patch release. The run
  before built the top rank's gauges and stopped before its sweep, with the target's career check started uncommitted;
  this run swept, took the helper's verdict, saw the target's check red (a 100-day line fails Moon and Ocean), and
  shipped both. M3 is done. Polish: the oldest have / need leftover (red prices). New lesson, seen once: the game draws
  emoji as pictures, so a sweep check that matches "🪙 1500" as text finds nothing; the new check failed with "no
  price to check" instead of passing, which is how it showed. If a check is caught passing on nothing again, the
  audit gets a helper that reads a line's text with its pictures. Gap found: the 3D view has no case in a frame gate,
  so it is step 1 of Cloud Kingdom. The Cloud Kingdom box is split into four steps. Two fix releases in a row
  (v1.28.1, v1.28.2), so **the next release must move the game forward: Cloud Kingdom (v1.29.0)**.
- 2026-12-08 (v1.29.0): **Cloud Kingdom** built in four steps in one run and shipped: a frame gate for the 3D view
  (`npm run frames`, a gap the rules for every game named), the rules behind `soon` (a world still being built now
  stops the rank cap at its rank and is hidden like a world with no 3D), the sky look, and the screens. What came back:
  the picture helper found each new thing's first frame reading wrong, again (sails for flags, skid marks for wind, a
  car "parked in a cloud"), and the step rule (frames go to the helper in the step that adds them) caught all of it
  before the release: four passes, each fix seen in the next. New rules: bots read the shown lists (the career's Hard
  switch waited on hidden tracks and ran the Toy era 30 days slow), and never end a committing `&&` chain with `&`
  (own slip: it ran a commit and a sweep in the background and a second sweep started on the same port). The Cloud
  Kingdom box was split once more: its special car is the next box, then the M4 target, which the career run already
  meets (Rank 45 on day 759) and the frame gate's low cases hold. The release moved the game forward after two fix
  releases. Also seen: the family's play server on port 5183 was not running during this run (not touched).
- 2026-12-08 (v1.30.0, not released): **Cloud Kingdom's special car** (the Cloud Puff) built and measured, with the
  oldest repeated picture finding (brown 3D coins) as polish, and held back: the Best gate went red. Side by side on six
  seeds it showed the gate, not the Puff: one random stream drew every garage, so a new car redrew them all, and on
  pinned garages v1.29.0 itself fails half the seeds. New fix box **The Best gate reads lucky garages** ahead of the
  release, with the rule from games/CLAUDE.md it breaks (a check's luck stays smaller than its line). Lesson, seen
  once: a seeded sample drawn in list order changes completely when the list grows; draw each item from its own seed. What came back: a power that only adds boost time is
  worth almost nothing on a full garage, the same finding as v1.23 on the classic engine, so the Toy engine now has the
  same kick (one `KICK`). New this run, seen once: a new car of the same kind as its neighbor, a step faster and earned
  sooner, took all of the Sky Streak's wins (`npm run bots` would have failed; one career run showed it first). The
  ROADMAP lesson says to pick a new car's kind against the cars next to it. Own slip: a throwaway git worktree with a
  junction to `node_modules`, removed with `--force`, emptied the real `node_modules` (restored with `npm ci` from the
  lockfile). Never link `node_modules` into a worktree; copy what a probe needs, or run it from the checkout at a
  commit. Next is the Best gate box, then the v1.30.0 release, then the **M4 target** (its two checks are steps of
  `npm run check` already), then M5.
- 2026-12-11 (v1.30.0 released): the Dec 9 run committed v1.30.0 and passed `npm run check` on it, then stopped
  with the sweep, the picture helper and the release not done and its lock left (the fifth run to stop between a
  built release and its push: v1.18.0, v1.22.0, v1.23.0, v1.30.0 twice). This run swept it, and the helper found the
  release's own polish (gold 3D coins) still reading as flat orange discs: the coin change went into the release with
  no helper verdict, the step rule's fifth miss. Fixed (painted, unlit coin faces) and read "ok" before the push. New
  rule in step 1: a polish fix of something a review flagged is done only when the helper reads it as fixed. Also
  fixed in the open: the checklist said the sweep takes 20 minutes at 7 sizes, it takes 40 at 8, so a run that plans
  its release around 20 runs out of time. The M4 target is met and ticked; M5 (Make your own) is next, starting with
  the track builder prototype. Seen once: the sweep's race frames timed out loading the game while a career run
  shared the machine, and passed alone (run the career before or after a sweep, never beside it).
- 2026-12-11 (v1.31.0): M5 began. The track builder prototype shipped in one run: the rules (step 1, behind
  `npm test`), the screen (step 2), and the release. The step rule for the picture helper worked as meant: its first
  read of the new screen found seven things (a faint glowing square, a ramp and booster that did not read, a loop
  sharing the booster's mark, "Make a loop" against the loop piece, unclear undo and start-over pictures, the tab shot
  under the Rival card), all fixed and read fixed before the release. Seen once, written in the ROADMAP lessons: a tray
  that only refuses what breaks a rule at once still trapped 74 in 100 random builds, and a canvas arc flag drew every
  left turn the long way while every node test was green (now a shape check). Seen twice, a new rule: the track list's
  tab row is full. The next box (The builder) was rewritten: undo, the six pieces and the refusal shipped already, so it
  is saving tracks, more pieces, and checking a saved track on load. Three releases in a row (v1.29 to v1.31) moved the
  game forward. The sweep took 40 minutes at 8 sizes again, as the checklist says. Own slip: the red dot for the helper's last finding went
  into the release commit unswept (checklist step 3 says to sweep a fix made after the sweep) and failed every size at the
  full sweep; fixed and swept again before the push, which cost a second 40-minute sweep.
- 2026-12-11 (v1.32.0): M5's second release. The builder box was split into four steps (kept tracks' rules, the My
  tracks screen, the release, more pieces), and the first three shipped in one run. Seen this run: the first two-size
  sweep caught two bugs no node test could (a hidden list keeps its old scroll, and the builder's buttons waited for the
  board's measured size), and the picture helper caught a tip line that promised a race where the tap opens the builder.
  Both point at the same habit: a check of a new screen opens it the way a child does (from the real button, after
  another screen), and its words are read against what the tap really does. Seen twice, a new line in the checklist:
  its timings are the ones the last release printed (the check took 10 to 27 minutes against "about 7"). Three releases
  in a row (v1.30 to v1.32) moved the game forward. Next is step 4 of The builder (new pieces, measured with the slowest
  and the fastest full car), then Share a track.
- 2026-12-12 (v1.33.0): M5's third release, and the builder box is ticked. The new pieces shipped in one run: the rules
  measured with the slowest and the fastest full car (no launch from a hill, a cloud's landing 7.5 units or more before
  the next gap or loop in 126 flights), then the tray, a picture card for new pieces, and the release. The picture
  helper's first read found three of the four new pictures wrong (a hill from above read as a bush, the cloud borrowed
  the ramp's arc, and "Ride the rainbow" named no effect), and the hill's first redraw read as a cone. Seen twice, a new
  rule: a new picture borrows no other picture's mark, and a thing with height is drawn from the side. New pieces' race
  findings (a narrow rainbow band, a cloud frame shot before the lift) went to the leftovers. Own slip: the rules step's
  commit followed a separate passing `npm test` instead of being chained behind it with `&&` (the step rule's words).
  Three releases in a row (v1.31 to v1.33) moved the game forward. Next is Share a track: no server, so a code a grown-up
  can type, or a picture code (the box needs a plan: a short text code from the pieces fits, 48 letters at most).
- 2026-12-12 (v1.34.0): M5's fourth release: **Share a track** in one run, in three steps (the rules, the screens, the
  release). No server: a track's code is its pieces and a check letter, the picture code is a QR code of a link to the
  public site, and a link puts the track on the shelf. What came back: the step rule's commit slipped again, this time
  through a pipe (`npm test | tail` hid a red emoji check), so step 1 of how the task works now says the test before a
  commit writes to a file or runs under `set -o pipefail` (seen twice). New, seen once and closed by a check: on a 360
  px phone the turned title of a long-titled screen lay over the middle of ◀, so a finger on ◀ tapped the title, and
  every check had clicked ◀ from a script (the rule for every game, "a check taps only what a player can tap", now has
  an audit line for every ◀). Also seen: another game's headless checks shared the machine, the sweep's browser died
  once and left its Edge and dev server running (stopped by hand, only this checkout's), and the sweep then waited for a
  quiet machine and passed. A probe proved the bundled QR library in a production build and on the live site, where the
  dev server's sweep could not. Four releases in a row (v1.31 to v1.34) moved the game forward. Next is the **Car
  painter**, then Photo mode and the M5 target.
- 2026-12-12 (v1.35.0): M5's fifth release: **Car painter**, built in one run and released by the next (the first run
  stopped after the helper's first read and its fixes, with the release entries half written and no verdict on the
  fixes). The second read found that one of the three fixes (the 3D wheels' hub) still did not show from the chase
  camera, which is why a fix counts only once the helper reads its new frame as fixed. New, seen twice: a picture
  finding the run "decided to leave" was the same finding the next review made (the short-of-coins prices read as gold
  in both reads). A rule in step 1 of how the task works: a finding left as "already right" is measured from the pixels
  first, and a finding two reads make the same way is fixed, not argued. Five releases in a row (v1.31 to v1.35) moved
  the game forward. Next is **Photo mode**, then the M5 target (a bot builds 50 random tracks).
- 2026-12-13: Photo mode is done (v1.36.0), so Make your own has one box left, its target (a bot builds 50 random
  tracks). What came back this time: the run of 2026-12-12 built all of step 2 and stopped before any commit, with no
  word in the box, so this run had to read a 35 KB diff to learn what was done (the fourth run to stop mid-step, after
  v1.18.0, v1.22.0 and v1.23.0, and the first to leave nothing in the notes at all). A rule in step 1 of how the task
  works: a step writes its `Working on:` line in the box's Notes when it starts, before the first source edit, so a run
  cut off before its commit still leaves a map. Also seen twice in one release: a race overlay (the horn tip and its
  finger) lay over a card opened from a paused race, first the photo card, then the pause card itself, and the sweep
  had no picture of the pause card at all. A rule under the owner's rules: a card opened over a paused race hides the
  race's tips, and a card that gains a button gets a sweep picture in that step. And this run saved a source file
  during a sweep and lost the sweep: a line in step 1 now says edits go to the scratchpad until the sweep ends. Six
  releases in a row (v1.31 to v1.36) moved the game forward. Next is the M5 target.
  New box under Small delights: a photo album (the reads found no way to see a picture again in the game).
- 2026-12-14 (v1.36.1): Make your own's target passed (a bot builds 100 tracks and races each one the builder
  accepts), so M5 is done, and every milestone in this plan is done with it. Added **M6. Things to find and keep**
  from the Small delights list nobody had picked up (photo album, sticker book, replay, a pet), one box per release
  that moves the game forward, with a target the career run reads; its numbers are a guess written before the stretch
  is built, to be moved in the open once the sticker book's first step measures them. What came back: the 🏠 fix was
  read as "still pale" on its first frame, the fourth time a fix of a picture finding was not fixed on its first try
  (the rule that a fix is done only when the helper reads its new frame as fixed caught it). A pale picture is the
  other half of the dark-picture rule: a picture with light parts needs a colored ground, not white, so the rule under
  the owner's rules now says so. Also seen: the sweep has no race frame on a phone, so a top bar fix had to be shot by a
  probe; the next box that touches the race's top bar adds a phone race frame to the sweep. The machine slept through
  most of this run's first sweep (its notification came six hours after the start), so the lock was nearly stale; a
  run refreshes the lock as soon as it wakes. Seven releases in a row moved the game forward or finished a target
  before this fix release, so the next release (M6's photo album) moves the game forward.
- 2026-12-23 (v1.36.1, v1.37.0): v1.36.1 had sat committed for nine days, built and swept but never checked on its
  release commit (the run of 2026-12-14 stopped there). This run's check found the 3D frame gate red on every case at
  31.2 ms with almost no work: the machine was on Remote Desktop, whose screen runs at 32 Hz. The gate now runs with
  the browser's frame limit off and reads the machine's frame clock first, with tighter lines; the game already judges
  its frames against the screen's own. v1.36.1 shipped, then **Photo album** (v1.37.0), the first box of M6. What came
  back: three picture reads, the third time in a row that a fix of a read's finding needed a second try (the glow faded
  before any shot, as v1.36.1's 🏠 stayed pale), and a check that passed in probes but failed in the full sweep. A rule
  under the owner's rules: a check reaches a place the way a child does, and a new sweep step is probed on the late
  save too. Next is the **Sticker book**, whose first step measures the M6 target's numbers before tuning to them.
- 2026-12-23 (v1.38.0): **Sticker book** (M6's second box) is done. Its first step measured the M6 target before
  tuning to it, as the box asked: the career opens nothing new between Big Bruno and the Moon (about 80 days), so the
  target's "a sticker every 3 days in the first 60" moved in the open to what the game's content can meet (21 days
  while Earth opens, measured 7 to 17 over ten seeds), and a Small delights box (rare friends) is queued for the empty
  stretch. What came back, each now a rule: steps proved by probes of named steps failed in the full sweep (the second
  release running; a new step is probed once through the whole sweep first, under "A check reaches a place the way a
  child does"); a picture fix needed more than one try for the fourth release running (a finding about a kind of thing
  is checked on every thing of that kind); and the result pop placed itself from a box read mid-animation, the game's
  own one-off placement making the mistake games/CLAUDE.md names for checks ("A layout check reads a box at rest"),
  fixed with laid-out sizes. Seen once and caught by reading, not a check: a scripted edit put a trailing comment
  before the next statement on one line and turned the Fire Station's "!" into a comment (no check covers Main
  Street's badges; the book's step now checks the Trophy Room's). The next box is **Replay**.
- 2026-12-23 (v1.39.0): **Replay** (M6's third box). The replay is the race's own drawing fed from a tape, so there is one
  drawing to keep, and a test reads the 3D view's source for numbers the tape lacks. What came back: a picture fix that
  made a new problem (the TV frame lay over ◀), the fifth release running whose fix needed another try; the "is it on top"
  check looked only at a button's middle, so the new line looks at its edges. A gate that hung with no word (an error or a
  loop in a frame case) now has a time limit and names the error. The slow tools were the bigger cost: the sweep took 67
  minutes one size at a time, so it now shares its sizes among browsers, and the tests and the check's computing steps
  run side by side, with the steps that measure time still alone. Next is **A pet that rides along**, then the M6 target.
- 2026-12-23 (v1.40.0): **A pet that rides along** (M6's last box), and M6's target ticked, so M6 is done. The pictures
  took two reads, not four: the drawings were looked at in race frames before the first read. The release check went red
  three times, each for its own cause: the pets' coins moved which ocean car comes first (a real gap, fixed in the
  game), the rival gate shared one stream of luck between all tracks (fixed in the gate, same line), and the picture
  guard's Garage had the new tab. The last one should have been run in the step that changed the screen, so
  the check now runs its short browser steps first. The full sweep's own picture found a fault its audit could not (buttons
  under the edge that the audit scrolled to). Added two rules (a check that scrolls looks first, each case in a gate has
  its own seed) and planned M7 around the empty stretch between Big Bruno and the Moon. Next is **Rare friends**.
- 2026-12-24 (v1.41.0): **Rare friends** (M7's first box). Measured first: at the box's one race in twenty from day 1 the
  career would have met every friend before Big Bruno, so each arrives at its own rank instead, and the empty stretch
  before the Moon went from 42 to 47 days down to 15 to 21. The M7 target got its number (28) and its reader in the same
  release. What came back: the first look at a new drawing still finds a fault no check can (a deer read as a giraffe),
  and a word pop-up landed on the thing it was about. The first two-size sweep stopped with a browser "Internal error"
  whose exit code a pipe hid; the full sweep after it was clean, so it is noted, not chased (a second time opens a box).
  Two rules added under the owner's rules. Next is **Every car's place, without luck**.
- 2026-12-24 (v1.42.0): **Every car's place, without luck** and **The pets' small things**, so M7 is done, its target ticked.
  Two boxes in one release, since the first one shows the player little alone. What came back: a gate that asks "did it
  ever happen" passes on luck, so the new probe counts the days, and it showed the two cars at a few days on every seed.
  The first read found two pictures of one thing (the book's puppy was not the pet on the car), the same finding as the
  rare friends', so the rule under the owner's rules now covers every sticker. Planned M8 (Dino Jungle) around the empty
  end past Rank 45, with a first box that measures before it builds.
  Also: the first full sweep failed a new check that had passed alone. It compared two pictures pixel by pixel, and the
  browser draws a canvas with other soft edges once it has been read a few times. It now measures the pet's size. A check
  that compares pictures in the page allows for soft edges, or counts a color.
- 2026-12-24 (v1.42.1): **Look before building**, **The Rover's place** and **One jungle track, hidden** (M8's first three boxes). The
  first box paid for itself: the jungle's difficulty was going to be a step above Whirlwind Way, and a full garage wins every
  race there, so it starts at 15.2. The gate on "ever the best pick" now has a partner that counts the days. What came back:
  the first read of a new thing again found what no check could (a swing that read as a jump), and a check passed by luck,
  now a rule. The "world opens" box is split into four steps. One release in a row of fixes: the next one is v1.43.0 and opens
  something for the player. From the card's read, for the polish list: Again and Replay can mean the same to a child, Build
  is dull gray and looks switched off, and the 🏠 is small in its button at 740x360 and 360x740.
- 2026-12-24 (v1.43.0): **The world opens** (M8), all four steps in one release, the first new world since v1.29. What came back:
  the world bar broke for the fifth time, so it is a screen of its own now and can hold any number of worlds. Two things that
  looked fine were worth nothing until measured: the difficulty numbers past 14, and a car power on tracks without its thing
  (each a rule or a lesson now). The career's prices took four tries at 5 minutes each. A box was added for a Best badge that is off on a
  seed the gate does not read. Next is **Its boss**, which also fills the one long wait the jungle has.
- 2026-12-24 (v1.44.0): King Chomp, Dino Jungle's boss. The box asked for Rank 45 or 46 to fill a 37-day wait that v1.43.0's own cars had
  already filled, so it was measured again first and moved to Rank 48, in the middle of the real one. Added the box "Something new inside
  the last ranks" above the target, since the career's new reader still shows waits of 43 to 47 days. Rules added: a car with new parts is
  looked at on every card, and a prize is shown, not named (the picture helper found that no boss had ever shown the car he gives). The
  career bot had never raced a later world's boss again, though every run printed "windup 0, nimbus 0":
  a printed zero is read as a question. The check was red twice, each time on a gate that takes under 30 seconds and that a change
  had skipped (the picture guard after an engine line, the boss gate after a car's speed), at 14 minutes a try: the quick gates run in the
  step that makes the change. Next: that box, then M8's target.
- 2026-12-24 (v1.45.0): **Something new inside the last ranks** and M8's **Target**, so M8 is done. Two things came back. A new thing beside the
  road was not where the eye is (the fourth world with it): a rule now says to count what the camera sees past the road's own edge. And a wait
  was going to be filled by luck: three settings were raced before the friend was tied to the player's progress, so that is a rule too. The
  target's 28 was a guess and moved to 38 in the open. A look at the whole career, not only the box's stretch, found waits of about 100 days in
  its middle, which nothing had printed, so M9 is about them. Next is **One reader for the whole career**.
- 2026-12-25 (v1.46.0 and v1.47.0): all of M9: **One reader for the whole career**, rare friends in the five worlds that had none, and the **Target** (50 days,
  read 31 to 45). What came back: the pictures needed a second read again, but only for one or two drawings of eight, since the stickers were looked
  at on one sheet before any race picture. A place beside the road was measured before anything was drawn (`scripts/probes/stroll.mjs`), and showed
  that five Toy tracks cannot show a friend on an upright phone, so the plane flies over the road. The full sweep found one fault that a probe
  at one size had missed. Building the next box in a copy while the sweep and the check ran saved about an hour. Rules added: a picture
  shows the screen its name says, a counter is checked at its longest. Three releases in a row were things to see, so M10 is a new thing to do.
- 2026-12-25 (v1.48.0): **Last Car Out**, all of M10 in one release, the first new way to race since v1.31. Measuring before drawing changed the design
  three times: with the tracks' own rivals the bot won every race, an easing after losses left it at 1 win in 10, and with the rivals' whole
  speed from GO it was out in 8 seconds. What came back: an audit step that left something behind (now a rule), and a check that could not fail (the
  broken copies found three). `scripts/probes/shots.mjs` takes pictures of new cards in under a minute, so the helper read them before the first
  sweep. One size per browser in `scripts/probes/sizes.mjs`: a second page in one browser runs hidden and crawls. Next is the Best badge on
  Asteroid Alley, then a plan for M11 read from the career's numbers.
- 2026-12-25 (v1.49.0): **The Coin Truck**, the first box of M11, and the Best badge on Asteroid Alley closed. What came back: a guess written in a box as
  if it were found ("the rule misses tires and grip") was wrong by a wide margin, and one minute of racing showed it. A box's cause is a guess until a probe
  has turned that one thing alone. A number changed late (5 wins to 15) left its old value in the audit: a check reads such numbers from the rules
  (`CHASE.paint - 1`), never as a copy. The Best gate runs split over processes now. Next is the truck as a car to win, near the 24th win.
- 2026-12-25 (v1.50.0 and v1.51.0): **The Coin Truck as a car to win** and **The Moon opens bit by bit**, two of M11's three boxes. What came back: a sweep step
  that spoils the ones after it, for the fourth time, now in the pictures (the rule and the probe cover them). A new test found an old fault: small cars get
  a picture 1.2 widths high, and the truck was 1.27. An audit step looked for an emoji in a button's text, where it is a picture by then: a check of words
  reads the words. The sims beside the sweep doubled its time, so it runs alone. Three rules added. Next is M11's **Target**, whose cause is
  found and written in its box, and then a plan for M12.
- 2026-12-25 (v1.52.0): M11's **Target**, with a panda and a chick, so M11 is done. What came back: the bot's own rule was most of the last wait, as its box said, and
  the rest was two chances that can fall late together, so the filler is tied to ranks again. A price has to be raced too: the first guess at a dearer ladder
  put the pets off by days and brought the waits back. An audit step had the number of pets written in it (3), the second time after v1.49.0's count of wins: a check reads
  how many there are from the page or the rules. Planned M12 around the first hour, which nothing has measured.
- 2026-12-25 (after v1.52.0): M12's first box, **A newcomer and a clock**. The first reading of the first hour is far from the rule: 13 to 24 minutes with nothing new, against 3. Every
  milestone since M7 filled waits of days, where the career's bot counts in days and cannot see this. A stretch the player meets first is read first.
- 2026-12-25 (v1.53.0): M12's **Fix what it shows**. Turning one gauge at a time took a minute and ruled out three of four guesses, and it showed that cheaper ranks would only
  move the empty stretch. The rules were written and read before the card was drawn, so the one fault in them (what comes between two races) cost seconds, not a sweep. What came back: a button
  that says OK beside a button that does something reads as yes, so such a pair now says what the second one does (Later). The M12 target went from 3 to 4 minutes in the open.
  The sweep timed out at every size with nothing
  wrong: its audit takes about 620 seconds without the new steps, against a limit of 600. The two sweeps before most likely ran sizes twice (1564 and 1576 s, against 856 and 895 some releases back). The limit is 900 now, each size prints its audit's time
  and warns from three quarters of it, and `scripts/probes/audit-time.mjs` names the slow steps. Probes beside the strategy bots ran out of time too: browser checks wait until the bots are done. Next is **Runs of losses**, then fresh eyes on the first hour.
- 2026-12-26 (v1.54.0): M12's **Runs of losses**, begun by a run that stopped with nothing committed. Its "Working on" line and its tests made picking it up quick. What came back: two things on one card that
  say different things (the words and the green button), found by the picture helper once more, now an audit step. A test that had only been seen green passed a broken copy (a lost track counted as won), so
  breaking the rule in copies stays part of every new test. The audit's own time grew again, to 679 s of 900, so splitting it became a box of its own, done the same day: 13 minutes for a sweep, not 17.
- 2026-12-26 (v1.54.1): the walk through a new player's screens found a dead end one hour after v1.54.0 made it easy to reach, with every test, the audit and a clean sweep green. Each of them looked at one screen in a state
  set by hand, and none played on from the new button. New rule below the others: a new button is walked through to the end. Next are the nine findings in **Fresh eyes on the first hour**, the ones that hold a child up first.
- 2026-12-26 (v1.55.0): **Fresh eyes on the first hour**. Eight of the nine findings were real, and one was the probe's. What came back: the first screens had only been walked on wide screens, and the upright phone had the worst
  fault of all (a rule now). A line that was true (Rank 7 opens Missions) misled beside another true one (win 3 races), and only a reader of the whole screen saw it. A probe given three sizes in one browser hung for 5 minutes,
  though its own first lines say one size each, so `sizes.mjs` now refuses more than one. M12's **Target** passed in the same check, so M12 is done. An edit of anything on
  the track list, the Garage or Main Street runs `npm run guard` before the release commit (15 s), since a red one there costs a second release check. Next is M13, the first week.
- 2026-12-26 (v1.56.0): M13's **Read the first seven visits** and **Funny horns in the gifts**. The first reading blamed the game for two habits of the bot (a track it could not win, coins it never spent), the third time a bot's own
  rule stood in front of the game's (v1.51.0, v1.52.0). Turned one at a time in seconds, both were real habits, and the empty visits were still there without them. What came back: a changed rule broke older audit steps that stood on a
  late save, found by a red sweep and not by the minute of `sizes.mjs` before it (a rule now). Next is **The second week**, whose first turns are read already.
- 2026-12-26 (v1.57.0): M13's **The second week** and its **Target**. The numbers were read before anything was drawn, and the first version filled visits 8 to 11 within minutes of being written. Each gap left had one cause that a trace
  of single races named. What came back: a longer list (the book's seventh row) broke a screen at sizes no one looks at first, for the fourth time after v1.22.0, v1.24.1 and v1.28.1, and the minute of `sizes.mjs` caught it before the sweep. That
  probe waited a fixed 3 seconds and blamed the page with a stack trace: it waits for the game now and says when it did not start. Added **The third week**. Next is **A track to almost win, at every garage**.
- 2026-12-27 (v1.58.0): M13's **A track to almost win**. Reading the seconds behind the winner, and not only the wins, changed the question: wins were a cliff at every setting, but how far a race is lost by could be turned with one
  number and nothing else moving. The cliff itself was partly the probe's (a level in it is four purchases), the fourth time the reader stood in front of the game. One purchase at a time showed that Engine is nearly the whole race, so
  **Turbo and Tires that a player can feel** is a new box, before The third week, since every coin a new player spends goes through it. What came back: a new thing was drawn under a button the test pictures did not have (a rule now),
  and a check said "covered" without saying by what, against our own rule from v1.48.0, which cost a second sweep.
  A change to how rivals drive moves the guard's race pictures too, so it runs `npm run guard` before the release commit, as an edit of the track list does.
- 2026-12-27 (v1.59.0): M13's **Turbo and Tires that a player can feel**. Turning the two halves of Tires one at a time named the fault in seconds (quicker steering is worse for a slow hand), where the guess in the box said the time on
  the grass. What came back: a red gate late in the run (the Best badges) after the change was drawn and written up, a third of the run's time, so that gate now runs first (a rule above). The table's own script broke three times on
  files it writes itself (a rule too). The Time Trial's pace, the rivals and the prices stayed as they were, and the career moved by 13 days of 955. Next is **The third week**, which reads visits 15 to 28 first.
  The late gates were worth their time: each red one was a fault in the game (cars braked for being too fast, a third of the drifts gone, the rival of the week with no boost) and not in the gate, but for one line. The home play server did
  not answer at the end of the run, and a run never starts it.
- 2026-12-27 (v1.60.0): M13's **The third week** and its **Target**. Six settings were read side by side in the time of one, before a line of the game was written. What came back: a new card on the way into a race met the two engines, and only a
  picture showed it (a rule now). The check written for it was green on the broken copy at first, the reason every new check is seen red. Next is **The fourth week**.
- 2026-12-27 (v1.61.0): M13's **The fourth week** and its **Target**. Both guesses in the box were turned on copies in one minute and dropped. Reading who won, and not only what was new, showed that Rank 8 has no races left to lose, so the new thing is a close race too.
  What came back: a check that passed on the broken copy (Hard rivals), which this time meant that the line it guarded did nothing, so the line went and not the check. And an audit step that did not know what comes before its own thing (treasure chests before crazy races).
  Next is **Crazy races in the other worlds**.
- 2026-12-27 (v1.62.0): M13's **Crazy races on the Moon**, with the other worlds in boxes of their own. What came back: a number tuned in one place was taken to another and did nothing, which only the reading beside the plain race showed (a rule now, close to v1.43.0's
  "turned both ways first"). And a test that counted how many things were met, and never which, passed on a broken copy. Next is **Crazy races in Deep Blue and Glacier Rink**.
- 2026-12-27 (v1.63.0): M13's **Crazy races in Deep Blue and Glacier Rink**. What came back: a pace number that did nothing, for a new reason each time, so the rule says to count first now. The save's limit was found by adding up the races before the first line was written, and the
  one broken copy that stayed green pointed at the one bug of the run that had no check. The crazy race test runs side by side (15 s, not 51). Next is **Crazy races in the 3D worlds**, one world at a time.
- 2026-12-28 (v1.64.0): M13's **Crazy races in Toy Track World**, with a box each for Cloud Kingdom and Dino Jungle. What came back: a pace number that did nothing, for the fourth time, and this time the count came right after the first reading, so it cost minutes. New: one pace for a
  whole world hides that the first garage there always loses, so both ends are read now. A probe said ok without checking anything (it fails now), and the full sweep had covered those steps. Next is **Crazy races in Cloud Kingdom**, whose tracks have bounces of their own already, so Pillow road is no news there.
- 2026-12-28 (v1.65.0): M13's **Crazy races in Cloud Kingdom**. What came back: a pace number that did nothing, for the fifth time, but for one garage only, and the reading by garage and road showed it at once. New: a balloon that hid the car was found by the first picture and by no
  check, and three rounds of the card came from the helper counting balloons. Three rules above. Next is **Crazy races in Dino Jungle**, then **The seventh week**.
- 2026-12-28 (v1.66.0): M13's **Crazy races in Dino Jungle**, so every world has them. What went well: the pace was read by garage before anything was drawn, and the one thing that set the garages apart (the home bonus) showed in the first table. What came back: a reward worth nothing at its ranks, for the second time after
  v1.64.0's Turbo, found this time by a test that raced a catcher against a misser (a rule now). A guard that never fired on 84 layouts went out, as in v1.61.0. A check run over many layouts is kept short: 10 seeds a track, not 40, when each one builds a whole road. **The seventh week** came right after, with no release: the empty visits were one line of the bot's, so M13 is done and M14 is planned. Next is **A favorite road**.
- 2026-12-28 (v1.67.0): M14's **A favorite road**, its reading of visits 61 to 180 and its **Target**. What went well: the reading came first and one idea was turned on it in half a minute, before anything was drawn. The second box needed no work at all, since v1.66.0 passed it already, so a reading box is worth running before the boxes that hang on it.
  What came back: a picture finding that two readers made the same way was real (the flying car), and it was fixed on a copy while the sweep ran. A release note claimed "about twice as long" for 200 races against 280, so a number in a note is worked out from the reading before it is written (a rule now). Next is **A polish release**.
- 2026-12-28 (v1.68.0): M14's **A polish release**. The 18 lists of leftovers are one list of 13 lines now, worst first. What came back: a new screen's words were fine to the run that wrote them and wrong to a reader (four reads), so the rule about buttons is written down. A sweep was stopped halfway because the
  helper's read came after it had started: the new pictures go to the helper before the full sweep, not beside it. Next is **One road and nothing else**, whose first reading is in its box.
  The sweep started by accident from an unknown flag (--help): it stops on one now.
- 2026-12-28 (v1.69.0): M14's **One road and nothing else**, so M14 is done and M15 is planned. What went well: the scenery of 16 roads was drawn already, and wearing it on another road gave 135 races each with no pace to tune. Look for what is there before drawing something new.
  What came back: a list in a fixed order gave the same look eight times in a row, and no count showed it, only the list of races read by eye (a test asks for it now). A gate where the bot itself can fill a visit with cups names what it lets through. Next is **A favorite road on the Moon, in Deep Blue and on Glacier Rink**.
- 2026-12-29 (v1.70.0): M15's **A favorite road on the Moon, in Deep Blue and on Glacier Rink** and its **Target**. What went well: the first reading after the first edit said 69 visits against the target's 90, so the second step (a look with a pair) was built before any picture was drawn, and the target did not move.
  What came back: a check was green on one broken copy of six (the card), so it got a check of its own. Recording a budget for three new cases loosened 37 old ones without a word, which only the diff showed (the tool adds new cases only now). An allowance counted over the wrong stretch is a rule above. Next is **A favorite road in the 3D worlds**.
  After the release: the first reading for the next box printed ok over 140 empty visits, and that showed the gate's two rules had been off in the release check (fixed, seen red, and all four gates run again green). A rule above.
- 2026-12-29 (v1.71.0): M15's **A favorite road in the 3D worlds**. What went well: the box guessed a new floor, sky and time of day, and Earth's own drawings did it all as standing cutouts, so 16 lands came at once and cost less to draw than the playroom. The box's other guess (the bot's saving) was turned first and was not the cause.
  New: a far stretch is read from a save the bot wrote (`CAREER_SNAP=v<visit>:<file>`, `WEEK_START=<file>`), so a gate at visit 512 does not play the 500 visits before it (157 s in the release check, beside five other steps). **Read visits 181 to 400** can use it too. That save is made by the rules of its day: write it again when prices or ranks change a lot.
  What came back: a contact sheet of every look in half a minute (`scripts/probes/dress.mjs`) showed what single pictures would have hidden, and a thing that looked like a seam in the sky was only the banked camera, seen by drawing the same land from a level spot. Next is **Boss cards**.
- 2026-12-29 (v1.72.0): M15's **Boss cards** and **Read visits 181 to 400**, so M15 is done and M16 is planned. What went well: the scenery for every card was there already, in the race and on the crazy cards, so seven bosses and 56 roads came from one small file. The reading ran on a copy beside the drawing.
  What came back: checks that say ok over too little, twice in one release (a step that read one world for seven, and a prize no step showed). The pictures showed the first and a broken copy the second. Two rules above. A bug older than the release was found by a reader who was only asked about the cards: the upright phone is still the shape looked at least. Next is **Every list can be reached to both its ends**, with **Crazy bosses**.
- 2026-12-29 (v1.73.0): M16's **Every list can be reached to both its ends**, **Crazy bosses** and its **Target**. What went well: the twists, their roads and their pictures were there already, so 49 races came from one small file, and one process per boss read every pace in half a minute.
  What came back: a pace number that moved nothing because the car could not reach it in time (the fourth time, and the rule pointed straight at it). A picture's style rule stood after the rules for small screens and won over them. Next is **Crazy Last Car Out**, then **Read visits 401 to 700**. The bot goes back to a crowned boss by a fixed chance, so that reading says how long the twists last, not whether a child wants them.
- 2026-12-30 (v1.74.0): M16's **Crazy Last Car Out** and **Read visits 401 to 700**, so M16 is done and M17 is planned. What went well: the box asked first which twists break the modes, and one probe of a minute and a half answered it for all 98, so nothing was tuned by guess. The levels did most of the balancing.
  What came back: a broken copy that stayed green (the pace, see the rule above), and a fault older than the release found by a reader who saw two screens side by side (the coins on the cards). Two rules above. The node tests run on 12 cores now (48 s to 42 s). Starting the two careers first did not shorten the release check (1265 s, 1241 s before with one step less): Best badges, the strategy bots and the career fill the cores between them, so only less work would.
  M17 turns away from twists: the readings are clean to visit 700, so the next release is a new thing to do. Next is **A stunt show on the Moon**.
- 2026-12-30 (v1.75.0): M17's **A stunt show on the Moon** and its **Target**. What went well: the tab, the rules and the card were there already from Toy Track World, and the bot read every number before a screen was drawn. A bot that mashes the button showed that the new thing had no skill in it, before a child could.
  What came back: a target written before the thing was built (6 medals in 10 shows) asked for two things that pull apart, and it moved in the open to 5.5. A new tab broke another list than its own, and only the full sweep's order showed it. Five rules above. Next is **The way to each mystery car**, with **The sweep's parts near their limit**.
- 2026-12-30 (v1.76.0): M17's **The way to each mystery car**, **The sweep's parts near their limit**, **A fresh code review** and **Read visits 701 to 1000**, so M17 is done and M18 is planned. What went well: helpers who read only the code found in seven minutes what 1000 audit steps had not, since each step asks what someone thought to ask. The open replay box was a real fault too.
  What came back: a step that read the wrong screen, for the third time (a rule above). A note first said 17 fixed where it was 16, so a count in a note is counted from the list. A review of the code goes on the plan again after about 15 releases (v1.90). M18 is a new thing to do in the first months, on Earth. Next is **Ice cream run, the rules**.
  A background sweep piped into `tail` said exit 0 over a red run (the rule of v1.34.0, for a sweep this time): a long check writes to a file and its own exit code ends the command.
- 2026-12-30 (v1.77.0): M18's **Ice cream run, the rules**, **the game** and its **Target**. What went well: the bots were written before anything was drawn, and three readings changed the design (a calm speed, road cones, friends inside bends). The helper told the whole game from the pictures alone.
  What came back: a New car! card over an audit step, for the fifth time, and a bot's habit that read as the game's fault (Rank 50 45 days later). Five rules above. The first full sweep was lost to steps that had passed alone at 8 sizes, so new steps are played in the real order first. Next is **Something of its own to win**.
- 2026-12-30 (v1.78.0): M18's **Something of its own to win**, so M18 is done and M19 is planned. With it, both open boxes under "Found on the way" and two lines of the picture leftovers. What went well: the count was in the save since v1.77.0, so runs already driven count, and the hats came with their card, their grid and their button.
  What came back: a road built a new way was kept under the old way's key, and only the test's last line (the plain race after it) showed it. A text tool changed two lines of `styles.css` that were not its own, and the audit was red on every screen for it. Two rules above. Next is **A job in another world**.
- 2026-12-30 (v1.79.0): M19's **A job in another world**, **Read visits 1 to 60 again** and its **Target**. The box said to pick the longest stretch (Cloud Kingdom, 98 days), and Deep Blue (46) was picked in the open, since a player gets there a year earlier. What went well: the ice cream run's rules, card and gate carried a second job with few new lines, and the bots read it before it was drawn.
  What came back: a first-time card over an audit step, for the sixth time, caught at one step and not in the full sweep. Three rules above. Added a box: **Something to win with the baby fish**, which is next.
- 2026-12-31 (v1.80.0): the sea's two hats, the second release after a job that gives it something to win. Two rules (a full list, a red made again) and one new probe (`photo-check.mjs`, the sweep's photo steps in a minute). One picture leftover done and one half done. Next: "What is new, in one look", then all screens judged at once, which ends M19. M20 needs planning after that: Glacier Rink (53 days with nothing but races) is the first world left without a job of its own.
- 2026-12-31 (v1.81.0): M19 done. The What's new card in one look, and all main screens as one list for the second time. New rule: a picture is made in a state the game gives, since three of the reader's five top findings were states no player reaches. M20 planned from the readings of v1.79.0: a job in every world, Glacier Rink first. The last two releases were a prize and screens, so the next one brings a new thing to do.
- 2026-12-31 (v1.82.0): M20's first job, its two hats and its target, in one release. What went well: the shared rules carried a third job with a new idea in it (how to steer, not what to steer around), and the three job gates run in 18 s side by side (over a minute each before). What came back: the career bot's habit of driving a job every day, the fifth reading it moved, so it has a limit of 40 now.
  Three rules above, all from checks that were green for the wrong reason or a picture that taught the wrong thing. Next: a job in Toy Track World, the first on the 3D engine. The tower may be worth a second look there, since a banked road tips it by itself.
- 2026-12-31 (v1.83.0): the first job on the 3D engine. Three rules added (the camera is asked, a new way in is tried with no 3D loaded, a tick and a cross). M21 planned: a job in Cloud Kingdom and one in Dino Jungle, on the same code. Two picture leftovers went out.
