// Written by scripts/sfx.mjs get: the sounds in public/sfx (never committed). Credits: node scripts/sfx.mjs credits
export const sfx = {
  'mixkit-2384': { src: 'sfx/mixkit-2384.wav', leadMs: 8 }, // paper: Paper quick slice
  'kenney-rpg-cloth4': { src: 'sfx/kenney-rpg-cloth4.ogg', leadMs: 31 }, // paper: RPG Audio: cloth4
  'kenney-rpg-cloth3': { src: 'sfx/kenney-rpg-cloth3.ogg', leadMs: 51 }, // paper: RPG Audio: cloth3
  'kenney-rpg-cloth1': { src: 'sfx/kenney-rpg-cloth1.ogg', leadMs: 131 }, // whoosh.short: RPG Audio: cloth1
  'mixkit-1530': { src: 'sfx/mixkit-1530.wav', leadMs: 280 }, // paper: Paper slide
  'kenney-rpg-bookflip3': { src: 'sfx/kenney-rpg-bookflip3.ogg', leadMs: 3 }, // paper: RPG Audio: bookflip3
  'kenney-rpg-bookflip2': { src: 'sfx/kenney-rpg-bookflip2.ogg', leadMs: 37 }, // paper: RPG Audio: bookflip2
  'kenney-rpg-bookopen': { src: 'sfx/kenney-rpg-bookopen.ogg', leadMs: 18 }, // paper: RPG Audio: bookopen
  'mixkit-1433': { src: 'sfx/mixkit-1433.wav', leadMs: 2 }, // shutter: Camera lens shutter
  'mixkit-1133': { src: 'sfx/mixkit-1133.wav', leadMs: 41 }, // shutter: Camera shutter click
  'kenney-interface-click_001': { src: 'sfx/kenney-interface-click_001.ogg', leadMs: 0 }, // click.soft: Interface Sounds: click 001
  'kenney-interface-switch_001': { src: 'sfx/kenney-interface-switch_001.ogg', leadMs: 0 }, // click.soft: Interface Sounds: switch 001
  'kenney-interface-tick_001': { src: 'sfx/kenney-interface-tick_001.ogg', leadMs: 0 }, // tick: Interface Sounds: tick 001
  'mixkit-2182': { src: 'sfx/mixkit-2182.wav', leadMs: 30 }, // impact: Wood hard hit
  'mixkit-2070': { src: 'sfx/mixkit-2070.wav', leadMs: 1 }, // impact: Light impact on the ground
} as const;
