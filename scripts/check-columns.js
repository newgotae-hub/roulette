'use strict';
const fs=require('node:fs'),A=require('node:assert/strict'),vm=require('node:vm');
const C=require('../assets/js/pick-columns');
const {ALL_LOCALES}=require('./legal-shared');
const w={};
vm.runInNewContext(fs.readFileSync('assets/js/pick-paste.js','utf8'),{window:w,document:{documentElement:{lang:'en'}}});
const rows=s=>w.RPickPaste.rows(s);
const samples=['이름','Name','氏名','姓名','名字','Nombre','Nom','Name','Nome','नाम','الاسم','Имя','Nama','Nome','Ad Soyad','Họ và tên','ชื่อ','Naam'];
let count=0;
for(const key of samples){
  const header=['ID',key,'Group'];
  const records=[header,['01','A','1'],['02','A','1'],header.slice(),['03',key,'2']];
  for(const kind of ['names','tickets']){
    const data=C.inspect(records,kind),clean=C.withoutRepeatedHeaders(data);
    A.deepEqual(C.select({...data,rows:clean},data.column,'',true),kind==='names'?['A','A',key]:['01','02','03']);
    A.equal(data.rows.length,5);
  }
  A.deepEqual(C.withoutRepeatedHeaders(C.inspect([[key],['A'],[key],['A']])),[[key],['A'],['A']]);
  const plain=C.inspect([['1','A'],['1','A']]);
  A.equal(C.withoutRepeatedHeaders(plain).length,2);
  const input='\uFEFFId\t'+key+'\tScore\r\n001\t"Lee ""Elle"", A"\t8\n002\t"Team\n07"\t6\r\n003\t\t5\n004\tTeam 07\t9\r\n';
  const data=C.inspect(rows(input));
  A.equal(data.column,'1');
  A.equal(data.skip,true);
  A.deepEqual(C.select(data,data.column,'',data.skip),['Lee "Elle", A','Team 07','Team 07']);
  A.deepEqual(C.select(data,'1','0',true),['001 Lee "Elle", A','002 Team 07','004 Team 07']);
  A.deepEqual(C.select(data,'1','1',true),['Lee "Elle", A','Team 07','Team 07']);
  A.equal(C.select(data,'all','0',true).length,11);
  A.equal(C.select(data,'all','',false).length,14);
  A.equal(C.inspect(rows(input),'tickets').column,'0');
  count++;
}
A.equal(C.inspect(rows('A B\nE F\n')),null);
A.equal(C.inspect(rows('A B\tC D\tE F\n')),null);
A.equal(C.inspect(rows('이름\n하나\n둘')).skip,true);
A.equal(C.inspect(rows('A B\tC D\nE F\tG H\n')).column,'all');
A.equal(C.inspect(rows('01\tA\n02\tB\n')).column,'1');
A.equal(C.inspect(rows('응모권 번호\t학생 이름\n002\t채윤\n'),'tickets').column,'0');
A.equal(C.inspect(rows('학번\t학생\t성적\n002\t채윤\t99\n')).column,'1');
A.equal(C.inspect(rows('이름\t경품\n혜진\t1등\n'),'results').column,'1');
A.equal(C.inspect(rows('1\t2\n3\t4\n')).column,'all');
A.deepEqual(C.select(C.inspect(rows('1\tA\n2\t<img>\n')), '1'),['A','<img>']);
const available=require('./draw-routes.json');
for(const lang of ALL_LOCALES){
  const b=lang==='ko'?'':lang+'/';
  for(const key of ['', 'luckydraw','raffle-tickets','seating-chart','ladder','party',...Object.values(available)]){
    const page=fs.readFileSync(b+(key?key+'/':'')+'index.html','utf8');
    const match=page.match(/<!--sheet-choice-->([\s\S]*?)<!--\/sheet-choice-->/)?.[1];
    A.ok(match?.includes(require('./column-copy.json')[lang].source),lang+' '+key);
    A.ok(match.includes('data-clarity-mask="true"'));
    A.equal((page.match(/id="rp-sheet-dialog"/g)||[]).length,1);
    for(const file of ['pick-paste.js','pick-columns.css','pick-columns.js'])A.ok(page.includes(file+'?v='),lang+' '+key+' '+file);
  }
}
console.log('Excel selection:',count,'localized headers and all single-column, grid, ID, blank, quoted, ticket, prize and duplicate cases passed.');
