'use strict';
// Exercise the same paste handler as the textarea without a system clipboard.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const window={},document={documentElement:{lang:'ko'},createElement:()=>({
  lastChild:{},setAttribute(){}
})};
vm.runInNewContext(fs.readFileSync('assets/js/pick-paste.js','utf8'),{
  window,document,InputEvent:class {},MutationObserver:class {observe(){}}
});
const paste=window.RPickPaste;
function insert(old,from,to,block,mode='list',sheet=false,parser=null){
  const field={value:old,selectionStart:from,selectionEnd:to,dataset:sheet?{sheet:'1'}:{},
    focus(){},addEventListener(){},dispatchEvent(){},
    setRangeText(text,start,end){
      this.value=this.value.slice(0,start)+text+this.value.slice(end);
      this.selectionStart=this.selectionEnd=start+text.length;
    }};
  if(parser)paste.setManualParser(field,parser);
  const handler=paste.bind(field,{append(){}},mode);
  let taken=false;
  handler({clipboardData:{types:[],getData:()=>block},preventDefault(){taken=true}});
  assert(taken);
  return field;
}
const block='Sam Lee\r\n007\r\n';
let count=0;
for(const sep of [' ', ',',';','|','/','\\','·','•','ㆍ','،','，','、','  ,  ']){
  const old=['A','B','C'].join(sep),i=old.indexOf('B');
  for(const [from,to,expected] of [
    [0,0,['Sam Lee','007','A','B','C']],
    [i,i+1,['A','Sam Lee','007','C']],
    [old.length,old.length,['A','B','C','Sam Lee','007']],
    [0,old.length,['Sam Lee','007']]
  ]){
    const field=insert(old,from,to,block);
    assert.equal(field.value,expected.join('\n'));
    assert.deepEqual([...paste.entries(field)],expected);
    count++;
  }
}
assert.equal(insert('Team A',0,0,block,'list',true).value,'Sam Lee\n007\nTeam A');
assert.equal(insert('Team A\nTeam B',0,0,block).value,'Sam Lee\n007\nTeam A\nTeam B');
assert.equal(insert('Team A',0,0,block,'ladder').value,'Sam Lee\n007\nTeam A');
assert.equal(insert('Team A',0,0,'007\t45\r\n','team').value,'007\t45\nTeam A');
const ladder=fs.readFileSync('assets/js/ladder.js','utf8');
const parse=vm.runInNewContext(ladder.slice(ladder.indexOf('  function parseLadderEntries('),
  ladder.indexOf('  function joinResults('))+
  '({participants:text=>parseLadderEntries(text,{allowDuplicates:true}),results:text=>parseResultEntries(text,{allowDuplicates:true})})',
  {MAX_PARTICIPANTS:100,ui:{inputParticipants:{dataset:{}},inputResults:{dataset:{}}}});
assert.equal(insert('Sam Lee,Pat',11,11,block,'ladder',false,parse.participants).value,
  'Sam Lee\nPat\nSam Lee\n007');
assert.equal(insert('Gold(2),Silver',14,14,'Box (3)\r\n','ladder',false,parse.results).value,
  'Gold\nGold\nSilver\nBox (3)');
assert.equal(insert('Gold(2)',0,0,block,'ladder',true,parse.results).value,
  'Sam Lee\n007\nGold(2)');
console.log('Paste cases passed:',count+7);
