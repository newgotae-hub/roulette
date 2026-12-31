// Exercise the parser as shipped, using the same TSV reader as the browser.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=name=>fs.readFileSync('assets/js/'+name+'.js','utf8');
const context=vm.createContext({window:{},document:{documentElement:{lang:'ko'}},ui:{rosterInput:{dataset:{}},useSuffix:{checked:false}}});
vm.runInContext(read('pick-paste'),context);
vm.runInContext(read('team-scores'),context);
const source=read('team-generator');
const start=source.indexOf('function parseScoreToken('),end=source.indexOf('function getSelectedMode()',start);
assert.ok(start>=0&&end>start);
vm.runInContext(source.slice(start,end),context);
function parsed(raw,use=false,hand=false){
  context.ui.useSuffix.checked=use;
  context.ui.rosterInput.dataset.fromWheel=hand?'1':'';
  return JSON.parse(JSON.stringify(context.parseRoster(raw)));
}
const list=(...input)=>parsed(...input).players.map(p=>[p.name,p.hasScore?p.score:null]);
assert.deepEqual(list('Team 07\nRoom 101\nLee J. 2'),[['Team 07',null],['Room 101',null],['Lee J. 2',null]]);
assert.deepEqual(list('Team 07\nRoom 101',true),[['Team',7],['Room',101]]);
assert.deepEqual(list('Name Score\nTeam 07\nRoom 101'),[['Team',7],['Room',101]]);
assert.deepEqual(list('名字 3\t87\r\n名字 5\t92'),[['名字 3',87],['名字 5',92]]);
assert.deepEqual(list('이름\t점수\r\n김 01\t85\r\n\t33\r\nAnn Rose\t97.5'),[['김 01',85],['Ann Rose',97.5]]);
assert.deepEqual(list('点数\t氏名\n42\tA 2\n81\tB 5'),[['A 2',42],['B 5',81]]);
assert.deepEqual(list('Nombre\nAna 3\nJosé 4',true),[['Ana 3',null],['José 4',null]]);
assert.deepEqual(list('Lee / 90\nFran,89\nAri|78'),[['Lee',90],['Fran',89],['Ari',78]]);
assert.deepEqual(list('A 1\tB 2\nC 3\tD 4'),[['A 1',null],['B 2',null],['C 3',null],['D 4',null]]);
assert.deepEqual(list('A 1\nB / 2',true,true),[['A 1',null],['B / 2',null]]);
assert.deepEqual(list('Name\tScore\nA\t1e308\nB\t0\nC\t,\nD\t-2,5'),[['A',null],['B',0],['C',null],['D',-2.5]]);
assert.equal(parsed('Sample 01').ambiguous,true);
// A mistyped rating under an explicit heading is not an intentionally empty cell.
const badGrades=parsed('Name\tScore\n007\t90\n\tbad\n008\t8O\n009\t\n\nScore\tName\n-12.5\tTwo\n?\tThree');
assert.deepEqual(badGrades.invalidRatings,[2,5]);
assert.equal(badGrades.missingCount,3);
assert.equal(badGrades.imputedScore,38.75);
assert.deepEqual(parsed('Name\tScore\nA\t0\nB\t\nC\t12,5').invalidRatings,[]);
assert.deepEqual(parsed('A\tB\nC\tD').invalidRatings,[]);
assert.deepEqual(parsed('Name\tScore\nA\tbad',false,true).invalidRatings,[]);
assert.deepEqual(list('Name\tScore\nA\t1,250\nB\t0,125'),[['A',1250],['B',0.125]]);
assert.equal(parsed('Sample\t01').ambiguous,false);
const headers=['이름','Name','氏名','姓名','名字','Nombre','Nom','Name','Nome','नाम','الاسم','Имя','Nama','Nome','Ad Soyad','Họ và tên','ชื่อ','Naam'];
for(const name of headers){
  assert.deepEqual(list('Score\t'+name+'\n10\tA\n20\t\n30\tB\nC\nD'),[['A',10],['B',30],['C',null],['D',null]]);
  assert.deepEqual(list('Score\t'+name+'\n10\tA\n'+name+'\nTeam 07\nTeam 08'),[['A',10],['Team 07',null],['Team 08',null]]);
  assert.deepEqual(list('ID\t'+name+'\n1\tA\nID\t'+name+'\n2\tB'),[['A',null],['B',null]]);
  assert.deepEqual(list('A\t30\nID\t'+name+'\tClass\n3\tB\t44'),[['A',30],['B',null]]);
  const mixed=parsed(name+'\tScore\nA\t10\nB\t\nScore\t'+name+'\n20\tC\n30\tD');
  assert.equal(mixed.imputedScore,20);
  assert.equal(mixed.scoredCount,3);
  assert.deepEqual(mixed.players.map(p=>[p.id,p.name,p.score]),[[1,'A',10],[2,'B',20],[3,'C',20],[4,'D',30]]);
  assert.deepEqual(list(name+'\nSam Lee\n'+name+'\nTeam 07'),[['Sam Lee',null],['Team 07',null]]);
}
assert.deepEqual(list('A\t1\nB\t2\n점수\t이름\n3\tC'),[['A',1],['B',2],['C',3]]);
assert.deepEqual(list('A\t1\nName\t7'),[['A',1],['Name',7]]);
assert.deepEqual(list('A\nName\nB'),[['A',null],['Name',null],['B',null]]);
// Check the actual labels people copy from the localized examples, exported
// team lists and the balance worksheet. A match score or lock is not a rating.
const localCopy=JSON.parse(read('team-generator-i18n').match(/const dataMap = (\{[^\r\n]+\})/)[1]);
for(const lang of require('./legal-shared').ALL_LOCALES){
  const example=localCopy[lang],b=require('./balance-copy.json')[lang];
  const position=require('./party-report-copy.json')[lang].row,match=require('./team-editor-copy.json')[lang].match;
  const fromRows=(...rs)=>list(rs.map(r=>r.join('\t')).join('\n'));
  const result=[['007',86],['A',0]];
  assert.deepEqual(fromRows([example.exampleHeaderName,example.exampleHeaderScore],['007',86],['A',0]),result,lang+' visible example');
  assert.deepEqual(fromRows([b.team,position,b.name,b.score,match],['Blue',2,'007',86,10],['Red',1,'A',0,9]),result,lang+' full export');
  assert.deepEqual(fromRows([b.team,b.name,b.score,b.lock],['Blue','007',86,1],['Red','A',0,0]),result,lang+' balance export');
  assert.deepEqual(fromRows([b.team,position,b.name],['Blue',2,'007'],['Red',1,'A']),[['007',null],['A',null]],lang+' no ratings');
}
// Both entry points must parse Excel cells in the page language.
const parser=require('../assets/js/team-scores');
for(const lang of require('./legal-shared').ALL_LOCALES){
  const parse=parser(lang);
  const comma=['fr','de','es','pt-br','ru','it','vi','tr','id','nl'].includes(lang);
  assert.equal(parse('1,250'),comma?1.25:1250,lang);
  assert.equal(parse('0,125'),0.125,lang);
  assert.equal(parse('1.250'),1.25,lang+' decimal export');
  const pct=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:3,useGrouping:false});
  for(const value of [0,0.125,12.5,80,-12.25,1234.75]){
    const cell=pct.format(value/100);
    assert.equal(parse(cell),value,lang+' percent '+cell);
  }
  for(const bad of ['%5%','%%5','5%%','1%2','%+5','1\t%','1\u200e2%','1\u061c2٪'])assert(Number.isNaN(parse(bad)),lang+' '+bad);
  for(const value of [0,0.125,12.5,1234.5,-12.25,123456.75]){
    const text=new Intl.NumberFormat(lang).format(value);
    assert.equal(parse(text),value,lang+' '+text);
  }
  for(const bad of ['1,,3','123,45.6','1 2','1\t2','1;2','10%%','--10','1.2.3','1..2'])assert(Number.isNaN(parse(bad)),lang+' '+bad);
}
assert.equal(parser('hi')('१,२३,४५६.७५'),123456.75);
assert.equal(parser('tr')('-%12,25'),-12.25);
assert.equal(parser('ar')('\u061c-١٢٫٢٥٪\u061c'),-12.25);
assert.equal(parser('ar')('\u200e-12.25\u200e%\u200e'),-12.25);
assert.ok(Number.isNaN(parser('en')('%12')));
assert.equal(parser('ar')('\u061c-١٢٫٢٥'),-12.25);
assert.ok(Number.isNaN(parser('ar')('1\u200e2')));
console.log('Team import: literal numbers, explicit ratings, spaced ratings, TSV headers, cells, wheel and score-only rows passed.');

for(const text of ['١٢٫٥','۱۲٫۵','१२.५','๑๒.๕','１２．５','12,5','12.5 %']){
  assert.equal(context.parseScoreToken(text),12.5,text);
}
for(const text of ['1,2,3','12%3','9 9','0x10','1\t2','--2'])assert.equal(context.parseScoreToken(text),null,text);
for(const text of ['1.234,5','1,234.5','1 234,5','١٬٢٣٤٫٥'])assert.equal(context.parseScoreToken(text),1234.5,text);
