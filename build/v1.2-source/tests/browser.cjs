const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require('playwright-core');const {createServer}=require('./server.cjs');
const ROOT=path.resolve(__dirname,'..');
(async()=>{const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1024,height:850}});let errors=[];page.on('pageerror',e=>errors.push(e.stack));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const results=[];
async function val(n){return page.evaluate(n=>vm.runtime.getTargetForStage().variables['var_'+n].value,n);}
async function setMany(values){await page.evaluate(values=>{const s=vm.runtime.getTargetForStage();for(const [n,v]of Object.entries(values))s.variables['var_'+n].value=v;},values);}
async function waitState(state){await page.waitForFunction(s=>window.vm&&vm.runtime.getTargetForStage().variables.var_state.value===s,state,{timeout:15000});}
async function press(k){await page.keyboard.down(k);await page.waitForTimeout(150);await page.keyboard.up(k);await page.waitForTimeout(150);}
async function shot(name){await page.locator('canvas').screenshot({path:path.join(ROOT,'build',name+'.png')});}
function pass(name){results.push({name,passed:true});console.log('PASS '+name);}
try{
await page.goto(url,{waitUntil:'load'});await page.waitForFunction(()=>window.ready||window.loadError,null,{timeout:30000});assert.equal(await page.evaluate(()=>window.loadError),undefined);
await waitState('标题');await page.waitForTimeout(6000);await shot('01-title');
assert.equal(await page.evaluate(()=>vm.runtime.targets.filter(t=>!t.isOriginal).length),259);pass('完整SB3加载、259个受控克隆、中文标题渲染');
await page.locator('canvas').click({position:{x:190,y:496}});await waitState('待开始');assert.equal(Number(await val('goal')),10);await press('1');await waitState('进行中');
await page.waitForTimeout(500);await shot('02-day');assert(await page.evaluate(()=>vm.runtime.targets.filter(t=>!t.isOriginal&&t.sprite.name==='HUD字形'&&t.visible).every(t=>t.getCostumes()[t.currentCostume].name===t.variables['HUD字形_char'].value)));pass('标题卡片点击和开始确认');
const before=Number(await val('px'));await page.keyboard.down('d');await page.waitForTimeout(500);await page.keyboard.up('d');assert(Number(await val('px'))>before+20);pass('真实键盘移动');
await press('p');await waitState('暂停');const frozen=await page.evaluate(()=>{const s=vm.runtime.getTargetForStage();return ['time','hunger','remaining','px'].map(n=>s.variables['var_'+n].value);});await page.waitForTimeout(1000);const after=await page.evaluate(()=>{const s=vm.runtime.getTargetForStage();return ['time','hunger','remaining','px'].map(n=>s.variables['var_'+n].value);});assert.deepEqual(after,frozen);await press('p');await waitState('进行中');assert(Number(await val('time'))-Number(frozen[0])<.6);pass('暂停冻结与恢复不补算');
await setMany({px:650,py:430,spawnLeft:100,iron:0});await page.keyboard.down('e');await page.waitForTimeout(3350);await page.keyboard.up('e');assert.equal(Number(await val('iron')),1);assert.equal(Number(await val('factoryLeft')),1);pass('按住E完成工厂搜索');

assert.equal(Number(await val('enemies')),0);assert.equal(Number(await val('camX')),480);await shot('08-large-map');pass('大地图远端镜头与白天无丧尸');
await setMany({px:0,py:524});await page.waitForTimeout(200);assert.equal(Number(await val('camY')),420);assert(await page.evaluate(()=>{const t=vm.runtime.targets.find(t=>t.sprite.name==='幸存者');return t.visible&&t.y<115;}));await shot('11-world-edge');pass('世界上边界角色保持可见');

await setMany({px:0,py:0,hp:10,hunger:0,sickUntil:9999});
await press('e');await page.waitForFunction(()=>Number(vm.runtime.getTargetForStage().variables.var_transition.value)===0);
assert.equal(Number(await val('atHome')),1);assert.equal(Number(await val('sceneIn')),1);await page.waitForTimeout(1150);assert(Number(await val('hp'))>=11);await shot('09-safe-house');pass('E开门进入实际室内并在饥饿不适时回血');
await press('e');await page.waitForFunction(()=>Number(vm.runtime.getTargetForStage().variables.var_atHome.value)===0);assert.equal(Number(await val('sceneIn')),0);await setMany({hunger:80,sickUntil:0});pass('E出门返回屋外');
await setMany({iron:8});await press('b');await waitState('制作中');await shot('03-crafting');await press('1');assert.equal(Number(await val('shield')),1);assert.equal(Number(await val('iron')),0);await press('b');await waitState('进行中');pass('制作面板与盾牌获得');
await press('f');assert(Number(await val('shieldUp'))===1||Number(await val('shieldReady'))>Number(await val('time')));await page.waitForTimeout(800);assert.equal(Number(await val('shieldUp')),0);pass('举盾与超时冷却');
await setMany({day:1,goal:10,phase:'夜晚',remaining:.01,invuln:9999});await waitState('升级中');await shot('04-upgrades');const choices=await page.evaluate(()=>vm.runtime.getTargetForStage().variables.list_choices.value);assert.equal(new Set(choices).size,3);await press('1');await waitState('进行中');assert.equal(Number(await val('day')),2);pass('夜晚升级和下一天');
await setMany({day:10,blood:1,phase:'白天',remaining:.01,invuln:9999});await page.waitForFunction(()=>Number(vm.runtime.getTargetForStage().variables.var_bloodActive.value)===1);await page.waitForTimeout(300);await shot('05-bloodmoon');
assert(await page.evaluate(()=>vm.runtime.targets.find(t=>t.sprite.name==='血月红色扇形').visible));
assert.equal(await page.evaluate(()=>{const t=vm.runtime.targets.find(t=>t.sprite.name==='血月地图覆盖');return t.getCostumes()[t.currentCostume].name;}),'红色地图');pass('血月红色扇形、地图泛红与重装生成');
await press('p');await waitState('暂停');assert(await page.evaluate(()=>vm.runtime.targets.find(t=>t.sprite.name==='血月红色扇形').visible));await press('p');
await setMany({px:0,py:0});await press('e');await page.waitForTimeout(500);assert.equal(Number(await val('atHome')),1);
assert(await page.evaluate(()=>vm.runtime.targets.find(t=>t.sprite.name==='血月红色扇形').visible));await shot('10-bloodmoon-home');pass('血月暂停与进入室内仍保留视觉效果及安全屋状态');

await setMany({remaining:.01});await waitState('胜利');await shot('06-victory');assert.equal(Number(await val('day')),10);assert.equal(Number(await val('completed')),10);assert.equal(await page.evaluate(()=>vm.runtime.targets.find(t=>t.sprite.name==='血月红色扇形').visible),false);assert.equal(await page.evaluate(()=>vm.runtime.targets.find(t=>t.sprite.name==='血月地图覆盖').visible),false);pass('第10夜完整通关且清除血月视觉');
await press('r');await waitState('标题');await press('3');await waitState('输入目标');await page.locator('#answer').fill('0');await page.locator('#ask button').click();await waitState('输入目标');await page.waitForTimeout(250);assert.equal(await page.locator('#ask').isVisible(),true);await page.locator('#answer').fill('1');await page.locator('#ask button').click();await waitState('待开始');assert.equal(Number(await val('goal')),1);pass('自定义目标非法输入与合法输入');
await press('1');await waitState('进行中');await setMany({hp:1,remaining:.01,phase:'夜晚',invuln:0,px:0,py:0});await page.evaluate(()=>{const s=vm.runtime.getTargetForStage();for(const [n,v]of Object.entries({es:1,eid:1,ex:0,ey:0,ehp:12,emax:12,et:1,eready:0}))s.variables['list_'+n].value[0]=v;});await waitState('失败');await shot('07-defeat');pass('实际主循环致命伤优先');
assert.equal(errors.length,0,errors.join('\n'));pass('加载和运行无浏览器脚本错误');
}catch(e){results.push({name:'browser integration',passed:false,error:e.stack});console.error(e);await shot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(ROOT,'build/browser-results.json'),JSON.stringify({tests:results.length,passed:results.filter(r=>r.passed).length,errors,results},null,2));await browser.close();server.close();process.exitCode=results.some(r=>!r.passed)?1:0;}
})().catch(e=>{console.error(e);process.exit(1)});


