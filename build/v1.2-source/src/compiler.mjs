import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import JSZip from 'jszip';
export const ROOT=path.resolve(import.meta.dirname,'..');
export const E=(op,...a)=>({op,a});
export const V=n=>E('v',n), L=(n,i)=>E('item',n,i), LEN=n=>E('len',n);
export const add=(a,b)=>E('+',a,b), sub=(a,b)=>E('-',a,b), mul=(a,b)=>E('*',a,b), div=(a,b)=>E('/',a,b), mod=(a,b)=>E('%',a,b);
export const eq=(a,b)=>E('=',a,b), gt=(a,b)=>E('>',a,b), lt=(a,b)=>E('<',a,b), not=a=>E('not',a);
export const and=(...a)=>a.reduce((x,y)=>E('and',x,y)), or=(...a)=>a.reduce((x,y)=>E('or',x,y));
export const ge=(a,b)=>not(lt(a,b)), le=(a,b)=>not(gt(a,b)), abs=a=>E('math','abs',a), sqrt=a=>E('math','sqrt',a), floor=a=>E('math','floor',a), round=a=>E('round',a);
export const max=(a,b)=>div(add(add(a,b),abs(sub(a,b))),2), min=(a,b)=>div(sub(add(a,b),abs(sub(a,b))),2), clamp=(v,a,b)=>min(b,max(a,v));
export const join=(...a)=>a.reduce((x,y)=>E('join',x,y)), rand=(a,b)=>E('random',a,b), key=k=>E('key',k);
export const S=(n,v)=>({op:'set',n,v}), C=(n,v)=>({op:'change',n,v}), R=(n,i,v)=>({op:'replace',n,i,v}), PUSH=(n,v)=>({op:'push',n,v}), CLEAR=n=>({op:'clear',n}), DEL=(n,i)=>({op:'del',n,i});
export const IF=(c,t,f=[])=>({op:'if',c,t:t.flat(Infinity),f:f.flat(Infinity)}), REP=(n,b)=>({op:'repeat',n,b:b.flat(Infinity)}), UNTIL=(c,b)=>({op:'until',c,b:b.flat(Infinity)}), FOREVER=b=>({op:'forever',b:b.flat(Infinity)});
export const CALL=n=>({op:'call',n}), BCAST=(n,wait=false)=>({op:'broadcast',n,wait});
export const RAW=(opcode,inputs={},fields={})=>({op:'raw',opcode,inputs,fields});
export const GO=(x,y)=>RAW('motion_gotoxy',{X:x,Y:y});
export const SHOW=()=>RAW('looks_show'), HIDE=()=>RAW('looks_hide');
export const COST=v=>RAW('looks_switchcostumeto',{COSTUME:v});
export const WAIT=v=>RAW('control_wait',{DURATION:v});
export const each=(index,count,b)=>[S(index,1),REP(count,[b,C(index,1)])];
export const VARS={}, LISTS={};
export function variable(n,label=n,value=0){VARS[n]={label,value};return V(n);}
export function list(n,label=n,value=[]){LISTS[n]={label,value};return n;}
let serial=0;
export class Target {
 constructor(name,isStage=false){this.name=name;this.local={};this.procs={};this.data={isStage,name,variables:{},lists:{},broadcasts:{},blocks:{},comments:{},currentCostume:0,costumes:[],sounds:[],volume:65,layerOrder:isStage?0:1};if(isStage)Object.assign(this.data,{tempo:60,videoTransparency:50,videoState:'off',textToSpeechLanguage:null});else Object.assign(this.data,{visible:false,x:0,y:0,size:100,direction:90,draggable:false,rotationStyle:"don't rotate"});}
 localVar(n,label=n,val=0){this.local[n]=[label,val];this.data.variables[this.vid(n)]=[label,val];return V(n);}
 vid(n){return this.local[n]?this.name+'_'+n:'var_'+n;}
 lname(n){return LISTS[n]?.label||n;}
 vname(n){return this.local[n]?.[0]||VARS[n]?.label||n;}
 id(){return 'b'+(++serial);}
 block(opcode,parent=null,extra={}){const id=this.id();this.data.blocks[id]={opcode,next:null,parent,inputs:{},fields:{},shadow:false,topLevel:false,...extra};return id;}
 expr(v,parent){
  if(v===undefined)throw Error('undefined input');
  if(typeof v!=='object'||v===null)return [1,[typeof v==='number'?4:10,String(v??'')]];
  if(v.op==='v'){if(!this.local[v.a[0]]&&!VARS[v.a[0]])throw Error('unknown var '+v.a[0]);return [3,[12,this.vname(v.a[0]),this.vid(v.a[0])],[10,'']];}
  const {op,a}=v;let code,ins={},fields={};
  const binary={'+':['operator_add','NUM1','NUM2'],'-':['operator_subtract','NUM1','NUM2'],'*':['operator_multiply','NUM1','NUM2'],'/':['operator_divide','NUM1','NUM2'],'%':['operator_mod','NUM1','NUM2'],'=':['operator_equals','OPERAND1','OPERAND2'],'>':['operator_gt','OPERAND1','OPERAND2'],'<':['operator_lt','OPERAND1','OPERAND2'],and:['operator_and','OPERAND1','OPERAND2'],or:['operator_or','OPERAND1','OPERAND2'],join:['operator_join','STRING1','STRING2'],random:['operator_random','FROM','TO']};
  if(binary[op]){[code]=binary[op];ins={[binary[op][1]]:a[0],[binary[op][2]]:a[1]};}
  else if(op==='not'){code='operator_not';ins.OPERAND=a[0];}
  else if(op==='math'){code='operator_mathop';fields.OPERATOR=[a[0],null];ins.NUM=a[1];}
  else if(op==='round'){code='operator_round';ins.NUM=a[0];}
  else if(op==='item'){code='data_itemoflist';fields.LIST=[this.lname(a[0]),'list_'+a[0]];ins.INDEX=a[1];}
  else if(op==='len'){code='data_lengthoflist';fields.LIST=[this.lname(a[0]),'list_'+a[0]];}
  else if(op==='key'){code='sensing_keypressed';ins.KEY_OPTION=a[0];}
  else if(op==='timer')code='sensing_timer';
  else if(op==='answer')code='sensing_answer';
  else if(op==='mouseX')code='sensing_mousex';
  else if(op==='mouseY')code='sensing_mousey';
  else if(op==='mouseDown')code='sensing_mousedown';
  else if(op==='letter'){code='operator_letter_of';ins.LETTER=a[0];ins.STRING=a[1];}
  else if(op==='length'){code='operator_length';ins.STRING=a[0];}
  else throw Error('bad expr '+op);
  const id=this.block(code,parent,{fields});for(const [k,x]of Object.entries(ins))this.data.blocks[id].inputs[k]=this.expr(x,id);
  return [2,id];
 }
 seq(stmts,parent){let first=null,prev=null;for(const st of stmts.flat(Infinity)){if(!st)continue;const id=this.stmt(st,prev||parent);if(!first)first=id;if(prev)this.data.blocks[prev].next=id;prev=id;}return first;}
 stmt(s,parent){
  let code,ins={},fields={};const {op}=s;
  if(op==='set'||op==='change'){code=op==='set'?'data_setvariableto':'data_changevariableby';fields.VARIABLE=[this.vname(s.n),this.vid(s.n)];ins.VALUE=s.v;}
  else if(['replace','push','clear','del'].includes(op)){code={replace:'data_replaceitemoflist',push:'data_addtolist',clear:'data_deletealloflist',del:'data_deleteoflist'}[op];fields.LIST=[this.lname(s.n),'list_'+s.n];if(s.i!==undefined)ins.INDEX=s.i;if(s.v!==undefined)ins.ITEM=s.v;}
  else if(op==='if'){code=s.f.length?'control_if_else':'control_if';ins.CONDITION=s.c;}
  else if(op==='repeat'){code='control_repeat';ins.TIMES=s.n;}
  else if(op==='until'){code='control_repeat_until';ins.CONDITION=s.c;}
  else if(op==='forever')code='control_forever';
  else if(op==='call')code='procedures_call';
  else if(op==='broadcast')code=s.wait?'event_broadcastandwait':'event_broadcast';
  else if(op==='raw'){code=s.opcode;ins=s.inputs;fields=Object.fromEntries(Object.entries(s.fields).map(([k,v])=>[k,Array.isArray(v)?v:[v,null]]));}
  else throw Error('bad stmt '+op);
  const id=this.block(code,parent,{fields});const b=this.data.blocks[id];
  for(const [k,v] of Object.entries(ins))b.inputs[k]=this.expr(v,id);
  if(op==='if'){const a=this.seq(s.t,id),c=this.seq(s.f,id);if(a)b.inputs.SUBSTACK=[2,a];if(c)b.inputs.SUBSTACK2=[2,c];}
  if(['repeat','until','forever'].includes(op)){const a=this.seq(s.b,id);if(a)b.inputs.SUBSTACK=[2,a];}
  if(op==='call')b.mutation={tagName:'mutation',children:[],proccode:s.n,argumentids:'[]',warp:'true'};
  if(op==='broadcast'){b.inputs.BROADCAST_INPUT=[1,[11,s.n,'broadcast_'+s.n]];broadcasts.add(s.n);}
  return id;
 }
 hat(opcode,body,fields={}){const c=Object.values(this.data.blocks).filter(b=>b.topLevel).length;const id=this.block(opcode,null,{topLevel:true,x:60+(c%4)*520,y:60+Math.floor(c/4)*500,fields});this.data.blocks[id].next=this.seq(body,id);return id;}
 on(n,body){broadcasts.add(n);return this.hat('event_whenbroadcastreceived',body,{BROADCAST_OPTION:[n,'broadcast_'+n]});}
 proc(n,body){const id=this.hat('procedures_definition',body);const p=this.block('procedures_prototype',id,{shadow:true,mutation:{tagName:'mutation',children:[],proccode:n,argumentids:'[]',argumentnames:'[]',argumentdefaults:'[]',warp:'true'}});this.data.blocks[id].inputs.custom_block=[1,p];this.procs[n]=id;}
 costume(name,svg,w,h,cx=w/2,cy=h/2){const data=Buffer.from(svg),md5=crypto.createHash('md5').update(data).digest('hex');assets.set(md5+'.svg',data);this.data.costumes.push({name,assetId:md5,md5ext:md5+'.svg',dataFormat:'svg',bitmapResolution:1,rotationCenterX:cx,rotationCenterY:cy});}
 comment(text){const id=this.id();this.data.comments[id]={blockId:null,x:30,y:-240,width:460,height:180,minimized:false,text};}
}
export const assets=new Map(),broadcasts=new Set();
export async function pack(targets,monitors=[]){
 const stage=targets[0].data;stage.variables=Object.fromEntries(Object.entries(VARS).map(([n,v])=>['var_'+n,[v.label,v.value]]));stage.lists=Object.fromEntries(Object.entries(LISTS).map(([n,v])=>['list_'+n,[v.label,v.value]]));stage.broadcasts=Object.fromEntries([...broadcasts].map(n=>['broadcast_'+n,n]));
 const project={targets:targets.map(t=>t.data),monitors,extensions:[],meta:{semver:'3.0.0',vm:'5.0.300',agent:'Doomsday native Scratch builder V1.2'}};
 const zip=new JSZip();zip.file('project.json',JSON.stringify(project));for(const [n,b] of assets)zip.file(n,b);
 fs.mkdirSync(path.join(ROOT,'build'),{recursive:true});fs.writeFileSync(path.join(ROOT,'build/project.json'),JSON.stringify(project,null,2));
 fs.writeFileSync(path.join(ROOT,'Doomsday_Fanatics_100day_V1.2.sb3'),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}));
 return project;
}

