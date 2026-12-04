# Gierka

A top-down 2D roguelike set in Slavic folklore, running in the browser. Beneath an old village lies a cursed cellar. Fight utopce, strzygi, will-o'-wisps and leshy with a sword, a bow and arcane magic. Chain the weapons into combos, spend your luck as fortune, and face Baba Jaga every fifth level. You have one life.

## How to play

Open `index.html` in any modern browser. Nothing needs to be installed or built.

All graphics are original pixel art defined in the code as character grids (see the `SPR` table in `index.html`), so there are no image files to load. Each character is a colour from the `PAL` palette; front-facing sprites are written as their left half and mirrored. Effects such as explosions, sword slashes, thorn bursts, spawn portals and status rings are drawn as chunky blocks on a fixed 4-pixel grid by the `pix` helper, and floating damage numbers use the Silkscreen pixel font. Lighting is pixel art too: the `pixGlow` helper draws light in a few hard bands with a 4x4 Bayer dither between them, used for the torches (animated, three flicker frames), the edge vignette, and the glow of potions, chests, the arcane orb and the staff.

| Input | Action |
| --- | --- |
| WASD / arrow keys | Move |
| Mouse | Aim |
| Hold left mouse button | Attack with the current weapon |
| 1 / 2 / 3 | Sword / Bow / Arcane blast |
| Q / E / mouse wheel | Cycle weapons |
| Space | Dash (needs Stribog's Boots) |
| R | Reroll upgrade or relic cards (costs 1 fortune) |
| G | Gamble in the relic chamber (costs 2 fortune) |
| M | Mute or unmute sound |
| P / Esc | Pause |
| 1 / 2 / 3 on a choice screen | Pick a card |

## Stats

| Stat | Effect |
| --- | --- |
| Strength | Sword damage, max HP |
| Dexterity | Bow damage, attack speed, move speed, arrow pierce (every 4 points) |
| Magic | Arcane blast damage and radius, max mana, mana regeneration |
| Luck | Critical hit chance, dodge chance, rare (+2) and epic (+3) upgrade chance, drop chance, and max fortune |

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

## Fortune

Luck is also a resource you can spend. Fortune coins appear in the HUD (top left). You hold up to 2 + half your Luck.

- **Earn it**: +1 for every cleared room, plus rare gold coin drops from enemies (more with Luck). Bosses always drop one.
- **Reroll** (1 fortune): redraw the upgrade cards or the relic cards.
- **Gamble** (2 fortune, relic chamber only): spin the wheel of fate. Win (40% + 3% per Luck, up to 85%) and you get two random relics. Lose and a **mimic** ambushes you in the next room; slay it to claim the relic it carries.
- **Cheat death** (automatic, needs 3 fortune): when you would die, spend all your fortune to survive with 30% HP. The Firebird Feather is used first if you have it.

## Enemies

| Enemy | Folklore | Behaviour |
| --- | --- | --- |
| Utopiec | A drowned spirit | Walks straight at you |
| Strzyga (from level 2) | A demon with two souls | Keeps its distance and shoots blood bolts |
| Błędny ognik (from level 3) | A will-o'-wisp | Small and fast, comes in groups of three |
| Leszy (from level 4) | The lord of the forest | Slow and tanky, hard to knock back |
| Mimic | A chest with teeth | Appears after a lost gamble; lunges at you, drops a relic and fortune |
| Baba Jaga (boss, every 5 levels) | The witch in her mortar | Charges at you, fires rings of poison bolts and summons wisps |

Enemies get tougher every level. They sometimes drop health and mana potions.

## Relics

Relics are items with special effects that last for the rest of the run. You get them in the relic chamber (after every 3rd level and after each boss), from rare chests dropped by enemies, from winning a gamble, or from a slain mimic. Some relics stack.

| Relic | Effect | Max stacks |
| --- | --- | --- |
| Triglav Arrows | Each bow shot fires 2 extra arrows per stack in a spread | 3 |
| Raven Fletching | Arrows bounce to another enemy after a hit (1 bounce per stack) | 3 |
| Perun's Blade | Sword swings launch a piercing wave (50% sword damage per stack) | 3 |
| Veles' Echo | Arcane blasts explode again for 60% damage (1 extra explosion per stack) | 3 |
| Morana's Frost | Your hits slow enemies by 40% for 1.5 s | 1 |
| Swarog's Ember | Hits set enemies on fire (25% of the hit per stack, over 2 s) | 3 |
| Strzyga Fang | Heal 3 HP per stack on every kill | 5 |
| Rusalka's Pearl | Restore 5 mana per stack on every kill | 5 |
| Leshy Bark | When hit, damage nearby enemies (15 per stack + 3 per Strength) | 3 |
| Domovoi Charm | Blocks one hit every 8 s (gold ring around you when ready) | 1 |
| Stribog's Boots | Space to dash, invulnerable while dashing; +10% move speed | 1 |
| Bear Totem | +50% damage while below 40% HP | 1 |
| Koschei's Needle | +40% damage, but 25% less max HP | 1 |
| Fern Flower | +2 Luck; critical hits deal 2.5x instead of 2x | 1 |
| Firebird Feather | Once per run, revive with 50% HP when you would die | 1 |

Owned relics are shown as icons in the bottom-right corner. The pause screen lists them, and the combos, with their effects.

## Sound

All sound effects are generated in the browser with the Web Audio API, so there are no audio files. Toggle sound with the button above the game or the M key; the setting is remembered.
