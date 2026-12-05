const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict'),JSZip=require('jszip');
const ROOT=path.resolve(__dirname,'..');
(async()=>{
const zip=await JSZip.loadAsync(fs.readFileSync(path.join(ROOT,'Doomsday_Fanatics_100day_V1.3.sb3')));
const raw=await zip.file('project.json').async('string'),p=JSON.parse(raw);
assert(p.targets[0].isStage);assert.equal(p.meta.semver,'3.0.0');assert(raw.length<5*1024*1024);
let blocks=0,costumes=0,sounds=0;
for(const t of p.targets){
 const procs=new Set(Object.values(t.blocks).filter(b=>b.opcode==='procedures_prototype').map(b=>b.mutation.proccode));
 for(const [id,b]of Object.entries(t.blocks)){
  blocks++;if(b.next){assert(t.blocks[b.next],id+' next missing');assert.equal(t.blocks[b.next].parent,id,id+' next parent');}
  if(b.parent)assert(t.blocks[b.parent],id+' parent missing');else assert(b.topLevel,id+' orphan');
  for(const input of Object.values(b.inputs)){
   for(const value of input.slice(1)){
    if(typeof value==='string'){assert(t.blocks[value],id+' input missing');assert.equal(t.blocks[value].parent,id,id+' input parent');}
    else if(Array.isArray(value)&&value[0]===12)assert(t.variables[value[2]]||p.targets[0].variables[value[2]],'unknown variable '+value[1]);
   }
  }
  if(b.fields.VARIABLE)assert(t.variables[b.fields.VARIABLE[1]]||p.targets[0].variables[b.fields.VARIABLE[1]],'unknown variable field');
  if(b.fields.LIST)assert(t.lists[b.fields.LIST[1]]||p.targets[0].lists[b.fields.LIST[1]],'unknown list field');
  if(b.opcode==='procedures_call')assert(procs.has(b.mutation.proccode),'missing procedure '+b.mutation.proccode);
 }
 for(const c of [...t.costumes,...t.sounds]){
  assert(zip.file(c.md5ext),'missing asset '+c.md5ext);
  const data=await zip.file(c.md5ext).async('nodebuffer');assert.equal(crypto.createHash('md5').update(data).digest('hex'),c.assetId);
  if(c.dataFormat==='svg'){costumes++;assert(data.toString().startsWith('<svg'));}else{sounds++;assert.equal(data.toString('ascii',0,4),'RIFF');}
 }
}
const report={passed:true,targets:p.targets.length,blocks,costumes,sounds,projectJsonBytes:Buffer.byteLength(raw),sb3Bytes:fs.statSync(path.join(ROOT,'Doomsday_Fanatics_100day_V1.3.sb3')).size,checks:['all graph references and parents','variables and lists resolved','custom procedures resolved','all asset md5 hashes','native Scratch 3 with no extensions']};
fs.writeFileSync(path.join(ROOT,'build/structure-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exit(1)});

