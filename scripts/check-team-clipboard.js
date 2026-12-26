// Exercise the parser as shipped, using the same TSV reader as the browser.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=name=>fs.readFileSync('assets/js/'+name+'.js','utf8');
const context=vm.createContext({window:{},document:{documentElement:{lang:'ko'}},ui:{rosterInput:{dataset:{}},useSuffix:{checked:false}}});
vm.runInContext(read('pick-paste'),context);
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
assert.equal(parsed('Sample\t01').ambiguous,false);
console.log('Team import: literal numbers, explicit ratings, spaced ratings, TSV headers, cells, wheel and score-only rows passed.');
