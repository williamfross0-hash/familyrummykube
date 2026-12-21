const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'living-actions/native');
function frames(file) {
 const b=fs.readFileSync(file);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 const result=[];for(let i=12;i+8<=b.length;){const length=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);if(tag==='ANMF')result.push(b.readUIntLE(i+20,3));i+=8+length+(length&1);}
 assert(result.length>1,file);assert(result.every(d=>d>=40),file+' excessively fast frames');return result;
}
const manifest={};
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.webp')&&!f.startsWith('chess-'))){const [,name,mode]=f.match(/^(.*)-(game|thumb)\.webp$/);const t=frames(path.join(dir,f));(manifest[name]??={})[mode]=[t.length,t.reduce((a,b)=>a+b,0)];}
for(const [name,{game,thumb}] of Object.entries(manifest)){assert(game&&thumb,name);assert.equal(game[0],thumb[0],name);assert(thumb[1]/game[1]>=1.4,name+' thumbnail speed');}
for(const group of ['bird','butterfly','insect'])for(const rank of 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' '))assert(manifest[group+'-'+rank],group+' '+rank);
for(const rank of 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ')){const name='butterfly-'+rank;assert.deepEqual(manifest[name].game,[72,4320]);assert.equal(manifest[name].thumb[1],7128);assert(fs.existsSync(path.join(root,'living-actions/stills',name+'.webp')),name+' static poster');}
for(let rank=1;rank<=13;rank++)assert(manifest['clockwork-'+rank],'Clockwork authored rank '+rank);
for(const rank of [1,2,3,4,7,8,11,12,13])assert(fs.existsSync(path.join(root,'living-actions/stills','clockwork-'+rank+'.webp')),'clockwork poster '+rank);
assert.equal(manifest['post-7'].game[1],3840);
for(const suit of ['hearts','spades','clubs','diamonds'])for(let i=1;i<=13;i++)assert(manifest['ornament-'+suit+'-'+i],'ornament '+suit+' '+i);
assert(Object.keys(manifest).length>=126);
assert(!Object.keys(manifest).some(n=>n.startsWith('chess-')),'Chess artwork must be static');
const royal=fs.readFileSync(path.join(root,'royal-decks.js'),'utf8');assert(royal.includes("directory === 'chess' ? 'static'"));assert(!royal.includes("mount(im,'chess-'"));
const file=path.join(root,'living-set-motion.js');
const content=fs.readFileSync(file,'utf8');
const pattern=/const nativeInfo=\/\*NATIVE_MANIFEST\*\/[^;]+;/;
if(process.argv.includes('--update')){assert(pattern.test(content));fs.writeFileSync(file,content.replace(pattern,'const nativeInfo=/*NATIVE_MANIFEST*/'+JSON.stringify(manifest)+';'));}
else assert.deepEqual(JSON.parse(content.match(pattern)[0].slice('const nativeInfo=/*NATIVE_MANIFEST*/'.length,-1)),manifest);
console.log({assets:Object.keys(manifest).length,variants:Object.keys(manifest).length*2,totalFrames:Object.values(manifest).reduce((a,v)=>a+v.game[0]+v.thumb[0],0),minThumbnailRatio:Math.min(...Object.values(manifest).map(m=>m.thumb[1]/m.game[1]))});
