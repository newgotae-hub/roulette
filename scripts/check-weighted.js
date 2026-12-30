const W=require('../assets/js/weighted-engine'),assert=require('node:assert/strict');
const modelOf=weights=>W.compile(weights.map((weight,i)=>({name:String(i),weight:String(weight)})));
for(const value of ['१२,५','๑๒.๕%','۱۲٫۵','١٢٫٥٪','１２.５'])assert.equal(W.ticks(value),1250);
const data=[['A','5'],['B','3'],['C','2']];
const a=W.importRows(data,0,1,false),m=W.compile(a);
assert.equal(m.total,1000);
assert.deepEqual(m.items.map(row=>row.units),[500,300,200]);
assert.equal(W.chance(500,1000,3),.875);
assert.ok(Math.abs(W.chance(300,1000,2)-.51)<1e-12);
assert.equal(W.chance(1,1,50),1);
assert.equal(W.chance(0,1,50),0);
assert.ok(W.chance(1,200000000,1)>0);
let draws=0;
for(const weights of [[5,3,2],[1,1,1],[.01,0,1.25,3.33,8.99],[0,2,0],[2.25],[.01,.02,.03]]){
  const model=modelOf(weights);
  for(const duration of [3,5,8,12])for(const turns of [0,.25,.765439,.999999999]){
    const counts=weights.map(()=>0);
    for(let i=0;i<model.total;i++){
      const spin=W.launch(model.total,turns,duration,()=>i);
      const at=t=>W.position(spin,t*duration);
      assert.ok(at(0)<at(.25)&&at(.25)<at(.5)&&at(.5)<at(.75)&&at(.75)<at(1));
      assert.ok(at(.5)-at(.25)>at(1)-at(.75));
      const winner=W.readPointer(model,at(1));
      assert.equal(winner.i,W.readPointer(model,at(1)%1).i);
      counts[winner.i]++;draws++;
    }
    assert.deepEqual(counts,weights.map(w=>Math.round(w*100)));
  }
}
const big=modelOf([.01,...Array(198).fill(10000),.01]);
for(const sector of big.items){
  for(const k of [sector.start,sector.end-1]){
    const tick=big.total-k-1;
    const spin=W.launch(big.total,.83748,12,()=>tick);
    assert.equal(W.readPointer(big,W.position(spin,12)).i,sector.i);
    draws++;
  }
}
for(const [t,v] of [['1',100],['1.2',120],['.05',5],['0',0],['1,25',125],['５０％',5000],['٢٫٥٪',250],['١',100],['10000',1000000],
  ['0.001',null],['1e3',null],['1,000',null],['',null],['-1',null],['∞',null],['10000.01',null],['+2',null],['2%%',null]]){
  assert.equal(W.ticks(t),v);
}
assert.deepEqual(W.importRows([['Weight','Name'],['2','Lee A'],['2',''],['','Lee B']],1,0,true),[{name:'Lee A',weight:'2'},{name:'',weight:'2'},{name:'Lee B',weight:''}]);
assert.deepEqual(W.importRows(data,0,-1,false).map(r=>r.weight),['1','1','1']);
assert.equal(W.compile([{name:'X',weight:'0'}]).errors[0].key,'zero');
assert.equal(W.compile([{name:'X',weight:'3'},{name:'X',weight:'2'}]).items[1].label,'2 · X');
assert.equal(modelOf(Array(201).fill(1)).errors[0].key,'range');
assert.equal(modelOf([1,Infinity]).total,0);
let seed=0;
assert.deepEqual(Array.from(W.experiment(m,1000,()=>seed++).values()),[500,300,200]);
const saved={rows:a,history:[{label:'A',units:500,total:1000}],duration:5};
assert.deepEqual(W.read(saved),saved);
for(const palette of [0,1,2,3,4])for(const background of [0,1,2]){
  const visual={palette,background};
  assert.deepEqual(W.read({...saved,visual:{...visual,title:'private',landed:.7,units:99}}),{...saved,visual});
}
for(const visual of [null,[],{palette:5,background:2},{palette:1,background:3},{palette:'0',background:0}])
  assert.deepEqual(W.read({...saved,visual}),saved);
for(const suffix of ['.01','0','10000','1,25','๕.๕','٠٫٠١']){
  const rows=[...a,{name:' '.repeat(1100)+'Long',weight:'0'.repeat(80)+suffix}];
  const clean=W.fileRows(rows);
  assert.deepEqual(W.compile(rows),W.compile(clean));
  assert.deepEqual(W.read({...saved,rows:clean}).rows,clean);
}
assert.equal(W.read({...saved,rows:W.fileRows([{name:'Bad',weight:'0'.repeat(80)+'-1'}])}),null);

for(const bad of [{rows:[]},{rows:[{name:'',weight:'0'}]},{duration:19},{history:[{label:'x',units:9,total:7}]}])assert.equal(W.read({...saved,...bad}),null);
console.log('Weighted wheel:',draws,'pointer checks, decimal parsing, 200 sectors, exact odds, independent experiments and file validation passed.');

const header=['Weight','Name'],lines=[];
const imported=W.importRows([header,['2','A'],['',''],header,['3','']],1,0,true,lines);
assert.deepEqual(lines,[2,5]);
assert.deepEqual(W.compile(imported).errors,[{key:'invalidName',i:1}]);
assert.equal(W.importRows([header,header],1,0,false).length,2);

// Direct Excel pastes must never turn a roster ID into better odds.
{
  const src=require('fs').readFileSync(require('path').join(__dirname,'../assets/js/pick-weighted.js'),'utf8');
  const suggest=require('vm').runInNewContext(src.slice(src.indexOf('  function suggestColumns('),src.indexOf('  function mapSheet('))+';suggestColumns',{W});
  const headings={
    ko:['번호','이름','응모 수'],en:['ID','Name','Number of entries'],ja:['番号','名前','応募口数'],
    'zh-cn':['编号','姓名','抽奖次数'],'zh-tw':['編號','姓名','抽獎次數'],es:['Número','Nombre','Número de boletos'],
    fr:['Numéro','Nom','Nombre de tickets'],de:['Nummer','Name','Anzahl der Lose'],'pt-br':['Número','Nome','Número de bilhetes'],
    it:['Numero','Nome','Numero di biglietti'],nl:['Nummer','Naam','Aantal loten'],ru:['Номер','Имя','Количество билетов'],
    ar:['رقم','الاسم','عدد التذاكر'],hi:['संख्या','नाम','टिकटों की संख्या'],id:['Nomor','Nama','Jumlah tiket'],
    tr:['Numara','Ad','Bilet sayısı'],vi:['Số','Tên','Số lượng vé'],th:['หมายเลข','ชื่อ','จำนวนบัตร']
  };
  for(const [lang,t] of Object.entries(require('./weighted-copy.json'))){
    const [id,name,count]=headings[lang];
    for(const title of [null,count,t.weight]){
      for(const order of title?[[0,1,2],[2,0,1],[1,2,0]]:[[0,1],[1,0]]){
        const table=[[id,name,title],['1','A','3'],['9','B','2']].map(row=>order.map(i=>row[i]));
        const {names,weights,skipFirst}=suggest(table,order.length,t);
        assert.equal(skipFirst,true,lang);
        assert.equal(names,order.indexOf(1),lang);
        assert.equal(weights,order.indexOf(2),lang+' '+title);
        assert.deepEqual(W.importRows(table,names,weights,skipFirst).map(x=>x.weight),title?['3','2']:['1','1']);
      }
    }
  }
  for(const heading of ['학번','응모번호','참가 번호','티켓 번호','Ticket','Ticket ID','Student number','No.']){
    assert.equal(suggest([[heading,'Name'],['1','A'],['9','B']],2,require('./weighted-copy.json').en).weights,-1,heading);
  }
  for(const order of [[0,1],[1,0]]){
    const sheet=[['A','3'],['B','2']].map(row=>order.map(i=>row[i]));
    const result=suggest(sheet,2,require('./weighted-copy.json').en);
    assert.equal(result.weights,order.indexOf(1));assert.equal(result.skipFirst,false);
  }
  const sheets={"ko":["이름","학생 성명","팀명","점수"],
    "en":["Name","Full name","Team","Score"],
    "ja":["氏名","参加者名","チーム名","得点"],
    "zh-cn":["姓名","学生姓名","队名","分数"],
    "zh-tw":["姓名","學生姓名","隊名","分數"],
    "es":["Nombre","Nombre completo","Equipo","Puntuación"],
    "fr":["Nom","Nom complet","Équipe","Score"],
    "de":["Name","Vollständiger Name","Mannschaft","Punkte"],
    "pt-br":["Nome","Nome completo","Equipe","Pontuação"],
    "hi":["नाम","पूरा नाम","टीम","अंक"],
    "ar":["الاسم","الاسم الكامل","الفريق","النقاط"],
    "ru":["Имя","ФИО","Команда","Баллы"],
    "id":["Nama","Nama lengkap","Tim","Skor"],
    "tr":["Ad","Ad Soyad","Takım","Puan"],
    "it":["Nome","Nome e cognome","Squadra","Punteggio"],
    "vi":["Tên","Họ và tên","Tên đội","Điểm"],
    "th":["ชื่อ","ชื่อ-นามสกุล","ชื่อทีม","คะแนน"],
    "nl":["Naam","Volledige naam","Team","Score"]};
  const picker=require('../assets/js/pick-columns'),action=require('../assets/js/wheel-actions');
  for(const [lang,fields] of Object.entries(sheets)){
    const [name,full,group,score]=fields,t=require('./weighted-copy.json')[lang];
    for(const first of [name,full]){
      const data=[[group,first,'Email',score],['Green','A','a@example.invalid','9'],['Green','B','b@example.invalid','1']];
      const choice=picker.inspect(data,'names',action.rosterHeader);
      assert.equal(choice.column,'1',lang);
      assert.equal(choice.skip,true);
      assert.deepEqual(picker.select(choice,'1','',true),['A','B']);
      assert.deepEqual(picker.select(choice,'0','',true),['Green','Green']);
      for(const key of [score,'Email','Class','Age','Phone']){
        const sheet=[[first,key],['A','9'],['B','1']];
        const {names,weights,skipFirst}=suggest(sheet,2,t);
        assert.equal(names,0,lang);
        assert.equal(weights,-1,lang);
        assert.equal(skipFirst,true,lang);
        assert.deepEqual(W.importRows(sheet,names,weights,true).map(row=>row.weight),['1','1']);
        assert.deepEqual(W.importRows(sheet,names,1,true).map(row=>row.weight),['9','1']);
      }
      for(const count of [headings[lang][2],t.weight]){
        const layout=[group,first,count];
        assert.deepEqual(action.sheetHeader(layout),{name:1,weight:2},lang+' '+count);
        const plan=suggest([layout,['Green','A','1'],['Green','B','2']],3,t);
        assert.equal(plan.names,1);assert.equal(plan.weights,2);
      }
    }
  }
  assert.equal(W.personColumn(['이메일','성명 (필수)','점수']),1);
  assert.equal(W.personColumn(['E-mail','Full name *']),1);
  assert.equal(W.personColumn(['Email','Contact name for invoices']),-1);
  assert.equal(W.weightColumn(['Name','Weight','가중치']),-1);
  assert.equal(suggest([['Name','Weight','가중치'],['A','9','1']],3,require('./weighted-copy.json').en).weights,-1);
  console.log('Excel ID and weight recognition across 18 languages OK');
}
