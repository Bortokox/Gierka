# Nawia's Gate

A top-down 2D roguelike set in Slavic folklore, running in the browser. Beneath an old village lies a cursed cellar. Choose a class for each run, the Warrior, Archer, Axeman or Spearman, and fight utopce, strzygi, will-o'-wisps and leshy with its one weapon and three spells of its own (or, as the Wanderer, chain a sword, a bow and arcane magic into combos), spend your luck as fortune, set off elemental reactions, lure enemies onto traps, and face a boss every fifth level. The dungeon learns how you fight, secrets open only to the right stat, the ghost of your last hero waits for you below, and somewhere in the cellar lies the needle that holds Koschei's death. You have one life, but the village above remembers every hero.

**English and Polish.** The whole game can be played in English or in Polish (*Brama Nawii*). It starts in Polish when the browser is set to Polish; the **Language** switch at the top of Settings changes it at any time. The Polish version uses proper word forms, including feminine forms for heroines.

## The story

Long ago, Perun the thunderer struck down Weles, lord of the underworld, and Weles crawled back into the roots of the world tree, where the dead live in **Nawia**. The village was built on top of those roots. One autumn, digging a cellar for the winter turnips, the villagers dug too deep and broke the gate of Nawia. Behind it waited **Marzanna**, goddess of winter and death, whose straw effigy the villages drown every spring to send winter away. Now she holds the gate open, and every creature from the old tales climbs up the cellar stairs.

Your goal is to reach **level 30** and close the gate.

- **The prologue:** on your very first run, the Domowik tells you how it began.
- **After every boss**, the Domowik climbs out with news from below. Baba Jaga was pushed out of her forest, the dragon was only a watchdog on Weles's gold, the frost creeps up the walls, the roots of the world tree push through the ceiling. He won't open the doors until you've heard him out.
- **Levels 26–29 are the Fields of Nawia.** Pale and cold, with **upiory** (wraiths) among the enemies. The dead of your house rise and fight beside you: every few seconds, the soul of a hero from your graveyard appears by your name and hunts an enemy.
- **Level 30 is the Gate of Nawia**, where Marzanna waits (see [Bosses](#bosses)).
- **The ending depends on the god you chose:**
  - **Perun** seals the gate with a thunderbolt, as he promised.
  - **Weles** takes back his gate and his dead, and remembers the gift.
  - **With no god**, the gate is too heavy to close from this side, so your hero steps through and pushes it shut from the other side.
  - **Spring returns** (the hidden ending): reach the gate having slain Koschei the Deathless, with no god called and no pact signed with Boruta. When Koschei falls on that path, the broken needle stays warm as a hint, and a locked page of the Book holds a riddle about it. The needle that held Koschei's death turns Marzanna back into Dziewanna, the spring. She closes the gate herself, and your hero walks home. The Chronicle has an achievement for it.
- **Winning** gives the village +200 silver on top of the usual reward. The graveyard and the title screen remember that your house closed the gate. With a god's help you can **keep descending** in an endless run below the gate.

The other spirits know the tale too. The Rodzanice foretell the gate, Perun promises to seal it, and Weles asks for it back.

## How to play

Open `index.html` in any modern browser. Nothing needs to be installed or built. Keep the `css` and `js` folders next to it; to share the game offline, send the whole folder as a zip.

All graphics are original pixel art defined in the code as character grids (see the `SPR` table in `index.html`), so there are no image files to load. Each character is a colour from the `PAL` palette; front-facing sprites are written as their left half and mirrored. Effects such as explosions, sword slashes, thorn bursts, spawn portals and status rings are drawn as chunky blocks on a fixed 4-pixel grid by the `pix` helper, and floating damage numbers use the Silkscreen pixel font. Lighting is pixel art too: the `pixGlow` helper draws light in a few hard bands with a 4x4 Bayer dither between them, used for the torches (animated, three flicker frames), the edge vignette, and the glow of potions, chests, the arcane orb and the staff.

| Input | Action |
| --- | --- |
| WASD / arrow keys | Move |
| Mouse | Aim |
| Hold left mouse button | Attack with the current weapon |
| Q / E / R (or 1 / 2 / 3) | A class: cast its first, second and third spell |
| 1 / 2 / 3, Q / E, mouse wheel | The Wanderer: Sword / Bow / Arcane blast, and cycle weapons |
| Space | Dash (its effect depends on your highest stat, see below) |
| F | Talk to a spirit, or trade with Dziad the wanderer, when one is near |
| R | Reroll upgrade or relic cards (costs 1 fortune) |
| G | Gamble in the relic chamber (costs 2 fortune) |
| M | Mute or unmute sound |
| N | Turn the music on or off |
| P / Esc | Pause |
| 1 / 2 / 3 on a choice screen | Pick a card |

After you clear a room, walk through a door in the top wall to go on. You then choose your upgrade.

**On a phone or tablet**, touch controls switch on by themselves. If they do not, touch the screen once, or set **Touch controls** to **On** in Settings (where **Off** hides them on a touch-screen laptop). Turn the phone sideways for the biggest view.

| Touch | Action |
| --- | --- |
| Left thumb, anywhere on the left half | A floating stick: drag to walk |
| (no thumb needed) | **Auto-attack**: your hero strikes the nearest enemy in reach of the weapon in hand by itself. The bow and magic need a clear line. Settings can turn it off |
| Right thumb, anywhere on the right half | Drag to aim: the aim snaps to an enemy you point near. Hold without dragging to attack the nearest enemy |
| Spell buttons (a class) | Three buttons cast the class's spells; each shows the spell, its cooldown or the level it opens at, and dims when mana is short. Tap to cast at your aim, or hold, drag to aim and let go. A spell that comes back flashes its button |
| Weapon button (the Wanderer, shows the next weapon) | Switch to the next weapon, which also sets up combos |
| Dash | Dash |
| Talk | Appears near a spirit or Dziad |
| II | Pause |

Menus and choice screens are tapped like buttons.

**Danger you can feel.** When your health falls below 30%, a heartbeat sounds and the screen edges pulse red, faster below 15%. When a boss drops below half health it is wounded: a sting, a red flash, and it fights 20% faster (Marzanna has her own second phase instead). On Android phones, hits, heartbeats and boss kills give a short vibration; Settings can turn it off. iPhones do not allow vibration from a web page.

**Classes (callings).** On the title screen, under the difficulty, pick the class your next run starts with. A class fights the **whole run with one weapon** and casts **three spells of its own**, with Q, E and R (or 1, 2, 3; three buttons on a phone; LB, Y and B on a gamepad). Each spell costs mana and then needs a few seconds to come back. Magic powers them: spells deal twice the arcane blast's damage per point of Magic, Magic shortens every cooldown (3% per point, down to 40%), Flame Blade, Hawk Eye and Blood Rage add Magic damage to every weapon hit while they last, and each point of Magic also gives the class weapon +2 damage. Each spell also grows with the class weapon, so both a weapon build and a Magic build work. The first spell is ready from the start, the second opens on level 3 and the third after the boss of level 10. The bar at the bottom shows the weapon, then each spell with its key, mana cost and cooldown, or the level a locked one opens at.

**Growing spells.** Every hit with the class weapon restores 1 mana, so a weapon build can cast too (spell hits restore none). After a level, one of the upgrade cards is sometimes a **spell upgrade** in place of a stat: each rank, up to III, adds 25% to that spell's damage and takes 10% off its cooldown; small marks on the spell's slot show its rank. Spells break the wards of Koschei and the Armored elites and put down the undying dead for good, like melee weapons. Each spell has its own sound, and a spell coming back off cooldown chimes and flashes its slot. Spells work together:

- **Wisp Trap** shocks what it roots, so with Frost Volley's slow it sets off Shatter.
- **Thunder Charge** on enemies burning from Flame Blade sets off Overload.
- **Whirlwind** does 50% more to enemies stunned by Earth Slam (or rooted).
- **Spear Wall** does double damage to enemies shocked by Lightning Thrust or Storm Vault.
- **Blood Rage** also cuts the damage you take by 30%, and **Earth Slam** shatters enemy shots near you.

| Class | Weapon | Gift | Spells |
|---|---|---|---|
| **Warrior** | sword: a wide, quick swing (Strength) | +1 Strength, 15% more health, 10% more sword damage | **Flame Blade** (6 s: +30% sword damage, swings set enemies on fire), **Thunder Charge** (rush forward through enemies, striking each with lightning), **Ward of Perun** (lightning all around, and a ward blocks the next 2 blows) |
| **Archer** | bow (Dexterity) | +1 Dexterity, arrows go through one more enemy | **Frost Volley** (seven frost arrows in a fan that slow), **Wisp Trap** (a wisp flies to your aim and bursts, rooting enemies), **Hawk Eye** (6 s: arrows pierce 2 more enemies, +20% damage, faster shots) |
| **Axeman** | axe: slow, a half-circle sweep, heavy knockback (Strength) | +1 Strength, 30% more health | **Whirlwind** (spin and strike everything around you), **Blood Rage** (6 s: +40% damage and attack speed, axe hits heal), **Earth Slam** (a shockwave that hurts and stuns everything nearby) |
| **Spearman** | spear: the longest reach, quick and narrow, hits everything in line (Dexterity, a little Strength) | +1 Dexterity, 6 health per Dexterity, 10% more health | **Lightning Thrust** (a bolt along the spear through every enemy in line), **Vault** (leap back out of danger, leaving a burst of lightning), **Spear Wall** (5 s: a ring of spears wounds and pushes back enemies and stops their shots) |
| **Wanderer** | sword, bow and magic | no spells; combos: hit with one weapon, then switch to the next | none |

The four classes are open from the start; the **Wanderer**, the hero of the old tales, opens once you reach level 10. A class can't switch weapons (the Kikimora steals one of its spells instead), and relics that only help a weapon it can't use are not offered. The sword, axe, spear and every spell break the wards of Koschei and the Armored elites, and finish the undying dead in his realm.

The choice is remembered. The daily dungeon sends everyone the **same calling each day**, picked from the date, even one you have not unlocked yet; the button on the title screen names it. Saves from older versions keep working: the Mage and Runeblade become a Warrior, the Volkhv an Archer, and a run saved before classes goes on as a Wanderer.

**The calling challenge.** Close the gate with every calling. Each calling that has done it gets a ★ on its title-screen button and in the Chronicle, and its own achievement; all five together earn *Every road home*.

Each calling also has a relic that only it can find, offered like any other relic:

| Relic | Calling | Effect |
|---|---|---|
| **Smith's Anvil** | Warrior | +15% sword damage, and sword hits stagger ordinary enemies for a moment |
| **Leshy's Quiver** | Archer | Arrows deal 35% more damage to enemies far away |
| **Runestone of Swarog** | Axeman | Axe hits restore 1 more mana, and spells deal 10% more damage |
| **Herbalist's Mortar** | Spearman | Healing herbs also fill your mana, and spell kills sometimes leave a herb |
| **Volkhv's Wax** | Wanderer | Cleared rooms give 2 fortune instead of 1, and you dodge 5% more often |

In bot tests (`node tools/callings.js`, 30 to 40 runs per row on Hero), the classes on their weapon's build reach an average level between 19 and 24 (Warrior 19, Archer 24, Axeman 24, Spearman 20); the Wanderer reaches about 21 on Magic and about 15 on Strength or Dexterity. The Warrior and Archer close the gate most often, a few runs in ten; the Axeman now reaches Marzanna more often but rarely beats her. A Magic build, which leans on spells, averages 14 to 21: it is riskier on the Warrior and Axeman, whose health stays low, and about even on the Archer and Spearman. The bot casts spells when they would help, uses combos as the Wanderer, and picks relics for its own weapon. Early deaths are rare: of 100 Hero runs on the four classes, 5 ended before level 6, mostly against Baba Jaga on level 5.

**The practice yard.** From the village, the practice yard has three straw dummies that never fall and a damage-per-second meter. Your hero has your current calling and +3 to every stat, cannot die, and nothing is saved or recorded. Esc or *Leave the yard* on the pause screen goes back to the village.

**Weapon feel.** Arrows land with a thunk, and a pinning shot pauses the action for a moment. A spell blast that catches three or more enemies gives a short pause, a deep boom and a jolt. When the sword connects, the action pauses for a split second (longer when it hits several enemies, on a combo finisher or on a big hit), the screen gives a small jolt and you hear a heavy thud. The three swings in a row each sound different. A critical hit pushes even a boss back a little.

**Boss entrances.** When a boss steps out, black bars slide in with its name, what the old tales call it and a saying about it, and the music drops to drums only, like a war march. When a boss is wounded, the tune doubles an octave up and speeds up. Every new room fades in from darkness.

**The last moment.** When your hero falls, the death screen waits about a second and a half: the moment of the killing blow plays at a quarter speed, the view closes in on your hero, and the name of what killed you appears.

**Gamepad.** An Xbox, PlayStation or other standard controller works: left stick or d-pad to move, right stick to aim (without it, attacks aim at the nearest enemy), RT or RB to attack, A or LT to dash, X to talk, LB, Y and B to cast a class's spells (the Wanderer: Y and LB switch weapons), Start to pause. In menus the d-pad or stick moves between buttons, A presses and B goes back.

**Full screen.** On a phone or tablet a run starts in full screen, turned sideways where the browser allows it. The ⛶ button turns it on or off: it sits in the top corner of the title screen and every menu, with the touch buttons in a room, and in the page header, and Settings can stop runs from starting in full screen. The game keeps its shape in the middle of the screen; on a wide phone the touch buttons sit in the dark bands at the sides, off the playing field. Where the browser does not allow real full screen (Safari on an iPhone, or the game shown inside another page), the game still fills the whole browser window. On an iPhone, *Share → Add to Home Screen* gives a real full-screen game.

**Install it like an app.** Opened from a web address (for example GitHub Pages), the game can be added to a phone's home screen: *Install app* or *Add to Home screen* in Chrome on Android, *Share → Add to Home Screen* in Safari on an iPhone. It then opens full screen with its own icon, and it keeps working offline: every file is saved on the first visit, and fresh files are fetched whenever there is a connection, so updates still arrive. On a phone, the title screen shows its buttons first, with the story and the controls below.

**The first lesson.** On a new player's first run, the Domowik teaches the basics in the first room, step by step: walk, strike a half-asleep Utopiec that cannot hurt you, cast your first spell (a Wanderer instead hits with all three weapons), and dash. The rest of level 1 waits until the lesson is over, and it can be skipped at any time. Players who have already reached level 3 never see it. Settings can bring it back for the next run.

**The run summary.** When a run ends, in death or at the gate, the screen shows how it went: damage dealt and taken, the time spent, the enemy that hurt you most, the one you slew most, your favourite combo, and a chart of how low your health fell on each level. Hover a bar for the details, or open the table. One line underneath says where the run turned.

**The Chronicle** (on the title screen) remembers every run made in this browser: how many runs and closed gates, the deepest level, the time spent in the cellar, a table for each difficulty with its success rate, a table for each calling (runs, gates closed, best level), a chart of what kills you most, and the last eight runs with the calling each one played. It also lists the **29 achievements**, such as beating Baba Jaga without being hit on her level, defeating Marzanna without the spring rite, closing the gate carrying no relics, slaying 10 elites in one run or reaching level 40. A small card appears in the corner when you earn one.

**What's new.** After an update, a player who has played before finds a short list of what changed at the top of the title screen's buttons, once; *Got it* puts it away. A new player does not see it.

## Saving, the Book and settings

- **Your run is saved** every time you step through a door. Close the tab and come back later: the title screen offers **Continue**, and Enter resumes. You restart the room you were about to enter, with everything you had. The save is deleted when the hero dies or closes the gate. Daily dungeon runs are not saved: they are one try a day.
- **The Book of the Cellar** (on the title and pause screens) has a page for every creature, boss, spirit and realm, one for elites, and *Ways and feasts*: the five callings, the four feast days and one page for the spring ending, 47 in all. A locked page in *Ways and feasts* gives a hint about how to fill it. A page fills in the first time you meet what it describes, with its real legend, its sprite and a short tip. Pages stay unlocked between runs.
- **Difficulty**, chosen on the title screen. The daily dungeon is always played on Hero, so everyone is equal.

  | Difficulty | What changes | Silver |
  | --- | --- | --- |
  | Pilgrim | 10% more max health, you take 10% less damage, enemies hit 5% softer and grow more slowly on the first floors. The deep cellar is still hard | 75% |
  | Hero | The game as designed. Few close the gate on their first try | 100% |
  | Bogatyr | Unlocks once your house has closed the gate of Nawia. Enemies are 10% faster, hit 15% harder, you take 20% more damage, and enemies are stronger from the first room. For masters | 150% |

  The game is meant to be hard on every difficulty: closing the gate in one try should take skill. In bot tests (see *Balance check* below), Pilgrim runs reach level 30 on average and more than half close the gate, Hero runs reach level 20 and about one in seven closes it, and Bogatyr runs reach level 13 and almost never close it. The bot plays about as well as a practised player, so a first try on Hero should rarely reach the gate.

  The run journal and the gravestones say which difficulty a hero went down on.
- **Settings** (on the title and pause screens):
  - **language**: English or Polski
  - music and sound effects volume
  - screen shake on or off
  - screen flashes on or off
  - **attack warnings**: a red ring around enemies about to attack, such as a boss winding up, a goose about to swoop or a shooter about to fire
  - **lighter effects**: fewer particles, sparks and lights for slower phones. It also turns on by itself when the game runs slowly for a few seconds
  - **colour-blind-safe colours**: orange, sky blue, pink and yellow for the four stats and weapons
  - **game speed**: 100%, 85% or 75%
  - **larger text** in every menu and screen of text
  - **keys**: click an action (move, dash, talk, switch weapons, pause), then press the key you want; *Reset* brings back the defaults. The number keys, Enter, Esc, M and N stay as they are. The gamepad layout is fixed.
  - **save code**: *Copy my save code* turns all your progress in this browser (village, family, graveyard, Book, Chronicle, achievements and a saved run) into one line of text. On another browser or phone, *Load a save code* and paste it to carry everything over. Settings stay with each device. The code is checked before anything is replaced.
  - on touch screens: **auto-attack** and **vibration**, both on by default

  Settings are kept in the browser.

## Stats

| Stat | Effect |
| --- | --- |
| Strength | Sword and axe damage, a little spear damage, max HP |
| Dexterity | Bow and spear damage, attack speed, move speed, arrow pierce (every 3 points) |
| Magic | Spell and arcane blast damage, blast radius, max mana, mana regeneration |
| Luck | Critical hit chance, dodge chance, rare (+2) and epic (+3) upgrade chance, drop chance, max fortune, and the wild card chance |

**Weapon affinity.** Every kill trains the stat of the weapon that landed the last hit: Sword and axe train Strength, bow and spear train Dexterity, Arcane and spells train Magic. When a bar under the stats panel fills up, that stat gets +1 for free (the bars grow longer each time). Upgrade cards for the stats you use most also turn up more often.

**Your look follows your build.** At 5 and 9 points in a stat, your hero's sprite changes, and the looks combine:

| Stat | At 5 | At 9 |
| --- | --- | --- |
| Strength | Steel pauldrons | A horned helmet |
| Dexterity | A green hood and a quiver | A cloak |
| Magic | A purple robe | A pointed hat with a star, and a purple tunic |
| Luck | A fern flower in the hair | A gold belt and a coin pouch |

The ghost of your last hero wears the look of their build too, and the run journal shows a portrait of your hero.

**Wild card.** With Luck, the third upgrade card is sometimes a purple wild card: +1 to two different random stats (4% per Luck point, up to 40%).

**Dash** (Space, every 1.4 s). It is shaped by your stats:

- **Strength**: you bash every enemy you dash through (3 damage per Strength + 5) and knock them back.
- **Dexterity**: the dash is longer and you stay invulnerable for longer.
- **Magic**: when Magic is your highest stat (strictly), you teleport instead, even through obstacles.
- **Luck**: 4% per Luck point (up to 40%) to reset the cooldown instantly.

## Weapons and combos

- **Sword**: a wide close-range swing with high damage and knockback. It also knocks enemy projectiles out of the air.
- **Bow**: a fast ranged arrow. At higher Dexterity it pierces. Arrows stick in enemies for 5 seconds.
- **Arcane blast**: costs 20 mana. The orb flies to your cursor and explodes, damaging every enemy in its radius.

**Combos** reward juggling all three weapons. Hit an enemy, then within 1.2 seconds switch to the *next* weapon in the cycle **Sword → Bow → Arcane → Sword**. The next weapon's slot flashes; your next attack with it (within 2.5 seconds) is a combo:

| Combo | How | Effect |
| --- | --- | --- |
| Pinning Shot | Sword, then Bow | Golden arrows deal +50% damage and pin enemies in place for 1.6 s (0.6 s for bosses) |
| Detonation | Bow, then Arcane | A free cast: every arrow stuck in an enemy explodes, damaging everything nearby. More arrows, bigger blast |
| Spellblade | Arcane, then Sword | A burning swing with bonus Magic damage that sets enemies on fire and leaves five fire patches on the ground |

Combos chain: a Spellblade hit can arm a Pinning Shot, which can arm a Detonation, and so on.

## Fusions

When two stats are both 6 or more and no more than 2 apart, a hybrid ability awakens and stays for the rest of the run. Upgrade cards show "Awakens …" when picking them would unlock one. Active fusions are listed under the affinity bars and on the pause screen.

| Fusion | Stats | Effect |
| --- | --- | --- |
| Spellsword | Strength + Magic | Every third sword swing bursts with arcane force at the blade tip |
| Warrior's Rhythm | Strength + Dexterity | Switching between sword and bow makes each attack deal 30% more damage |
| Lucky Brawler | Strength + Luck | Sword crits stun enemies for 1 s; the dash bash deals double damage |
| Arcane Arrows | Dexterity + Magic | Every fourth arrow explodes on impact for 50% of your spell damage |
| Trick Shots | Dexterity + Luck | Arrow crits ricochet to another enemy; 15% chance to fire a double volley |
| Wild Magic | Magic + Luck | Arcane blasts have a 30% chance to strike again at another enemy |

Fusions reward balanced builds, while secrets and the counter-bosses reward specialists.

## Elemental reactions

Morana's Frost (frost), Swarog's Ember (fire) and Perun's Spark (shock) put elements on enemies. When an enemy carries two at once, they react (once every 2 seconds per enemy):

| Reaction | Elements | Effect |
| --- | --- | --- |
| Steam burst | Frost + fire | Damage around the enemy and a long slow on everything hit |
| Overload | Fire + shock | A big explosion with knockback, scales with Strength and Magic |
| Shatter | Frost + shock | Deals 20% of the enemy's max HP (5% for bosses) |

The Spellblade combo also sets enemies on fire, so it can start reactions too.

## Fortune

Luck is also a resource you can spend. Fortune coins appear in the HUD (top left). You hold up to 2 + half your Luck.

- **Earn it**: +1 for every cleared room, plus rare gold coin drops from enemies (more with Luck). Bosses always drop one.
- **Reroll** (1 fortune): redraw the upgrade cards or the relic cards.
- **Gamble** (2 fortune, relic chamber only): spin the wheel of fate. Win (40% + 3% per Luck, up to 85%) and you get two random relics. Lose and a **mimic** ambushes you in the next room; slay it to claim the relic it carries.
- **Cheat death** (automatic, needs 3 fortune): when you would die, spend all your fortune to survive with 30% HP. The Firebird Feather is used first if you have it.

## Doors, curses and Dziad

When a room is cleared, a door opens in the top wall. Sometimes a second, **cursed door** opens beside it. Go through it and the next room has a curse:

| Curse | Effect |
| --- | --- |
| Darkness | The torches die; you see only a small circle of light around you |
| Famine | No potions drop and nothing heals you |
| Volatile dead | Slain enemies explode after a short warning |
| Frenzy | Enemies move and attack 35% faster |
| Snares | The floor is riddled with three extra traps |

Clear a cursed room and you get an extra upgrade pick and +1 fortune.

Sometimes **Dziad the wanderer**, an old beggar, appears in a cleared room. Press F next to him to trade. He sells three relics; each one costs 15% of your max HP for the rest of the run. He stops trading when you are down to about 45% of your normal max HP.

## Living dungeon

- **The dungeon adapts.** Once you clearly favour one weapon, the rooms change to counter it. Sword users meet more Strzygi that keep their distance, bow users meet more wisps and Leshy, and magic users meet more Leshy and Strzygi.
- **Your last hero returns.** When you die on level 3 or deeper, your hero is remembered in this browser. In your next run, their ghost haunts one of the early rooms and fights with their favourite weapon. Defeat it to lay it to rest and take one of the relics it carried.
- **Run journal.** When you fall, a scroll tells the story of the run: who killed you, your favourite weapon, combos and reactions, and the key moments (bosses slain, curses survived, gambles, trades).

## Secrets

About half the rooms from level 2 onward hide a secret (the room's banner tells you when). Each kind can be opened only with enough of one stat. The amount needed is 2 + one per 3 levels; if yours is too low, a hint tells you what it needs.

| Secret | Stat | How to open it |
| --- | --- | --- |
| Cracked wall | Strength | A lighter, cracked patch in a side wall. Hit it 3 times with the sword or dash into it |
| Rune target | Dexterity | A glowing ring on the top or bottom wall. Shoot it with an arrow |
| Illusory wall | Magic | One block shimmers with purple sparks. Hit it with an arcane blast and it fades away |
| Hidden chest | Luck | Sparkles on the floor when your Luck is high enough (only a faint glint otherwise). Walk over it |

A secret is either a forgotten shrine (+1 to that stat) or a treasure cache (a relic chest, 2 fortune coins and a health potion).

## The hunt for Koschei's death

In the tale, Koschei the Deathless hid his death in a needle, inside an egg, inside a duck, inside a hare, inside an iron chest. The hunt runs across the whole run:

1. **Levels 2–4:** an iron chest hangs on chains in one room. Break it, and a hare leaps out and flees deeper into the cellar.
2. **Levels 6–9:** the hare shows up in a room. It runs from you and escapes after 15 seconds. Catch it, and a duck bursts out and flies away.
3. **Levels 11–14:** the duck shows up. It flies over obstacles and also escapes after 15 seconds. Shoot it down and it drops the egg.
4. **The needle:** pick up the egg and the next boss is always Koszczej, now **mortal**. He takes 50% more damage. Slay him for +1 to every stat, full fortune, a place among the legends in the graveyard, and 100 silver.

If something escapes, it turns up again in a later room. The bottom-left panel shows your progress. Without the needle, Koszczej is **Deathless**: the first time he falls, he rises again with half his HP.

## The village and the graveyard

Every hero gets a random Slavic name (Bogdan, Mirosława, Radomir…) and, at death, an epithet from their highest stat: the Strong, the Swift, the Wise or the Lucky. The title screen shows the graveyard of your last six heroes, with how far each one got and what killed them. The ghost of your last hero carries the same name.

Each death also brings home **silver**: 3 per level reached, 15 per boss, 8 per secret, and 100 for slaying the mortal Koszczej. Spend it in **the village** (from the title or death screen):

| Building | Levels | Bonus per level | Cost |
| --- | --- | --- | --- |
| Smithy | 3 | +5% damage with every weapon | 20 / 45 / 80 |
| Shrine of Mokosh | 2 | +1 max fortune, and start each run with 1 more fortune | 25 / 60 |
| Herbalist | 3 | +10 max HP | 15 / 35 / 70 |
| Armorer | 3 | 4% chance to block any hit completely | 30 / 60 / 100 |
| Library | 2 | Start each run with +1 to a stat you choose | 40 / 90 |
| Ancestors' Altar | 2 | Start each run with a relic: random at level 1, your pick of three at level 2 | 50 / 120 |

Building everything costs 840 silver. Village bonuses do not apply in the daily dungeon, so daily runs stay fair. The graveyard, village and silver are saved in this browser.

## Daily dungeon

Choose **Daily dungeon** on the title screen to play the same rooms, with the same calling, as everyone else today: the room layouts, enemy waves, doors, merchant visits and card offers come from a seed based on the date. Your best level for each day is saved in this browser only. After each daily run, the death or victory screen lists **today's tries** in this browser (level, kills and time), and **Share the result** copies a short summary for a chat: the date, the calling, how deep you went, and a row of squares, one per level (green: came through easily, yellow: close, red: very close, a crown for a boss, a skull where you fell). On a phone it opens the phone's share menu. A shared online leaderboard would need a server, so it is not included.

## Spirits of the cellar

Folk spirits wait in some cleared rooms. Walk up to one and press **F** to talk; pick an answer with **1–4** or the mouse.

- **Południca, the Noon Witch** (from level 3). In the old tales she stops reapers in the fields at noon and asks them questions. Here she bars the doors until you answer one of her 20 folk riddles. A right answer gives an extra upgrade pick and +1 fortune. A wrong one costs a quarter of your HP, and the next room is cursed. She never asks the same riddle twice in a run.
- **The Domowik** (level 1, every run). A grumpy little house spirit who **remembers you between runs**. He talks about the last hero in the graveyard and who killed them, counts how many heroes he has seen die, and notices what the village builds. Leave him a fortune coin and he blocks the first hit in each of the next 3 rooms (4 once you have fed him five times). Walk past him three times in a row and he sulks: enemies drop half as many potions until you feed him again.
- **The Rodzanice** (once per run, levels 6–8). Three sisters who spin, measure and cut the thread of fate. One tells your past, one your build, and one names the next boss and its trick. Choose a thread:
  - **Gold:** +2 Luck and full fortune
  - **Red:** +2 Strength, but 15% less max HP
  - **Black:** a relic now, but the next boss has 40% more health

- **The Skarbnik** (from level 4). The old keeper of buried treasure sits in the room with his lantern as the fight begins. Clear the room without losing any HP and he leaves you his hoard: a relic and two fortune coins. Bleed once and he turns away.
- **The Gusłar** (from level 2). A wandering bard with a gusle sings verses about the heroes in your graveyard, by name, level and killer, and ends with a warning about the next boss. Thank him and you deal 15% more damage to that boss. Toss him a fortune coin and he also plays a dance tune that heals 40% HP.
- **Perun and Weles** (once per run, levels 3–9). Two carved idols of the old gods, rivals since the world began. Only one takes your offering, for the rest of the run:
  - **Perun:** every 5th weapon hit calls down lightning on up to three enemies and shocks them, which sets up overload and shatter reactions.
  - **Weles:** a slain enemy has a 25% chance to rise as a green soul that flies through walls to hunt its own kind.

Spirits replace Dziad in the rooms where they appear.

### The Kikimora

From level 3, a Kikimora sometimes sneaks into a room. From the Wanderer she **steals your favourite weapon**: you can't switch to it, and weapon cycling skips it. From a class she **steals one of its spells**: its slot shows KIKIMORA and it can't be cast. Catch her by hitting her 3 times before she escapes (16 seconds) and she gives it back, sharper than before: +1 to that weapon's stat (+1 Magic for a spell) and +1 fortune. If she escapes, she drops what she took as she flees. Traps and burning don't touch her.

### Kupala Night

On June 23 and 24 (by your computer's clock), the fern flower blooms somewhere in the cellar, on one level between 3 and 8. It glows faintly and only shows itself when you are close, often hidden behind a pillar. Find it for +1 to every stat and full health and fortune. Leave the room without it and it's gone. In the daily dungeon, everyone gets the same level. Add `?kupala` to the address to see it on any day.

### Feast days

Three more old feasts change one floor (between levels 3 and 8) of every run while they last, by your computer's clock. The title screen says when one is on.

- **Dziady** (October 25 to November 3): the dead come home. Five more upiory walk the floor, and once they rest they leave a relic.
- **Szczodre Gody** (December 20 to January 6): the carollers leave +1 fortune, and snow falls on a floor where every enemy moves 20% slower.
- **Jare Święto** (March 18 to 25): the village has drowned Marzanna's straw doll. Healing herbs grow on the spring floor, and Marzanna has 15% less health for the whole run.

Add `?season=dziady`, `?season=gody` or `?season=jare` to the address to try one on any day.

### Floors and proverbs

Every five levels you enter a new floor with its own colour and music key: **The Old Cellar**, **The Drowned Halls**, **Weles's Root Hall**, **The Fire Vaults of Swarożyc** and **The Barrows of Nawia**. Once you slay a boss, the floor after it takes on that boss's legend instead (see [Realms of the fallen bosses](#realms-of-the-fallen-bosses)). The pause and death screens show an old folk proverb.

## Realms of the fallen bosses

The four levels after each boss belong to the boss you just slew. Each realm has its own colours, music key, props and one rule of its own. The Domowik greets you on the way in, and the room banner and the run journal use the realm's name. Boss rooms keep the old look.

| Boss slain | The next floor becomes | Its rule |
| --- | --- | --- |
| Baba Jaga | **Baba Jaga's Forest**: birches, mushrooms, fallen leaves, lanterns made of skulls on poles | Her **geese-swans** (from the tale where they carry off children) circle you, honk, then swoop straight through where you stood. They fly over traps and walls |
| Smok Wawelski | **The Dragon's Den**: gold, sheep bones, scorch marks | **Sulfur pools** set anyone standing in them on fire, enemies included. Lure enemies in, then shock or chill them for a reaction. **Dragon hatchlings** spit fans of embers |
| Olbrzym | **The Giant's Quarry**: boulders, broken picks, gravel | **Rocks fall from the ceiling.** A shadow grows on the floor, then a boulder crashes down on whoever is under it, enemies included |
| Rusałka | **The Rusałka's Pond**: reeds, lily pads, drowned boats | **Shallow water** slows everyone wading in it by 30%. A shock that reaches the water runs through **every enemy in the pool**, so Perun and Perun's Spark shine here. More Utopce, the drowned |
| Koszczej | **The Deathless Kingdom**: chains, gold, skulls | **Prisoners in cages**, as Marya Morevna once kept Koschei in chains. Break a cage before the room is clear for +1 fortune, 20% health and sometimes a relic; when the room is clear, the prisoner is dragged away. Some enemies (with a purple ring) **rise again once** unless the sword deals the final blow |
| Licho | **The House of Misfortune**: broken mirrors, spilled salt, black cats | **Every room rolls Licho's die.** 1: a black cat (enemies 20% faster). 2: a broken mirror (no crits or dodges until the room is clear). 3: spilled salt (no potions drop). 4: a horseshoe (+1 fortune). 5: a swallow's nest (heal 25%). 6: Licho dozes (enemies have 25% less health). With Luck, a bad roll may turn into a good one |

Because the later bosses counter your strongest stat, two heroes reach different realms: a strong hero meets the Rusałka and wades through her pond, a swift one meets the giant and dodges his rocks. The daily dungeon stays fair, since everyone who slays the same boss gets the same realm.

## Traps

From level 2, the cellar floor hides traps. They don't care who steps on them: they hurt **you and the enemies alike**, and enemies walk straight over them, so lure them in.

| Trap | From level | What it does |
| --- | --- | --- |
| Spike plate | 2 | Rattles for a moment, then spikes shoot up. Takes 40% of an enemy's health |
| Fire vent | 3 | Glows, then blasts a column of flame. Sets enemies burning |
| Frost rune | 4 | A sun wheel carved into the floor. Step on it (or let an enemy step on it) and it bursts after half a second, slowing everyone caught and chilling you (40% slower for 2 seconds). Recharges after 7 seconds |

- Traps set off **elemental reactions**: a frost rune next to a fire vent makes steam, and a shocked enemy on a frost rune shatters.
- Bosses take only a small share of trap damage. The duck flies over every trap, and ghosts float over spikes and runes.
- A dash makes you invulnerable, so you can dash over a trap as it fires.
- Traps go quiet once the room is cleared.
- The run journal counts the enemies you lured into traps.

There is one trap on level 2, and one more every third level, up to five. Boss rooms have two.

## Enemies

| Enemy | Folklore | Behaviour |
| --- | --- | --- |
| Utopiec | A drowned spirit | Walks straight at you |
| Strzyga (from level 2) | A demon with two souls | Keeps its distance and shoots blood bolts |
| Błędny ognik (from level 3) | A will-o'-wisp | Small and fast, comes in groups of three |
| Leszy (from level 4) | The lord of the forest | Slow and tanky, hard to knock back |
| Mimic | A chest with teeth | Appears after a lost gamble; lunges at you, drops a relic and fortune |
| Ghost of a fallen hero | Your previous run | Fights with the weapon the dead hero used most; drops one of their relics |
| Geese-swans | Baba Jaga's birds | Only in Baba Jaga's Forest. Circle you, honk, then swoop through you |
| Upiór | A restless wraith | Only in Nawia and at the gate. Floats over traps and lunges at you |
| Dragon hatchling | The dragon's young | Only in the Dragon's Den. Keep their distance and spit fans of embers |

**Elites.** From level 8, some enemies climb up as elites: a crown and a coloured aura, a tag with their trait, twice the health and a little more damage. At most three are alive at once, and they become more common the deeper you go (less often on Pilgrim, more often on Bogatyr). Some drop a health potion.

| Trait | What it does | How to fight it |
| --- | --- | --- |
| Swift | Moves 45% faster | Keep moving; dash past it |
| Armored | Takes half damage from the bow, spells and magic | Use the sword, axe or spear |
| Splitting | Bursts into three wisps when it dies | Be ready for the swarm |
| Frost-touched | Chills you while you stand close, slowing you | Fight it from range |
| Vengeful | Fires a ring of ten bolts when it dies | Step back for the killing blow, or dash through the gap |

Enemies get tougher every level, and faster the deeper you go: their health and damage grow a little more with each level than with the one before, and from level 15 both climb harder still. From level 9 the rooms grow more crowded, and from level 11 an upgrade restores less health (25% before that; 8% on Pilgrim, 6% on Hero and Bogatyr after), so damage adds up over the deep floors. The last floors before the gate are the hardest part of the run, and Marzanna is the hardest fight. They sometimes drop health and mana potions.

## Legends

### The family line

Every hero is the heir of the one who fell before. Your family has a house name (Wilk, Sokół, Dąb, Grom…), and each new hero:

- carries the house name and counts the generation, shown on the title screen and the gravestones
- inherits **+1 to the dominant stat** of the parent (the Strong, Swift, Wise or Lucky line)

If **three heroes in a row** fall to the same enemy, the house swears a **blood feud**: you deal 30% more damage to that enemy. Avenge the house by slaying the feud's boss, or 20 of a common enemy in one run, for +1 fortune. The daily dungeon leaves the family out.

### Boruta's blood pacts

Boruta, the devil of Polish legend, sometimes waits in a cleared room from level 4, dressed as a nobleman. He offers two of four pacts, each with a strong boon and a clause hidden in the fine print:

| Pact | Boon | Hidden clause |
| --- | --- | --- |
| Power | +25% damage | He takes 30% of your max HP for good |
| A second life | Rise again once with half your HP | He takes two of your relics |
| Riches | +2 max fortune, and fortune filled | Every stat drops by 1 |
| Knowledge | +2 to your two lowest stats | Your next three rooms are cursed |

Three levels later, he comes to collect, and the clause is revealed. Like Pan Twardowski, who tricked the devil, you can still get out of it: **kill Boruta before he escapes** (20 seconds) and the contract burns, so you keep the boon and owe nothing. He keeps his distance, throws hellfire and teleports. You can sign at most two pacts per run, and the HUD shows when your debts fall due.

### Smok Wawelski and the sulfur sheep

The dragon of Wawel hill is the boss of level 10. In the legend, the cobbler Skuba killed him with a sheep stuffed with sulfur: the dragon ate it, drank from the Vistula until he burst. On one level from 6 to 9 you find that sheep tied up in a room. Carry it to level 10 and the dragon goes for it first, eats it, flies to the river, drinks and swells, and bursts. That takes about three quarters of his health and leaves him slow and weak. Come without the sheep and you fight him at full strength.

## Bosses

Baba Jaga waits on level 5 and Smok Wawelski on level 10 (unless you hold Koschei's needle by then). On levels 15, 20 and 25 (and every fifth level after the gate), the boss is chosen to counter your highest stat. Marzanna waits on level 30. From level 15 every boss has half again as much health.

Walking into a boss hurts half as much as its real attacks and shoves you away, so a fight is about dodging its moves, not being pinned in a corner. A charge still hits at full strength. Only a few wisps join a boss, however deep you are.


| Boss | Counters | Behaviour |
| --- | --- | --- |
| Baba Jaga | Everyone (level 5) | Charges at you, fires rings of poison bolts and summons wisps |
| Smok Wawelski, the dragon of Wawel | Everyone (level 10) | Breathes fans of fire and showers the room with embers. See the sulfur sheep below |
| Olbrzym, the giant | Dexterity | Parries 75% of arrows, stomps out shockwaves and throws boulders |
| Rusałka | Strength | Fast; blinks away when you get close, dashes at you and fires fans of water bolts |
| Koszczej the Deathless | Magic (or anyone holding his needle) | Raises wards that reflect projectiles and cut spell damage by 80% (the sword, axe and spear get through), fires spirals and summons Strzygi |
| **Marzanna**, goddess of winter and death | Everyone (level 30) | Fans of ice shards that chill you, rings of frost, summons upiory. Below half health **winter falls**: she gets faster and blinks, and her straw effigy appears in the room. Carry it to the river at the bottom and drown it, as the villages do every spring: she loses a quarter of her health and is slowed. Starts wounded if you broke Koschei's needle |
| Licho | Luck | Rolls a die for each attack: a teleport slam, a ring of bolts, wisps, healing, a spray, or a jinx that takes away your crits and dodges (or it fumbles a coin) |

**Deadly attacks.** Every boss also has a signature attack. It shouts its name, marks the floor, and the mark fills up for about a second before it strikes hard (1.3 to 2.2 times the boss's normal hit). Step out of the mark, or dash through it at the last moment: a dash makes you untouchable for an instant. The first time you ever see one, the Domowik explains it (*Bring the lesson back* in Settings shows it again), and each boss's page in the Book names its attack. Bosses use it every 8 to 10 seconds; a wounded boss (below half health) every 5.5 to 7 seconds, bigger, and **alternating with a second deadly attack**.

| Boss | Deadly attack | What to do |
| --- | --- | --- |
| Baba Jaga | **Mortar Drop**: a circle under you, then she crashes into it and sprays poison. Wounded: three drops in a row, each aimed where you stand | Keep moving |
| Smok Wawelski | **Firestorm**: a river of fire from his mouth towards you. Wounded: a fan of three | Step sideways |
| Olbrzym | **Rockfall**: six boulders, one on you and the rest around you, landing one after another. Wounded: nine | Find the gap |
| Rusałka | **Drowning Tide**: two walls of water cross where you stand. Wounded: two more on the diagonals | Leave the cross |
| Koszczej | **Deathless Gaze**: three beams from his eyes, fanned around you. Wounded: five | Stand between beams |
| Licho | **Ill Fate**: seven circles of bad luck, one on you, the rest anywhere. Wounded: ten | Look before you step |
| Marzanna | **Frost Spears**: four lines of ice through you, like a star | Leave the star |
| Marzanna, once winter falls | **Winter's Judgment**: the whole room freezes except three warm patches, and the frost hits for more than twice her normal blow | Run to a warm patch |

The second deadly attacks, which a wounded boss uses every other time:

| Boss | Second attack | What to do |
| --- | --- | --- |
| Baba Jaga | **Witch's Circle**: a ring of fire closes around you with one gap in it, and the middle burns too | Run through the gap, or dash over the ring |
| Smok Wawelski | **Wing Buffet**: everything near him is thrown back, and a river of fire follows you | Keep your distance and step sideways |
| Olbrzym | **Earthquake**: the floor cracks in three rows across the room | Stand between the rows |
| Rusałka | **Whirlpool**: a wide whirlpool opens under you | Run, or dash out |
| Koszczej | **Bone Cage**: bones rise everywhere except two gaps | Get to a gap |
| Licho | **Snake Eyes**: two big evil eyes, one on you and one beside you, then two more where you went | Keep moving |

Every boss drops a **boss relic**. You can take it or leave it: boss relics are strong but each has a drawback.

| Boss relic | From | Effect | Drawback |
| --- | --- | --- | --- |
| Witch's Brew | Baba Jaga | Arcane blasts leave a poison cloud for 3 s | 25% less max mana |
| Giant's Club | Olbrzym | +60% sword, axe and spear damage, and more reach | 50% less bow damage |
| Rusałka's Comb | Rusałka | +30% attack and move speed | 20% less max HP |
| Deathless Crown | Koszczej | Half of every hit drains mana instead of HP, 2 mana per point | 40% slower mana regen |
| Eye of Licho | Licho | +25% crit chance | 12% of your hits miss |

If you already own that boss's relic, you get another boss relic you do not have yet.

## Relics

Relics are items with special effects that last for the rest of the run. You get them in the relic chamber (after every 3rd level), from each boss, from rare chests dropped by enemies, from winning a gamble, from a slain mimic or ghost, or by trading with Dziad. Some relics stack.

| Relic | Effect | Max stacks |
| --- | --- | --- |
| Triglav Arrows | Each bow shot fires 2 extra arrows per stack in a spread | 3 |
| Raven Fletching | Arrows bounce to another enemy after a hit (1 bounce per stack) | 3 |
| Dazhbog's Blade | Sword swings launch a piercing wave (50% sword damage per stack) | 3 |
| Veles' Echo | Arcane blasts explode again for 60% damage (1 extra explosion per stack) | 3 |
| Morana's Frost | Your hits slow enemies by 40% for 1.5 s | 1 |
| Swarog's Ember | Hits set enemies on fire (25% of the hit per stack, over 2 s) | 3 |
| Strzyga Fang | Heal 3 HP per stack on every kill | 5 |
| Rusalka's Pearl | Restore 5 mana per stack on every kill | 5 |
| Leshy Bark | When hit, damage nearby enemies (15 per stack + 3 per Strength) | 3 |
| Domovoi Charm | Blocks one hit every 8 s (gold ring around you when ready) | 1 |
| Stribog's Boots | Dash cooldown 40% shorter; +10% move speed | 1 |
| Bear Totem | +50% damage while below 40% HP | 1 |
| Żmij's Heart | +40% damage, but 25% less max HP | 1 |
| Fern Flower | +2 Luck; critical hits deal 2.5x instead of 2x | 1 |
| Firebird Feather | Once per run, revive with 50% HP when you would die | 1 |
| Perun's Spark | Hits shock enemies for 2 s; shocked enemies take 15% more damage per stack | 2 |

Owned relics are shown as icons in the bottom-right corner. The pause screen lists them, and the combos, with their effects.

## Look and feel

**Smooth on slow phones.** The darkness layer is drawn at the game's real pixel size, a ninth of the work with exactly the same picture. If a device still runs below about 40 frames a second for a few seconds, the game keeps fewer particles for the rest of the session. Ordinary enemy shots skip the canvas: each is written straight into one small pixel buffer, which is drawn once, so hundreds of shots cost about as much as none. At most 350 enemy shots fly at once (the oldest vanish first), and when the room is crowded with them, shots that hit a wall no longer throw sparks and fewer of them cast light.

- **One pixel size.** The room is drawn at full size, shrunk to 320×214 without smoothing and blown back up 3×, so every pixel on screen is the same size, from the hero to the floor tiles. Text and the HUD are drawn sharp on top.
- **A dark cellar.** A layer of darkness covers each room, and it gets deeper on lower floors. Torches, candles, your own light, spells, fireballs, fire vents, spirits, doors and treasure light it up. Projectiles glow, so they always stay visible. The Darkness curse snuffs the torches and candles.
- **Room props.** Every floor has its own clutter: barrels and sacks in the Old Cellar, puddles in the Drowned Halls, roots and mushrooms in Weles's Root Hall, ash in the Fire Vaults, urns and standing stones in the Barrows, and cobwebs in every corner.
- **Hit feel.** Enemies squash when hit and flatten into a white flash when they die. Crits and heavy kills freeze the action for a split second, boss kills flash the screen white, taking damage flashes it red, damage numbers pop, and your steps kick up dust.

## Sound and music

All sound effects are generated in the browser with the Web Audio API, so there are no audio files. Toggle sound with the button above the game or the M key; the setting is remembered.

The music is generated live too. A buzzing drone (like a gusle or hurdy-gurdy) holds a fifth under a plucked melody, built from short phrases in a folk mode, which repeat in an AABA pattern and change every few bars. The music follows the game:

- **Calm** (menus, cleared rooms): a slow tempo with a sparse melody over the drone.
- **Combat**: faster, with a frame drum in a dance rhythm and a bass on the downbeats.
- **Boss**: fastest, in a harmonic minor, with a second bowed voice in harmony and a light hi-hat.
- **Cursed rooms** switch to a darker mode, and each floor of five levels has its own key.

Toggle the music with its button or the N key.

## Project structure

```
index.html        page markup; loads the stylesheet and the scripts in order
manifest.webmanifest  lets a phone add the game to its home screen as a full-screen app
sw.js             offline support: saves the game's files, fetches fresh ones when online
icons/            the app icon, in the sizes phones ask for
tests/run.js      the automated tests (npm test)
css/style.css     page and overlay styles
js/core.js        canvas, constants, helpers, seedable random numbers
js/lang.js        English or Polish: the language setting, tr() and Polish plurals
js/data.js        stats, enemies, bosses, curses, Koschei hunt, village, combos, relics
js/audio.js       sound effects and procedural folk music (Web Audio)
js/state.js       saved progress, run state, the player, derived stats, new runs
js/progression.js secrets, fusions, stat-shaped hero looks, weapon affinity
js/level.js       room layout, pathfinding, enemy waves, level start
js/input.js       keyboard and mouse
js/screens.js     overlay screens: title, pause, death, upgrades, relics, shop, village
js/combat.js      weapons, dash, hits, elemental reactions, kills, player damage
js/enemies.js     collision and enemy AI, including the bosses
js/deadly.js      the bosses' deadly attacks: marked zones that fill up and strike
js/traps.js       floor traps: spike plates, fire vents, frost runes
js/npcs.js        folklore spirits and their dialogue: Południca, Domowik, Rodzanice, Skarbnik, Gusłar, Perun and Weles
js/folklore.js    the gods' blessings, the Kikimora, Kupala Night, floor names, proverbs
js/legends.js     the family line, Boruta's blood pacts, Smok Wawelski and the sulfur sheep
js/update.js      the per-frame update
js/sprites.js     palette, sprite builder and all pixel-art sprites
js/render.js      pixel effects, floor, entities and HUD
js/look.js        one pixel size, darkness and lights, room props, hit feel
js/realms.js      the realms of the fallen bosses: their looks, props and rules
js/story.js       the main story: prologue, the Domowik's tale, Nawia, Marzanna and the endings
js/meta.js        saving and resuming a run, the Book of the Cellar, settings
js/callings.js    the five callings (classes) chosen on the title screen
js/spells.js      the twelve class spells: casting, cooldowns, buffs, the spear wall and wisps
js/daily.js       today's daily tries and the share text
js/feel.js        boss intro cards, room fades, gamepad, larger text, slow-device mode
js/news.js        What's new: a short list on the title screen, once per version, for players who have played before
js/seasons.js     the feast-day floors and the spring ending
js/savecode.js    save codes to move progress between browsers
js/practice.js    the practice yard
js/keys.js        rebindable keys
tools/callings.js balance check for the callings
js/elites.js      elite enemies and their traits
js/touch.js       touch controls for phones and tablets
js/full.js        full screen
js/tutorial.js    the Domowik's first lesson
js/summary.js     the run summary and the health chart on the death and victory screens
js/danger.js      low-health heartbeat and red edges, enraged bosses, vibration
js/chronicle.js   the Chronicle of past runs and the achievements
js/main.js        game loop and startup
tools/bot.js      a bot that plays the game, for balance checks
tools/balance.js  runs the bot headlessly and prints a level-by-level report
```

The scripts are plain scripts, not ES modules, and share one global scope, so they must load in the order listed in `index.html`. This keeps the game working when `index.html` is opened straight from disk (browsers block modules on `file://` pages) without needing a build step or a local server.

### Tests

`npm test` runs the automated tests in `tests/run.js`: 55 end-to-end checks in a headless browser, from the title screen, rooms, bosses, realms and the ending to saving, the Book, settings, difficulty, elites, the first lesson, the danger signals, auto-attack, the Chronicle and achievements, touch controls, full screen, the Polish version, callings, hit-stop, the daily board and share text, boss intros, the gamepad, feast days, the spring ending, the new Book pages, save codes, calling unlocks and relics, the death replay, the practice yard, key rebinding, the bosses' deadly attacks, callings in the records, the daily calling, What's new, Lighter effects, drawing many shots at once and the offline file list. Any error the page throws fails the test. `npm test -- elite` runs only the tests whose name contains "elite". A GitHub check runs them on every push and pull request (`.github/workflows/test.yml`). First time: `npm install`, then `npx playwright install chromium`.

### Checking on a real phone

The automated tests emulate phones, but some things only a real device shows. After a big change, play a few minutes on an Android phone and an iPhone and check:

1. **Touch:** both sticks move and aim, auto-attack strikes, dash, spell and weapon buttons respond, menus scroll.
2. **Full screen:** a run starts full screen and sideways on Android; on an iPhone the game fills the window (or is full screen from the Home Screen).
3. **Vibration** (Android only): a buzz on hits, at low health and on a boss kill.
4. **Sound:** music and effects start after the first touch, and stop when the phone is locked.
5. **Share the result** after a daily run opens the phone's share menu.
6. **Save code:** copy one on a computer, paste it on the phone, and the village and Book carry over.
7. **Gamepad:** a Bluetooth controller moves, attacks and works the menus.
8. **Speed:** a busy late room (level 25 or deeper) stays smooth.

### Balance check

`tools/balance.js` lets a bot play whole runs in a headless browser and prints, for each level, how long the room took and how much of the hero's health it cost. Use it after changing enemies, bosses or difficulty. It needs Node and Playwright, and leaves your saves alone.

```
node tools/balance.js 7 hero
```

`tools/callings.js` does the same for the callings: each class with its weapon's build and with a Magic build, which leans on spells, next to the Wanderer. The bot casts spells when they would help: buffs near enemies, area spells into a crowd, the Vault when cornered.

```
node tools/callings.js 60 hero
```

The arguments are the number of runs, the difficulty (`pilgrim`, `hero` or `bogatyr`) and the last level to play (default 34). The bot plays about as well as a practised player, so aim for numbers a little below what you want people to reach.
