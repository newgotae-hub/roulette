'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const {crc32}=require('node:zlib');
const {ALL_LOCALES:locales}=require('./legal-shared'),{asset,prefix}=require('./event-page');
const R=require('../assets/js/record-sheet'),book=require('../assets/js/pick-workbook');
const read=f=>fs.readFileSync(f,'utf8');
const window={};
vm.runInNewContext(read('assets/js/pick-paste.js'),{window,document:{documentElement:{lang:'ko'}}});
const {rows}=window.RPickPaste;
const data=[[1,'004','09:48','책 & 카드',1],[1,'=A1+2','09:48','<x>',2],[2,'004','09:50','B',0]];
const opts={},sources=['','luckydraw/','ladder/','party/','pinball-picker/','random-group-game/','duck-race/','random-order/','circle-escape/','marble-race/','weighted-wheel/'];
for(const lang of locales){
  const home=prefix(lang),path=home+'guides/winner-records/',page=read('.'+path+'index.html');
  const copy=opts[lang]=JSON.parse(page.match(/id="rec-copy">(.+?)<\/script>/)[1]);
  assert.equal(new Set(copy.states).size,3);
  assert.equal(copy.sheetRow,require('./weighted-copy.json')[lang].sheetRow,lang+' duplicate row number');
  assert(page.includes('aria-describedby="rec-info rec-warning"'),lang+' paste errors');
  assert(page.includes(asset('/assets/css/record-print.css')),lang+' print stylesheet');
  assert(!Object.values(copy).includes('undefined'));
  assert.equal(page.split('id="records"').length,2);
  const article=page.replace(/\r\n/g,'\n');
  assert.equal(require('./record-guide').prepare(article,lang)===article,true,lang+' guide is stale');
  const steps=article.split('<!--/practice-panel-->')[1].split('<section class="guide-lab"')[0];
  assert.equal(steps.split('<h2>').length-1,3,lang);
  assert.equal(steps.split('<p>').length-1,4,lang);
  assert.equal(page.split('download="draw-example.csv"').length,2);
  assert(!steps.match(/[{}]|undefined/));
  for(const code of ['A007','A012','A004'])assert(steps.includes('<bdi>'+code+'</bdi>'),lang+code);
  for(const label of [copy.sample,copy.filtered,...copy.states])
    assert(steps.includes('<strong>'+require('./event-page').esc(label)+'</strong>'),lang+label);
  for(const js of ['pick-paste','pick-workbook','record-sheet','pick-records'])
    assert(page.includes(asset('/assets/js/'+js+'.js')));
  for(const slug of sources){
    const source=read('.'+home+slug+'index.html');
    const pos=source.indexOf('<!--record-entry-->');
    assert(pos!==-1&&source.lastIndexOf('<!--record-entry-->')===pos);
    assert(source.includes('data-href="'+path+'#records"'));
    assert(source.indexOf(asset('/assets/js/record-transfer.js'))>pos);
    assert(source.search(/<script src="\/assets\/js\/(pick-wheel|pick-party|lotto|ladder|pick-weighted)\.js/)>pos);
  }
}
let paths=0;
for(const source of Object.values(opts)){
  const tsv=[source.headers,...R.exportRows(data,source.states)].map(row=>row.join('\t')).join('\r\n');
  for(const target of Object.values(opts)){
    assert.deepEqual(R.parse(rows(tsv),target),data);
    const block=[target.headers,...R.exportRows(data,target.states)];
    assert.deepEqual(R.parse([...rows(tsv),...block],target),[...data,...data]);
    paths++;
  }
}
// The downloadable example is a three-column public log. Its exact
// headings are required so ordinary contact or prize lists aren't guessed.
let examples=0;
for(const lang of locales){
  const file='.'+prefix(lang)+'guides/winner-records/index.html';
  const csv=decodeURIComponent(read(file).match(/download="draw-example.csv" href="data:text\/csv;charset=utf-8,([^"]+)"/)[1]);
  const tsv=csv.replaceAll(',','\t');
  for(const target of Object.values(opts)){
    const publicRows=[[1,'A007','14:00:05','',0],[2,'A012','14:00:22','',0],[3,'A004','14:00:41','',0]];
    for(const input of [csv,tsv]){
      assert.deepEqual(R.parse(rows(input),target),publicRows,lang+' public log');
      assert.deepEqual(R.parse(rows(input),{...target,skip:true}),publicRows);
      assert.equal(R.parse(rows(input),{...target,capacity:2}),null);
      assert.equal(R.parse(rows(input.replace('A012','')),target),null);
    }
    examples++;
  }
}
assert.equal(examples,324);
console.log('Public records: '+examples+' language pairs, CSV and spreadsheet');
// An exported wheel log can be reopened in another language. Only the
// exact exported fields qualify, with or without the additional prize.
let wheels=0;
for(const lang of locales){
  for(const slug of ['',...require('./wheel-routes.json')]){
    const page=read('.'+prefix(lang)+(slug?slug+'/':'')+'index.html');
    const embedded=id=>JSON.parse(page.split('id="'+id+'">')[1].split('</script>')[0]);
    const ui=embedded('rp-copy'),action=embedded('wheel-actions-copy');
    {
      const nav=page.split('class="rp-reading-links"')[1]?.split('</nav>')[0];
      assert(nav,lang+' navigation '+slug);
      const directory=require('./tool-directory').data(lang);
      for(const key of ['odds','schedule','records','pairs','balance','find']){
        const href=prefix(lang)+'guides/'+directory.links[key]+'/';
        assert.equal(nav.split('href="'+href+'"').length,2,lang+' related '+href);
        assert(nav.includes('href="'+href+'">'+require('./event-page').esc(directory.labels[key])+'</a>'),lang+' '+key);
      }
    }
    for(const hasPrize of [false,true]){
      const columns=[lang==='ko'?'순번':'#',ui.rosterTitle,ui.dial.time];
      if(hasPrize)columns.push(action.tiers.prize);
      const row1=['11','0007','14:01:02'],row2=['13','A, "B"','14:01:09'];
      if(hasPrize){row1.push('');row2.push('Book, "gift"')}
      const csvRow=r=>r.map(s=>'"'+s.replaceAll('"','""')+'"').join(',');
      const excelRow=r=>r.map(s=>s.includes('"')?csvRow([s]):s).join('\t');
      const csv='\ufeff'+[columns,row1,row2].map(csvRow).join('\r\n');
      const excel=[columns,row1,row2].map(excelRow).join('\r\n');
      const expected=[[11,row1[1],row1[2],'',0],[13,row2[1],row2[2],row2[3]||'',0]];
      const table=rows(excel),quoted=rows(csv);
      for(const target of Object.values(opts)){
        assert.deepEqual(R.parse(quoted,target),expected,lang+' '+slug+' CSV');
        assert.deepEqual(R.parse(table,{...target,skip:true}),expected,lang+' '+slug+' Excel');
        wheels++;
      }
      const source=opts[lang];
      assert.equal(R.parse(quoted,{...source,capacity:1}),null);
      assert.equal(R.parse(rows(csv.slice(0,-1)),source),null);
      assert.equal(R.parse(rows(csv.replace('"0007"','""')),source),null);
      assert.equal(R.parse(rows(csv+'\n"14","unexpected"'),source),null);
      assert.equal(R.parse(rows(csv.replace('"11"','"1.5"')),source),null);
      assert.equal(R.parse(rows(excel.replace(columns[1],'Unrelated column')),source),null);
      assert.deepEqual(R.parse(rows(csv.replace('"0007"','"\'=2+3"')),source)[0].slice(0,2),[11,"'=2+3"]);
    }
  }
}
assert.equal(wheels,5184);
console.log('Wheel history: '+wheels+' routes, tier variants and language pairs for CSV and Excel');
const c={...opts.ko,round:4};
assert.deepEqual(R.parse(rows('001\t사탕\r\n\r\n루 루'),c),[[4,'001','','사탕',0],[4,'루 루','','',0]]);
assert.deepEqual(R.parse(rows('CODE\tGift\n0001\t🎁'),{...c,skip:true}),[[4,'0001','','🎁',0]]);
for(const raw of ['','\tA','\r','1\t2\t3','0\tA\t3\t4\t대기','1\tA\t3\t4\t???',
  '1\tA\t3\t4\t대기\nONE','ONE\n1\tA\t3\t4\t대기','x'.repeat(32768)]){
  assert.equal(R.parse(rows(raw),c),null);
}
const stacked=[['code','gift'],['007','X'],[''],['code','gift'],['007','X']];
const imported=R.parse(stacked,{...c,skip:true});
assert.deepEqual(imported,[[4,'007','','X',0],[4,'007','','X',0]]);
assert.equal(R.parse(stacked,c).length,4);
let bad=0;
assert.equal(R.parse(stacked,{...c,skip:true,capacity:1,onError:i=>bad=i}),null);
assert.equal(bad,5);
assert.equal(R.parse([...stacked,['','A']],{...c,skip:true,onError:i=>bad=i}),null);
assert.equal(bad,6);
assert.deepEqual(R.filter([...imported,[4,'1007','','X',0]],'007',0,'ko',true,true),[0,1]);
const {counts,duplicates,next}=R.count(data);
assert.deepEqual(counts,[1,1,1]);assert.deepEqual([...duplicates],['004']);assert.equal(next,3);
assert.deepEqual(R.filter(data,'004',-1,'ko'),[0,2]);
assert.deepEqual(R.filter(data,'004',0,'ko'),[2]);
assert.deepEqual(R.filter(data,'카드',1,'ko'),[0]);
assert.deepEqual(R.filter(data,'a1',2,'en'),[1]);
const payload=JSON.stringify({created:100,rows:data});
assert.deepEqual(R.receive(payload,90099),data);
for(const raw of [null,'{',JSON.stringify({created:100,rows:[[1,'','t','',0]]})])assert.equal(R.receive(raw,101),null);
for(const when of [99,90100,91100])assert.equal(R.receive(payload,when),null);
const many=Array.from({length:R.limit},(_,i)=>[String(i+1)]);
assert.equal(R.parse(many,c).length,20000);many.push(['x']);assert.equal(R.parse(many,c),null);
const memory=new Map(),location={assign(url){this.href=url}},runtime={},alerts=[];
vm.runInNewContext(read('assets/js/record-transfer.js'),{
  window:Object.assign(runtime,{alert:s=>alerts.push(s)}),location,
  document:{currentScript:{dataset:{href:'/guides/winner-records/#records',blocked:'storage',limit:'limit'}}},
  sessionStorage:{setItem:(key,val)=>memory.set(key,val)}
});
runtime.RPRecords.send(data);
assert.deepEqual(R.receive(memory.get(R.key),Date.now()),data);
assert.equal(location.href,'/guides/winner-records/#records');
runtime.RPRecords.send(Array(20001).fill(data[0]));
assert.deepEqual(alerts,['limit']);
(async()=>{
  for(const [lang,t] of Object.entries(opts)){
    const blob=book.write({columns:t.headers,rows:R.exportRows(data,t.states),rtl:lang==='ar'});
    const buf=Buffer.from(await blob.arrayBuffer()),parts={};
    let i=0;
    while(buf.readUInt32LE(i)===0x04034b50){
      const length=buf.readUInt32LE(i+18),head=i+30+buf.readUInt16LE(i+26);
      const name=buf.toString('utf8',i+30,head),bytes=buf.subarray(head,head+length);
      if(crc32)assert.equal(crc32(bytes),buf.readUInt32LE(i+14));
      parts[name]=bytes.toString();i=head+length;
    }
    assert.equal(Object.keys(parts).length,6);
    assert.equal(buf.readUInt32LE(i),0x02014b50);
    assert.equal(buf.readUInt32LE(buf.length-22),0x06054b50);
    const xml=parts['xl/worksheets/sheet1.xml'];
    assert.equal(xml.split('t="inlineStr"').length-1,20);
    assert(xml.includes('>004</t>')&&xml.includes('>=A1+2</t>')&&!xml.includes('<f>'));
    assert(xml.includes('책 &amp; 카드')&&xml.includes('&lt;x&gt;'));
    assert(xml.includes('rightToLeft="'+Number(lang==='ar')+'"'));
  }
  console.log('Prize records:',paths,'workbook language pairs,',locales.length*sources.length,'entry points, 20000 rows, status, filters, duplicate codes, handoff and XLSX OK');
})().catch(e=>{console.error(e);process.exitCode=1});
