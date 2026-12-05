import {Target,variable,list,V,L,LEN,E,S,C,R,PUSH,CLEAR,DEL,IF,REP,FOREVER,UNTIL,CALL,BCAST,RAW,WAIT,each,add,sub,mul,div,mod,eq,gt,lt,ge,le,and,or,not,abs,sqrt,floor,round,min,max,clamp,join,rand,key,VARS,LISTS} from './compiler.mjs';
export const stage=new Target('Stage',true);
const labels={atHome:'玩家在家',sceneIn:'当前室内场景',camX:'镜头X',camY:'镜头Y',returnX:'屋外返回X',returnY:'屋外返回Y',transition:'房屋转场方向',transitionLeft:'转场剩余秒',inputLocked:'转场输入锁',targetX:'敌人目标X',targetY:'敌人目标Y',spawnValid:'生成位置合法',state:'游戏状态',day:'当前天数',goal:'目标天数',phase:'昼夜状态',remaining:'阶段剩余秒',time:'有效游戏时间',dt:'逻辑步秒',hp:'玩家生命',maxhp:'生命上限',hunger:'饱食度',px:'玩家X',py:'玩家Y',face:'朝向',atkLevel:'攻击强化等级',hpLevel:'生命强化等级',regenLevel:'恢复强化等级',heavy:'重击',pierce:'穿透箭',riposte:'反击',scavenge:'拾荒',light:'轻装',meat:'腐肉',carrot:'胡萝卜',potato:'马铃薯',iron:'铁',medicine:'药品',shield:'拥有盾牌',shieldMod:'盾牌改良',shieldUp:'正在举盾',shieldUntil:'举盾结束时间',shieldReady:'盾牌可用时间',invuln:'无敌结束时间',hurtAt:'最近实际受伤时间',sickUntil:'消化不适结束时间',foodReady:'食物可用时间',medReady:'药品可用时间',regenProgress:'回血进度',weapon:'当前武器编号',sword:'拥有剑',axe:'拥有斧',bow:'拥有弓',attackReady:'攻击可用时间',attackId:'攻击编号',swingUntil:'挥刀结束时间',swingDamage:'本次攻击伤害',swingFace:'本次攻击方向',swingRange:'本次攻击射程',swingKnock:'本次击退',counterUntil:'反击结束时间',blood:'今晚是血月',bloodActive:'血月强化生效',bloodWins:'完成血月次数',growth:'生命成长系数',atkGrowth:'惊变攻击系数',spawnLeft:'刷怪倒计时',spawnType:'待生成类型',enemies:'存活丧尸',kills:'击杀数',completed:'完成天数',search:'搜索地点',progress:'搜索进度',homeLeft:'住宅次数',factoryLeft:'工厂次数',hospitalLeft:'医院次数',choice:'面板操作',notice:'提示',noticeUntil:'提示结束时间',h1:'显示·日程',h2:'显示·状态',h3:'显示·背包',h4:'显示·提示',candidate1:'选项一',candidate2:'选项二',candidate3:'选项三',panelMode:'面板类型',sound:'音效请求'};
for(const [n,label]of Object.entries(labels))variable(n,label);
const temps='prevTimer now g k i j a p si pi ni r t dx dy distance speed interval damage defense knock slot tries sx sy edge nearest nearDist dist2 oldx newx hitX best bestDist tail wDamage wInterval wRange wKnock arrowCount chosen option searchHere moved actualHit newMax nextId nextPackId picked frames showGoal modeBefore btnCooldown panelLocked frameSound foodWhich'.split(' ');
for(const n of temps)variable(n,'内部·'+n);
for(const n of ['e','f','b','p','z','x','c','h','1','2','3','4','5','r']){variable('prev_'+n,'按键前态·'+n);variable('edge_'+n,'按键按下·'+n);}
const eNames=['es','eid','ex','ey','ehp','emax','et','eready','ehit','edead'];
const aNames=['as','ax','ay','adir','admg','atravel','ahit1','ahit2','acount','amax'];
const pNames=['ps','pid','pox','poy','pmeat','pcarrot','ppotato','piron','pexp'];
for(const n of [...eNames,...aNames,...pNames,'pool','supplyPool','choices'])list(n,n);
list('baseHP','敌人基础生命',[12,7,30]);list('baseAtk','敌人基础攻击',[2,2,4]);list('baseSpeed','敌人基础移速',[45,75,30]);list('baseDefense','敌人基础防御',[0,0,1]);list('baseInterval','敌人攻击间隔',[1.2,1,1.8]);
list('weaponDamage','武器伤害',[4,5,9,4]);list('weaponInterval','武器间隔',[0.6,0.5,1,0.8]);list('weaponRange','武器射程',[35,50,45,220]);list('weaponKnock','武器击退',[8,10,25,0]);list('weaponNames','武器名称',['菜刀','剑','斧','弓']);
list('upgradeNames','成长名称',['攻击强化','生命强化','恢复强化','重击','穿透箭','反击','拾荒','轻装','铁补给','食物补给','药品补给']);
export const lists={eNames,aNames,pNames};
const v=V, e=n=>v('edge_'+n), running=()=>eq(v('state'),'进行中'), activeBlood=()=>eq(v('bloodActive'),1);
const at=(n,i='i')=>L(n,v(i)), put=(n,x,i='i')=>R(n,v(i),x), dec=(n,i)=>R(n,i,sub(L(n,i),1));
const announce=(text,seconds=3)=>[S('notice',text),S('noticeUntil',add(v('time'),seconds))];
const proc=(n,b)=>stage.proc(n,b.flat(Infinity));
const sq=x=>mul(x,x), dist=(x,y,u,w)=>sqrt(add(sq(sub(x,u)),sq(sub(y,w))));
proc('重置本局',[
 Object.keys(labels).filter(n=>!['goal','h1','h2','h3','h4'].includes(n)).map(n=>S(n,0)),
 S('state','待开始'),S('phase','白天'),S('day',1),S('remaining',60),S('hp',20),S('maxhp',20),S('hunger',80),S('face',1),S('weapon',1),S('hurtAt',-3),S('growth',1),S('atkGrowth',1),S('spawnLeft',0),S('homeLeft',2),S('factoryLeft',2),S('hospitalLeft',2),S('nextId',0),S('nextPackId',0),S('prevTimer',E('timer')),
 [...eNames,...aNames,...pNames,'pool','supplyPool','choices'].map(CLEAR),
 eNames.map(n=>REP(35,[PUSH(n,0)])),aNames.map(n=>REP(20,[PUSH(n,0)])),pNames.map(n=>REP(60,[PUSH(n,0)])),
 ...['e','f','b','p','z','x','c','h','1','2','3','4','5','r'].map(n=>S('prev_'+n,0)),
 announce('白天安全。门口按E回家，搜索点按住E。',6)
]);
proc('读取按键',[
 ...['e','f','b','p','z','x','c','h','1','2','3','4','5','r'].map(n=>S('edge_'+n,and(key(n),not(v('prev_'+n))))),
 IF(and(e('p'),or(running(),eq(v('state'),'暂停'))),[IF(running(),[S('state','暂停')],[S('state','进行中')])]),
 IF(and(e('b'),or(and(running(),eq(v('phase'),'白天')),eq(v('state'),'制作中'))),[IF(running(),[S('state','制作中')],[S('state','进行中')])]),
 IF(and(e('r'),or(eq(v('state'),'胜利'),eq(v('state'),'失败'))),[S('state','标题'),S('choice',0)]),
 IF(and(eq(v('choice'),0),not(running())),[
   IF(e('1'),[S('choice',1)]),IF(and(e('2'),eq(v('choice'),0)),[S('choice',2)]),IF(and(e('3'),eq(v('choice'),0)),[S('choice',3)]),
   IF(and(eq(v('state'),'制作中'),e('4'),eq(v('choice'),0)),[S('choice',4)]),IF(and(eq(v('state'),'制作中'),e('5'),eq(v('choice'),0)),[S('choice',5)])
 ])
]);
proc('保存按键', [...['e','f','b','p','z','x','c','h','1','2','3','4','5','r'].map(n=>S('prev_'+n,key(n)))]);
proc('处理界面',[
 S('modeBefore',v('state')),
 IF(and(eq(v('modeBefore'),'标题'),gt(v('choice'),0)),[
   IF(eq(v('choice'),1),[S('goal',10),CALL('重置本局')]),
   IF(eq(v('choice'),2),[S('goal',30),CALL('重置本局')]),
   IF(eq(v('choice'),3),[S('state','输入目标')])
 ]),
 IF(and(eq(v('modeBefore'),'待开始'),gt(v('choice'),0)),[IF(eq(v('choice'),1),[S('state','进行中'),S('prevTimer',E('timer'))],[S('state','标题')])]),
 IF(and(eq(v('modeBefore'),'暂停'),eq(v('choice'),1)),[S('state','进行中')]),
 IF(eq(v('modeBefore'),'制作中'),[CALL('制作装备')]),
 IF(and(eq(v('modeBefore'),'升级中'),ge(v('choice'),1),le(v('choice'),3)),[
   S('chosen',L('choices',v('choice'))),CALL('应用成长'),CALL('开始新一天')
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
 IF(gt(v('choice'),0),[
 S('picked',0),
 IF(and(eq(v('choice'),1),not(v('shield')),ge(v('iron'),8)),[C('iron',-8),S('shield',1),S('picked',1)]),
 IF(and(eq(v('choice'),2),not(v('sword')),ge(v('iron'),4)),[C('iron',-4),S('sword',1),S('picked',1)]),
 IF(and(eq(v('choice'),3),not(v('axe')),ge(v('iron'),5)),[C('iron',-5),S('axe',1),S('picked',1)]),
 IF(and(eq(v('choice'),4),not(v('bow')),ge(v('iron'),3)),[C('iron',-3),S('bow',1),S('picked',1)]),
 IF(and(eq(v('choice'),5),ge(v('iron'),2)),[C('iron',-2),C('medicine',1),S('picked',1)]),
 IF(v('picked'),[announce('制作成功。B 关闭面板。'),S('sound','制作')],[announce('材料不足或已拥有；请检查铁数量。')])
 ])
]);
proc('生成升级候选',[
 CLEAR('pool'),CLEAR('choices'),CLEAR('supplyPool'),
 IF(lt(v('atkLevel'),10),[PUSH('pool',1)]),IF(lt(v('hpLevel'),10),[PUSH('pool',2)]),IF(lt(v('regenLevel'),6),[PUSH('pool',3)]),
 IF(not(v('heavy')),[PUSH('pool',4)]),IF(and(v('bow'),not(v('pierce'))),[PUSH('pool',5)]),
 IF(and(v('shield'),not(v('riposte'))),[PUSH('pool',6)]),IF(not(v('scavenge')),[PUSH('pool',7)]),IF(and(not(v('light')),ge(v('maxhp'),13)),[PUSH('pool',8)]),
 PUSH('supplyPool',9),PUSH('supplyPool',10),PUSH('supplyPool',11),
 REP(3,[IF(gt(LEN('pool'),0),[S('r',rand(1,LEN('pool'))),PUSH('choices',L('pool',v('r'))),DEL('pool',v('r'))],[S('r',rand(1,LEN('supplyPool'))),PUSH('choices',L('supplyPool',v('r'))),DEL('supplyPool',v('r'))])]),
 S('candidate1',L('choices',1)),S('candidate2',L('choices',2)),S('candidate3',L('choices',3))
]);
proc('应用成长',[
 IF(eq(v('chosen'),1),[S('atkLevel',min(10,add(v('atkLevel'),1)))]),
 IF(eq(v('chosen'),2),[IF(lt(v('hpLevel'),10),[C('hpLevel',1),C('maxhp',3),C('hp',div(sub(v('maxhp'),v('hp')),2))])]),
 IF(eq(v('chosen'),3),[S('regenLevel',min(6,add(v('regenLevel'),1)))]),
 IF(eq(v('chosen'),4),[S('heavy',1)]),IF(eq(v('chosen'),5),[S('pierce',1)]),IF(eq(v('chosen'),6),[S('riposte',1)]),IF(eq(v('chosen'),7),[S('scavenge',1)]),
 IF(and(eq(v('chosen'),8),not(v('light')),ge(v('maxhp'),13)),[S('light',1),C('maxhp',-3),S('hp',min(v('hp'),v('maxhp')))]),
 IF(eq(v('chosen'),9),[C('iron',2)]),IF(eq(v('chosen'),10),[C('carrot',2),C('potato',2)]),IF(eq(v('chosen'),11),[C('medicine',2)]),
 S('sound','升级'),announce(join('已获得：',L('upgradeNames',v('chosen'))),5)
]);
proc('重算成长',[
 S('g',min(sub(v('day'),1),29)),S('growth',add(1,mul(0.06,v('g')))),S('k',min(floor(div(v('day'),10)),3)),S('atkGrowth',1),REP(v('k'),[S('atkGrowth',mul(v('atkGrowth'),1.2))])
]);
proc('设置刷怪间隔',[
 S('interval',3),S('interval',div(v('interval'),add(1,mul(0.02,min(sub(v('day'),1),29))))),IF(activeBlood(),[S('interval',div(v('interval'),1.5))])
]);
proc('开始新一天',[
 C('day',1),CALL('重算成长'),S('blood',eq(mod(v('day'),10),0)),S('bloodActive',0),S('phase','白天'),S('remaining',60),
 S('homeLeft',2),S('factoryLeft',2),S('hospitalLeft',2),S('search',0),S('progress',0),S('invuln',add(v('time'),1)),
 CALL('清理夜晚敌人'),S('spawnLeft',0),S('state','进行中'),
 IF(v('blood'),[IF(gt(v('day'),30),[announce('今晚血月！常规成长已封顶。',10)],[announce('丧尸惊变！今晚血月，提前准备。',10)]),S('sound','血月')])
]);
proc('结算昼夜',[
 IF(and(running(),le(v('remaining'),0)),[
 IF(eq(v('phase'),'白天'),[
   S('phase','夜晚'),S('remaining',60),S('progress',0),S('search',0),S('bloodActive',v('blood')),
   CALL('设置刷怪间隔'),S('spawnLeft',v('interval')),IF(v('blood'),[S('spawnType',3),CALL('生成丧尸'),announce('血月降临！活到天亮。',7),S('sound','血月')],[announce('夜幕降临，留意身后。',5)])
 ],[
   IF(gt(v('hp'),0),[
     S('completed',v('day')),IF(v('bloodActive'),[C('bloodWins',1)]),S('bloodActive',0),CALL('清理夜晚敌人'),
     IF(ge(v('day'),v('goal')),[S('state','胜利'),S('sound','胜利')],[
       IF(v('blood'),[C('iron',2),S('state','血月奖励中')],[CALL('生成升级候选'),S('state','升级中')])
     ])
   ],[S('state','失败')])
 ])
 ])
]);
proc('生成丧尸',[
 IF(and(running(),eq(v('phase'),'夜晚'),lt(v('enemies'),35)),[
 S('slot',0),each('si',35,[IF(and(eq(v('slot'),0),eq(at('es','si'),0)),[S('slot',v('si'))])]),
 IF(gt(v('slot'),0),[
 CALL('更新镜头'),S('tries',0),S('spawnValid',0),
 UNTIL(or(v('spawnValid'),ge(v('tries'),10)),[
 C('tries',1),S('edge',rand(1,4)),
 IF(le(v('edge'),2),[S('sx',add(v('camX'),rand(260,300))),IF(eq(v('edge'),1),[S('sx',sub(v('camX'),rand(260,300)))]),S('sy',add(v('camY'),rand(-180,180)))],
 [S('sy',add(v('camY'),rand(200,240))),IF(eq(v('edge'),3),[S('sy',sub(v('camY'),rand(200,240)))]),S('sx',add(v('camX'),rand(-240,240)))]),
 S('targetX',v('px')),S('targetY',v('py')),IF(v('atHome'),[S('targetX',v('returnX')),S('targetY',v('returnY'))]),
 S('spawnValid',and(le(abs(v('sx')),704),le(abs(v('sy')),524),ge(dist(v('sx'),v('sy'),v('targetX'),v('targetY')),100),gt(dist(v('sx'),v('sy'),0,0),50),not(and(lt(abs(v('sx')),65),gt(v('sy'),10),lt(v('sy'),115)))))
 ]),
 IF(v('spawnValid'),[
 C('nextId',1),R('es',v('slot'),1),R('eid',v('slot'),v('nextId')),R('ex',v('slot'),v('sx')),R('ey',v('slot'),v('sy')),R('et',v('slot'),v('spawnType')),
 R('emax',v('slot'),round(mul(L('baseHP',v('spawnType')),v('growth')))),R('ehp',v('slot'),L('emax',v('slot'))),R('eready',v('slot'),v('time')),R('ehit',v('slot'),0),R('edead',v('slot'),0),C('enemies',1)
 ])
 ])
 ])
]);
proc('自然刷怪',[
 IF(eq(v('phase'),'夜晚'),[
 C('spawnLeft',mul(-1,v('dt'))),
 IF(le(v('spawnLeft'),0),[
  CALL('设置刷怪间隔'),S('spawnLeft',v('interval')),S('spawnType',1),S('r',rand(1,100)),
  IF(and(ge(v('day'),3),le(v('day'),5),gt(v('r'),80)),[S('spawnType',2)]),
  IF(ge(v('day'),6),[IF(gt(v('r'),65),[S('spawnType',2)]),IF(gt(v('r'),90),[S('spawnType',3)])]),CALL('生成丧尸')
 ])
 ],[S('spawnLeft',0)])
]);
proc('玩家输入与移动',[
 S('oldx',v('px')),S('newx',v('py')),S('actualHit',0),S('dx',0),S('dy',0),S('moved',0),
 IF(or(key('d'),key('right arrow')),[C('dx',1)]),IF(or(key('a'),key('left arrow')),[C('dx',-1)]),
 IF(or(key('w'),key('up arrow')),[C('dy',1)]),IF(or(key('s'),key('down arrow')),[C('dy',-1)]),
 IF(gt(v('dx'),0),[S('face',1)]),IF(lt(v('dx'),0),[S('face',-1)]),
 S('distance',sqrt(add(sq(v('dx')),sq(v('dy'))))),S('speed',add(100,mul(15,v('light')))),IF(lt(v('hunger'),10),[S('speed',mul(v('speed'),0.9))]),
 IF(gt(v('distance'),0),[S('moved',1),C('px',mul(div(v('dx'),v('distance')),mul(v('speed'),v('dt')))),C('py',mul(div(v('dy'),v('distance')),mul(v('speed'),v('dt')))),IF(v('sceneIn'),[S('px',clamp(v('px'),-200,200)),S('py',clamp(v('py'),-105,105))],[S('px',clamp(v('px'),-704,704)),S('py',clamp(v('py'),-524,524)),IF(and(lt(abs(v('px')),65),gt(v('py'),10),lt(v('py'),115)),[S('px',v('oldx')),S('py',v('newx'))])]),S('progress',0),S('search',0)]),
 IF(and(v('shieldUp'),ge(v('time'),v('shieldUntil'))),[CALL('结束举盾')]),
 IF(and(not(v('atHome')),e('f'),v('shield'),ge(v('time'),v('shieldReady')),not(v('shieldUp')),eq(v('search'),0),ge(v('time'),v('swingUntil'))),[S('shieldUp',1),S('shieldUntil',add(v('time'),0.8))]),
 IF(key('1'),[S('weapon',1)]),IF(and(key('2'),v('sword')),[S('weapon',2)]),IF(and(key('3'),v('axe')),[S('weapon',3)]),IF(and(key('4'),v('bow')),[S('weapon',4)]),
 S('searchHere',0),
 IF(and(not(v('atHome')),eq(v('phase'),'白天'),key('e'),not(v('moved')),not(v('shieldUp')),ge(v('time'),v('swingUntil'))),[
 IF(and(le(dist(v('px'),v('py'),-650,430),25),gt(v('homeLeft'),0)),[S('searchHere',1)]),
 IF(and(le(dist(v('px'),v('py'),650,430),25),gt(v('factoryLeft'),0)),[S('searchHere',2)]),
 IF(and(le(dist(v('px'),v('py'),650,-450),25),gt(v('hospitalLeft'),0)),[S('searchHere',3)])
 ]),
 IF(not(eq(v('search'),v('searchHere'))),[S('progress',0)]),S('search',v('searchHere')),
 IF(and(not(v('atHome')),key('space'),not(v('shieldUp')),eq(v('search'),0),ge(v('time'),v('attackReady'))),[CALL('玩家发起攻击')])
]);
proc('结束举盾',[S('shieldUp',0),S('shieldReady',add(v('time'),sub(5,v('shieldMod'))))]);
proc('玩家发起攻击',[
 S('slot',1),
 IF(eq(v('weapon'),4),[S('slot',0),each('a',20,[IF(and(eq(v('slot'),0),eq(at('as','a'),0)),[S('slot',v('a'))])])]),
 IF(gt(v('slot'),0),[
 S('wDamage',mul(L('weaponDamage',v('weapon')),add(1,mul(0.1,v('atkLevel'))))),S('wInterval',L('weaponInterval',v('weapon'))),S('wRange',L('weaponRange',v('weapon'))),S('wKnock',L('weaponKnock',v('weapon'))),
 IF(and(v('heavy'),lt(v('weapon'),4)),[S('wDamage',mul(v('wDamage'),1.3)),S('wInterval',mul(v('wInterval'),1.2)),S('wKnock',mul(v('wKnock'),1.5))]),
 IF(gt(v('counterUntil'),v('time')),[S('wDamage',mul(v('wDamage'),1.5))]),S('counterUntil',0),C('attackId',1),S('attackReady',add(v('time'),v('wInterval'))),S('sound','攻击'),
 IF(lt(v('weapon'),4),[
 S('swingUntil',add(v('time'),0.12)),S('swingDamage',v('wDamage')),S('swingFace',v('face')),S('swingRange',v('wRange')),S('swingKnock',v('wKnock'))
 ],[
 R('as',v('slot'),1),R('ax',v('slot'),v('px')),R('ay',v('slot'),v('py')),R('adir',v('slot'),v('face')),R('admg',v('slot'),v('wDamage')),R('atravel',v('slot'),0),R('ahit1',v('slot'),0),R('ahit2',v('slot'),0),R('acount',v('slot'),0),R('amax',v('slot'),add(1,v('pierce')))
 ])
 ])
]);
proc('敌人承受伤害',[
 S('damage',max(1,sub(round(v('damage')),L('baseDefense',at('et'))))),put('ehp',sub(at('ehp'),v('damage'))),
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
  C('hp',mul(-1,max(1,round(v('damage'))))),S('hp',max(0,v('hp'))),S('hurtAt',v('time')),S('invuln',add(v('time'),0.5)),S('actualHit',1),S('search',0),S('progress',0),S('sound','受伤'),
  IF(le(v('hp'),0),[S('state','失败'),S('bloodActive',0),S('transition',0),S('sound','失败'),S('choice',0)])
 ])
 ])
]);
proc('近战命中',[
 IF(and(not(v('atHome')),gt(v('swingUntil'),v('time'))),[
 each('i',35,[IF(and(eq(at('es'),1),not(eq(at('ehit'),v('attackId'))),ge(mul(sub(at('ex'),v('px')),v('swingFace')),0),le(mul(sub(at('ex'),v('px')),v('swingFace')),v('swingRange')),le(abs(sub(at('ey'),v('py'))),20)),[
 put('ehit',v('attackId')),S('damage',v('swingDamage')),S('knock',v('swingKnock')),CALL('敌人承受伤害')
 ])])
 ])
]);
proc('箭矢推进',[
 each('a',20,[IF(eq(at('as','a'),1),[
 S('oldx',at('ax','a')),S('tail',min(mul(280,v('dt')),sub(220,at('atravel','a')))),S('newx',add(v('oldx'),mul(v('tail'),at('adir','a')))),
 REP(2,[
 IF(and(eq(at('as','a'),1),lt(at('acount','a'),at('amax','a'))),[
 S('best',0),S('bestDist',99999),
 each('i',35,[IF(and(eq(at('es'),1),not(eq(at('eid'),at('ahit1','a'))),not(eq(at('eid'),at('ahit2','a'))),le(abs(sub(at('ey'),at('ay','a'))),12),ge(at('ex'),sub(min(v('oldx'),v('newx')),12)),le(at('ex'),add(max(v('oldx'),v('newx')),12))),[
 S('dist2',abs(sub(at('ex'),v('oldx')))),IF(lt(v('dist2'),v('bestDist')),[S('bestDist',v('dist2')),S('best',v('i'))])
 ])]),
 IF(gt(v('best'),0),[
 S('i',v('best')),S('damage',at('admg','a')),S('knock',0),CALL('敌人承受伤害'),
 IF(eq(at('acount','a'),0),[put('ahit1',at('eid'),'a')],[put('ahit2',at('eid'),'a')]),put('acount',add(at('acount','a'),1),'a'),
 IF(ge(at('acount','a'),at('amax','a')),[put('as',0,'a')])
 ])
 ])
 ]),
 put('ax',v('newx'),'a'),put('atravel',add(at('atravel','a'),v('tail')),'a'),
 IF(or(ge(at('atravel','a'),220),gt(abs(at('ax','a')),720)),[put('as',0,'a')])
 ])])
]);
proc('敌人行动与攻击',[
 each('i',35,[IF(and(eq(at('es'),1),running()),[
 S('targetX',v('px')),S('targetY',v('py')),IF(v('atHome'),[S('targetX',0),S('targetY',-65)]),S('dx',sub(v('targetX'),at('ex'))),S('dy',sub(v('targetY'),at('ey'))),S('distance',sqrt(add(sq(v('dx')),sq(v('dy'))))),S('speed',L('baseSpeed',at('et'))),IF(activeBlood(),[S('speed',mul(v('speed'),1.1))]),
 IF(gt(v('distance'),20),[S('tail',min(mul(v('speed'),v('dt')),sub(v('distance'),20))),put('ex',add(at('ex'),mul(div(v('dx'),v('distance')),v('tail')))),put('ey',add(at('ey'),mul(div(v('dy'),v('distance')),v('tail'))))]),
 CALL('敌人避开房屋'),
 IF(and(not(v('atHome')),le(dist(at('ex'),at('ey'),v('px'),v('py')),22),ge(v('time'),at('eready'))),[
 put('eready',add(v('time'),L('baseInterval',at('et')))),S('damage',mul(L('baseAtk',at('et')),v('atkGrowth'))),IF(activeBlood(),[S('damage',mul(v('damage'),1.2))]),CALL('玩家承受伤害')
 ])
 ])])
]);
proc('死亡掉落与清理',[
 each('i',35,[
 IF(eq(at('es'),2),[
  S('slot',0),each('pi',60,[IF(and(eq(v('slot'),0),eq(at('ps','pi'),0)),[S('slot',v('pi'))])]),
  IF(eq(v('slot'),0),[
   S('nearDist',999999),S('nearest',0),each('pi',60,[IF(eq(at('ps','pi'),1),[
    S('dist2',add(sq(sub(at('pox','pi'),at('ex'))),sq(sub(at('poy','pi'),at('ey'))))),IF(lt(v('dist2'),v('nearDist')),[S('nearDist',v('dist2')),S('nearest',v('pi'))])
   ])]),S('slot',v('nearest'))
  ],[
   C('nextPackId',1),R('ps',v('slot'),1),R('pid',v('slot'),v('nextPackId')),R('pox',v('slot'),at('ex')),R('poy',v('slot'),at('ey')),
   ['pmeat','pcarrot','ppotato','piron'].map(n=>R(n,v('slot'),0))
  ]),
  IF(gt(v('slot'),0),[
  R('pmeat',v('slot'),add(L('pmeat',v('slot')),1)),R('pexp',v('slot'),add(v('time'),45)),
  S('r',rand(1,100)),IF(eq(v('r'),100),[R('pcarrot',v('slot'),add(L('pcarrot',v('slot')),1))]),IF(eq(v('r'),99),[R('ppotato',v('slot'),add(L('ppotato',v('slot')),1))]),
  IF(eq(rand(1,120),120),[R('piron',v('slot'),add(L('piron',v('slot')),1))])
  ]),
  put('es',3)
 ]),
 IF(and(eq(at('es'),3),ge(v('time'),at('edead'))),[put('es',0)])
 ])
]);
proc('资源包拾取与过期',[
 each('p',60,[IF(eq(at('ps','p'),1),[
 IF(ge(v('time'),at('pexp','p')),[put('ps',0,'p')],[
 IF(and(not(v('atHome')),le(dist(at('pox','p'),at('poy','p'),v('px'),v('py')),18)),[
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
 S('hunger',max(0,sub(v('hunger'),mul(0.25,v('dt'))))),
 ...[['z','meat',5],['x','carrot',20],['c','potato',25]].map(([k,n,val])=>IF(and(not(v('inputLocked')),e(k),gt(v(n),0),lt(v('hunger'),100),ge(v('time'),v('foodReady'))),[
 C(n,-1),S('hunger',min(100,add(v('hunger'),val))),S('foodReady',add(v('time'),1)),n==='meat'?S('sickUntil',add(v('time'),8)):null,S('sound','拾取')
 ])),
 IF(and(not(v('inputLocked')),e('h'),gt(v('medicine'),0),lt(v('hp'),v('maxhp')),ge(v('time'),v('medReady'))),[C('medicine',-1),S('hp',min(v('maxhp'),add(v('hp'),8))),S('medReady',add(v('time'),10)),S('sound','升级')]),
 IF(and(gt(v('hp'),0),lt(v('hp'),v('maxhp')),or(v('atHome'),and(ge(sub(v('time'),v('hurtAt')),3),ge(v('hunger'),10),ge(v('time'),v('sickUntil'))))),[
 S('interval',sub(5,mul(0.5,v('regenLevel')))),IF(le(div(v('hp'),v('maxhp')),0.25),[S('interval',mul(v('interval'),0.5))]),IF(lt(v('hunger'),20),[S('interval',mul(v('interval'),2))]),S('interval',max(1,v('interval'))),
 IF(v('atHome'),[S('interval',1)]),C('regenProgress',div(v('dt'),v('interval'))),IF(ge(v('regenProgress'),1),[S('hp',min(v('maxhp'),add(v('hp'),1))),C('regenProgress',-1)])
 ],[S('regenProgress',0)])
]);

proc('更新镜头',[
 S('camX',clamp(v('px'),-480,480)),S('camY',clamp(v('py'),-420,420)),
 IF(v('atHome'),[S('camX',clamp(v('returnX'),-480,480)),S('camY',clamp(v('returnY'),-420,420))])
]);
proc('清理夜晚敌人',[
 each('i',35,[put('es',0),put('eready',0)]),S('enemies',0),S('spawnLeft',0),S('bloodActive',0)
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
 IF(and(e('e'),not(v('transition'))),[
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
 C('time',v('dt')),CALL('处理房屋'),IF(not(v('inputLocked')),[CALL('玩家输入与移动')]),CALL('更新镜头'),CALL('近战命中'),CALL('箭矢推进'),CALL('敌人行动与攻击'),
 IF(running(),[CALL('资源包拾取与过期'),CALL('死亡掉落与清理'),CALL('搜索结算'),CALL('食物药品回血'),CALL('自然刷怪'),C('remaining',mul(-1,v('dt'))),CALL('结算昼夜')])
]);
proc('更新显示',[
 S('h1',join('第',v('day'),'/',v('goal'),'天 ',v('phase'),' ',max(0,E('math','ceiling',v('remaining'))),'秒 击杀',v('kills'))),
 IF(and(v('blood'),eq(v('phase'),'白天')),[S('h1',join(v('h1'),' 今晚血月'))]),
 IF(activeBlood(),[S('h1',join(v('h1'),' 血月！'))]),
 S('h2',join('生命',div(round(mul(v('hp'),10)),10),'/',v('maxhp'),' 饱食',floor(v('hunger')),' ',L('weaponNames',v('weapon')),' 盾:')),
 IF(not(v('shield')),[S('h2',join(v('h2'),'未有'))],[
 IF(v('shieldUp'),[S('h2',join(v('h2'),'举起'))],[
 IF(gt(v('shieldReady'),v('time')),[S('h2',join(v('h2'),div(round(mul(sub(v('shieldReady'),v('time')),10)),10),'秒'))],[S('h2',join(v('h2'),'就绪'))])
 ])
 ]),
 S('h3',join('铁',v('iron'),' 腐肉',v('meat'),' 胡萝卜',v('carrot'),' 薯',v('potato'),' 药',v('medicine'))),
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
 IF(eq(v('state'),'升级中'),[S('h4',join('当前等级：攻击',v('atkLevel'),'/10 生命',v('hpLevel'),'/10 恢复',v('regenLevel'),'/6'))]),
 IF(eq(v('state'),'制作中'),[IF(le(v('noticeUntil'),v('time')),[S('h4',join('已拥有：盾',v('shield'),' 剑',v('sword'),' 斧',v('axe'),' 弓',v('bow'),'；B关闭'))])]),
 IF(eq(v('state'),'血月奖励中'),[S('h4','保证铁+2已到账；再选一项，然后每日升级。')]),
 IF(eq(v('state'),'待开始'),[S('h1',join('目标 ',v('goal'),' 天 · 预计 ',mul(v('goal'),2),' 分钟')),S('h2','不计暂停时间；本版不支持退出后续玩。'),S('h3',''),S('h4','点击开始或按1；按2返回。')]),
 IF(or(eq(v('state'),'胜利'),eq(v('state'),'失败')),[S('h1',join('完成',v('completed'),'/',v('goal'),'天 击杀',v('kills'),' 血月',v('bloodWins'))),S('h2',join('存活',floor(v('time')),'秒 攻击',v('atkLevel'),' 生命',v('hpLevel'),' 恢复',v('regenLevel'))),S('h4','按R或点击重新开始，返回目标选择。')])
]);
stage.comment('V1.2 原生积木游戏。绿色旗启动。单一管理器按有效时间串行结算；固定槽位注册表保存每个独立敌人/箭矢/资源包。渲染克隆复制所属槽位，不承担扣血与库存结算。避免广播竞争与重复掉落。源码：src/game.mjs；数值表在本舞台列表。');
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
  IF(running(),[CALL('模拟一步')]),CALL('更新显示'),CALL('保存按键'),BCAST('刷新画面',true),WAIT(0)
 ])
]);
export default stage;


