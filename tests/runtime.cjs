const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const VirtualMachine=require('scratch-vm');
const {ScratchStorage:Storage}=require('scratch-storage');
const ROOT=path.resolve(__dirname,'..');
const project=JSON.parse(fs.readFileSync(path.join(ROOT,'build/project.json'),'utf8'));
for(const t of project.targets){t.sounds=[];} // Logic tests use a renderer stub; browser tests use the real renderer.
const stageData=project.targets[0];
const procs=Object.values(stageData.blocks).filter(b=>b.opcode==='procedures_prototype').map(b=>b.mutation.proccode);
for(let i=0;i<procs.length;i++){const n=procs[i],hat='test_hat_'+i,call='test_call_'+i;stageData.blocks[hat]={opcode:'event_whenbroadcastreceived',next:call,parent:null,inputs:{},fields:{BROADCAST_OPTION:['test:'+n,'test_broadcast_'+i]},shadow:false,topLevel:true,x:0,y:0};stageData.blocks[call]={opcode:'procedures_call',next:null,parent:hat,inputs:{},fields:{},shadow:false,topLevel:false,mutation:{tagName:'mutation',children:[],proccode:n,argumentids:'[]',warp:'true'}};}
const vm=new VirtualMachine();vm.runtime.currentStepTime=1000/30;vm.attachStorage(new Storage()); let renderId=0; vm.attachRenderer(new Proxy({createDrawable:()=>++renderId,createSVGSkin:()=>++renderId,getSkinSize:()=>[1,1],getSkinRotationCenter:()=>[0,0],getFencedPositionOfDrawable:(id,xy)=>xy}, {get:(o,k)=>k in o?o[k]:(()=>{})}));
const results=[];let stage;
function numeric(v){return typeof v==='string' && v.trim()!=='' && Number.isFinite(Number(v))?Number(v):v;} function get(n){return numeric(stage.variables['var_'+n].value);}
function set(n,v){stage.variables['var_'+n].value=v;}
function list(n){return new Proxy(stage.variables['list_'+n].value,{get:(a,k)=>typeof k==='string' && /^[0-9]+$/.test(k)?numeric(a[k]):a[k]});}
function run(n){const threads=vm.runtime.startHats('event_whenbroadcastreceived',{BROADCAST_OPTION:'test:'+n},stage);assert(threads.length,'missing test entry '+n);for(let k=0;k<100&&threads.some(t=>vm.runtime.threads.includes(t));k++)vm.runtime._step();assert(threads.every(t=>!vm.runtime.threads.includes(t)),'procedure did not finish '+n);}
function reset(){run('重置本局');set('state','进行中');set('goal',10);set('dt',.1);for(const key of ['e','f','b','p','z','x','c','h','1','2','3','4','5','r'])set('edge_'+key,0);vm.postIOData('keyboard',{key:' ',isDown:false});}
function enemy(i,x,y,hp=12,type=1){for(const [n,val]of Object.entries({es:1,eid:i,ex:x,ey:y,ehp:hp,emax:hp,et:type,eready:0,ehit:0,edead:0}))list(n)[i-1]=val;set('enemies',get('enemies')+1);}
function test(name,fn){try{reset();fn();results.push({name,passed:true});console.log('PASS '+name);}catch(e){results.push({name,passed:false,error:e.stack});console.error('FAIL '+name+'\n'+e.stack);}}
(async()=>{
 const zip=await require('jszip').loadAsync(fs.readFileSync(path.join(ROOT,'Doomsday_Fanatics_100day_V1.2.sb3')));zip.file('project.json',JSON.stringify(project));await vm.loadProject(await zip.generateAsync({type:'nodebuffer'}));stage=vm.runtime.getTargetForStage();
 test('初始状态与固定槽位',()=>{assert.equal(get('hp'),20);assert.equal(get('hunger'),80);assert.equal(list('es').length,35);assert.equal(list('ps').length,60);assert.equal(list('as').length,20);});
 test('目标1天直接胜利且不升级',()=>{set('goal',1);set('phase','夜晚');set('remaining',0);run('结算昼夜');assert.equal(get('state'),'胜利');assert.equal(get('day'),1);assert.equal(list('choices').length,0);});
 test('目标9天不触发第10天惊变',()=>{set('goal',9);set('day',9);set('phase','夜晚');set('remaining',0);run('结算昼夜');assert.equal(get('state'),'胜利');assert.equal(get('day'),9);assert.equal(get('blood'),0);});
 test('第10夜血月通关正确计数',()=>{set('day',10);set('blood',1);set('bloodActive',1);set('phase','夜晚');set('remaining',0);run('结算昼夜');assert.equal(get('state'),'胜利');assert.equal(get('bloodWins'),1);assert.equal(get('bloodActive'),0);assert.equal(get('iron'),0);});
 test('致命伤优先于换天及药品回血',()=>{set('goal',1);set('phase','夜晚');set('remaining',.01);set('hp',1);set('medicine',1);set('edge_h',1);enemy(1,0,0);run('模拟一步');assert.equal(get('state'),'失败');assert.equal(get('hp'),0);assert.equal(get('medicine'),1);assert.equal(get('completed'),0);});
 test('生命升级顺序与数值',()=>{set('hp',10);set('chosen',2);run('应用成长');assert.equal(get('hp'),16.5);assert.equal(get('maxhp'),23);assert.equal(get('hpLevel'),1);});
 test('攻击及恢复升级有上限',()=>{set('chosen',1);for(let i=0;i<30;i++)run('应用成长');assert.equal(get('atkLevel'),10);set('chosen',3);for(let i=0;i<30;i++)run('应用成长');assert.equal(get('regenLevel'),6);});
 test('永久升级满级补给不重复',()=>{for(const [n,v]of Object.entries({atkLevel:10,hpLevel:10,regenLevel:6,heavy:1,pierce:1,riposte:1,scavenge:1,light:1}))set(n,v);run('生成升级候选');assert.equal(new Set(list('choices')).size,3);assert.deepEqual([...list('choices')].sort((a,b)=>a-b),[9,10,11]);});
 test('升级候选满足装备条件',()=>{for(let i=0;i<60;i++){run('生成升级候选');assert(!list('choices').includes(5));assert(!list('choices').includes(6));assert.equal(new Set(list('choices')).size,3);}});
 test('第9到10天惊变与血月预告',()=>{set('day',9);run('开始新一天');assert.equal(get('day'),10);assert.equal(get('blood'),true);assert(Math.abs(get('atkGrowth')-1.2)<1e-8);assert.equal(get('bloodActive'),0);});
 test('天亮移除残血敌人且第30天成长封顶',()=>{enemy(1,150,70,12);list('ehp')[0]=6;set('phase','夜晚');set('remaining',0);run('结算昼夜');assert(list('es').every(x=>x===0));assert.equal(get('enemies'),0);assert.equal(get('kills'),0);assert(list('ps').every(x=>x===0));set('day',30);run('重算成长');const g=get('growth'),a=get('atkGrowth');set('day',100);run('重算成长');assert.equal(get('growth'),g);assert.equal(get('atkGrowth'),a);});
 test('血月额外奖励与每日升级衔接',()=>{set('goal',30);set('day',10);set('blood',1);set('bloodActive',1);set('phase','夜晚');set('remaining',0);run('结算昼夜');assert.equal(get('state'),'血月奖励中');assert.equal(get('iron'),2);set('choice',2);run('处理界面');assert.equal(get('medicine'),3);assert.equal(get('state'),'升级中');assert.equal(get('iron'),2);});
 test('同次近战命中仅伤害一次',()=>{enemy(1,20,0,100);set('swingUntil',1);set('swingFace',1);set('swingDamage',4);set('swingKnock',0);set('swingRange',35);set('attackId',1);run('近战命中');run('近战命中');assert.equal(list('ehp')[0],96);});
 test('穿透箭按路径命中两个不同敌人',()=>{enemy(1,16,0,100);enemy(2,26,0,100);enemy(3,20,0,100);for(const [n,val]of Object.entries({as:1,ax:0,ay:0,adir:1,admg:4,atravel:0,ahit1:0,ahit2:0,acount:0,amax:2}))list(n)[0]=val;run('箭矢推进');assert.equal(list('ehp')[0],96);assert.equal(list('ehp')[2],96);assert.equal(list('ehp')[1],100);assert.equal(list('as')[0],0);});
 test('受伤无敌阻止同帧叠加',()=>{set('damage',2);run('玩家承受伤害');run('玩家承受伤害');assert.equal(get('hp'),18);});
 test('一次格挡与后续无敌',()=>{set('shield',1);set('shieldUp',1);set('shieldUntil',.8);set('riposte',1);set('damage',4);run('玩家承受伤害');run('玩家承受伤害');assert.equal(get('hp'),20);assert.equal(get('shieldUp'),0);assert.equal(get('shieldReady'),5);assert.equal(get('counterUntil'),3);});
 test('盾牌超时进入冷却',()=>{set('shield',1);set('shieldUp',1);set('shieldUntil',.8);set('time',.8);run('玩家输入与移动');assert.equal(get('shieldUp'),0);assert.equal(get('shieldReady'),5.8);});
 test('切换武器不重置攻击冷却',()=>{set('weapon',1);run('玩家发起攻击');assert.equal(get('attackReady'),.6);set('bow',1);vm.postIOData('keyboard',{key:'4',isDown:true});run('玩家输入与移动');vm.postIOData('keyboard',{key:'4',isDown:false});assert.equal(get('weapon'),4);assert.equal(get('attackReady'),.6);});
 test('制作库存原子扣除且永久装备不重复',()=>{set('state','制作中');set('iron',8);set('choice',1);run('制作装备');assert.equal(get('shield'),1);assert.equal(get('iron'),0);set('iron',8);run('制作装备');assert.equal(get('iron'),8);set('choice',3);set('iron',1);run('制作装备');assert.equal(get('iron'),1);assert.equal(get('axe'),0);});
 test('满血药品与满饱食食物不扣库存',()=>{set('hunger',100);set('dt',0);set('meat',1);set('medicine',1);set('edge_z',1);set('edge_h',1);run('食物药品回血');assert.equal(get('meat'),1);assert.equal(get('medicine'),1);});
 test('腐肉刷新不适且食物共享冷却',()=>{set('meat',3);set('carrot',1);set('edge_z',1);set('edge_x',1);run('食物药品回血');assert.equal(get('meat'),2);assert.equal(get('carrot'),1);assert.equal(get('sickUntil'),8);set('time',2);run('食物药品回血');assert.equal(get('sickUntil'),10);});
 test('回血最短间隔1秒且需要脱战',()=>{set('hp',4);set('regenLevel',6);set('hurtAt',-3);for(let i=0;i<11;i++)run('食物药品回血');assert.equal(get('hp'),5);set('hurtAt',0);set('hp',4);set('regenProgress',0);for(let i=0;i<20;i++)run('食物药品回血');assert.equal(get('hp'),4);});
 test('住宅工厂医院搜索与次数',()=>{set('search',2);set('progress',2.95);run('搜索结算');assert.equal(get('iron'),1);assert.equal(get('factoryLeft'),1);set('search',1);set('progress',2.95);set('scavenge',1);run('搜索结算');assert.equal(get('carrot'),1);assert.equal(get('potato'),2);});
 test('死亡与掉落只结算一次',()=>{enemy(1,100,50,1);set('i',1);set('damage',4);set('knock',0);run('敌人承受伤害');assert.equal(get('kills'),1);assert.equal(get('enemies'),0);run('死亡掉落与清理');run('死亡掉落与清理');assert.equal(list('ps').filter(x=>x===1).length,1);assert.equal(list('pmeat').reduce((a,b)=>a+b,0),1);assert.equal(list('pox')[0],100);assert.equal(list('poy')[0],50);});
 test('资源包满额合并不丢失保证掉落',()=>{for(let i=0;i<60;i++){list('ps')[i]=1;list('pox')[i]=i+100;list('poy')[i]=50;list('pmeat')[i]=1;list('pexp')[i]=45;list('pid')[i]=i+1;}enemy(1,110,50,1);set('i',1);set('damage',4);set('knock',0);run('敌人承受伤害');run('死亡掉落与清理');assert.equal(list('pmeat').reduce((a,b)=>a+b,0),61);assert.equal(list('pmeat')[10],2);});
 test('满额敌人不积压补刷与安全生成距离',()=>{set('phase','夜晚');set('enemies',35);set('spawnLeft',0);run('自然刷怪');assert.equal(get('enemies'),35);assert(get('spawnLeft')>0);set('enemies',0);set('spawnType',1);run('生成丧尸');assert.equal(get('enemies'),1);assert(Math.hypot(list('ex')[0]-get('px'),list('ey')[0]-get('py'))>=100);});
 test('重新开始清空世界与状态',()=>{set('iron',999);set('shield',1);set('time',100);list('es')[0]=1;list('ps')[0]=1;run('重置本局');assert.equal(get('iron'),0);assert.equal(get('shield'),0);assert.equal(get('time'),0);assert(list('es').every(x=>x===0));assert(list('ps').every(x=>x===0));});

 test('白天全部刷怪入口拒绝且搜索无丧尸',()=>{set('spawnType',3);for(let i=0;i<20;i++){set('spawnLeft',0);run('生成丧尸');run('自然刷怪');}assert.equal(get('enemies'),0);assert.equal(get('spawnLeft'),0);for(const place of [1,2,3]){set('search',place);set('progress',2.95);run('搜索结算');}assert.equal(get('enemies'),0);});
 test('世界边界与镜头限位',()=>{set('px',700);set('py',500);vm.postIOData('keyboard',{key:'d',isDown:true});run('玩家输入与移动');vm.postIOData('keyboard',{key:'d',isDown:false});assert.equal(get('px'),704);run('更新镜头');assert.equal(get('camX'),480);assert.equal(get('camY'),420);});
 test('门口E即时免伤、转场和按住不重复',()=>{set('hp',10);set('edge_e',1);run('处理房屋');assert.equal(get('atHome'),1);assert.equal(get('transition'),1);set('damage',999);run('玩家承受伤害');assert.equal(get('hp'),10);set('edge_e',0);for(let i=0;i<5;i++)run('处理房屋');assert.equal(get('transition'),0);assert.equal(get('sceneIn'),1);assert.equal(get('py'),-75);for(let i=0;i<5;i++)run('处理房屋');assert.equal(get('atHome'),1);set('edge_e',1);run('处理房屋');set('edge_e',0);for(let i=0;i<5;i++)run('处理房屋');assert.equal(get('atHome'),0);assert.equal(get('sceneIn'),0);assert.equal(get('px'),0);assert.equal(get('py'),0);assert.equal(get('invuln'),0);});
 test('屋内饥饿不适刚受伤仍每秒回血且满血截断',()=>{set('atHome',1);set('hp',10);set('hunger',0);set('sickUntil',100);set('hurtAt',0);set('regenLevel',6);for(let i=0;i<11;i++)run('食物药品回血');assert.equal(get('hp'),11);set('hp',19.5);for(let i=0;i<10;i++)run('食物药品回血');assert.equal(get('hp'),20);});
 test('屋内外隔离但屋外掉落继续过期',()=>{set('atHome',1);set('sceneIn',1);set('hp',10);enemy(1,0,0);run('敌人行动与攻击');assert.equal(get('hp'),10);assert(Math.hypot(list('ex')[0],list('ey')[0])>=49.99);list('ps')[0]=1;list('pox')[0]=0;list('poy')[0]=0;list('pmeat')[0]=2;list('pexp')[0]=1;run('资源包拾取与过期');assert.equal(get('meat'),0);set('time',2);run('资源包拾取与过期');assert.equal(list('ps')[0],0);});
 test('箭矢离开镜头继续飞行',()=>{for(const [n,val]of Object.entries({as:1,ax:300,ay:0,adir:1,admg:4,atravel:0,ahit1:0,ahit2:0,acount:0,amax:1}))list(n)[0]=val;run('箭矢推进');assert.equal(list('as')[0],1);assert.equal(list('ax')[0],328);});
 test('血月入夜开启并在家正常通关清除',()=>{set('day',10);set('blood',1);set('remaining',0);set('atHome',1);run('结算昼夜');assert.equal(get('bloodActive'),1);assert.equal(get('phase'),'夜晚');assert.equal(get('enemies'),1);set('remaining',0);run('结算昼夜');assert.equal(get('state'),'胜利');assert.equal(get('bloodActive'),0);assert.equal(get('enemies'),0);});
 test('血月死亡清除视觉状态',()=>{set('bloodActive',1);set('hp',1);set('damage',2);run('玩家承受伤害');assert.equal(get('state'),'失败');assert.equal(get('bloodActive'),0);});
 test('屋外远端搜索与家门不串触发',()=>{set('px',650);set('py',430);vm.postIOData('keyboard',{key:'e',isDown:true});set('edge_e',1);run('处理房屋');run('玩家输入与移动');vm.postIOData('keyboard',{key:'e',isDown:false});assert.equal(get('search'),2);assert.equal(get('atHome'),0);});


 test('进门和致命敌人攻击同一步时屋内保护优先',()=>{set('phase','夜晚');set('hp',1);set('edge_e',1);enemy(1,0,0);run('模拟一步');assert.equal(get('state'),'进行中');assert.equal(get('hp'),1);assert.equal(get('atHome'),1);});
 test('出门后恢复伤害且转场中不能吃药',()=>{set('inputLocked',1);set('hp',10);set('medicine',1);set('edge_h',1);run('食物药品回血');assert.equal(get('medicine'),1);set('inputLocked',0);set('damage',2);run('玩家承受伤害');assert.equal(get('hp'),8);});

 test('十日全计时稳定性（测试无敌，不代表平衡验收）',()=>{
 set('invuln',99999);set('goal',10);set('dt',.1);
 vm.postIOData('keyboard',{key:' ',isDown:true});
 let frames=0,upgrades=0,maxEnemies=0;
 while(get('state')!=='胜利' && frames<12500){
  if(get('state')==='升级中'){set('choice',1);run('处理界面');set('invuln',99999);upgrades++;}
  if(get('state')==='进行中'){run('模拟一步');frames++;maxEnemies=Math.max(maxEnemies,get('enemies'));}
  else if(get('state')!=='升级中'&&get('state')!=='胜利')throw Error('unexpected state '+get('state'));
  assert(get('enemies')<=35);assert(list('ps').filter(x=>x===1).length<=60);
 }
 vm.postIOData('keyboard',{key:' ',isDown:false});
 assert.equal(get('state'),'胜利');assert.equal(get('completed'),10);assert.equal(upgrades,9);assert.equal(get('bloodWins'),1);assert(get('time')>=1199&&get('time')<1203);
 fs.writeFileSync(path.join(ROOT,'build/ten-day-results.json'),JSON.stringify({mode:'test-only invulnerability; ordinary clocks, spawning, attacks, upgrades and blood moon',simulatedSeconds:get('time'),frames,upgrades,kills:get('kills'),maxEnemies,completed:get('completed'),bloodWins:get('bloodWins')},null,2));
 });

 fs.writeFileSync(path.join(ROOT,'build/test-results.json'),JSON.stringify({runtime:JSON.parse(fs.readFileSync(path.join(ROOT,'node_modules/scratch-vm/package.json'),'utf8')).version,tests:results.length,passed:results.filter(r=>r.passed).length,results},null,2));
 vm.stopAll();vm.quit();process.exit(results.some(r=>!r.passed)?1:0);
})().catch(e=>{console.error(e);process.exit(1)});







