# 通信イルカのパズル 其の参 〜ソリティア〜 (v1.0.1)
TriPeaks solitaire (own art/names; the series' helmeted telecom dolphin). Tap a face-up, uncovered card whose rank is one
above or below the waste card (K and A connect); tap the stock to draw. Clear the tableau to win.
No Disney characters, names, art or trademarks are used. All card art is drawn in code (CSS + inline SVG); nothing is fetched at runtime.

Files: index.html, style.css (base shared with 其の弐 + solitaire part at the end), engine.js (pure rules + deal generator +
exact solver + bot, Node-testable), levels.js (60 stages, generated), music.js (same MP3 player as 其の弐), game.js (UI/DOM cards/
animations/map/boosters/menu/diagnostics), sw.js (cache iruka-solitaire-v2, MP3 cached separately, cache-first + byte ranges),
manifest.webmanifest, icons/, img/ (series mascot + stamps), audio/, privacy.html.

v1.0.0 (2026-12-14)
- 60 stages = 6 areas x 10 (海辺の電柱通り / 夕やけ商店街 / 山の基地局 / 雪の峠道 / 夜の港町 / 光の大都市).
  Kinds: ボス every 10th (stage 60 = 大ボス), ひと休み (stage x6: all cards face-up), stage 1 face-up tutorial.
- 9 layouts (two peaks, three peaks, pyramid, wall, diamond, bridge, valley, castle, classic 28-card TriPeaks).
- Specials: 鍵 (locked cards open when the 🔑 card is cleared; from stage 8), 結束バンド (2 hits; from stage 14).
- Fair deals: every deal is built backwards from a solution, then checked by the exact solver (tools/check.js replays a
  solution through the Game class for all 60 stages). Seeds were picked so a visible-information bot without items wins
  within a target band (early ~100%, later 45-80%, bosses 35-70%); star thresholds = stock cards left at the clear.
- Streaks: every 5 in a row adds a bonus card to the bottom of the stock, 10 in a row puts a wild card on the waste.
- Items (earned only, never sold): ワイルド (stage 3), 1手戻す (stage 5), 山札+5 (stage 9). 3 on unlock, boss first clear +1
  (大ボス +3), every 30★ chest +1. Items used (wild, +5) cannot be undone.
- Out of stock with no move: offer items you have, else 工事延期… (retry / map).
- Mascot in the dock reacts (speech bubble + series stamps) to streaks, keys, bands, wins and getting stuck.
- BGM v1.0.1: title/map = Muted Trumpet Moonlight; normal stages rotate Smoky Piano Corner / Gentle Guitar Swing /
  Velvet Vibraphone (position saved in iruka-solitaire-bgmrot); boss and 大ボス = Last Call Blues; ひと休み = Rainy Window Ballad;
  clear = Dawn After the Show, once with its natural ending, after the short WebAudio win sting; afterwards the map song
  (or the stage song if the next stage has started). MP3s copied from 其の壱/其の弐 audio folders (same encode).
  Tests: tools/bgm_test.js (web), tools/bgm_file_test.js (file:// personal + Play assets).
- Save: localStorage irukaSolitaire.v1 (stars, best, items, settings). 5 taps on the version label = diagnostics.
Tools: tools/make-levels.js (builds levels.js), tools/check.js (Node: solvability/rules), tools/bot2.js, tools/ui_test.js and
tools/app_assets_test.js (Playwright with /usr/bin/google-chrome; playwright is installed in /workspace/iruka-solitaire-work).
Android wrapper: /home/box/iruka-solitaire-android (personal jp.nonbiri.irukasolitaire, Play jp.akagyu.irukasolitaire).
Site: https://iruka-shokunin.github.io/iruka-solitaire/
