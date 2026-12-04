# Gierka

A top-down 2D roguelike that runs in the browser. Fight through dungeon rooms with a sword, a bow and arcane magic. After every cleared room you pick one of three upgrades to your stats. Every fifth level is a boss fight. You have one life.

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
| Space | Dash (needs the Windstep Boots relic) |
| M | Mute or unmute sound |
| P / Esc | Pause |
| 1 / 2 / 3 on the upgrade screen | Pick an upgrade |

## Stats

| Stat | Effect |
| --- | --- |
| Strength | Sword damage, max HP |
| Dexterity | Bow damage, attack speed, move speed, arrow pierce (every 4 points) |
| Magic | Arcane blast damage and radius, max mana, mana regeneration |
| Luck | Critical hit chance, dodge chance, chance of rare (+2) and epic (+3) upgrades, potion drop chance |

## Weapons

- **Sword**: a wide close-range swing with high damage and knockback. It also knocks enemy projectiles out of the air.
- **Bow**: a fast ranged arrow. At higher Dexterity it pierces through enemies.
- **Arcane blast**: costs 20 mana. The orb flies to your cursor and explodes, damaging every enemy in its radius.

## Enemies

- **Grunt**: walks straight at you.
- **Archer** (from level 2): keeps its distance and shoots.
- **Swarmer** (from level 3): small and fast, comes in groups of three.
- **Brute** (from level 4): slow and tanky, hard to knock back.
- **Crimson Warden** (boss, every 5 levels): charges at you, fires bullet rings and summons swarmers.

Enemies get tougher every level. They sometimes drop green (health) and blue (mana) orbs.

## Relics

Relics are items with special effects that last for the rest of the run. You get them in two ways:

- **Relic chamber**: after every 3rd level and after each boss, once you've picked your stat upgrade, you choose 1 of 3 relics.
- **Relic chests**: any enemy has a small chance to drop a gold chest (higher with Luck). Walk over it to get a random relic.

Some relics stack: picking the same one again makes it stronger.

| Relic | Effect | Max stacks |
| --- | --- | --- |
| Splitting Arrows | Each bow shot fires 2 extra arrows per stack in a spread | 3 |
| Ricochet Fletching | Arrows bounce to another enemy after a hit (1 bounce per stack) | 3 |
| Blade of Gales | Sword swings launch a piercing wave (50% sword damage per stack) | 3 |
| Echo Crystal | Arcane blasts explode again for 60% damage (1 extra explosion per stack) | 3 |
| Frost Rune | Your hits slow enemies by 40% for 1.5 s | 1 |
| Ember Brand | Hits set enemies on fire (25% of the hit per stack, over 2 s) | 3 |
| Vampire Fang | Heal 3 HP per stack on every kill | 5 |
| Mana Siphon | Restore 5 mana per stack on every kill | 5 |
| Thorn Mail | When hit, damage nearby enemies (15 per stack + 3 per Strength) | 3 |
| Aegis Charm | Blocks one hit every 8 s (gold ring around you when ready) | 1 |
| Windstep Boots | Space to dash, invulnerable while dashing; +10% move speed | 1 |
| Berserker Totem | +50% damage while below 40% HP | 1 |
| Glass Cannon | +40% damage, but 25% less max HP | 1 |
| Four-leaf Clover | +2 Luck; critical hits deal 2.5x instead of 2x | 1 |
| Phoenix Feather | Once per run, revive with 50% HP when you would die | 1 |

Owned relics are shown as icons in the bottom-right corner. The pause screen lists them with their effects.

## Sound

All sound effects are generated in the browser with the Web Audio API, so there are no audio files. Toggle sound with the button above the game or the M key; the setting is remembered.
