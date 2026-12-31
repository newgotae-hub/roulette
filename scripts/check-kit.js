'use strict';
const A=require('node:assert/strict'),fs=require('node:fs');
const P=require('../assets/js/kit-paper'),art=require('../assets/js/kit-art');
const K=require('./kit-guide'),{asset,prefix,esc}=require('./event-page'),langs=require('./legal-shared').ALL_LOCALES;
const node=path=>fs.readFileSync(path,'utf8');
const abs='https://randomly-pick.com';
async function check(){
  for(const bad of ['//host/path/','/../../landing','/a?x=alias','/a/?x=alias','/a/#name','/x)/','https://google.com/','/x\n','/ad/extra%20/']){
    A.equal(P.address(bad),null);
    A.throws(()=>P.documentFile(P.layout(1),[{path:bad}],new Uint8Array([1])));
  }
  for(const bad of [-1,0,5,2.3,'1',Infinity])A.throws(()=>P.layout(bad));
  for(const bad of ['a4','A5','constructor','__proto__'])A.throws(()=>P.layout(4,bad));
  for(const bad of ['','QQ==','YXV0bw==','!!!'])A.throws(()=>P.unpack(bad));
  for(const [label,lang] of [['QR 안내판','ko'],['Numbered teams','en'],['تجربة اللغة','ar']]){
    const chunks=art.wrap(label,lang,s=>Array.from(s).length,3,9);
    A.equal(chunks.join('').replaceAll(' ',''),label.replaceAll(' ',''));
    A(chunks.every(v=>v.length<=9));
  }
  let codes=0,layouts=0,placements=0,pdfs=0;
  for(const lang of langs){
    const html=node('.'+prefix(lang)+'guides/index.html'),catalog=K.catalog(lang),copy=K.copy[lang];
    A.equal(html.match(/id="handouts"/g)?.length,1);
    A.equal(html.match(/id="kt-copy"/g)?.length,1);
    A.equal(html.match(/<article class="card">/g)?.length,7);
    A.equal(html.match(/id="kt-choice-/g)?.length,4);
    A(html.includes('<h1>'+esc(copy.title)+'</h1>'));
    A(html.includes('name="description" content="'+esc(copy.intro)+'"'));
    A.deepEqual(Object.keys(copy),Object.keys(K.copy.ko));
    A.ok(Object.values(copy).every(s=>s&&s.trim()===s&&!/undefined|�/.test(s)));
    const saved=JSON.parse(html.match(/id="kt-copy" type="application\/json">([^<]+)</)[1]);
    const shareTitle=esc(require('./wheel-privacy.json')[lang].guide[0]);
    const guideLink='<a href="'+prefix(lang)+'#wd-guide">'+shareTitle+'</a>';
    A.equal(html.split(guideLink).length,2,lang+' wheel QR instructions');
    const rebuilt=K.enhance(html.replace(guideLink,''),lang);
    A.ok(rebuilt===html,lang+' regenerate missing wheel QR instructions');
    const home=node('.'+prefix(lang)+'index.html');
    A.ok(home.includes('id="wd-guide"><h3>'+shareTitle+'</h3>'),lang+' wheel QR target');
    A.ok(!JSON.stringify(saved).includes('#wd-guide'),lang+' guide link outside QR data');
    A.deepEqual(saved.items,catalog);
    A.deepEqual(saved.layouts,K.layouts);
    for(const src of ['js/kit-paper.js','js/kit-art.js','js/pick-kit.js','css/kit.css'])A.ok(html.includes(asset('/assets/'+src)));
    const qrs=require('../assets/public-qr/'+lang+'.json');
    A.equal(catalog.length,Object.keys(qrs).length-1);
    A.equal(new Set(catalog.map(j=>j.route)).size,catalog.length);
    for(const item of catalog){
      A.equal(item.path,prefix(lang)+item.route.slice(1));A.equal(item.code,qrs[item.route]);
      A(item.label&&!/<[^>]+>|&(?:#\d+|[a-z]+);|undefined|�/.test(item.label),item.label);
      A(node('.'+item.path+'index.html').includes('rel="canonical" href="'+P.address(item.path)+'"'),item.path);
      const {bars,cells}=P.unpack(item.code),data=Buffer.from(item.code,'base64'),n=data[0];
      A.equal(cells,n+8);
      const pixels=Array(n*n).fill(false);
      for(const [x,y,w] of bars){
        A(x>=4&&y>=4&&y<n+4&&x+w<=n+4&&w>0);
        for(let i=0;i<w;i++)pixels[(y-4)*n+x-4+i]=true;
      }
      A.ok(pixels.every((v,i)=>v===!!(data[1+(i>>3)]&(128>>(i%8)))));
      codes++;
    }
    for(const pack of Object.values(K.layouts)){
      A.equal(pack.length,4);A.equal(new Set(pack).size,4);
      A.ok(pack.every(k=>catalog.some(i=>i.route===k)));
    }
    for(const paper of ['A4','Letter'])for(let n=1;n<=4;n++){
      const page=P.layout(n,paper,lang==='ar');
      A.equal(page.slots.length,n);
      for(const [i,box] of page.slots.entries()){
        A.ok(box.x>0&&box.y>=340&&box.x+box.w<page.width&&box.y+box.h<=page.height-115);
        for(const other of page.slots.slice(i+1)){
          A(box.x+box.w<other.x||other.x+other.w<box.x||box.y+box.h<other.y||other.y+other.h<box.y);
        }
        for(const item of catalog){
          const q=P.tile(box,item.code),span=q.cells*q.step;
          A.ok(q.step>=8&&q.x>box.x&&q.y>box.y&&q.x+span<box.x+box.w&&q.y+span<box.y+box.h);
          if(!box.wide)A.ok(q.y+span<box.y+box.h-(n===1?220:141));
          placements++;
        }
      }
      const cards=catalog.slice(0,n),blob=P.documentFile(page,cards,Uint8Array.of(255,216,255,217));
      const source=Buffer.from(await blob.arrayBuffer()).toString('latin1');
      A.equal(source.match(/\/Subtype \/Link/g)?.length,n);
      A(source.includes('/Count 1'));
      for(const item of cards)A(source.includes('/URI ('+abs+item.path+')'));
      const offset=+source.split('startxref\n')[1].split('\n')[0];
      A.equal(source.slice(offset,offset+4),'xref');
      const entries=source.slice(offset).split('\n').slice(3,3+5+n);
      for(const [j,line] of entries.entries())A.ok(source.slice(+line.slice(0,10)).startsWith((j+1)+' 0 obj\n'));
      pdfs++;layouts++;
    }
  }
  console.log('QR handouts',{languages:langs.length,codes,layouts,placements,pdfs});
}
check().catch(error=>{console.error(error);process.exitCode=1});
