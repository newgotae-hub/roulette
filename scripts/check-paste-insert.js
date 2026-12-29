'use strict';
// Exercise the same paste handler as the textarea without a system clipboard.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
let syntheticButton,clipboard='';
const window={},document={documentElement:{lang:'ko'},createElement:()=>({
  lastChild:{},setAttribute(){}
})};
vm.runInNewContext(fs.readFileSync('assets/js/pick-paste.js','utf8'),{
  window,document,navigator:{clipboard:{readText:async()=>clipboard}},InputEvent:class {},MutationObserver:class {observe(){}}
});
const paste=window.RPickPaste;
function insert(old,from,to,block,mode='list',sheet=false,parser=null,review=null,excel=false,button=false){
  const field={value:old,selectionStart:from,selectionEnd:to,dataset:sheet?{sheet:'1'}:{},
    focus(){},addEventListener(){},dispatchEvent(){},
    setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b},
    setRangeText(text,start,end){
      this.value=this.value.slice(0,start)+text+this.value.slice(end);
      this.selectionStart=this.selectionEnd=start+text.length;
    }};
  if(parser)paste.setManualParser(field,parser);
  const handler=paste.bind(field,{append(el){if(el.id)syntheticButton=el}},mode,review);
  if(button)return field;
  let taken=false;
  handler({clipboardData:{types:excel?['text/html']:[],getData:key=>key==='text/html'?'<table></table>':block},preventDefault(){taken=true}});
  assert(taken);
  return field;
}
const block='Sam Lee\r\n007\r\n';
let count=0;
for(const sep of [' ', ',',';','|','/','\\','·','•','ㆍ','،','，','、','؛','；','\u00a0','\u202f','  ,  ']){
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
// A full unstructured paste can be reviewed without changing the roster.
let commit,reviews=0;
const review=(raw,apply)=>{reviews++;assert.equal(raw,'Sam Lee, Jo Park');commit=apply;return true};
const prepared=insert('ONE',0,3,'Sam Lee, Jo Park','list',false,null,review);
assert.equal(prepared.value,'ONE');
commit(['Sam Lee','Jo Park']);
assert.deepEqual([...paste.entries(prepared)],['Sam Lee','Jo Park']);
const pending=insert('',0,0,'Sam Lee, Jo Park','list',false,null,review);
pending.value='newer';
commit(['Sam Lee','Jo Park']);
assert.equal(pending.value,'newer');
const oneCell=insert('',0,0,'Sam Lee, Jo Park','list',false,null,review,true);
assert.deepEqual([...paste.entries(oneCell)],['Sam Lee, Jo Park']);
const grid=insert('',0,0,'A, Team\tB Team\r\n','list',false,null,review);
assert.deepEqual([...paste.entries(grid)],['A, Team','B Team']);
insert('ORBIT',2,2,'insert','list',false,null,review);
assert.equal(reviews,2);
// A one-line button paste can be appended or replace the selection. Reviewing it
// must not change the original input before confirmation, even after re-entry.
async function checkButton(){
  let append,commit;
  const offer=(raw,apply,action,extra)=>{
    assert.equal(raw,clipboard);assert.equal(action,true);
    append=extra;commit=apply;return true;
  };
  for(const [from,to,add] of [[0,0,true],[1,2,true],[0,3,false]]){
    const field=insert('A B',from,to,'','list',false,null,offer,false,true);
    clipboard='C D';await syntheticButton.onclick();
    assert.equal(append,add);assert.equal(field.value,'A B');
    commit(['C','D']);
    assert.deepEqual([...paste.entries(field)],add?['A','B','C','D']:['C','D']);
  }
  const stale=insert('A B',0,0,'','list',false,null,offer,false,true);
  await syntheticButton.onclick();stale.value='CHANGED';commit(['C D']);
  assert.equal(stale.value,'CHANGED');
  console.log('Paste cases passed:',count+7,'plus button append, review, stale input, literal cell and range checks');
}
checkButton().catch(e=>{console.error(e);process.exitCode=1});
