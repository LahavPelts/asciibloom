const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=['flowers','bouquet'].map(f=>fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8')).join('\n');
const B=vm.runInNewContext(src+';({K,NAMES,WRAPS,BG,build,asText,asHTML,noteLines,valid})',{});
const base=o=>({f:[],wrap:'Plain',wc:'Blush',rc:'Red',bg:'Pond',note:'',...o});
const one=(k,o)=>({k,c:B.K[k].c[0],x:44,y:30,s:1,a:0,...o});

test('the picker lists every flower once',()=>assert.deepEqual([...B.NAMES].sort(),Object.keys(B.K).sort()));
for(const k of Object.keys(B.K))test(k+' is drawn, selectable and plain ASCII',()=>{
  for(const bg of['Pond','White']){const g=B.build(base({f:[one(k)],bg}));
    assert.ok(g.o.filter(o=>o===0).length>60);assert.match(B.asText(g),/^[\x20-\x7e\n]+$/)}});
test('tilt turns a flower',()=>assert.notEqual(B.asText(B.build(base({f:[one('Tulip')]}))),B.asText(B.build(base({f:[one('Tulip',{a:.6})]})))));
test('every wrap draws, even with no flowers',()=>{for(const wrap of B.WRAPS)assert.ok(B.asText(B.build(base({wrap}))).length>200,wrap)});
test('flowers at the edges do not break the grid',()=>{for(const[x,y]of[[6,6],[82,6],[6,74],[82,74]]){const g=B.build(base({f:[one('Fern',{x,y,s:1.8})]}));assert.equal(g.ch.length,88*64)}});
test('card text wraps, keeps every word and fits the box',()=>{
  const t='For you, one character at a time supercalifragilisticexpialidocious',l=[...B.noteLines(t)];
  assert.ok(l.every(s=>[...s].length<=22));assert.equal(l.join('').replace(/ /g,''),t.replace(/ /g,''));assert.equal(B.noteLines('  ').length,0)});
test('Hebrew cards keep their text',()=>assert.ok(B.asText(B.build(base({note:'יום הולדת שמח'}))).includes('יום הולדת שמח')));
test('colored copy escapes the card and matches the plain text',()=>{const g=B.build(base({f:[one('Rose')],note:'<b>&"hi"</b>'})),h=B.asHTML(g,'Pond');
  assert.ok(!h.includes('<b>'));const un=h.replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');assert.equal(un,B.asText(g))});
test('valid accepts old saves and rejects broken ones',()=>{const{a,...old}=one('Rose');assert.ok(B.valid(base({f:[old]})));
  for(const s of[null,{},base({bg:'Nope'}),base({f:[one('Rose',{x:NaN})]}),base({f:[one('Rose',{k:'constructor'})]}),base({f:[null]})])assert.ok(!B.valid(s))});
