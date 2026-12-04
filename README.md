# Gierka

A top-down 2D roguelike that runs in the browser. Fight through dungeon rooms with a sword, a bow and arcane magic. After every cleared room you pick one of three upgrades to your stats. Every fifth level is a boss fight. You have one life.

## How to play

Open `index.html` in any modern browser. Nothing needs to be installed or built.

| Input | Action |
| --- | --- |
| WASD / arrow keys | Move |
| Mouse | Aim |
| Hold left mouse button | Attack with the current weapon |
| 1 / 2 / 3 | Sword / Bow / Arcane blast |
| Q / E / mouse wheel | Cycle weapons |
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
