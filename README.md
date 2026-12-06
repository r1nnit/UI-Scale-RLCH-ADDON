# UI Scale — an RLC Hub Addon Manager addon

By **r1nnit** · for RL Career Hub 0.2.0-beta.35 and later · manager and player careers · MIT license

Two sliders in the **Setup** tab, for screens where things come out too big or too small.

## Menu size (50% to 150%)

- Makes everything in the hub window bigger or smaller (the hub's own zoom).
- Applies when you let go of the slider, and whenever a career that has the addon is loaded. The title screen and
  careers without the addon stay at 100%.

## Training HUD size (20% to 160%)

- During training drills the hub draws its cards into Rocket League (the score and timer card, the squad list, the
  choices). Their size follows your Windows display scale (125%, 150%, 200%...), and on some screens that makes them
  much too big, covering the play, or too small.
- 100% is the size the game picks by itself; Setup shows your Windows display scale next to it.
- Applies from the next drill you start. The cards keep their place on screen; only their size changes.
  Very small sizes can make the timer and score hard to read.

Both are saved with each career. **Back to 100%** undoes either one. The game's files are not changed.

## Home screen fix (with Filiphi's Modifier)

Modifier puts a Betting box under Notifications on the Home screen and gives the notifications list a fixed height.
At a menu size under 100% the Notifications box stretches further than that list, so the list was cut off above an
empty space. With UI Scale on, the list fills its box at any menu size (and still scrolls when there are more chats).

## Needs

- [RLC Hub Addon Manager](https://github.com/Dizuyte/RLC-Hub-Addon-Manager).

## Install

1. Download the latest release (`UI-Scale-v1.1.1.zip`), or this repository (green **Code** button > **Download ZIP**).
2. Close RLC Hub Addon Manager.
3. Put the `training-scale` folder in `Documents\RLC Hub Addon Manager\addons`
   (you get `addons\training-scale` with `addon.json`, `main.js` and `ui.js`).
4. Start RLC Hub Addon Manager and turn **UI Scale** on for your save
   (new career picker, or Setup > **Change the addons of this save**).

## Updating from an older version

1. Close RLC Hub Addon Manager.
2. Delete `Documents\RLC Hub Addon Manager\addons\training-scale`.
3. Put the new `training-scale` folder in the addons folder and start RLC Hub Addon Manager again.
   Your sizes are saved in each career, so nothing is lost.

## License

MIT — see [LICENSE](LICENSE). Not affiliated with RL Career Hub, Psyonix or Epic Games.
