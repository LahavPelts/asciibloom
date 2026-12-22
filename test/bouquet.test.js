const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=['flowers','vases','bouquet','studio'].map(f=>fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8')).join('\n');
const B=vm.runInNewContext(src+';({K,NAMES,WRAPS,COL,PAINT,BG,build,asText,asHTML,noteLines,valid,complete,air,VASES,PATTERNS,SHAPES,packSheets,place,facing,project,turnOf})',{});
const base=o=>({f:[],wrap:'Plain',wc:'Blush',rc:'Red',bg:'Pond',note:'',hi:false,vase:'Round',pat:'Plain',...o});
const one=(k,o)=>({k,c:B.K[k].c[0],x:44,y:30,s:1,a:0,...o});

test('the picker lists every flower once',()=>assert.deepEqual([...B.NAMES].sort(),Object.keys(B.K).sort()));
for(const k of Object.keys(B.K))test(k+' is drawn, selectable and plain ASCII',()=>{
  for(const bg of['Pond','White']){const g=B.build(base({f:[one(k)],bg}));
    assert.ok(g.o.filter(o=>o===0).length>60);assert.match(B.asText(g),/^[\x20-\x7e\n]+$/)}});
test('tilt turns a flower',()=>assert.notEqual(B.asText(B.build(base({f:[one('Tulip')]}))),B.asText(B.build(base({f:[one('Tulip',{a:.6})]})))));
test('every wrap draws, even with no flowers',()=>{for(const wrap of B.WRAPS)if(wrap!=='Stems only')assert.ok(B.asText(B.build(base({wrap}))).length>200,wrap)});
test('stems on their own show only when there are flowers',()=>{assert.equal(B.asText(B.build(base({wrap:'Stems only'}))),'');assert.ok(B.asText(B.build(base({wrap:'Stems only',f:[one('Rose')]}))).length>200)});
test('flowers at the edges do not break the grid',()=>{for(const[x,y]of[[6,6],[82,6],[6,74],[82,74]]){const g=B.build(base({f:[one('Fern',{x,y,s:1.8})]}));assert.equal(g.ch.length,88*64)}});
test('card text wraps, keeps every word and fits the box',()=>{
  const t='For you, one character at a time supercalifragilisticexpialidocious',l=[...B.noteLines(t)];
  assert.ok(l.every(s=>[...s].length<=22));assert.equal(l.join('').replace(/ /g,''),t.replace(/ /g,''));assert.equal(B.noteLines('  ').length,0)});
test('Hebrew cards keep their text',()=>assert.ok(B.asText(B.build(base({note:'יום הולדת שמח'}))).includes('יום הולדת שמח')));
test('the forest palette swatches are all real colors',()=>{for(const n in B.PAINT)assert.ok(B.COL[n],n);assert.equal(Object.keys(B.PAINT).length,8)});
test('colored copy escapes the card and matches the plain text',()=>{const g=B.build(base({f:[one('Rose')],note:'<b>&"hi"</b>'})),h=B.asHTML(g,'Pond');
  assert.ok(!h.includes('<b>'));const un=h.replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');assert.equal(un,B.asText(g))});
test('valid accepts old saves and rejects broken ones',()=>{const{a,...old}=one('Rose');const o=base({f:[old]});for(const k of['hi','vase','pat'])delete o[k];assert.ok(B.valid(o));assert.equal(B.complete(o).vase,'Round');assert.ok(!B.valid(base({vase:'Nope'})));
  for(const s of[null,{},base({bg:'Nope'}),base({f:[one('Rose',{x:NaN})]}),base({f:[one('Rose',{k:'constructor'})]}),base({f:[null]})])assert.ok(!B.valid(s))});
test('fine drawing uses more characters than the simple one',()=>{const f=[one('Sunflower')],n=g=>g.ch.filter(c=>c!==' ').length;
  assert.ok(n(B.build(base({f,hi:true})))>2.5*n(B.build(base({f}))))});
for(const vase of Object.keys(B.VASES))test(vase+' draws with every pattern, and patterns differ',()=>{
  const seen=new Set();for(const pat of B.PATTERNS){const g=B.build(base({wrap:'Vase',vase,pat,hi:true}));seen.add(g.c.join()+g.ch.join(''));assert.match(B.asText(g),/^[\x20-\x7e\n]+$/)}
  assert.equal(seen.size,B.PATTERNS.length)});
test('a flower opens over time and ends as the still picture',()=>{const S=base({f:[one('Rose')],hi:true}),n=o=>B.build(S,{life:()=>({stem:1,open:o})}).o.filter(x=>x===0).length;
  assert.ok(n(.15)<n(.5)&&n(.5)<n(1));assert.equal(B.asText(B.build(S,{life:()=>({stem:1,open:1})})),B.asText(B.build(S)))});
test('buds are smaller than open flowers',()=>{const n=o=>B.build(base({f:[one('Peony',{o})]})).o.filter(x=>x===0).length;assert.ok(n(.45)<n(1))});
test('motion never leaves the grid',()=>{const S=base({f:[one('Rose'),one('Fern')],wrap:'Vase',vase:'Goblet',hi:true});for(let t=1;t<60;t+=3.7){const g=B.build(S,{time:t});B.air(g,S,t);assert.equal(g.ch.length,g.w*g.h)}});
test('every flower has a 3D shape made of finite numbers',()=>{for(const k of B.NAMES){const l=B.SHAPES[k]();assert.ok(l.length>5,k);const d=B.packSheets(l);assert.equal(d.length,l.length*20,k);assert.ok(d.every(Number.isFinite),k)}});
test('3D flowers stay under the finger that placed them',()=>{for(const x of[14,44,74]){const f=one('Lily',{x,y:40}),p=B.project(B.place(f,0,1),B.turnOf(0,0));assert.ok(Math.hypot(p.x-x,p.y-40)<4)}});
test('flower directions are proper rotations',()=>{for(const k of['Rose','Tulip','Fern'])for(const x of[6,44,82]){const f=one(k,{x,a:.4}),m=B.facing(f,B.place(f,0,1));for(const i of[0,3,6])assert.ok(Math.abs(Math.hypot(...m.slice(i,i+3))-1)<1e-6);
  const c=[m[1]*m[5]-m[2]*m[4],m[2]*m[3]-m[0]*m[5],m[0]*m[4]-m[1]*m[3]];assert.ok(c.every((v,i)=>Math.abs(v-m[6+i])<1e-6))}});
