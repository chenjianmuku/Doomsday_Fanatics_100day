const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
let g=fs.readFileSync(root+'/src/game.mjs','utf8');g=g.replace("'秒 火把',v('torch'))]),","'秒 火把',v('torch')))]),");fs.writeFileSync(root+'/src/game.mjs',g);
let s=fs.readFileSync(root+'/src/render.mjs','utf8');function rep(a,b){if(!s.includes(a))throw Error('missing '+a.slice(0,70));s=s.replace(a,b);}
rep("import {stage}","import {CFG} from './config.mjs';\nimport {stage}");
rep("const outside=", "const outdoorMap=()=>and(worldVisible(),not(V('sceneIn')),eq(V('zone'),0));\nconst outside=");
rep("let map=", "let map=");
rep("for(let row=0;row<3;row++)", "map+=drawBuilding(170,900,'#514d62','矿洞 E','镐')+drawBuilding(270,320,'#80723e','神庙 E','宝');\nfor(let row=0;row<3;row++)");
rep("IF(and(outside(),lt(E('math'", "IF(and(outdoorMap(),lt(E('math'");
rep("onScreen(L('ex',V('slot')),L('ey',V('slot'))),gt", "eq(L('ezone',V('slot')),V('zone')),not(eq(L('et',V('slot')),4)),onScreen(L('ex',V('slot')),L('ey',V('slot'))),gt");
rep("COST(L('et',V('slot')))", "COST(join(L('et',V('slot')),'-',max(0,min(10,E('math','ceiling',mul(div(L('ehp',V('slot')),max(1,L('emax',V('slot')))),10))))))");
rep("[['普通',zombie('#849964'),32,38],['奔跑',zombie('#b19a6c',true),32,38],['重装',zombie('#739080',false,true),32,38]]", "[...Array.from({length:3},(_,type)=>Array.from({length:11},(_,health)=>[`${type+1}-${health}`,zombie(['#849964','#b19a6c','#739080'][type],type===1,type===2).replace('</svg>',rect(1,0,30,3,'#231a1a')+rect(1,0,3*health,3,'#e87764')+'</svg>'),32,38])).flat()]");
rep("onScreen(L('pox',V('slot')),L('poy',V('slot')))", "eq(L('pzone',V('slot')),V('zone')),onScreen(L('pox',V('slot')),L('poy',V('slot')))");
rep("pool('箭矢克隆',20", "pool('箭矢克隆',CFG.projectileSlots");
rep("onScreen(L('ax',V('slot')),L('ay',V('slot')))", "eq(L('azone',V('slot')),V('zone')),onScreen(L('ax',V('slot')),L('ay',V('slot')))");
rep("RAW('motion_pointindirection',{DIRECTION:mul(L('adir',V('slot')),90)})", "IF(eq(L('akind',V('slot')),5),[COST('枪弹')],[COST('普通箭')]),RAW('motion_pointindirection',{DIRECTION:mul(L('adir',V('slot')),90)})");
rep("24,8]]).data.rotationStyle", "24,8],['枪弹',svg(10,5,rect(0,1,9,3,'#ffe185',2)),10,5]]).data.rotationStyle");
s=s.replaceAll('V1.2','V1.3').replace('白天无丧尸，探索大地图；回家安全休息，屋内自动回血。','屋外白天安全；矿洞挖矿、神庙寻宝，50天后挑战BOSS。').replace('1～4换武器','1～5换武器').replace('100天约200分钟','100天最多约220分钟').replace('永久成长有等级上限。','攻击×1.2 / 生命×1.05 / 回血倍率×1.5。').replace('这次旅程结束了','你变成了丧尸');
s=s.replace("1:['攻击强化','基础伤害 +10%','按等级加算 · 上限10']", "1:['攻击强化','武器伤害 ×1.2','枪弹固定10伤害不强化']").replace("2:['生命强化','生命上限 +3','再回复已损生命的50%']", "2:['生命强化','生命上限 ×1.05','再回复新上限差值的50%']").replace("3:['恢复强化','基础回血间隔 -0.5秒','上限6 · 最短1秒']", "3:['恢复强化','回血强化倍率 ×1.5','按生命比例计算间隔']");
rep("panel.costume('制作中',panelSvg", "panel.costume('制作2',panelSvg('进阶工作台','N翻页 · B关闭 · 加工按有效时间推进', ['1 镐子·铁3    2 火把5·煤1    3 炉·铁5煤3','4 枪·已有弓+钢锭4    5 炼制·铁2煤1','火把T放置120秒；炼制需炉，5秒产出钢锭1']),480,360);\npanel.costume('制作中',panelSvg");
s=s.replace('按1～5制作，或点击配方；按B关闭。永久装备不可重复制作。','按1～5或点击配方 · N翻页 · B关闭。');
rep("COST(V('state'))])]);", "COST(V('state')),IF(and(eq(V('state'),'制作中'),eq(V('craftPage'),2)),[COST('制作2')])])]);");
rep("t.on('刷新画面',[IF(eq(V('state'),'制作中'),[SHOW(),GO((n-3)*85,-77)]", "const advanced=[['镐子','铁3'],['火把×5','煤1'],['炼铁炉','铁5煤3'],['枪','弓+钢4'],['炼钢','铁2煤1']][n-1];\n t.costume('进阶',svg(78,80,rect(0,0,78,80,'#284044',7,'stroke=\"#5b7770\"')+text(n,12,21,12,'#ddba79')+text(advanced[0],39,44,13,'#f1e3bb','text-anchor=\"middle\"')+text(advanced[1],39,65,10,'#b8c9bc','text-anchor=\"middle\"')),78,80);\n t.on('刷新画面',[IF(eq(V('state'),'制作中'),[SHOW(),GO((n-3)*85,-77),IF(eq(V('craftPage'),2),[COST('进阶')],[COST('配方')])]" );
// Keep total clone count under Scratch's 300 limit: 35 enemy + 60 projectile + 60 packs + 128 HUD = 283.
s=s.replace("pool('HUD字形',144", "pool('HUD字形',128").replaceAll(")),36)",")),32)");
s=s.replace("div(sub(V('slot'),1),36)","div(sub(V('slot'),1),32)").replace("mod(sub(V('slot'),1),36)","mod(sub(V('slot'),1),32)");
const extra=fs.readFileSync(root+'/build/v13-render-extra.txt','utf8');rep("const allText=",extra+"\nconst allText=");
fs.writeFileSync(root+'/src/render.mjs',s);
