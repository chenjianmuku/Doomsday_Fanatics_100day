import fs from 'node:fs';
import {pack,ROOT} from './compiler.mjs';
import {targets} from './render.mjs';
const p=await pack(targets);
console.log(JSON.stringify({file:'Doomsday_Fanatics_100day_V1.2.sb3',targets:p.targets.length,blocks:p.targets.reduce((n,t)=>n+Object.keys(t.blocks).length,0),assets:p.targets.reduce((n,t)=>n+t.costumes.length+t.sounds.length,0)},null,2));
