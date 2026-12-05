import {Target,variable,list,V,L,LEN,E,S,C,R,PUSH,CLEAR,DEL,IF,REP,FOREVER,UNTIL,CALL,BCAST,RAW,WAIT,each,add,sub,mul,div,mod,eq,gt,lt,ge,le,and,or,not,abs,sqrt,floor,round,min,max,clamp,join,rand,key,VARS,LISTS} from './compiler.mjs';
import {CFG} from './config.mjs';
export const stage=new Target('Stage',true);
const labels={bagPage:'背包显示页',zone:'场景编号',zoneReturnX:'区域返回X',zoneReturnY:'区域返回Y',coal:'煤炭',steel:'钢锭',gold:'黄金',diamond:'钻石',pickaxe:'拥有镐子',torch:'火把数量',torchUntil:'矿洞火把结束',furnace:'拥有炼铁炉',smeltLeft:'炼制剩余秒',gun:'枪已解锁',armor:'护甲等级',armorRate:'护甲减伤率',attackMult:'攻击强化倍率',regenMult:'回血强化倍率',bloodChance:'血月概率',bloodRoll:'血月抽样',bossStage:'BOSS阶段',bossDays:'BOSS完成天数',bossNext:'BOSS技能时间',bossWarn:'BOSS蓄力',bossTX:'BOSS技能X',bossTY:'BOSS技能Y',craftPage:'制作页',mineProgress:'采矿进度',mineNode:'采矿对象',chestDay:'宝箱已开日',atHome:'玩家在家',sceneIn:'当前室内场景',camX:'镜头X',camY:'镜头Y',returnX:'屋外返回X',returnY:'屋外返回Y',transition:'房屋转场方向',transitionLeft:'转场剩余秒',inputLocked:'转场输入锁',targetX:'敌人目标X',targetY:'敌人目标Y',spawnValid:'生成位置合法',state:'游戏状态',day:'当前天数',goal:'目标天数',phase:'昼夜状态',remaining:'阶段剩余秒',time:'有效游戏时间',dt:'逻辑步秒',hp:'玩家生命',maxhp:'生命上限',hunger:'饱食度',px:'玩家X',py:'玩家Y',face:'朝向',atkLevel:'攻击强化等级',hpLevel:'生命强化等级',regenLevel:'恢复强化等级',heavy:'重击',pierce:'穿透箭',riposte:'反击',scavenge:'拾荒',light:'轻装',meat:'腐肉',carrot:'胡萝卜',potato:'马铃薯',iron:'铁',medicine:'药品',shield:'盾牌数量',shieldMod:'盾牌改良',shieldUp:'正在举盾',shieldUntil:'举盾结束时间',shieldReady:'盾牌可用时间',invuln:'无敌结束时间',hurtAt:'最近实际受伤时间',sickUntil:'消化不适结束时间',foodReady:'食物可用时间',medReady:'药品可用时间',regenProgress:'回血进度',weapon:'当前武器编号',sword:'拥有剑',axe:'拥有斧',bow:'拥有弓',attackReady:'攻击可用时间',attackId:'攻击编号',swingUntil:'挥刀结束时间',swingDamage:'本次攻击伤害',swingFace:'本次攻击方向',swingRange:'本次攻击射程',swingKnock:'本次击退',counterUntil:'反击结束时间',blood:'当夜血月',bloodActive:'血月强化生效',bloodWins:'完成血月次数',growth:'生命成长系数',atkGrowth:'惊变攻击系数',spawnLeft:'刷怪倒计时',spawnType:'待生成类型',enemies:'存活丧尸',kills:'击杀数',completed:'完成天数',search:'搜索地点',progress:'搜索进度',homeLeft:'住宅次数',factoryLeft:'工厂次数',hospitalLeft:'医院次数',choice:'面板操作',notice:'提示',noticeUntil:'提示结束时间',h1:'显示·日程',h2:'显示·状态',h3:'显示·背包',h4:'显示·提示',candidate1:'选项一',candidate2:'选项二',candidate3:'选项三',panelMode:'面板类型',sound:'音效请求'};
for(const [n,label]of Object.entries(labels))variable(n,label);
const temps='prevTimer now g k i j a p si pi ni r t dx dy distance speed interval damage defense knock slot tries sx sy edge nearest nearDist dist2 oldx newx hitX best bestDist tail wDamage wInterval wRange wKnock arrowCount chosen option searchHere moved actualHit newMax nextId nextPackId picked frames showGoal modeBefore btnCooldown panelLocked frameSound foodWhich'.split(' ');
temps.push('bAngle','bVX','bVY','bOldY','bNewY','segmentT','segmentD','projectileKind','bSlot','bossSavedI','zoneChanged');
for(const n of temps)variable(n,'内部·'+n);
for(const n of ['e','f','b','p','z','x','c','h','1','2','3','4','5','r','n','t','g','i']){variable('prev_'+n,'按键前态·'+n);variable('edge_'+n,'按键按下·'+n);}
const eNames=['es','eid','ex','ey','ehp','emax','et','eready','ehit','edead','ezone','eblood'];
const aNames=['as','ax','ay','adir','admg','atravel','ahit1','ahit2','acount','amax','azone','avx','avy','akind'];
const pNames=['ps','pid','pox','poy','pmeat','pcarrot','ppotato','piron','pexp','pzone'];
for(const n of [...eNames,...aNames,...pNames,'pool','supplyPool','choices'])list(n,n);
list('mineStock','矿石余量',[4,4,4,4,2,2]);
list('mineX','矿石X',[-155,-55,55,155,-95,95]);list('mineY','矿石Y',[65,65,65,65,-20,-20]);
list('baseHP','敌人基础生命',[20,7,30,CFG.bossHP]);list('baseAtk','敌人基础攻击',[2,2,4,CFG.bossAttack]);list('baseSpeed','敌人基础移速',[45,75,30,CFG.bossSpeed]);list('baseDefense','敌人基础防御',[0,0,1,CFG.bossDefense]);list('baseInterval','敌人攻击间隔',[1.2,1,1.8,1.5]);
list('weaponDamage','武器伤害',[4,5,9,4,CFG.bulletDamage]);list('weaponInterval','武器间隔',[0.6,0.5,1,0.8,0.2]);list('weaponRange','武器射程',[35,50,45,220,CFG.bulletRange]);list('weaponKnock','武器击退',[8,10,25,0,0]);list('weaponNames','武器名称',['菜刀','剑','斧','弓','枪']);
list('upgradeNames','成长名称',['攻击强化','生命强化','恢复强化','重击','穿透箭','反击','拾荒','轻装','铁补给','食物补给','药品补给']);
export const lists={eNames,aNames,pNames};
const v=V, e=n=>v('edge_'+n), running=()=>eq(v('state'),'进行中'), activeBlood=()=>eq(v('bloodActive'),1);
const at=(n,i='i')=>L(n,v(i)), put=(n,x,i='i')=>R(n,v(i),x), dec=(n,i)=>R(n,i,sub(L(n,i),1));
const announce=(text,seconds=3)=>[S('notice',text),S('noticeUntil',add(v('time'),seconds))];
const proc=(n,b)=>stage.proc(n,b.flat(Infinity));
const sq=x=>mul(x,x), dist=(x,y,u,w)=>sqrt(add(sq(sub(x,u)),sq(sub(y,w))));
proc('重置本局',[
 Object.keys(labels).filter(n=>!['goal','h1','h2','h3','h4'].includes(n)).map(n=>S(n,0)),
 S('state','待开始'),S('phase','白天'),S('day',1),S('remaining',60),S('hp',20),S('maxhp',20),S('hunger',CFG.hungerStart),S('attackMult',1),S('regenMult',1),S('craftPage',1),each('i',6,[R('mineStock',v('i'),4)]),S('face',1),S('weapon',1),S('hurtAt',-3),S('growth',1),S('atkGrowth',1),S('spawnLeft',0),S('homeLeft',2),S('factoryLeft',2),S('hospitalLeft',2),S('nextId',0),S('nextPackId',0),S('prevTimer',E('timer')),
 [...eNames,...aNames,...pNames,'pool','supplyPool','choices'].map(CLEAR),
 eNames.map(n=>REP(35,[PUSH(n,0)])),aNames.map(n=>REP(CFG.projectileSlots,[PUSH(n,0)])),pNames.map(n=>REP(60,[PUSH(n,0)])),
 ...['e','f','b','p','z','x','c','h','1','2','3','4','5','r','n','t','g','i'].map(n=>S('prev_'+n,0)),
 announce('白天安全。门口按E回家，搜索点按住E。',6)
]);
proc('读取按键',[
 ...['e','f','b','p','z','x','c','h','1','2','3','4','5','r','n','t','g','i'].map(n=>S('edge_'+n,and(key(n),not(v('prev_'+n))))),
 IF(e('i'),[S('bagPage',sub(1,v('bagPage')))]),
 IF(and(e('p'),or(running(),eq(v('state'),'暂停'))),[IF(running(),[S('state','暂停')],[S('state','进行中')])]),
 IF(and(e('b'),or(and(running(),eq(v('phase'),'白天')),eq(v('state'),'制作中'))),[IF(running(),[S('state','制作中')],[S('state','进行中')])]),
 IF(and(e('r'),or(eq(v('state'),'胜利'),eq(v('state'),'失败'))),[S('state','标题'),S('choice',0)]),
 IF(and(eq(v('choice'),0),not(running())),[
   IF(e('1'),[S('choice',1)]),IF(and(e('2'),eq(v('choice'),0)),[S('choice',2)]),IF(and(e('3'),eq(v('choice'),0)),[S('choice',3)]),
   IF(and(eq(v('state'),'制作中'),e('4'),eq(v('choice'),0)),[S('choice',4)]),IF(and(eq(v('state'),'制作中'),e('5'),eq(v('choice'),0)),[S('choice',5)])
 ])
]);
proc('保存按键', [...['e','f','b','p','z','x','c','h','1','2','3','4','5','r','n','t','g','i'].map(n=>S('prev_'+n,key(n)))]);
proc('处理界面',[
 S('modeBefore',v('state')),IF(and(eq(v('state'),'制作中'),e('n')),[S('craftPage',sub(3,v('craftPage')))]),
 IF(and(eq(v('modeBefore'),'标题'),gt(v('choice'),0)),[
   IF(eq(v('choice'),1),[S('goal',10),CALL('重置本局')]),
   IF(eq(v('choice'),2),[S('goal',30),CALL('重置本局')]),
   IF(eq(v('choice'),3),[S('state','输入目标')])
 ]),
 IF(and(eq(v('modeBefore'),'待开始'),gt(v('choice'),0)),[IF(eq(v('choice'),1),[S('state','进行中'),S('prevTimer',E('timer'))],[S('state','标题')])]),
 IF(and(eq(v('modeBefore'),'暂停'),eq(v('choice'),1)),[S('state','进行中')]),
 IF(eq(v('modeBefore'),'制作中'),[CALL('制作装备')]),
 IF(and(eq(v('modeBefore'),'升级中'),ge(v('choice'),1),le(v('choice'),3)),[
   S('chosen',L('choices',v('choice'))),CALL('应用成长'),IF(and(not(v('bossStage')),ge(v('day'),v('goal'))),[CALL('进入BOSS阶段')],[CALL('开始新一天')])
 ]),
 IF(and(eq(v('modeBefore'),'血月奖励中'),ge(v('choice'),1),le(v('choice'),3)),[
   IF(eq(v('choice'),1),[IF(and(v('shield'),not(v('shieldMod'))),[S('shieldMod',1)],[C('iron',2)])]),
   IF(eq(v('choice'),2),[C('medicine',3)]),IF(eq(v('choice'),3),[C('carrot',3),C('potato',3)]),
   CALL('生成升级候选'),S('state','升级中')
 ]),
 IF(and(or(eq(v('modeBefore'),'胜利'),eq(v('modeBefore'),'失败')),eq(v('choice'),1)),[S('state','标题')]),
 S('choice',0)
]);
proc('制作装备',[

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
 ])
]);

proc('生成升级候选',[
CLEAR('pool'),CLEAR('choices'),CLEAR('supplyPool'),PUSH('choices',1),PUSH('choices',2),PUSH('choices',3),S('candidate1',1),S('candidate2',2),S('candidate3',3)
]);

proc('应用成长',[

 IF(eq(v('chosen'),1),[C('atkLevel',1),S('attackMult',mul(v('attackMult'),1.2))]),
 IF(eq(v('chosen'),2),[C('hpLevel',1),S('maxhp',mul(v('maxhp'),1.05)),C('hp',div(sub(v('maxhp'),v('hp')),2))]),
 IF(eq(v('chosen'),3),[C('regenLevel',1),S('regenMult',mul(v('regenMult'),1.5))]),
 S('sound','升级'),announce('成长已生效。新一天开始。',4)
]);

proc('重算成长',[
 S('g',min(sub(v('day'),1),29)),S('growth',add(1,mul(0.06,v('g')))),S('k',min(floor(div(v('day'),10)),3)),S('atkGrowth',1),REP(v('k'),[S('atkGrowth',mul(v('atkGrowth'),1.2))])
]);
proc('设置刷怪间隔',[
S('interval',div(CFG.spawnInterval,add(1,mul(0.02,min(sub(v('day'),1),29))))),IF(eq(v('zone'),1),[S('interval',CFG.caveInterval)]),IF(activeBlood(),[S('interval',div(v('interval'),2))])
]);

proc('开始新一天',[

 C('day',1),CALL('重算成长'),S('blood',0),S('bloodActive',0),S('phase','白天'),S('remaining',60),
 S('homeLeft',2),S('factoryLeft',2),S('hospitalLeft',2),S('search',0),S('progress',0),S('invuln',add(v('time'),1)),each('i',6,[R('mineStock',v('i'),4)]),
 S('spawnLeft',CFG.caveInterval),S('state','进行中')
]);

proc('结算昼夜',[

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
 ])])
]);

proc('生成丧尸',[
 IF(and(running(),or(and(eq(v('zone'),0),eq(v('phase'),'夜晚')),and(eq(v('zone'),1),ge(v('time'),v('torchUntil'))),and(eq(v('zone'),3),eq(v('phase'),'夜晚'))),lt(v('enemies'),35)),[
 S('slot',0),each('si',35,[IF(and(eq(v('slot'),0),eq(at('es','si'),0),or(not(v('bossStage')),lt(v('si'),35))),[S('slot',v('si'))])]),
 IF(gt(v('slot'),0),[
 CALL('更新镜头'),S('tries',0),S('spawnValid',0),
 UNTIL(or(v('spawnValid'),ge(v('tries'),10)),[
 C('tries',1),S('edge',rand(1,4)),
 IF(le(v('edge'),2),[S('sx',add(v('camX'),rand(260,300))),IF(eq(v('edge'),1),[S('sx',sub(v('camX'),rand(260,300)))]),S('sy',add(v('camY'),rand(-180,180)))],
 [S('sy',add(v('camY'),rand(200,240))),IF(eq(v('edge'),3),[S('sy',sub(v('camY'),rand(200,240)))]),S('sx',add(v('camX'),rand(-240,240)))]),
 S('targetX',v('px')),S('targetY',v('py')),IF(v('atHome'),[S('targetX',v('returnX')),S('targetY',v('returnY'))]),
 S('spawnValid',and(le(abs(v('sx')),704),le(abs(v('sy')),524),ge(dist(v('sx'),v('sy'),v('targetX'),v('targetY')),100),gt(dist(v('sx'),v('sy'),0,0),50),not(and(lt(abs(v('sx')),65),gt(v('sy'),10),lt(v('sy'),115)))))
 ]),
 IF(gt(v('zone'),0),[S('tries',0),S('spawnValid',0),UNTIL(or(v('spawnValid'),ge(v('tries'),10)),[C('tries',1),S('sx',rand(-180,180)),S('sy',rand(-90,100)),S('spawnValid',ge(dist(v('sx'),v('sy'),v('px'),v('py')),100))])]),
 IF(v('spawnValid'),[
 C('nextId',1),R('es',v('slot'),1),R('eid',v('slot'),v('nextId')),R('ex',v('slot'),v('sx')),R('ey',v('slot'),v('sy')),R('et',v('slot'),v('spawnType')),
 R('ezone',v('slot'),v('zone')),R('eblood',v('slot'),add(1,v('bloodActive'))),R('emax',v('slot'),mul(round(mul(L('baseHP',v('spawnType')),v('growth'))),L('eblood',v('slot')))),R('ehp',v('slot'),L('emax',v('slot'))),R('eready',v('slot'),v('time')),R('ehit',v('slot'),0),R('edead',v('slot'),0),C('enemies',1)
 ])
 ])
 ])
]);
proc('自然刷怪',[

 IF(or(and(eq(v('zone'),0),eq(v('phase'),'夜晚')),and(eq(v('zone'),1),ge(v('time'),v('torchUntil'))),and(v('bossStage'),eq(v('phase'),'夜晚'))),[
 C('spawnLeft',mul(-1,v('dt'))),IF(le(v('spawnLeft'),0),[
 CALL('设置刷怪间隔'),S('spawnLeft',v('interval')),S('spawnType',1),S('r',rand(1,100)),
 IF(and(ge(v('day'),3),le(v('day'),5),gt(v('r'),80)),[S('spawnType',2)]),
 IF(ge(v('day'),6),[IF(gt(v('r'),65),[S('spawnType',2)]),IF(gt(v('r'),90),[S('spawnType',3)])]),CALL('生成丧尸')])
 ],[CALL('设置刷怪间隔'),S('spawnLeft',v('interval'))])
]);

proc('玩家输入与移动',[
 S('oldx',v('px')),S('newx',v('py')),S('actualHit',0),S('dx',0),S('dy',0),S('moved',0),
 IF(or(key('d'),key('right arrow')),[C('dx',1)]),IF(or(key('a'),key('left arrow')),[C('dx',-1)]),
 IF(or(key('w'),key('up arrow')),[C('dy',1)]),IF(or(key('s'),key('down arrow')),[C('dy',-1)]),
 IF(gt(v('dx'),0),[S('face',1)]),IF(lt(v('dx'),0),[S('face',-1)]),
 S('distance',sqrt(add(sq(v('dx')),sq(v('dy'))))),S('speed',CFG.moveSpeed),IF(lt(v('hunger'),10),[S('speed',mul(v('speed'),CFG.hungerSlow))]),
 IF(gt(v('distance'),0),[S('moved',1),C('px',mul(div(v('dx'),v('distance')),mul(v('speed'),v('dt')))),C('py',mul(div(v('dy'),v('distance')),mul(v('speed'),v('dt')))),IF(or(v('sceneIn'),gt(v('zone'),0)),[S('px',clamp(v('px'),-200,200)),S('py',clamp(v('py'),-105,105))],[S('px',clamp(v('px'),-704,704)),S('py',clamp(v('py'),-524,524)),IF(and(lt(abs(v('px')),65),gt(v('py'),10),lt(v('py'),115)),[S('px',v('oldx')),S('py',v('newx'))])]),S('progress',0),S('search',0)]),
 IF(and(v('shieldUp'),ge(v('time'),v('shieldUntil'))),[CALL('结束举盾')]),
 IF(and(not(v('atHome')),e('f'),v('shield'),ge(v('time'),v('shieldReady')),not(v('shieldUp')),eq(v('search'),0),ge(v('time'),v('swingUntil'))),[S('shieldUp',1),S('shieldUntil',add(v('time'),0.8))]),
 IF(key('1'),[S('weapon',1)]),IF(and(key('2'),v('sword')),[S('weapon',2)]),IF(and(key('3'),v('axe')),[S('weapon',3)]),IF(and(key('4'),v('bow')),[S('weapon',4)]),IF(and(key('5'),v('gun')),[S('weapon',5)]),
 S('searchHere',0),
 IF(and(eq(v('zone'),0),not(v('atHome')),eq(v('phase'),'白天'),key('e'),not(v('moved')),not(v('shieldUp')),ge(v('time'),v('swingUntil'))),[
 IF(and(le(dist(v('px'),v('py'),-650,430),25),gt(v('homeLeft'),0)),[S('searchHere',1)]),
 IF(and(le(dist(v('px'),v('py'),650,430),25),gt(v('factoryLeft'),0)),[S('searchHere',2)]),
 IF(and(le(dist(v('px'),v('py'),650,-450),25),gt(v('hospitalLeft'),0)),[S('searchHere',3)])
 ]),
 IF(not(eq(v('search'),v('searchHere'))),[S('progress',0)]),S('search',v('searchHere')),
 IF(and(not(v('atHome')),key('space'),not(v('shieldUp')),eq(v('search'),0),ge(v('time'),v('attackReady'))),[CALL('玩家发起攻击')])
]);
proc('结束举盾',[
S('shieldUp',0),S('shieldReady',add(v('time'),5))
]);

proc('玩家发起攻击',[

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
 ])])])
]);

proc('敌人承受伤害',[
 IF(not(eq(v('projectileKind'),5)),[S('damage',max(1,sub(round(v('damage')),mul(L('baseDefense',at('et')),at('eblood')))))]),put('ehp',sub(at('ehp'),v('damage'))),
 IF(gt(v('knock'),0),[
 S('dx',sub(at('ex'),v('px'))),S('dy',sub(at('ey'),v('py'))),S('distance',max(0.001,sqrt(add(sq(v('dx')),sq(v('dy')))))),
 IF(eq(at('et'),3),[S('knock',div(v('knock'),2))]),
 put('ex',clamp(add(at('ex'),mul(div(v('dx'),v('distance')),v('knock'))),-704,704)),put('ey',clamp(add(at('ey'),mul(div(v('dy'),v('distance')),v('knock'))),-524,524))
 ]),
 IF(le(at('ehp'),0),[put('es',2),put('edead',add(v('time'),0.3)),C('enemies',-1),C('kills',1)])
]);
proc('玩家承受伤害',[
 IF(and(running(),not(v('atHome')),gt(v('hp'),0),ge(v('time'),v('invuln'))),[
 IF(v('shieldUp'),[
  CALL('结束举盾'),S('invuln',add(v('time'),0.5)),S('sound','格挡'),IF(v('riposte'),[S('counterUntil',add(v('time'),3))]),announce('格挡成功！',1)
 ],[
  C('hp',mul(-1,mul(v('damage'),sub(1,v('armorRate'))))),S('hp',max(0,v('hp'))),S('hurtAt',v('time')),S('invuln',add(v('time'),0.5)),S('actualHit',1),S('search',0),S('progress',0),S('sound','受伤'),
  IF(le(v('hp'),0),[S('state','失败'),S('bloodActive',0),S('transition',0),S('sound','失败'),S('choice',0)])
 ])
 ])
]);
proc('近战命中',[
 IF(and(not(v('atHome')),gt(v('swingUntil'),v('time'))),[
 each('i',35,[IF(and(eq(at('ezone'),v('zone')),eq(at('es'),1),not(eq(at('ehit'),v('attackId'))),ge(mul(sub(at('ex'),v('px')),v('swingFace')),0),le(mul(sub(at('ex'),v('px')),v('swingFace')),v('swingRange')),le(abs(sub(at('ey'),v('py'))),20)),[
 S('projectileKind',0),put('ehit',v('attackId')),S('damage',v('swingDamage')),S('knock',v('swingKnock')),CALL('敌人承受伤害')
 ])])
 ])
]);
proc('箭矢推进',[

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
 ])])
]);

proc('敌人行动与攻击',[
 each('i',35,[IF(and(eq(at('es'),1),eq(at('ezone'),v('zone')),running()),[
 S('targetX',v('px')),S('targetY',v('py')),IF(v('atHome'),[S('targetX',0),S('targetY',-65)]),S('dx',sub(v('targetX'),at('ex'))),S('dy',sub(v('targetY'),at('ey'))),S('distance',sqrt(add(sq(v('dx')),sq(v('dy'))))),S('speed',L('baseSpeed',at('et'))),S('speed',mul(v('speed'),at('eblood'))),
 IF(gt(v('distance'),20),[S('tail',min(mul(v('speed'),v('dt')),sub(v('distance'),20))),put('ex',add(at('ex'),mul(div(v('dx'),v('distance')),v('tail')))),put('ey',add(at('ey'),mul(div(v('dy'),v('distance')),v('tail'))))]),
 IF(eq(v('zone'),0),[CALL('敌人避开房屋')]),
 IF(and(not(v('atHome')),le(dist(at('ex'),at('ey'),v('px'),v('py')),22),ge(v('time'),at('eready'))),[
 put('eready',add(v('time'),L('baseInterval',at('et')))),S('damage',mul(L('baseAtk',at('et')),v('atkGrowth'))),S('damage',mul(v('damage'),at('eblood'))),IF(eq(at('et'),4),[S('damage',CFG.bossAttack)]),CALL('玩家承受伤害')
 ])
 ])])
]);
proc('死亡掉落与清理',[
 each('i',35,[
 IF(eq(at('es'),2),[
  S('slot',0),each('pi',60,[IF(and(eq(v('slot'),0),eq(at('ps','pi'),0)),[S('slot',v('pi'))])]),
  IF(eq(v('slot'),0),[
   S('nearDist',999999),S('nearest',0),each('pi',60,[IF(and(eq(at('ps','pi'),1),eq(at('pzone','pi'),at('ezone'))),[
    S('dist2',add(sq(sub(at('pox','pi'),at('ex'))),sq(sub(at('poy','pi'),at('ey'))))),IF(lt(v('dist2'),v('nearDist')),[S('nearDist',v('dist2')),S('nearest',v('pi'))])
   ])]),S('slot',v('nearest'))
  ],[
   C('nextPackId',1),R('pzone',v('slot'),at('ezone')),R('ps',v('slot'),1),R('pid',v('slot'),v('nextPackId')),R('pox',v('slot'),at('ex')),R('poy',v('slot'),at('ey')),
   ['pmeat','pcarrot','ppotato','piron'].map(n=>R(n,v('slot'),0))
  ]),
  IF(gt(v('slot'),0),[
  R('pmeat',v('slot'),add(L('pmeat',v('slot')),1)),R('pexp',v('slot'),add(v('time'),45)),
  S('r',rand(1,100)),IF(eq(v('r'),100),[R('pcarrot',v('slot'),add(L('pcarrot',v('slot')),1))]),IF(eq(v('r'),99),[R('ppotato',v('slot'),add(L('ppotato',v('slot')),1))]),
  IF(eq(rand(1,120),120),[R('piron',v('slot'),add(L('piron',v('slot')),1))])
  ]),
  IF(gt(v('slot'),0),[put('es',3)])
 ]),
 IF(and(eq(at('es'),3),ge(v('time'),at('edead'))),[put('es',0)])
 ])
]);
proc('资源包拾取与过期',[
 each('p',60,[IF(eq(at('ps','p'),1),[
 IF(ge(v('time'),at('pexp','p')),[put('ps',0,'p')],[
 IF(and(eq(at('pzone','p'),v('zone')),not(v('atHome')),le(dist(at('pox','p'),at('poy','p'),v('px'),v('py')),18)),[
 C('meat',at('pmeat','p')),C('carrot',at('pcarrot','p')),C('potato',at('ppotato','p')),C('iron',at('piron','p')),put('ps',0,'p'),S('sound','拾取')
 ])
 ])
 ])])
]);
proc('搜索结算',[
 IF(and(not(v('atHome')),eq(v('phase'),'白天'),gt(v('search'),0),not(v('actualHit'))),[
 C('progress',v('dt')),
 IF(ge(v('progress'),3),[
 S('progress',0),S('r',rand(1,100)),S('spawnType',0),
 IF(eq(v('search'),1),[C('homeLeft',-1),C('carrot',1),C('potato',add(1,v('scavenge'))),announce('住宅搜索完成：获得食物。')]),
 IF(eq(v('search'),2),[C('factoryLeft',-1),C('iron',add(1,v('scavenge'))),announce('工厂搜索完成：获得铁。')]),
 IF(eq(v('search'),3),[C('hospitalLeft',-1),C('medicine',add(1,v('scavenge'))),announce('医院搜索完成：获得药品。')]),
 S('sound','搜索')
 ])
 ])
]);
proc('食物药品回血',[
 S('hunger',max(0,sub(v('hunger'),mul(CFG.hungerDrain,v('dt'))))),
 ...[['z','meat',5],['x','carrot',20],['c','potato',25]].map(([k,n,val])=>IF(and(not(v('inputLocked')),e(k),gt(v(n),0),lt(v('hunger'),CFG.hungerMax),ge(v('time'),v('foodReady'))),[
 C(n,-1),S('hunger',min(CFG.hungerMax,add(v('hunger'),val))),S('foodReady',add(v('time'),1)),n==='meat'?S('sickUntil',add(v('time'),8)):null,S('sound','拾取')
 ])),
 IF(and(not(v('inputLocked')),e('h'),gt(v('medicine'),0),lt(v('hp'),v('maxhp')),ge(v('time'),v('medReady'))),[C('medicine',-1),S('hp',min(v('maxhp'),add(v('hp'),8))),S('medReady',add(v('time'),10)),S('sound','升级')]),
 IF(and(gt(v('hp'),0),lt(v('hp'),v('maxhp')),or(v('atHome'),and(ge(sub(v('time'),v('hurtAt')),3),ge(v('hunger'),10),ge(v('time'),v('sickUntil'))))),[
 S('interval',5),IF(le(div(v('hp'),v('maxhp')),0.75),[S('interval',4)]),IF(le(div(v('hp'),v('maxhp')),0.5),[S('interval',3)]),IF(le(div(v('hp'),v('maxhp')),0.25),[S('interval',2)]),S('interval',div(v('interval'),v('regenMult'))),
 IF(v('atHome'),[S('interval',1)]),C('regenProgress',div(v('dt'),v('interval'))),IF(ge(v('regenProgress'),1),[S('hp',min(v('maxhp'),add(v('hp'),mul(floor(v('regenProgress')),CFG.regenAmount)))),S('regenProgress',mod(v('regenProgress'),1))])
 ],[S('regenProgress',0)])
]);

proc('更新镜头',[
 S('camX',clamp(v('px'),-480,480)),S('camY',clamp(v('py'),-420,420)),
 IF(gt(v('zone'),0),[S('camX',0),S('camY',0)]),IF(v('atHome'),[S('camX',clamp(v('returnX'),-480,480)),S('camY',clamp(v('returnY'),-420,420))])
]);
proc('清理夜晚敌人',[
each('i',35,[IF(and(not(eq(at('et'),4)),not(eq(at('ezone'),1))),[IF(eq(at('es'),1),[C('enemies',-1)]),put('es',0),put('eready',0)])]),S('spawnLeft',0)
]);

proc('敌人避开房屋',[
 IF(and(lt(abs(at('ex')),65),gt(at('ey'),10),lt(at('ey'),115)),[
 IF(lt(at('ex'),0),[put('ex',-65)],[put('ex',65)])
 ]),
 IF(and(v('atHome'),lt(dist(at('ex'),at('ey'),0,0),50)),[
 S('distance',max(0.001,dist(at('ex'),at('ey'),0,0))),put('ex',mul(div(at('ex'),v('distance')),50)),put('ey',mul(div(at('ey'),v('distance')),50)),
 IF(and(eq(at('ex'),0),eq(at('ey'),0)),[put('ey',-50)])
 ])
]);
proc('处理房屋',[
 S('inputLocked',gt(v('transition'),0)),
 IF(and(eq(v('zone'),0),e('e'),not(v('transition'))),[
 IF(and(not(v('atHome')),le(dist(v('px'),v('py'),0,0),25)),[
 S('returnX',v('px')),S('returnY',v('py')),S('atHome',1),S('transition',1),S('transitionLeft',0.4),S('inputLocked',1),
 S('search',0),S('progress',0),IF(v('shieldUp'),[CALL('结束举盾')]),S('swingUntil',0),S('regenProgress',0),S('sound','开门')
 ],[
 IF(and(v('sceneIn'),le(dist(v('px'),v('py'),0,-100),25)),[
 S('picked',1),each('i',35,[IF(and(eq(at('es'),1),le(dist(at('ex'),at('ey'),0,0),22)),[S('picked',0)])]),
 IF(v('picked'),[S('transition',2),S('transitionLeft',0.4),S('inputLocked',1),S('regenProgress',0),S('sound','开门')],[announce('出口受阻，请稍后再试。')])
 ])
 ])
 ]),
 IF(v('transition'),[
 C('transitionLeft',mul(-1,v('dt'))),
 IF(and(eq(v('transition'),1),le(v('transitionLeft'),0.2),not(v('sceneIn'))),[S('sceneIn',1),S('px',0),S('py',-75)]),
 IF(and(eq(v('transition'),2),le(v('transitionLeft'),0.2)),[S('sceneIn',0)]),
 IF(le(v('transitionLeft'),0),[
 IF(eq(v('transition'),2),[
 S('picked',1),each('i',35,[IF(and(eq(at('es'),1),le(dist(at('ex'),at('ey'),0,0),22)),[S('picked',0)])]),
 IF(v('picked'),[S('px',0),S('py',0),S('atHome',0),S('sceneIn',0)],[S('sceneIn',1),S('px',0),S('py',-75),announce('出口受阻，请稍后再试。')])
 ]),
 S('transition',0),S('regenProgress',0)
 ])
 ])
]);

proc('模拟一步',[

 IF(running(),[
 C('time',v('dt')),CALL('处理房屋'),CALL('区域交互'),IF(not(v('inputLocked')),[CALL('玩家输入与移动')]),CALL('更新镜头'),CALL('近战命中'),CALL('箭矢推进'),CALL('敌人行动与攻击'),CALL('BOSS技能'),
 IF(running(),[IF(and(v('bossStage'),le(L('ehp',35),0)),[CALL('宣布胜利')])]),
 IF(running(),[CALL('资源包拾取与过期'),CALL('死亡掉落与清理'),CALL('搜索结算'),CALL('食物药品回血'),CALL('采矿与加工'),CALL('自然刷怪'),C('remaining',mul(-1,v('dt'))),CALL('结算昼夜')])
 ])
]);

proc('更新显示',[
 S('h1',join('第',v('day'),'/',v('goal'),'天 ',v('phase'),' ',max(0,E('math','ceiling',v('remaining'))),'秒 击杀',v('kills'))),
 IF(v('bossStage'),[S('h1',join('BOSS 第',add(v('bossDays'),1),'/10天 ',v('phase'),' ',round(v('remaining')),'秒'))]),
 IF(activeBlood(),[S('h1',join(v('h1'),' 血月！'))]),
 S('h2',join('生命',div(round(mul(v('hp'),10)),10),'/',round(v('maxhp')),' 饱食',floor(v('hunger')),' ',L('weaponNames',v('weapon')),' 盾:')),
 IF(not(v('shield')),[S('h2',join(v('h2'),'未有'))],[
 IF(v('shieldUp'),[S('h2',join(v('h2'),'举起'))],[
 IF(gt(v('shieldReady'),v('time')),[S('h2',join(v('h2'),div(round(mul(sub(v('shieldReady'),v('time')),10)),10),'秒'))],[S('h2',join(v('h2'),'就绪'))])
 ])
 ]),
 S('h3',join('铁',v('iron'),' 煤',v('coal'),' 钢',v('steel'),' 火把',v('torch'),' 药',v('medicine'),' 护甲',mul(v('armorRate'),100),'%')),
 S('h4',join('家在',E('math','ceiling',dist(v('px'),v('py'),0,0)),'米处 · E进出/搜索 B制作 P暂停')),
 IF(gt(v('px'),25),[S('h4',join('家 ← ',round(dist(v('px'),v('py'),0,0)),'米 E搜索 B制作'))]),IF(lt(v('px'),-25),[S('h4',join('家 → ',round(dist(v('px'),v('py'),0,0)),'米 E搜索 B制作'))]),IF(and(le(abs(v('px')),25),gt(v('py'),25)),[S('h4','家在南方 ↓ E搜索 B制作')]),IF(and(le(abs(v('px')),25),lt(v('py'),-25)),[S('h4','家在北方 ↑ E搜索 B制作')]),
 IF(gt(v('noticeUntil'),v('time')),[S('h4',v('notice'))]),
 IF(lt(v('hunger'),10),[S('h4','饥饿：移速降低，无法回血。Z/X/C进食。')]),
 IF(gt(v('sickUntil'),v('time')),[S('h4',join('消化不适 ',E('math','ceiling',sub(v('sickUntil'),v('time'))),'秒，暂时停止回血。'))]),
 IF(gt(v('counterUntil'),v('time')),[S('h4','反击就绪！下一次攻击伤害增加50%。')]),
 IF(gt(v('search'),0),[S('h4',join('搜索进度 ',round(mul(div(v('progress'),3),100)),'% 松开E或移动中断'))]),
 IF(and(running(),not(v('atHome')),eq(v('phase'),'白天'),eq(v('search'),0)),[
 IF(le(dist(v('px'),v('py'),-650,430),25),[S('h4',join('住宅：剩',v('homeLeft'),'次 食物各1；按住E搜索'))]),
 IF(le(dist(v('px'),v('py'),650,430),25),[S('h4',join('工厂：剩',v('factoryLeft'),'次 铁1；按住E搜索'))]),
 IF(le(dist(v('px'),v('py'),650,-450),25),[S('h4',join('医院：剩',v('hospitalLeft'),'次 药1；按住E搜索'))])
 ]),
 IF(and(running(),not(v('atHome')),eq(v('search'),0),le(dist(v('px'),v('py'),0,0),25)),[S('h4','按 E 进入家中 · 安全休息回血')]),
 IF(and(running(),v('atHome')),[S('h4','家中安全 · 每秒回血1点 · E在出口离开'),IF(ge(v('hp'),v('maxhp')),[S('h4','家中安全 · 生命已满 · E在出口离开')])]),
 IF(v('transition'),[S('h4','开门中…')]),
 IF(eq(v('state'),'升级中'),[S('h4',join('当前等级：攻击',v('atkLevel'),' 生命',v('hpLevel'),' 恢复',v('regenLevel')))]),
 IF(eq(v('state'),'制作中'),[IF(le(v('noticeUntil'),v('time')),[S('h4',join('已拥有：盾',v('shield'),' 剑',v('sword'),' 斧',v('axe'),' 弓',v('bow'),'；B关闭'))])]),
 IF(eq(v('state'),'血月奖励中'),[S('h4','保证铁+2已到账；再选一项，然后每日升级。')]),
 IF(eq(v('state'),'待开始'),[S('h1',join('目标 ',v('goal'),' 天 · 预计 ',mul(add(v('goal'),mul(10,ge(v('goal'),50))),2),' 分钟内')),S('h2','不计暂停时间；本版不支持退出后续玩。'),S('h3',''),S('h4','点击开始或按1；按2返回。')]),
 IF(or(eq(v('state'),'胜利'),eq(v('state'),'失败')),[S('h1',join('完成',v('completed'),'/',v('goal'),'天 击杀',v('kills'),' 血月',v('bloodWins'))),S('h2',join('存活',floor(v('time')),'秒 攻击',v('atkLevel'),' 生命',v('hpLevel'),' 恢复',v('regenLevel'))),S('h4','按R或点击重新开始，返回目标选择。')])
]);
﻿proc('计算血月',[
 S('bloodChance',min(50,mul(add(floor(div(sub(v('day'),1),10)),1),10))),
 S('bloodRoll',rand(1,100)),S('blood',le(v('bloodRoll'),v('bloodChance'))),S('bloodActive',v('blood'))
]);
proc('更新敌人血月',[
 each('i',35,[IF(and(gt(at('es'),0),not(eq(at('et'),4))),[
 S('r',add(1,v('bloodActive'))),put('ehp',mul(div(at('ehp'),max(1,at('eblood'))),v('r'))),put('emax',mul(div(at('emax'),max(1,at('eblood'))),v('r'))),put('eblood',v('r'))
 ])])
]);
proc('开始炼制',[
 IF(and(v('furnace'),le(v('smeltLeft'),0),ge(v('iron'),CFG.smeltIron),ge(v('coal'),CFG.smeltCoal)),[
 C('iron',-CFG.smeltIron),C('coal',-CFG.smeltCoal),S('smeltLeft',CFG.smeltSeconds),S('picked',1),announce('炼制已开始：5秒后钢锭+1。',3)
 ],[announce('炼制需炉、铁2、煤1，且没有进行中的任务。',3)])
]);
proc('切换区域清理',[
 S('mineProgress',0),S('mineNode',0),S('progress',0),S('search',0),S('swingUntil',0),S('regenProgress',0),
 IF(v('shieldUp'),[CALL('结束举盾')]),each('a',CFG.projectileSlots,[put('as',0,'a')]),S('inputLocked',1),S('spawnLeft',CFG.caveInterval),S('sound','开门')
]);
proc('区域交互',[
 S('zoneChanged',0),
 IF(and(not(v('atHome')),not(v('transition')),e('e'),eq(v('zone'),0)),[
 IF(or(le(dist(v('px'),v('py'),-550,-360),30),le(dist(v('px'),v('py'),-450,220),30)),[
 S('zoneReturnX',v('px')),S('zoneReturnY',v('py')),
 IF(le(dist(v('px'),v('py'),-550,-360),30),[S('zone',1),announce('矿洞：按住E采矿，T放火把，底部E离开。',5)],[S('zone',2),announce('神庙：中央宝箱按E，每天可开一次。',5)]),
 S('px',0),S('py',-75),S('zoneChanged',1),CALL('切换区域清理')
 ])]),
 IF(and(not(v('zoneChanged')),e('e'),or(eq(v('zone'),1),eq(v('zone'),2)),le(dist(v('px'),v('py'),0,-100),25)),[
 S('zone',0),S('px',v('zoneReturnX')),S('py',v('zoneReturnY')),S('zoneChanged',1),CALL('切换区域清理')]),
 IF(and(eq(v('zone'),1),e('t'),not(v('zoneChanged')),gt(v('torch'),0)),[
 C('torch',-1),S('torchUntil',add(v('time'),CFG.torchSeconds)),announce('火把点亮矿洞：120秒内停止新刷怪。',4),S('sound','制作')]),
 IF(and(eq(v('zone'),2),e('e'),not(v('zoneChanged')),le(dist(v('px'),v('py'),0,35),30),not(eq(v('chestDay'),v('day')))),[CALL('打开神庙宝箱')]),
 IF(and(e('g'),not(v('inputLocked'))),[CALL('开始炼制')])
]);
proc('采矿与加工',[
 IF(gt(v('smeltLeft'),0),[S('smeltLeft',max(0,sub(v('smeltLeft'),v('dt')))),IF(eq(v('smeltLeft'),0),[C('steel',1),announce('炼制完成：钢锭+1。',3),S('sound','制作')])]),
 S('picked',0),
 IF(and(eq(v('zone'),1),key('e'),not(v('inputLocked')),not(v('moved')),not(v('actualHit')),not(v('shieldUp')),not(key('space'))),[
 each('j',6,[IF(and(le(dist(v('px'),v('py'),L('mineX',v('j')),L('mineY',v('j'))),25),gt(L('mineStock',v('j')),0)),[S('picked',v('j'))])])
 ]),
 IF(not(eq(v('picked'),v('mineNode'))),[S('mineProgress',0)]),S('mineNode',v('picked')),
 IF(and(gt(v('mineNode'),0),v('pickaxe')),[C('mineProgress',v('dt')),
 IF(ge(v('mineProgress'),CFG.mineSeconds),[
 S('mineProgress',0),R('mineStock',v('mineNode'),sub(L('mineStock',v('mineNode')),1)),
 IF(le(v('mineNode'),2),[C('iron',1)]),IF(and(ge(v('mineNode'),3),le(v('mineNode'),4)),[C('coal',1)]),IF(eq(v('mineNode'),5),[C('gold',1)]),IF(eq(v('mineNode'),6),[C('diamond',1)]),S('sound','搜索')
 ])],[S('mineProgress',0)])
]);
proc('打开神庙宝箱',[
 S('chestDay',v('day')),S('r',rand(1,100)),
 IF(le(v('r'),35),[
 S('t',rand(1,100)),S('option',1),IF(gt(v('t'),50),[S('option',2)]),IF(gt(v('t'),85),[S('option',3)]),
 S('armor',max(v('armor'),v('option'))),S('armorRate',0.1),IF(eq(v('armor'),2),[S('armorRate',0.6)]),IF(eq(v('armor'),3),[S('armorRate',0.8)]),
 announce(join('宝箱护甲：保留最强全套，减伤',mul(v('armorRate'),100),'%。'),5)
 ],[IF(le(v('r'),65),[C('iron',4),announce('宝箱：铁+4。',4)],[IF(le(v('r'),85),[C('gold',2),announce('宝箱：黄金+2。',4)],[C('diamond',1),announce('宝箱：钻石+1。',4)])])]),S('sound','升级')
]);
proc('进入BOSS阶段',[
 each('i',35,[put('es',0)]),S('enemies',1),S('bossStage',1),S('bossDays',0),C('day',1),S('zone',3),S('atHome',0),S('sceneIn',0),S('transition',0),
 S('px',0),S('py',-75),S('phase','白天'),S('remaining',60),S('blood',0),S('bloodActive',0),S('bossWarn',0),S('bossNext',add(v('time'),CFG.bossPulseInterval)),
 C('nextId',1),R('es',35,1),R('eid',35,v('nextId')),R('et',35,4),R('ezone',35,3),R('eblood',35,1),R('ex',35,0),R('ey',35,70),R('ehp',35,CFG.bossHP),R('emax',35,CFG.bossHP),R('eready',35,add(v('time'),2)),R('ehit',35,0),
 S('invuln',add(v('time'),1)),S('state','进行中'),CALL('切换区域清理'),announce('最终战场：击败BOSS或存活10天！红圈出现后离开。',8)
]);
proc('BOSS技能',[
 IF(and(running(),v('bossStage'),gt(L('ehp',35),0)),[
 IF(and(not(v('bossWarn')),ge(v('time'),v('bossNext'))),[
 S('bossWarn',1),S('bossTX',v('px')),S('bossTY',v('py')),S('bossNext',add(v('time'),CFG.bossPulseDelay)),S('sound','血月')
 ],[
 IF(and(v('bossWarn'),ge(v('time'),v('bossNext'))),[
 IF(le(dist(v('px'),v('py'),v('bossTX'),v('bossTY')),CFG.bossPulseRadius),[S('damage',CFG.bossPulseDamage),CALL('玩家承受伤害')]),
 S('bossWarn',0),S('bossNext',add(v('time'),CFG.bossPulseInterval))
 ])])
 ])
]);
proc('宣布胜利',[
 S('state','胜利'),S('blood',0),S('bloodActive',0),S('bossWarn',0),S('sound','胜利'),S('swingUntil',0),S('shieldUp',0)
]);
proc('V13界面提示',[
 IF(v('bagPage'),[S('h3',join('肉',v('meat'),' 胡',v('carrot'),' 薯',v('potato'),' 金',v('gold'),' 钻',v('diamond'),' 盾',v('shield'),' I切背包'))]),
 IF(and(running(),eq(v('zone'),0),not(v('atHome'))),[
 IF(le(dist(v('px'),v('py'),-550,-360),35),[S('h4','E进入矿洞 · 有镐才能采矿，T放火把')]),
 IF(le(dist(v('px'),v('py'),-450,220),35),[S('h4','E进入神庙 · 宝箱每天刷新')])
 ]),
 IF(and(running(),eq(v('zone'),1)),[
 S('h4',join('矿洞 E采矿 T火把 ',max(0,round(sub(v('torchUntil'),v('time')))),'秒 底部E离开')),
 IF(gt(v('mineNode'),0),[IF(v('pickaxe'),[S('h4',join('采矿 ',round(mul(div(v('mineProgress'),CFG.mineSeconds),100)),'% 余量',L('mineStock',v('mineNode'))))],[S('h4','需要镐子：白天B制作，N翻页，铁3')])])
 ]),
 IF(and(running(),eq(v('zone'),2)),[S('h4','中央E开箱 · 每天一次 · 底部E返回'),IF(eq(v('chestDay'),v('day')),[S('h4','宝箱已开启，明天再来 · 底部E离开')])]),
 IF(and(running(),v('bossStage')),[S('h4',join('BOSS生命',max(0,round(L('ehp',35))),'/',CFG.bossHP,' 红圈蓄力后爆发'))]),
 IF(and(not(v('bagPage')),running(),gt(v('smeltLeft'),0)),[S('h3',join('铁',v('iron'),' 煤',v('coal'),' 钢',v('steel'),' 炼制',E('math','ceiling',v('smeltLeft')),'秒 火把',v('torch')))]),
 IF(and(eq(v('state'),'制作中'),le(v('noticeUntil'),v('time'))),[S('h4',join('配方第',v('craftPage'),'/2页 · N翻页 B关闭'))]),
 IF(and(running(),v('atHome')),[S('h4','家中安全 · 每秒回血1 · G炼制 B制作')]),
 IF(or(eq(v('state'),'胜利'),eq(v('state'),'失败')),[S('h1',join('完成',v('completed'),'/',v('goal'),'天 BOSS',v('bossDays'),'/10 血月',v('bloodWins')))])
]);

stage.comment('V1.3 原生积木游戏。绿色旗启动。单一管理器按有效时间串行结算；固定槽位注册表保存每个独立敌人/箭矢/资源包。渲染克隆复制所属槽位，不承担扣血与库存结算。避免广播竞争与重复掉落。源码：src/game.mjs；数值表在本舞台列表。');
stage.hat('event_whenflagclicked',[
 S('goal',10),CALL('重置本局'),S('state','标题'),BCAST('创建显示克隆',true),S('prevTimer',E('timer')),
 FOREVER([
  S('now',E('timer')),S('dt',clamp(sub(v('now'),v('prevTimer')),0,0.1)),S('prevTimer',v('now')),S('sound',''),
  CALL('读取按键'),CALL('处理界面'),
  IF(eq(v('state'),'输入目标'),[
   RAW('sensing_askandwait',{QUESTION:'想生存几天？请输入1～100的整数。长局不支持退出后续玩。'}),
   IF(and(ge(E('answer'),1),le(E('answer'),100),eq(mod(E('answer'),1),0)),[S('goal',add(E('answer'),0)),CALL('重置本局')],[S('notice','请输入1～100的整数'),S('state','输入目标')]),
   S('prevTimer',E('timer')),S('dt',0)
  ]),
  IF(running(),[CALL('模拟一步')]),CALL('更新显示'),CALL('V13界面提示'),CALL('保存按键'),BCAST('刷新画面',true),WAIT(0)
 ])
]);
export default stage;


