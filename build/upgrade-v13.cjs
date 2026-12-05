const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const backup=path.join(root,'build/v1.2-source');fs.mkdirSync(backup,{recursive:true});
for(const dir of ['src','tests'])for(const name of fs.readdirSync(path.join(root,dir))){if(!fs.statSync(path.join(root,dir,name)).isFile())continue;const dest=path.join(backup,dir,name);fs.mkdirSync(path.dirname(dest),{recursive:true});if(!fs.existsSync(dest))fs.copyFileSync(path.join(root,dir,name),dest);}
let g=fs.readFileSync(path.join(root,'src/game.mjs'),'utf8');
function replace(a,b){if(!g.includes(a))throw Error('missing '+a.slice(0,100));g=g.replace(a,b);}
function proc(name,body){const start=g.indexOf("proc('"+name+"',");if(start<0)throw Error(name);let end=g.indexOf("\nproc('",start+5);const comment=g.indexOf('\nstage.comment',start);if(end<0||comment>=0&&comment<end)end=comment;if(end<0)throw Error('end '+name);g=g.slice(0,start)+"proc('"+name+"',[\n"+body+"\n]);\n"+g.slice(end);}
replace("export const stage=", "import {CFG} from './config.mjs';\nexport const stage=");
replace("const labels={", "const labels={zone:'场景编号',zoneReturnX:'区域返回X',zoneReturnY:'区域返回Y',coal:'煤炭',steel:'钢锭',gold:'黄金',diamond:'钻石',pickaxe:'拥有镐子',torch:'火把数量',torchUntil:'矿洞火把结束',furnace:'拥有炼铁炉',smeltLeft:'炼制剩余秒',gun:'枪已解锁',armor:'护甲等级',armorRate:'护甲减伤率',attackMult:'攻击强化倍率',regenMult:'回血强化倍率',bloodChance:'血月概率',bloodRoll:'血月抽样',bossStage:'BOSS阶段',bossDays:'BOSS完成天数',bossNext:'BOSS技能时间',bossWarn:'BOSS蓄力',bossTX:'BOSS技能X',bossTY:'BOSS技能Y',craftPage:'制作页',mineProgress:'采矿进度',mineNode:'采矿对象',chestDay:'宝箱已开日',");
replace("shield:'拥有盾牌'","shield:'盾牌数量'");replace("blood:'今晚是血月'","blood:'当夜血月'");
replace("for(const n of temps)","temps.push('bAngle','bVX','bVY','bOldY','bNewY','segmentT','segmentD','projectileKind','bSlot','bossSavedI','zoneChanged');\nfor(const n of temps)");
g=g.replaceAll("'4','5','r'","'4','5','r','n','t','g'");
replace("'edead'];","'edead','ezone','eblood'];");replace("'amax'];","'amax','azone','avx','avy','akind'];");replace("'pexp'];","'pexp','pzone'];");
replace("list('baseHP','敌人基础生命',[12,7,30]);", "list('mineStock','矿石余量',[4,4,4,4,2,2]);\nlist('mineX','矿石X',[-155,-55,55,155,-95,95]);list('mineY','矿石Y',[65,65,65,65,-20,-20]);\nlist('baseHP','敌人基础生命',[20,7,30,CFG.bossHP]);");
replace("[2,2,4]","[2,2,4,CFG.bossAttack]");replace("[45,75,30]","[45,75,30,CFG.bossSpeed]");replace("[0,0,1]","[0,0,1,CFG.bossDefense]");replace("[1.2,1,1.8]","[1.2,1,1.8,1.5]");
replace("[4,5,9,4]","[4,5,9,4,CFG.bulletDamage]");replace("[0.6,0.5,1,0.8]","[0.6,0.5,1,0.8,0.2]");replace("[35,50,45,220]","[35,50,45,220,CFG.bulletRange]");replace("[8,10,25,0]","[8,10,25,0,0]");replace("['菜刀','剑','斧','弓']","['菜刀','剑','斧','弓','枪']");
replace("S('hunger',80)","S('hunger',CFG.hungerStart),S('attackMult',1),S('regenMult',1),S('craftPage',1),each('i',6,[R('mineStock',v('i'),IF_UNUSED_PLACEHOLDER)])".replace('IF_UNUSED_PLACEHOLDER','4'));
g=g.replaceAll("aNames.map(n=>REP(20", "aNames.map(n=>REP(CFG.projectileSlots");
replace("CALL('应用成长'),CALL('开始新一天')","CALL('应用成长'),IF(and(not(v('bossStage')),ge(v('day'),v('goal'))),[CALL('进入BOSS阶段')],[CALL('开始新一天')])");
// Existing input state machine, extended workbench paging.
replace("S('modeBefore',v('state')),","S('modeBefore',v('state')),IF(and(eq(v('state'),'制作中'),e('n')),[S('craftPage',sub(3,v('craftPage')))]),");
proc('制作装备',`
 IF(gt(v('choice'),0),[S('picked',0),
 IF(eq(v('craftPage'),1),[
 IF(and(eq(v('choice'),1),ge(v('iron'),8)),[C('iron',-8),C('shield',1),S('picked',1)]),
 IF(and(eq(v('choice'),2),not(v('sword')),ge(v('iron'),4)),[C('iron',-4),S('sword',1),S('picked',1)]),
 IF(and(eq(v('choice'),3),not(v('axe')),ge(v('iron'),5)),[C('iron',-5),S('axe',1),S('picked',1)]),
 IF(and(eq(v('choice'),4),not(v('bow')),ge(v('iron'),3)),[C('iron',-3),S('bow',1),S('picked',1)]),
 IF(and(eq(v('choice'),5),ge(v('iron'),2)),[C('iron',-2),C('medicine',1),S('picked',1)])
 ],[
 IF(and(eq(v('choice'),1),not(v('pickaxe')),ge(v('iron'),3)),[C('iron',-3),S('pickaxe',1),S('picked',1)]),
 IF(and(eq(v('choice'),2),ge(v('coal'),1)),[C('coal',-1),C('torch',5),S('picked',1)]),
 IF(and(eq(v('choice'),3),not(v('furnace')),ge(v('coal'),3),ge(v('iron'),5)),[C('coal',-3),C('iron',-5),S('furnace',1),S('picked',1)]),
 IF(and(eq(v('choice'),4),v('bow'),not(v('gun')),ge(v('steel'),4)),[C('steel',-4),S('gun',1),S('picked',1)]),
 IF(eq(v('choice'),5),[CALL('开始炼制')])
 ]),
 IF(v('picked'),[announce('制作成功。N翻页，B关闭。'),S('sound','制作')],[announce('材料不足、已拥有或加工任务未完成。')])
 ])`);
proc('生成升级候选',`CLEAR('pool'),CLEAR('choices'),CLEAR('supplyPool'),PUSH('choices',1),PUSH('choices',2),PUSH('choices',3),S('candidate1',1),S('candidate2',2),S('candidate3',3)`);
proc('应用成长',`
 IF(eq(v('chosen'),1),[C('atkLevel',1),S('attackMult',mul(v('attackMult'),1.2))]),
 IF(eq(v('chosen'),2),[C('hpLevel',1),S('maxhp',mul(v('maxhp'),1.05)),C('hp',div(sub(v('maxhp'),v('hp')),2))]),
 IF(eq(v('chosen'),3),[C('regenLevel',1),S('regenMult',mul(v('regenMult'),1.5))]),
 S('sound','升级'),announce('成长已生效。新一天开始。',4)`);
proc('设置刷怪间隔',`S('interval',div(CFG.spawnInterval,add(1,mul(0.02,min(sub(v('day'),1),29))))),IF(eq(v('zone'),1),[S('interval',CFG.caveInterval)]),IF(activeBlood(),[S('interval',div(v('interval'),2))])`);
proc('开始新一天',`
 C('day',1),CALL('重算成长'),S('blood',0),S('bloodActive',0),S('phase','白天'),S('remaining',60),
 S('homeLeft',2),S('factoryLeft',2),S('hospitalLeft',2),S('search',0),S('progress',0),S('invuln',add(v('time'),1)),each('i',6,[R('mineStock',v('i'),4)]),
 S('spawnLeft',CFG.caveInterval),S('state','进行中')`);
proc('结算昼夜',`
 IF(and(running(),le(v('remaining'),0)),[
 IF(eq(v('phase'),'白天'),[
   S('phase','夜晚'),S('remaining',60),S('progress',0),S('search',0),CALL('计算血月'),CALL('更新敌人血月'),
   CALL('设置刷怪间隔'),S('spawnLeft',v('interval')),
   IF(v('blood'),[announce('血月降临！敌人属性翻倍。',6),S('sound','血月')],[announce('夜幕降临，留意身后。',4)])
 ],[
   IF(gt(v('hp'),0),[
     IF(v('bossStage'),[C('bossDays',1)],[S('completed',v('day'))]),
     IF(v('bloodActive'),[C('bloodWins',1)]),S('bloodActive',0),S('blood',0),CALL('清理夜晚敌人'),CALL('更新敌人血月'),
     IF(or(and(v('bossStage'),ge(v('bossDays'),10)),and(not(v('bossStage')),ge(v('day'),v('goal')),lt(v('goal'),50))),[CALL('宣布胜利')],[CALL('生成升级候选'),S('state','升级中')])
   ],[S('state','失败')])
 ])])`);
proc('自然刷怪',`
 IF(or(and(eq(v('zone'),0),eq(v('phase'),'夜晚')),and(eq(v('zone'),1),ge(v('time'),v('torchUntil'))),and(v('bossStage'),eq(v('phase'),'夜晚'))),[
 C('spawnLeft',mul(-1,v('dt'))),IF(le(v('spawnLeft'),0),[
 CALL('设置刷怪间隔'),S('spawnLeft',v('interval')),S('spawnType',1),S('r',rand(1,100)),
 IF(and(ge(v('day'),3),le(v('day'),5),gt(v('r'),80)),[S('spawnType',2)]),
 IF(ge(v('day'),6),[IF(gt(v('r'),65),[S('spawnType',2)]),IF(gt(v('r'),90),[S('spawnType',3)])]),CALL('生成丧尸')])
 ],[CALL('设置刷怪间隔'),S('spawnLeft',v('interval'))])`);
// Generate ordinary enemies in any eligible scene, preserving outdoor positioning rules.
replace("IF(and(running(),eq(v('phase'),'夜晚'),lt(v('enemies'),35)),[", "IF(and(running(),or(and(eq(v('zone'),0),eq(v('phase'),'夜晚')),and(eq(v('zone'),1),ge(v('time'),v('torchUntil'))),and(eq(v('zone'),3),eq(v('phase'),'夜晚'))),lt(v('enemies'),35)),[");
replace("eq(at('es','si'),0)),[S('slot'", "eq(at('es','si'),0),or(not(v('bossStage')),lt(v('si'),35))),[S('slot'");
replace("IF(v('spawnValid'),[\n C('nextId'", "IF(gt(v('zone'),0),[S('sx',rand(-180,180)),S('sy',rand(-90,100)),S('spawnValid',ge(dist(v('sx'),v('sy'),v('px'),v('py')),100))]),\n IF(v('spawnValid'),[\n C('nextId'");
replace("R('emax',v('slot'),round(mul(L('baseHP',v('spawnType')),v('growth'))))", "R('ezone',v('slot'),v('zone')),R('eblood',v('slot'),add(1,v('bloodActive'))),R('emax',v('slot'),mul(round(mul(L('baseHP',v('spawnType')),v('growth'))),L('eblood',v('slot'))))");
// movement / scene isolation
replace("S('speed',add(100,mul(15,v('light'))))", "S('speed',CFG.moveSpeed)");replace("mul(v('speed'),0.9)","mul(v('speed'),CFG.hungerSlow)");
replace("IF(v('sceneIn'),[S('px',clamp", "IF(or(v('sceneIn'),gt(v('zone'),0)),[S('px',clamp");
replace("IF(and(key('4'),v('bow')),[S('weapon',4)]),", "IF(and(key('4'),v('bow')),[S('weapon',4)]),IF(and(key('5'),v('gun')),[S('weapon',5)]),");
replace("IF(and(not(v('atHome')),eq(v('phase'),'白天'),key('e')", "IF(and(eq(v('zone'),0),not(v('atHome')),eq(v('phase'),'白天'),key('e')");
proc('结束举盾',`S('shieldUp',0),S('shieldReady',add(v('time'),5))`);
proc('玩家发起攻击',`
 S('arrowCount',0),each('a',CFG.projectileSlots,[IF(eq(at('as','a'),0),[C('arrowCount',1)])]),
 IF(or(lt(v('weapon'),4),and(eq(v('weapon'),4),ge(v('arrowCount'),1)),and(eq(v('weapon'),5),ge(v('arrowCount'),10))),[
 S('wDamage',mul(L('weaponDamage',v('weapon')),v('attackMult'))),IF(eq(v('weapon'),5),[S('wDamage',CFG.bulletDamage)]),
 S('wInterval',L('weaponInterval',v('weapon'))),S('wRange',L('weaponRange',v('weapon'))),S('wKnock',L('weaponKnock',v('weapon'))),
 C('attackId',1),S('attackReady',add(v('time'),v('wInterval'))),S('sound','攻击'),
 IF(lt(v('weapon'),4),[S('swingUntil',add(v('time'),0.12)),S('swingDamage',v('wDamage')),S('swingFace',v('face')),S('swingRange',v('wRange')),S('swingKnock',v('wKnock'))],[
 S('tries',1),IF(eq(v('weapon'),5),[S('tries',10)]),REP(v('tries'),[
 S('slot',0),each('a',CFG.projectileSlots,[IF(and(eq(v('slot'),0),eq(at('as','a'),0)),[S('slot',v('a'))])]),
 S('bAngle',0),IF(eq(v('weapon'),5),[S('bAngle',rand(-CFG.bulletHalfAngle,CFG.bulletHalfAngle))]),
 R('as',v('slot'),1),R('azone',v('slot'),v('zone')),R('akind',v('slot'),v('weapon')),
 R('ax',v('slot'),v('px')),R('ay',v('slot'),v('py')),R('adir',v('slot'),v('face')),
 R('avx',v('slot'),mul(v('face'),E('math','cos',v('bAngle')))),R('avy',v('slot'),E('math','sin',v('bAngle'))),
 R('admg',v('slot'),v('wDamage')),R('atravel',v('slot'),0),R('ahit1',v('slot'),0),R('ahit2',v('slot'),0),R('acount',v('slot'),0),
 R('amax',v('slot'),1),IF(eq(v('weapon'),5),[R('amax',v('slot'),2)])
 ])])])`);
replace("S('damage',max(1,sub(round(v('damage')),L('baseDefense',at('et')))))", "IF(not(eq(v('projectileKind'),5)),[S('damage',max(1,sub(round(v('damage')),mul(L('baseDefense',at('et')),at('eblood')))))])");
replace("C('hp',mul(-1,max(1,round(v('damage')))))", "C('hp',mul(-1,mul(v('damage'),sub(1,v('armorRate')))))");
replace("each('i',35,[IF(and(eq(at('es'),1),not(eq(at('ehit')", "each('i',35,[IF(and(eq(at('ezone'),v('zone')),eq(at('es'),1),not(eq(at('ehit')");
replace("put('ehit',v('attackId')),S('damage'", "S('projectileKind',0),put('ehit',v('attackId')),S('damage'");
proc('箭矢推进',`
 each('a',CFG.projectileSlots,[IF(eq(at('as','a'),1),[
 S('oldx',at('ax','a')),S('bOldY',at('ay','a')),S('speed',280),IF(eq(at('akind','a'),5),[S('speed',CFG.bulletSpeed)]),
 S('tail',min(mul(v('speed'),v('dt')),sub(CFG.bulletRange,at('atravel','a')))),
 S('bVX',mul(v('tail'),at('avx','a'))),S('bVY',mul(v('tail'),at('avy','a'))),
 S('newx',add(v('oldx'),v('bVX'))),S('bNewY',add(v('bOldY'),v('bVY'))),
 REP(2,[IF(and(eq(at('as','a'),1),lt(at('acount','a'),at('amax','a'))),[
 S('best',0),S('bestDist',99999),each('i',35,[IF(and(eq(at('es'),1),eq(at('ezone'),at('azone','a')),not(eq(at('eid'),at('ahit1','a'))),not(eq(at('eid'),at('ahit2','a')))),[
 S('segmentT',clamp(div(add(mul(sub(at('ex'),v('oldx')),v('bVX')),mul(sub(at('ey'),v('bOldY')),v('bVY'))),max(0.00001,add(sq(v('bVX')),sq(v('bVY'))))),0,1)),
 S('segmentD',dist(at('ex'),at('ey'),add(v('oldx'),mul(v('segmentT'),v('bVX'))),add(v('bOldY'),mul(v('segmentT'),v('bVY'))))),
 IF(and(le(v('segmentD'),16),lt(v('segmentT'),v('bestDist'))),[S('best',v('i')),S('bestDist',v('segmentT'))])
 ])]),
 IF(gt(v('best'),0),[S('i',v('best')),S('damage',at('admg','a')),S('knock',0),S('projectileKind',at('akind','a')),CALL('敌人承受伤害'),
 IF(eq(at('acount','a'),0),[put('ahit1',at('eid'),'a')],[put('ahit2',at('eid'),'a')]),put('acount',add(at('acount','a'),1),'a'),IF(ge(at('acount','a'),at('amax','a')),[put('as',0,'a')])])
 ])]),
 put('ax',v('newx'),'a'),put('ay',v('bNewY'),'a'),put('atravel',add(at('atravel','a'),v('tail')),'a'),
 IF(or(ge(at('atravel','a'),CFG.bulletRange),gt(abs(v('newx')),720),gt(abs(v('bNewY')),540),and(gt(at('azone','a'),0),or(gt(abs(v('newx')),215),gt(abs(v('bNewY')),120)))),[put('as',0,'a')])
 ])])`);
replace("eq(at('es'),1),running()", "eq(at('es'),1),eq(at('ezone'),v('zone')),running()");
replace("IF(activeBlood(),[S('speed',mul(v('speed'),1.1))])", "S('speed',mul(v('speed'),at('eblood')))");
replace("CALL('敌人避开房屋'),", "IF(eq(v('zone'),0),[CALL('敌人避开房屋')]),");
replace("IF(activeBlood(),[S('damage',mul(v('damage'),1.2))])", "S('damage',mul(v('damage'),at('eblood'))),IF(eq(at('et'),4),[S('damage',CFG.bossAttack)])");
// Death packs remain scene-local.
replace("IF(eq(at('ps','pi'),1),[", "IF(and(eq(at('ps','pi'),1),eq(at('pzone','pi'),at('ezone'))),[");
replace("R('ps',v('slot'),1),R('pid'", "R('pzone',v('slot'),at('ezone')),R('ps',v('slot'),1),R('pid'");
replace("IF(and(not(v('atHome')),le(dist(at('pox'", "IF(and(eq(at('pzone','p'),v('zone')),not(v('atHome')),le(dist(at('pox'");
replace("mul(0.25,v('dt'))", "mul(CFG.hungerDrain,v('dt'))");
g=g.replaceAll("lt(v('hunger'),100)","lt(v('hunger'),CFG.hungerMax)").replaceAll("min(100,add(v('hunger'),val))","min(CFG.hungerMax,add(v('hunger'),val))");
replace("S('interval',sub(5,mul(0.5,v('regenLevel')))),IF(le(div(v('hp'),v('maxhp')),0.25),[S('interval',mul(v('interval'),0.5))]),IF(lt(v('hunger'),20),[S('interval',mul(v('interval'),2))]),S('interval',max(1,v('interval')))", "S('interval',5),IF(le(div(v('hp'),v('maxhp')),0.75),[S('interval',4)]),IF(le(div(v('hp'),v('maxhp')),0.5),[S('interval',3)]),IF(le(div(v('hp'),v('maxhp')),0.25),[S('interval',2)]),S('interval',div(v('interval'),v('regenMult')))");
replace("add(v('hp'),1))),C('regenProgress',-1)", "add(v('hp'),mul(floor(v('regenProgress')),CFG.regenAmount)))),S('regenProgress',mod(v('regenProgress'),1))");
replace("IF(v('atHome'),[S('camX'", "IF(gt(v('zone'),0),[S('camX',0),S('camY',0)]),IF(v('atHome'),[S('camX'");
proc('清理夜晚敌人',`each('i',35,[IF(and(not(eq(at('et'),4)),not(eq(at('ezone'),1))),[IF(eq(at('es'),1),[C('enemies',-1)]),put('es',0),put('eready',0)])]),S('spawnLeft',0)`);
replace("IF(and(e('e'),not(v('transition')))", "IF(and(eq(v('zone'),0),e('e'),not(v('transition')))");
// Replacement full pipeline: all new systems share the same effective clock.
proc('模拟一步',`
 IF(running(),[
 C('time',v('dt')),CALL('处理房屋'),CALL('区域交互'),IF(not(v('inputLocked')),[CALL('玩家输入与移动')]),CALL('更新镜头'),CALL('近战命中'),CALL('箭矢推进'),CALL('敌人行动与攻击'),CALL('BOSS技能'),
 IF(running(),[IF(and(v('bossStage'),le(L('ehp',35),0)),[CALL('宣布胜利')])]),
 IF(running(),[CALL('资源包拾取与过期'),CALL('死亡掉落与清理'),CALL('搜索结算'),CALL('食物药品回血'),CALL('采矿与加工'),CALL('自然刷怪'),C('remaining',mul(-1,v('dt'))),CALL('结算昼夜')])
 ])`);
// Display changes avoid old deterministic moon and level caps.
replace("IF(and(v('blood'),eq(v('phase'),'白天')),[S('h1',join(v('h1'),' 今晚血月'))]),", "IF(v('bossStage'),[S('h1',join('BOSS 第',add(v('bossDays'),1),'/10天 ',v('phase'),' ',round(v('remaining')),'秒'))]),");
replace("v('maxhp'),' 饱食'", "round(v('maxhp')),' 饱食'");
replace("'/10 生命',v('hpLevel'),'/10 恢复',v('regenLevel'),'/6'", "' 生命',v('hpLevel'),' 恢复',v('regenLevel')");
replace("mul(v('goal'),2),' 分钟'", "mul(add(v('goal'),mul(10,ge(v('goal'),50))),2),' 分钟内'");
replace("S('h3',join('铁',v('iron'),' 腐肉',v('meat'),' 胡萝卜',v('carrot'),' 薯',v('potato'),' 药',v('medicine')))", "S('h3',join('铁',v('iron'),' 煤',v('coal'),' 钢',v('steel'),' 火把',v('torch'),' 药',v('medicine'),' 护甲',mul(v('armorRate'),100),'%'))");
replace("stage.comment('V1.2", "stage.comment('V1.3");
// Extra procedures are normal native Scratch blocks, not runtime JS.
const extra=fs.readFileSync(path.join(root,'build/v13-extra.txt'),'utf8');
g=g.replace("stage.comment(",extra+"\nstage.comment(");
replace("CALL('更新显示'),CALL('保存按键')", "CALL('更新显示'),CALL('V13界面提示'),CALL('保存按键')");
fs.writeFileSync(path.join(root,'src/game.mjs'),g);
for(const file of ['src/build.mjs','src/compiler.mjs','tests/structure.cjs','tests/preview.html']){let s=fs.readFileSync(path.join(root,file),'utf8').replaceAll('V1.2','V1.3');fs.writeFileSync(path.join(root,file),s);}
let pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));pkg.version='1.3.0';pkg.scripts.test='node tests/v13-runtime.cjs';pkg.scripts['test:structure']='node tests/structure.cjs';pkg.scripts['test:browser']='node tests/v13-browser.cjs';fs.writeFileSync(path.join(root,'package.json'),JSON.stringify(pkg,null,2)+'\n');
