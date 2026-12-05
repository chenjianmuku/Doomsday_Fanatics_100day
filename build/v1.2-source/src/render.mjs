import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {ROOT,Target,assets,V,L,E,S,C,IF,REP,CALL,BCAST,RAW,GO,SHOW,HIDE,COST,each,add,sub,mul,div,mod,eq,gt,lt,ge,le,and,or,not,floor,round,max,min,join} from './compiler.mjs';
import {stage} from './game.mjs';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const svg=(w,h,b)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+b+'</svg>';
const rect=(x,y,w,h,fill,rx=0,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" rx="'+rx+'" '+extra+'/>';
const text=(s,x,y,size=12,color='#e6eee8',extra='')=>'<text x="'+x+'" y="'+y+'" font-family="Microsoft YaHei, Noto Sans CJK SC, sans-serif" font-size="'+size+'" fill="'+color+'" '+extra+'>'+esc(s)+'</text>';
const circle=(x,y,r,fill,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+extra+'/>';
const line=(x,y,x2,y2,color,width=1)=>'<path d="M'+x+' '+y+'L'+x2+' '+y2+'" stroke="'+color+'" stroke-width="'+width+'"/>';
const drawBuilding=(x,y,color,label,icon)=>rect(x-40,y-28,80,57,color,7)+rect(x-36,y-24,72,8,'#ffffff',2,'opacity=".1"')+rect(x-25,y-10,15,17,'#142221',2)+rect(x+10,y-10,15,17,'#142221',2)+circle(x,y,23,'none','stroke="#cfb879" stroke-width="1.5" stroke-dasharray="4 4"')+text(icon,x,y+5,16,'#e8cb85','text-anchor="middle"')+text(label,x,y-34,11,'#e1ddc4','text-anchor="middle"');

stage.costume('世界底色',svg(480,360,rect(0,0,480,360,'#172421')),480,360);
const targets=[stage];
function target(name,layer){const t=new Target(name);t.data.layerOrder=layer;targets.push(t);return t;}
const worldVisible=()=>not(or(eq(V('state'),'标题'),eq(V('state'),'输入目标'),eq(V('state'),'待开始')));
const outside=()=>and(worldVisible(),not(V('sceneIn')));
const bloodVisual=()=>and(worldVisible(),V('bloodActive'),eq(V('phase'),'夜晚'),not(or(eq(V('state'),'胜利'),eq(V('state'),'失败'))));
const screenX=x=>sub(x,V('camX')),screenY=y=>sub(y,V('camY'));
const onScreen=(x,y)=>and(le(E('math','abs',screenX(x)),252),le(E('math','abs',screenY(y)),196));
let map=rect(0,0,1440,1080,'#293e32');
for(let i=0;i<420;i++)map+=rect(15+(i*137)%1410,12+(i*83)%1050,3+i%4,2,'#43563a',1);
map+=rect(692,20,56,1040,'#55594b')+rect(18,508,1404,60,'#55594b');
map+='<path d="M70 110L720 540L1370 110M720 540L1370 990" fill="none" stroke="#55594b" stroke-width="44"/>';
map+='<path d="M70 110L720 540L1370 110M720 540L1370 990" fill="none" stroke="#b0a47c" stroke-width="2" stroke-dasharray="12 18"/>';
for(const [x,y,label,icon,color]of [[70,110,'住宅搜索点','E','#61704c'],[1370,110,'工厂 · 铁','E','#786545'],[1370,990,'医院 · 药品','+','#4b7471']])map+=drawBuilding(x,y,color,label,icon);
map+=rect(670,440,100,75,'#81694d',5)+rect(662,430,116,20,'#455f60',4)+rect(681,460,20,24,'#a9c9aa',2)+rect(739,460,20,24,'#a9c9aa',2)+rect(708,492,24,26,'#243a31',2)+text('自己的房子',720,446,15,'#f0d395','text-anchor="middle"')+circle(720,540,24,'none','stroke="#e7c987" stroke-width="2" stroke-dasharray="4 4"')+text('E',720,545,15,'#f0d395','text-anchor="middle"');
for(const [x,y,label]of [[430,350,'住宅 ↖'],[1030,350,'工厂 ↗'],[1030,740,'医院 ↘'],[350,800,'南部荒地'],[230,540,'西街'],[720,230,'北街']])map+=rect(x-37,y-18,74,24,'#172e29',3)+text(label,x,y-2,12,'#d7c99b','text-anchor="middle"');
map+=rect(7,7,1426,1066,'none',4,'stroke="#788b69" stroke-width="14"');
for(let row=0;row<3;row++)for(let col=0;col<3;col++){
 const t=target('世界地图'+row+col,10+row*3+col),wx=-480+col*480,wy=360-row*360;
 t.costume('街区分块',svg(480,360,'<g transform="translate('+(-col*480)+' '+(-row*360)+')">'+map+'</g>'),480,360);
 t.on('刷新画面',[IF(and(outside(),lt(E('math','abs',screenX(wx)),480),lt(E('math','abs',screenY(wy)),360)),[SHOW(),GO(screenX(wx),screenY(wy))],[HIDE()])]);
}
const room=target('家中室内',25);
let inside=rect(0,0,480,360,'#1b2b28')+rect(18,57,444,252,'#a98c61',5)+rect(27,68,426,225,'#6f654b',3);
for(let y=70;y<295;y+=18)inside+=line(28,y,452,y,'#8a7956');
inside+=rect(46,81,84,119,'#443e35',5)+rect(51,90,74,35,'#e1d7b6',5)+rect(51,126,74,65,'#738e78',3)+text('休息区',88,221,12,'#f1e4bd','text-anchor="middle"');
inside+=rect(327,88,99,45,'#a18352',4)+rect(336,95,30,24,'#bccdb0',2)+rect(373,97,43,15,'#776146',2)+text('工作台 · B',377,154,12,'#e8d9b2','text-anchor="middle"');
inside+=rect(178,82,111,22,'#293d35',3)+text('家中安全',233,98,14,'#e9d394','text-anchor="middle"')+rect(205,210,70,42,'#9b694b',4)+rect(225,267,30,32,'#1d302a',2)+text('出口 · E',240,264,12,'#f2d595','text-anchor="middle"');
room.costume('室内',svg(480,360,inside),480,360);
room.on('刷新画面',[IF(and(worldVisible(),V('sceneIn')),[SHOW(),GO(0,0)],[HIDE()])]);
const door=target('开门动作',30);
door.costume('门开启',svg(30,32,'<path d="M2 2L23 8V30L2 27Z" fill="#b59760" stroke="#e0c78d" stroke-width="2"/>'+circle(18,19,2,'#253b30')),30,32);
door.on('刷新画面',[IF(and(worldVisible(),V('transition')),[SHOW(),IF(V('sceneIn'),[GO(0,-100)],[GO(screenX(0),screenY(28))])],[HIDE()])]);
const tint=target('血月地图覆盖',40);tint.costume('红色地图',svg(480,360,rect(0,0,480,360,'#e52a35',0,'opacity=".25"')),480,360);
tint.costume('夜色',svg(480,360,rect(0,0,480,360,'#081026',0,'opacity=".36"')),480,360);
tint.on('刷新画面',[IF(bloodVisual(),[SHOW(),GO(0,0),COST('红色地图')],[IF(and(worldVisible(),not(V('sceneIn')),eq(V('phase'),'夜晚'),not(or(eq(V('state'),'胜利'),eq(V('state'),'失败')))),[SHOW(),GO(0,0),COST('夜色')],[HIDE()])])]);
const bars=target('状态栏底板',240);bars.costume('状态栏',svg(480,360,rect(0,0,480,53,'#101a1b')+rect(0,317,480,43,'#101a1b')+line(14,53,466,53,'#728775')+line(14,317,466,317,'#728775')),480,360);
bars.on('刷新画面',[SHOW(),GO(0,0)]);
const fan=target('血月红色扇形',250);
fan.costume('红色扇形',svg(60,80,'<path d="M60 0L0 0A60 60 0 0 0 60 60Z" fill="#d93743"/>'+text('血月',33,75,13,'#ff928b','text-anchor="middle"')),60,80);
fan.on('刷新画面',[IF(bloodVisual(),[SHOW(),GO(210,140)],[HIDE()])]);
const fade=target('房屋淡出淡入',260);fade.costume('转场',svg(480,360,rect(0,0,480,360,'#0a1718')),480,360);
fade.on('刷新画面',[IF(and(worldVisible(),V('transition')),[SHOW(),GO(0,0),RAW('looks_seteffectto',{VALUE:mul(E('math','abs',sub(V('transitionLeft'),0.2)),500)},{EFFECT:'ghost'})],[HIDE()])]);

const player=target('幸存者',150);
const original=JSON.parse(fs.readFileSync(path.join(ROOT,'reference-assets/project.json'),'utf8').replace(/^\uFEFF/,''));
const oc=original.targets[1].costumes[0],src=fs.readFileSync(path.join(ROOT,'reference-assets',oc.md5ext),'utf8');
player.costume('原项目幸存者',src,114.04924,179.06731,oc.rotationCenterX,oc.rotationCenterY);
player.data.size=20;player.data.rotationStyle='left-right';
player.on('刷新画面',[IF(worldVisible(),[SHOW(),IF(V('sceneIn'),[GO(V('px'),V('py'))],[GO(screenX(V('px')),screenY(V('py')))]),RAW('motion_pointindirection',{DIRECTION:mul(V('face'),90)}),RAW('looks_seteffectto',{VALUE:0},{EFFECT:'ghost'}),IF(and(gt(V('invuln'),V('time')),eq(mod(floor(mul(V('time'),12)),2),0)),[RAW('looks_seteffectto',{VALUE:55},{EFFECT:'ghost'})])],[HIDE()])]);

function pool(name,count,layer,body,costumes){
 const t=target(name,layer);t.localVar('slot','所属槽位');t.localVar('clone','是克隆');t.localVar('health','独立生命快照');t.localVar('oldChar','上次字形'); for(const n of ['row','col','lineText','char','hy'])t.localVar(n,n);
 for(const [n,s,w,h,cx,cy] of costumes)t.costume(n,s,w,h,cx??w/2,cy??h/2);
 t.proc('建立显示对象池',[HIDE(),S('clone',0),S('slot',0),REP(count,[C('slot',1),RAW('control_create_clone_of',{CLONE_OPTION:'_myself_'})])]);t.on('创建显示克隆',[CALL('建立显示对象池')]);
 t.hat('control_start_as_clone',[S('clone',1)]);
 t.on('刷新画面',[IF(V('clone'),body,[HIDE()])]);
 return t;
}
function zombie(color,runner=false,armored=false){
 return svg(32,38,circle(16,34,12,'#081714','opacity=".35"')+rect(7,29,7,8,'#1a2027',1)+rect(19,29,7,8,'#1a2027',1)+rect(7,15,20,17,armored?'#5c6c77':runner?'#984a43':'#655b49',3)+rect(2,16,6,13,color,2)+rect(25,16,5,13,color,2)+rect(7,2,19,16,color,4)+rect(9,1,16,5,'#263a31',1)+rect(10,9,4,3,'#efc487')+rect(21,9,4,3,'#efc487')+line(15,15,22,15,'#352b24',2)+(armored?rect(10,17,14,12,'#91a1a7',2)+line(17,17,17,29,'#59656c',2):'')+(runner?line(10,23,23,18,'#dcb865',2):''));
}
pool('丧尸克隆',35,100,[
 IF(and(outside(),onScreen(L('ex',V('slot')),L('ey',V('slot'))),gt(L('es',V('slot')),0)),[
 SHOW(),GO(screenX(L('ex',V('slot'))),screenY(L('ey',V('slot')))),S('health',L('ehp',V('slot'))),COST(L('et',V('slot'))),
 RAW('looks_seteffectto',{VALUE:0},{EFFECT:'ghost'}),
 IF(gt(L('es',V('slot')),1),[RAW('looks_seteffectto',{VALUE:70},{EFFECT:'ghost'})])
 ],[HIDE()])
],[['普通',zombie('#849964'),32,38],['奔跑',zombie('#b19a6c',true),32,38],['重装',zombie('#739080',false,true),32,38]]);

pool('资源包克隆',60,90,[
 IF(and(outside(),onScreen(L('pox',V('slot')),L('poy',V('slot'))),eq(L('ps',V('slot')),1)),[
 GO(screenX(L('pox',V('slot'))),screenY(L('poy',V('slot')))),SHOW(),
 IF(and(lt(sub(L('pexp',V('slot')),V('time')),5),eq(mod(floor(mul(V('time'),6)),2),0)),[HIDE()])
 ],[HIDE()])
],[['资源包',svg(16,17,circle(8,14,7,'#0d211b','opacity=".4"')+rect(2,3,12,12,'#c4a169',3)+rect(6,1,4,4,'#e7cc8d',1)+line(8,5,8,13,'#4c523b',2)),16,17]]);

pool('箭矢克隆',20,155,[
 IF(and(outside(),onScreen(L('ax',V('slot')),L('ay',V('slot'))),eq(L('as',V('slot')),1)),[SHOW(),GO(screenX(L('ax',V('slot'))),screenY(L('ay',V('slot')))),RAW('motion_pointindirection',{DIRECTION:mul(L('adir',V('slot')),90)})],[HIDE()])
],[['普通箭',svg(24,8,line(1,4,20,4,'#e6d3a5',2)+'<path d="M17 0L24 4L17 8Z" fill="#d4e1da"/>'+line(2,1,6,4,'#bf935f',2)+line(2,7,6,4,'#bf935f',2)),24,8]]).data.rotationStyle='left-right';

const shield=target('盾牌与格挡',160);
shield.costume('举盾',svg(36,42,'<path d="M7 5L28 3L31 23Q28 34 17 40Q5 33 4 22Z" fill="#63828b" stroke="#cfdfcf" stroke-width="2"/>'+line(17,6,18,35,'#b4c3ae',3)),36,42);
shield.on('刷新画面',[IF(and(outside(),V('shieldUp')),[SHOW(),GO(screenX(add(V('px'),mul(V('face'),17))),screenY(V('py')))],[HIDE()])]);
const slash=target('武器挥击',158);slash.data.rotationStyle='left-right';
for(const [name,len,color]of [['菜刀',35,'#d8e7dc'],['剑',50,'#e4f0d8'],['斧',45,'#d9b16e']])slash.costume(name,svg(110,64,'<path d="M8 57 Q'+(len+38)+' 31 '+(len+10)+' 5 Q'+(len+14)+' 35 8 57" fill="'+color+'" opacity=".72"/>'+line(8,36,len+12,24,'#eef5da',3)),110,64,0,32);
slash.on('刷新画面',[IF(and(outside(),gt(V('swingUntil'),V('time'))),[SHOW(),IF(V('sceneIn'),[GO(V('px'),V('py'))],[GO(screenX(V('px')),screenY(V('py')))]),RAW('motion_pointindirection',{DIRECTION:mul(V('swingFace'),90)}),COST(min(V('weapon'),3))],[HIDE()])]);

const panel=target('流程面板',300);
function panelSvg(title,subtitle,lines=[],tag='FIELD GUIDE / 末日档案'){
 let b=rect(0,0,480,360,'#091416',0,'opacity=".9"')+rect(16,61,448,254,'#17292a',12,'stroke="#52635c" stroke-width="1"')+rect(16,61,448,5,'#d4ad63',2)+text(tag,34,86,9,'#c6ac77')+text(title,32,118,27,'#f1e9ce','font-weight="bold"')+text(subtitle,34,140,10,'#a9bbb2');
 lines.forEach((s,i)=>{b+=text(s,34,161+i*15,10,'#c9d3c8');});return svg(480,360,b);
}
panel.costume('标题',panelSvg('末日狂徒','DOOMSDAY FANATICS · SURVIVE THE BLOOD MOON',[
'白天无丧尸，探索大地图；回家安全休息，屋内自动回血。',
'WASD移动 / 空格攻击 / E进出与搜索 / F盾 / B制作',
'Z/X/C进食 · H治疗 · 1～4换武器 · 每天选择一种成长'
],'NATIVE SCRATCH GAME / V1.2'),480,360);
panel.costume('待开始',panelSvg('准备出发','先活过十个日夜，再挑战更长的生存。',[
'每个昼夜共2分钟，菜单与暂停不计入游戏时间。',
'白天搜索：靠近标记按住E 3秒；移动或受伤会中断。',
'本版没有跨会话存档。30～100天为扩展试调模式。'
]),480,360);
panel.costume('输入目标',panelSvg('选择你的生存目标','在下方输入 1～100 的整数。',[
'10天约20分钟，30天约60分钟，100天约200分钟。',
'建议先体验10天流程。本版不支持退出后继续。'
]),480,360);
panel.costume('暂停',panelSvg('暂时喘息','世界已暂停：计时、敌人、饱食和冷却全部冻结。',[
'P继续游戏。普通暂停不会额外提供无敌或回血。',
'白天靠近搜索点按住E；库存充足时按B制作。',
'食物Z/X/C，药品H；举盾F需要松开后再次按下。'
]),480,360);
panel.costume('升级中',panelSvg('天亮了 · 选择成长','按1/2/3，或点击一张卡片。永久成长有等级上限。',[
'一次选择改变下一夜的打法；未选择前世界保持暂停。'
],'DAILY UPGRADE / 三选一'),480,360);
panel.costume('血月奖励中',panelSvg('血月已过 · 领取补给','铁+2已到账；下面额外三选一，之后照常每日升级。',[
'盾牌改良只有在已拥有且尚未改良时提供。'
],'BLOOD MOON CLEARED / 奖励'),480,360);
panel.costume('制作中',panelSvg('工作台','按1～5制作，或点击配方；按B关闭。永久装备不可重复制作。',[
'1 盾牌·铁8     2 剑·铁4     3 斧·铁5',
'4 弓·铁3       5 医疗兑换·铁2 → 药品1',
'看上方库存与下方提示；库存不足不会扣除材料。'
]),480,360);
panel.costume('胜利',panelSvg('活下来了','你完成了自己选择的全部日夜。',[
'没有多余的升级，没有下一日的惊变。',
'再次挑战时，试试另一种武器与成长组合。',
'本局成长与生存统计显示在上方。'
],'EXTRACTION COMPLETE / 生存成功'),480,360);
panel.costume('失败',panelSvg('这次旅程结束了','记住最后一次失误，下次就能走得更远。',[
'低饱食会抑制回血；腐肉是应急补给。',
'血月前储备药品，利用击退与短时举盾脱困。',
'本局成长与生存统计显示在上方。'
],'SIGNAL LOST / 生存失败'),480,360);
panel.on('刷新画面',[IF(eq(V('state'),'进行中'),[HIDE()],[SHOW(),GO(0,0),COST(V('state'))])]);

export const optionText={
1:['攻击强化','基础伤害 +10%','按等级加算 · 上限10'],
2:['生命强化','生命上限 +3','再回复已损生命的50%'],
3:['恢复强化','基础回血间隔 -0.5秒','上限6 · 最短1秒'],
4:['重击','近战伤害/击退增强','伤害×1.3 间隔×1.2'],
5:['穿透箭','一箭最多命中2个目标','需要弓 · 同目标不重伤'],
6:['反击','格挡后3秒内','下一次攻击伤害×1.5'],
7:['拾荒','搜索额外资源 +1','住宅薯 / 工厂铁 / 医院药'],
8:['轻装','移动速度 +15','代价：生命上限 -3'],
9:['铁补给','立即获得铁 +2','可用于制作或医疗兑换'],
10:['食物补给','胡萝卜 +2 / 马铃薯 +2','可靠的生存补给'],
11:['药品补给','立即获得药品 +2','H使用，每次恢复8生命']
};
function cardSvg(title,line1,line2,badge,color='#ddba79',w=136,h=107){
 return svg(w,h,rect(0,0,w,h,'#213638',8,'stroke="#58716b" stroke-width="1"')+rect(10,10,21,19,color,4)+text(badge,20,24,12,'#152324','text-anchor="middle" font-weight="bold"')+text(title,11,51,15,'#f4e4bc','font-weight="bold"')+text(line1,11,74,9,'#d2ded4')+text(line2,11,91,8,'#a8bdb3'));
}
for(let n=1;n<=3;n++){
 const t=target('选择卡片'+n,310+n);t.data.x=(n-2)*145;t.data.y=-68;
 for(const [id,lines]of Object.entries(optionText))t.costume('u'+id,cardSvg(...lines,n),136,107);
 const titles=[['10天生存','约20分钟 · 推荐','完成第10夜即可获胜'],['30天生存','约60分钟 · 扩展试调','没有退出后续玩功能'],['自定义天数','输入1～100整数','短局验证后再挑战长局']];
 t.costume('标题',cardSvg(...titles[n-1],n),136,107);
 const basic=n===1?['开始行动','进入白天，开始搜索','按1开始']:['返回选择','重新设定目标天数','按2返回'];
 t.costume('待开始',cardSvg(...basic,n),136,107);
 t.costume('暂停',cardSvg('继续生存','恢复游戏','按1或P继续',1),136,107);
 t.costume('结束',cardSvg('重新开始','返回生存目标选择','按1或R重新开始',1),136,107);
 const b=[['盾牌改良','冷却从5秒降到4秒','未拥有/已改良时改为铁+2'],['医疗补给','药品 +3','每次回复8生命'],['食物补给','胡萝卜 +3 / 薯 +3','血月后的可靠补给']][n-1];
 t.costume('血月奖励中',cardSvg(...b,n,'#ec957c'),136,107);
 t.on('刷新画面',[
 GO((n-2)*145,-68),
 IF(or(eq(V('state'),'标题'),eq(V('state'),'血月奖励中'),and(eq(V('state'),'待开始'),lt(n,3))),[SHOW(),COST(V('state'))],[
 IF(eq(V('state'),'升级中'),[SHOW(),COST(join('u',L('choices',n)))],[
 IF(and(eq(n,1),or(eq(V('state'),'暂停'),eq(V('state'),'胜利'),eq(V('state'),'失败'))),[SHOW(),GO(0,-68),IF(eq(V('state'),'暂停'),[COST('暂停')],[COST('结束')])],[HIDE()])
 ])
 ])
 ]);
 t.hat('event_whenthisspriteclicked',[IF(eq(V('choice'),0),[S('choice',n)])]);
}
for(let n=1;n<=5;n++){
 const t=target('配方'+n,320+n);
 const desc=[['盾牌','铁8'],['剑','铁4'],['斧','铁5'],['弓','铁3'],['药品','铁2']][n-1];
 t.costume('配方',svg(78,80,rect(0,0,78,80,'#284044',7,'stroke="#5b7770"')+text(n,12,21,12,'#ddba79')+text(desc[0],39,44,16,'#f1e3bb','text-anchor="middle"')+text(desc[1],39,65,11,'#b8c9bc','text-anchor="middle"')),78,80);
 t.on('刷新画面',[IF(eq(V('state'),'制作中'),[SHOW(),GO((n-3)*85,-77)],[HIDE()])]);
 t.hat('event_whenthisspriteclicked',[IF(and(eq(V('state'),'制作中'),eq(V('choice'),0)),[S('choice',n)])]);
}
const allText=fs.readFileSync(path.join(ROOT,'src/game.mjs'),'utf8')+fs.readFileSync(path.join(ROOT,'src/render.mjs'),'utf8');
const chars=new Set([...allText,...'0123456789 .,:/-%+！：·（）℃']);
const glyphs=[];for(const ch of chars){if(ch.charCodeAt(0)<32)continue;glyphs.push(['字'+ch,svg(12,16,text(ch,6,12,11,'#e6e9d8','text-anchor="middle"')),12,16]);}
const hud=pool('HUD字形',144,400,[
 IF(not(or(eq(V('state'),'标题'),eq(V('state'),'输入目标'))),[
 S('row',add(floor(div(sub(V('slot'),1),36)),1)),S('col',add(mod(sub(V('slot'),1),36),1)),
 S('lineText',V('h1')),IF(eq(V('row'),2),[S('lineText',V('h2'))]),IF(eq(V('row'),3),[S('lineText',V('h3'))]),IF(eq(V('row'),4),[S('lineText',V('h4'))]),
 IF(le(V('col'),E('length',V('lineText'))),[
  S('char',join('字',E('letter',V('col'),V('lineText')))),
  IF(not(eq(V('oldChar'),V('char'))),[COST(V('char')),S('oldChar',V('char'))]),
  S('hy',164),IF(eq(V('row'),2),[S('hy',145)]),IF(eq(V('row'),3),[S('hy',-148)]),IF(eq(V('row'),4),[S('hy',-166)]),
  GO(add(-225,mul(sub(V('col'),1),10)),V('hy')),SHOW()
 ],[HIDE()])
 ],[HIDE()])
],glyphs);
for(const n of ['row','col','lineText','char','hy'])hud.localVar(n,n);
const audio=target('音效',1);audio.costume('隐藏',svg(1,1,''),1,1);
function wave(freq,duration,fall=false){
 const rate=22050,count=Math.floor(rate*duration),b=Buffer.alloc(44+count*2);b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(count*2,40);
 for(let i=0;i<count;i++){const t=i/rate;const f=fall?freq*(1-t/duration*.6):freq;const env=Math.min(1,i/100)*(1-i/count);b.writeInt16LE(Math.round(Math.sin(2*Math.PI*f*t)*env*4200),44+i*2);}return {b,count,rate};
}
for(const [name,freq,dur,fall]of [['开门',320,.25,true],['攻击',180,.08,true],['格挡',760,.16,false],['受伤',130,.15,true],['拾取',980,.075,false],['制作',650,.2,false],['搜索',540,.16,false],['升级',850,.3,false],['血月',90,.7,true],['胜利',1040,.65,false],['失败',180,.65,true]]){
 const {b,count,rate}=wave(freq,dur,fall),id=crypto.createHash('md5').update(b).digest('hex');assets.set(id+'.wav',b);audio.data.sounds.push({assetId:id,name,dataFormat:'wav,',format:'',rate,sampleCount:count,md5ext:id+'.wav'});audio.data.sounds.at(-1).dataFormat='wav';
}
audio.on('刷新画面',[HIDE(),IF(not(eq(V('sound'),'')),[RAW('sound_play',{SOUND_MENU:V('sound')})])]);
export {targets,svg,text};




