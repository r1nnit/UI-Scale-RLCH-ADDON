UI Scale 1.1.1 (folder training-scale) - an RLC Hub Addon Manager addon by r1nnit
For RL Career Hub 0.2.0-beta.35 and later - manager and player careers - MIT license

Two sliders in the Setup tab, for screens where things come out too big or too small:

Menu size (50% to 150%)
- Makes everything in the hub window bigger or smaller (the hub's own zoom).
- Applies when you let go of the slider, and whenever a career that has it is loaded. The title screen and
  careers without the addon stay at 100%.

Training HUD size (20% to 160%)
- During training drills the hub draws its cards into Rocket League (the score and timer card, the squad list,
  the choices). Their size follows your Windows display scale (125%, 150%, 200%...), and on some screens that makes
  them much too big - covering the play - or too small.
- 100% is the size the game picks by itself; Setup shows your Windows display scale next to it.
- Applies from the next drill you start. The cards keep their place on screen; only their size changes.
  Very small sizes can make the timer and score hard to read.

Home screen fix (with Filiphi's Modifier): Modifier puts a Betting box under Notifications and gives the
notifications list a fixed height. At a menu size under 100% the Notifications box stretches further than the
list, which got cut off above an empty space. With UI Scale on, the list fills its box.

Both are saved with each career. "Back to 100%" undoes either one. The game's files are not changed.

Install
1. Close RLC Hub Addon Manager.
2. Unzip into Documents\RLC Hub Addon Manager\addons (you get addons\training-scale with addon.json, main.js and ui.js).
3. Start RLC Hub Addon Manager and turn UI Scale on for your save
   (new career picker, or Setup > Change the addons of this save).

Updating from an older version
1. Close RLC Hub Addon Manager.
2. Delete Documents\RLC Hub Addon Manager\addons\training-scale.
3. Unzip the new version into the addons folder and start RLC Hub Addon Manager again.
   Your sizes are saved in each career, so nothing is lost.

Changes
1.1.1 - The Home notifications list fills its box at any menu size (with Modifier's Betting box).
1.1.0 - Menu size slider; the addon is now called UI Scale.
1.0.1 - The training HUD slider goes down to 20%.
