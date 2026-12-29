'use strict';
const fs=require('node:fs'),A=require('node:assert/strict'),vm=require('node:vm');
const {asset,prefix}=require('./event-page'),{ALL_LOCALES:langs}=require('./legal-shared');
const columns=require('../assets/js/pick-columns');
for(const f of ['pick-wheel','pick-weighted','wheel-actions','wheel-library'])new vm.Script(fs.readFileSync('assets/js/'+f+'.js','utf8'),{filename:f});
const F=require('../assets/js/wheel-actions'),W=require('../assets/js/weighted-engine');
const P=require('../assets/js/presentation-engine'),R=require('../assets/js/record-sheet'),book=require('../assets/js/pick-workbook');
const weighted=require('./weighted-copy.json'),body=require('./wheel-actions-copy.json');
const read=f=>fs.readFileSync(f,'utf8');
// Exercise the actual shortcut and transfer handlers independently of animation timing.
{
  const src=read('assets/js/pick-wheel.js');
  const fragment=(start,end)=>{
    const a=src.indexOf(start),b=src.indexOf(end,a+1);
    A.ok(a>=0&&b>a,start);return src.slice(a,b);
  };
  const context={page:0,pageSize:100,matched:null};
  const canAdd=vm.runInNewContext(fragment('  function canPrependWinner(', '  function history(')+';canPrependWinner',context);
  for(const size of [2,10,100,101,102,201,10000]){
    const pane={childElementCount:Math.min(100,size-1),firstElementChild:{dataset:{index:String(size-2)}}};
    A.equal(canAdd(pane,size),true);
    context.page=1;A.equal(canAdd(pane,size),false);context.page=0;
    for(const indices of [[],[0]]){context.matched=indices;A.equal(canAdd(pane,size),false)}
    context.matched=null;
    A.equal(canAdd({...pane,childElementCount:pane.childElementCount-1},size),false);
    A.equal(canAdd({...pane,firstElementChild:{dataset:{}}},size),false);
  }
  A.equal(canAdd({childElementCount:1},1),false);

  let down,spins=0,hit=true,opened=false;
  const button={getBoundingClientRect:()=>({top:0,left:0,width:44,height:44}),contains:el=>el===button};
  const state={busy:false,example:false,entries:['A','B']};
  const document={body:{},addEventListener:(kind,cb)=>{A.equal(kind,'keydown');down=cb},
    elementFromPoint:()=>hit?button:null,querySelector:()=>opened};
  vm.runInNewContext(fragment('  function spinShortcut(e){',"  for(const el of document.querySelectorAll('#guide"),{document,state,$:()=>button,spin:()=>spins++});
  function press(flags={}){
    let blocked=false;
    down({target:document.body,code:'Space',preventDefault(){blocked=true},...flags});
    return blocked;
  }
  for(const flag of ['repeat','defaultPrevented','isComposing','ctrlKey','altKey','metaKey','shiftKey'])A.equal(press({[flag]:true}),false,flag);
  for(const options of [{keyCode:229},{code:'Enter'},{target:button}])A.equal(press(options),false);
  hit=false;A.equal(press(),false);hit=true;
  opened=true;A.equal(press(),false);opened=false;
  A.equal(spins,0);A.equal(press(),true);A.equal(spins,1);

  const bind=new vm.Script(fragment('  const toolLinks=document.querySelectorAll(', "  document.querySelectorAll('.rp-wheel-layout [data-close]"));
  for(const lang of langs){
    const base=prefix(lang);
    const paths={'team-generator':'rp:teams','seating-chart':'rp:seats',party:'rp:party',ladder:null,'guides/balanced-team-generator':null};
    const links=Object.keys(paths).map(name=>({name,pathname:base+name+'/',hasAttribute:()=>false,addEventListener(type,fn){this.click=fn}}));
    let sent;
    bind.runInNewContext({state,base,document:{querySelectorAll:()=>links},transfer:key=>{sent=key}});
    for(const link of links){
      const click=(opts={})=>{
        let prevented=false;sent=null;link.click({...opts,preventDefault(){prevented=true}});return [prevented,sent];
      };
      state.busy=true;
      A.deepEqual(click(),[true,null]);
      for(const flag of ['shiftKey','metaKey','ctrlKey','altKey','button'])A.deepEqual(click({[flag]:true}),[false,null]);
      state.busy=false;
      A.deepEqual(click(),[!!paths[link.name],paths[link.name]],lang+' '+link.name);
      state.example=true;A.deepEqual(click(),[false,null]);state.example=false;
    }
  }
}
const w={};
vm.runInNewContext(read('assets/js/pick-paste.js'),{window:w,document:{documentElement:{lang:'ko'}}});
const {rows}=w.RPickPaste;
const people=['007','Jamie Park','Jamie Park','A, Team','=1+1','<script>','김 "별"'];
const time='10:49:23',history=people.map(name=>({name,time}));
A.deepEqual(JSON.parse(JSON.stringify(rows(F.winnerColumn(history)))),people.map(x=>[x==='=1+1'?"'=1+1":x]));
A.equal(F.winnerColumn([{name:'Sam Lee'},{name:'Sam Lee'}]),'Sam Lee\r\nSam Lee\r\n');
const recipients=langs.map(l=>JSON.parse(read('.'+prefix(l)+'guides/winner-records/index.html').match(/id="rec-copy">(.+?)<\/script>/)[1]));
const tsv=matrix=>matrix.map(r=>r.map(v=>/["\t\n]/.test(v)?'"'+v.replaceAll('"','""')+'"':v).join('\t')).join('\r\n');

function exerciseTransfers(labels){
  const storage=new Map(),destinations=[],warnings=[],confirmations=[];
  const node=()=>({replaceChildren(){},textContent:'',dataset:{label:'Apply'},setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},removeAttribute(k){delete this[k]},append(){},prepend(){},before(){},after(){},parentElement:{after(){}},children:[],contains:()=>true});
  const parts=Object.fromEntries(['wheel-actions-copy','rp-bridge','export-history','rp-next-tools','rp-sheet-weighted','rp-sheet-weighted-error','rp-weight-rows','rp-sheet-values','rp-sheet-weights','rp-sheet-apply','rp-jump-weights'].map(k=>[k,node()]));
  parts['wheel-actions-copy'].textContent=JSON.stringify(labels);
  const listen={},base='/',scope={clearTimeout,module:{},window:{RPWeighted:W},
    document:{getElementById:k=>parts[k],createElement:node,createDocumentFragment:node,addEventListener:(k,f)=>listen[k]=f},
    sessionStorage:{setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    location:{origin:'https://example.test',assign:s=>destinations.push(s)}
  };
  let approved=false;
  scope.window.confirm=message=>{confirmations.push(message);return approved};
  vm.runInNewContext(read('assets/js/wheel-actions.js'),scope);
  const state={busy:false,history:[],entries:['007'],example:false};
  const panel=scope.window.RPWheelActions.attach({state,base,notify:x=>warnings.push(x),blocked:'unavailable'});
  const input={data:{rows:[['Name','Weight'],['A','3'],['B','2']]},primary:{value:'0'},prefix:{value:''},
    skip:{checked:false},swap:{checked:false},isReplacement:false,dialog:{...node(),open:true,close(){this.open=false}}};
  const action=parts['rp-sheet-weighted'],error=parts['rp-sheet-weighted-error'];
  const extra=panel.sheet(input);
  A.equal(parts['rp-sheet-apply'].dataset.label,labels.withoutWeights);
  A.ok(labels.withoutWeights&&labels.withWeights&&labels.leaveSheet);
  for(const prop of ['weight','chance','item','zero','range','invalid','invalidName','sameColumn'])A.ok(labels.weightSheet[prop]);
  const original=input.data.rows;
  input.swap.checked=true;
  for(const [rows,key] of [
    [[['A','3'],['B','-2']],'invalid'],[[['B','1.123']],'invalid'],[[['B','']],'invalid'],
    [[['B','0'],['A','0']],'zero'],[[['','5']],'invalidName'],[[['B','0'.repeat(70)+'1']],'invalid'],
    [Array.from({length:201},()=>['B','1']),'range']
  ]){
    input.data.rows=[original[0],...rows];extra.update();
    A.equal(error.hidden,false);A.ok(error.textContent.includes(labels.weightSheet[key]),key);
    A.equal(action.disabled,true);action.onclick();A.equal(storage.size,0);
  }
  input.data.rows=original;input.prefix.value='1';extra.update();
  A.equal(error.textContent,labels.weightSheet.sameColumn);A.equal(action.disabled,true);
  input.prefix.value='';input.swap.checked=false;
  extra.update();A.equal(action.hidden,true);A.equal(error.textContent,labels.replaceFirst);
  action.onclick();A.equal(destinations.length,0);
  input.swap.checked=true;extra.update();A.equal(action.hidden,false);A.equal(error.hidden,true);
  input.swap.checked=false;action.onclick();A.equal(destinations.length,0);
  input.swap.checked=true;extra.update();action.onclick();extra.close();
  A.deepEqual(destinations,['/weighted-wheel/']);
  A.deepEqual(JSON.parse(storage.get('rp:weighted-wheel:wheel')).data.rows,[{name:'A',weight:'3'},{name:'B',weight:'2'}]);
  A.equal(error.textContent,'');A.equal(action.hidden,true);A.equal(action.onclick,null);
  A.equal(parts['rp-sheet-apply'].dataset.label,'Apply');
  const fresh=panel.sheet({...input,isReplacement:true,swap:{checked:false}});
  fresh.update();A.equal(action.hidden,false);fresh.close();
  storage.clear();
  const activate=()=>listen.click({button:0,preventDefault(){},target:{closest:()=>({origin:scope.location.origin,pathname:'/weighted-wheel/'})}});
  state.entries=Array.from({length:201},(_,i)=>'T'+i);activate();
  A.equal(destinations.length,1);A.equal(confirmations.length,1);
  A.ok(confirmations[0].includes(labels.openWithout));A.equal(storage.size,0);
  approved=true;activate();A.equal(destinations.length,2);A.equal(storage.size,0);
  state.busy=true;activate();A.equal(destinations.length,2);A.equal(confirmations.length,2);
  state.busy=false;approved=false;
  parts['rp-edit-weights']=node();
  parts['rp-edit-weights-error']={...node(),scrollIntoView(){}};
  parts['rp-odds']={open:true};
  const edit=parts['rp-edit-weights'],errorText=parts['rp-edit-weights-error'];
  panel.prepareWeights(201);edit.onclick();
  A.equal(destinations.length,2);A.equal(errorText.textContent,labels['weighted-wheel']);
  state.entries=['A','B','A'];state.history=[{name:'B'}];panel.prepareWeights(2);
  A.equal(errorText.hidden,true);edit.onclick();A.equal(destinations.length,2);
  A.equal(confirmations.at(-1),labels.leaveWeights);A.equal(storage.size,0);
  approved=true;edit.onclick();A.equal(destinations.length,3);
  A.deepEqual(JSON.parse(storage.get('rp:weighted-wheel:wheel')).data.rows,[{name:'A',weight:'2'},{name:'B',weight:'1'}]);
  parts['rp-odds'].open=false;edit.onclick();A.equal(destinations.length,3);
  approved=false;storage.clear();input.dialog.open=true;
  const again=panel.sheet(input);again.update();
  action.onclick();A.equal(confirmations.at(-1),labels.leaveSheet);A.equal(input.dialog.open,true);
  A.equal(storage.size,0);A.equal(destinations.length,3);
  approved=true;action.onclick();A.equal(destinations.length,4);A.equal(input.dialog.open,false);
  A.deepEqual(JSON.parse(storage.get('rp:weighted-wheel:wheel')).data.rows,[{name:'A',weight:'3'},{name:'B',weight:'2'}]);
  again.close();
}

// The back path has no fallback to a different wheel or an earlier visit.
{
  const source=read('assets/js/pick-wheel.js');
  const take=source.slice(source.indexOf('function backFromWeights()'),source.indexOf('// A page restored by the browser'));
  const file=require('../assets/js/wheel-file'),settings={palette:1,seconds:4,duplicates:false,exclude:true};
  const names=['007','X','007'],json=file.pack({names,settings},false);
  function restore(part={},type='back_forward'){
    let raw=JSON.stringify({entry:'original',route:'/en/',locale:'en',created:99000,json,...part});
    const env={lang:'en',Date:{now:()=>100000},sessionStorage:{getItem:()=>raw,removeItem:()=>{raw=null}},
      location:{pathname:'/en/'},performance:{getEntriesByType:()=>[{type}]},
      window:{navigation:{currentEntry:{id:'original'}},RPWheelFile:file}};
    const restored=vm.runInNewContext(take+';backFromWeights()',env);
    A.equal(raw,null);
    return restored;
  }
  A.deepEqual(restore().names,names);A.deepEqual(restore().settings,settings);
  A.equal(restore({json:file.pack({names,settings,history:[{name:'X',time:'10:00'}]},true)}).history[0].name,'X');
  const finished=file.pack({names:[],settings,history:[{name:'X',time:'10:00',draw:1}]},true);
  const last=restore({json:finished,before:{names:['X'],example:false}});
  A.deepEqual(last.names,[]);A.equal(last.history[0].name,'X');
  A.equal(last.before.names[0],'X');
  A.equal(restore({json:finished,entry:'another-wheel'}),undefined);
  for(const p of [{entry:'different'},{route:'/'},{created:100001},{created:10000},{created:null},{json:'{'},{locale:'ja'}]){
    A.equal(restore(p),undefined);
  }
  A.equal(restore({},'reload'),undefined);A.equal(restore({},'navigate'),undefined);
}
async function main(){
  let paths=0,imports=0;
  for(const l of langs){
    const html=read('.'+prefix(l)+'index.html'),t=weighted[l];
    const copy=JSON.parse(html.match(/id="rp-copy">([^<]+)/)[1]);
    const {title,count,rule,stop,stopping,restore,excel,pause,next,finish,resume,review,restoreSeries,...guide}=require('./wheel-series-copy.json')[l];
    for(const value of [pause,next,finish,resume,review,restoreSeries])A.ok(value?.trim(),l);
    A.deepEqual(copy.series,{...require('./wheel-count-copy.json')[l].people,title,count,rule,stop,stopping,restore,excel,pause,next,finish,resume,review,restoreSeries},l);
    for(const [key,text] of Object.entries(guide))A.equal(copy[key],text,l+' '+key);
    A.equal((html.match(/id="faq\d+-q"/g)||[]).length,6,l);
    const labels=JSON.parse(html.match(/id="wheel-actions-copy">(.+?)<\/script>/)[1]);
    A.equal(labels.lang,l);
    A.equal(labels.split.length,7);
    A.equal(labels.split[6],body[l].appendList);
    A.ok(labels.split[6].trim()&&labels.split[6]!==labels.split[4]);
    A.ok(labels.split.every(s=>s.trim()),'separator choices '+l);
    A.deepEqual([labels.range.open,labels.range.use],require('./wheel-number-copy.json')[l]);
    for(const key of ['bounds','first','last','prefix','skip','previous','invalid','empty','limit','prefixError'])A.ok(labels.range[key]?.trim(),l+' '+key);
    A.equal(copy.exactMatch,require('./exact-match.json')[l]);
    A.ok(labels.tiers.skip&&labels.tiers.open&&guide.guideStep2Body.includes(labels.tiers.open),l);
    A.ok(labels.openWithout&&labels.replaceFirst);
    exerciseTransfers(labels);
    for(const key of ['copyNames','copied','copyOrder','copyPrompt','excel','csv','nameLimit','weightLimit','weighted-wheel','presentation-order','pending','editWeights','leaveWeights','weightedName','stay'])A.ok(labels[key],key+' '+l);
    A.ok(html.includes(body[l].save));
    A.ok(html.includes(body[l].withWeights));
    A.equal(html.split('id="rp-next-tools"').length,2);
    A.equal(html.split('id="rp-sheet-weighted"').length,2);
    for(const name of ['js/pick-wheel.js','js/weighted-engine.js','js/pick-workbook.js','js/ticket-range.js','js/wheel-prizes.js','js/pick-columns.js','js/wheel-actions.js','css/pick-wheel.css']){
      A.equal(html.split(asset('/assets/'+name)).length,2,l+' '+name);
    }
    A.ok(html.indexOf('weighted-engine.js')<html.indexOf('wheel-actions.js')&&html.indexOf('wheel-actions.js')<html.indexOf('pick-wheel.js'));
    const nav=html.match(/<nav id="rp-next-tools"[^>]*>(.+?)<\/nav>/)[1];
    for(const [slug,js] of [['weighted-wheel','pick-weighted'],['presentation-order','pick-presentation']]){
      A.ok(nav.includes('href="'+prefix(l)+slug+'/"'));
      const target=read('.'+prefix(l)+slug+'/index.html');
      A.ok(target.includes(asset('/assets/js/'+js+'.js')));
    }
    for(const reversed of [true,false]){
      const sample=[[t.item,t.weight,'Group'],['퀴즈 1','50%','Q1'],['007','30','Q2'],['퀴즈 1','20','Q3'],['α','0','Q4']];
      const input=rows(tsv(sample.map(([a,b,c])=>reversed?[b,c,a]:[a,b,c])));
      const hdr=F.sheetHeader(input[0]);
      A.deepEqual(hdr,reversed?{name:2,weight:0}:{name:0,weight:1},l);
      const repeated=columns.inspect([...input.slice(0,2),input[0].slice(),...input.slice(2)],'names',F.sheetHeader);
      A.equal(repeated.column,String(hdr.name));
      A.equal(repeated.skip,true);
      A.deepEqual(columns.withoutRepeatedHeaders(repeated),[...input]);
      const result=F.fromSheet(input,hdr.name,hdr.weight);
      A.deepEqual(result.rows.map(v=>v.name),['퀴즈 1','007','퀴즈 1','α']);
      const model=W.compile(result.rows);
      A.deepEqual(model.items.map(x=>x.units/model.total),[.5,.3,.2]);
      A.ok(!JSON.stringify(result).includes('Q2'));
      A.equal(result.history.length,0);
      A.equal(F.fromSheet(input,hdr.name,hdr.weight,String(hdr.weight)),null);
      A.equal(F.fromSheet(input,hdr.name,hdr.weight,reversed?'1':'2').rows[1].name,'Q2 007');
      imports++;
    }
    A.equal(F.workbook([{...history[0],draw:100}],labels).rows[0][0],100);
    const data=F.workbook(history,labels),text=await book.write(data).text();
    A.equal(data.rtl,l==='ar');
    A.ok(text.includes('t="inlineStr"><is><t xml:space="preserve">007</t>'));
    A.ok(text.includes('t="inlineStr"><is><t xml:space="preserve">=1+1</t>'));
    A.ok(!text.includes('<f>')&&!text.includes('<script>'));
    const table=rows(tsv([data.columns,...data.rows]));
    for(const target of recipients){
      A.deepEqual(R.parse(table,target),people.map((n,i)=>[i+1,n,time,'',0]));
      paths++;
    }
  }
  for(const heading of ['ticket count','number of entries','응모 수','응모권 수','응모횟수','티켓 수','応募口数','抽奖次数','抽獎次數']){
    A.deepEqual(F.sheetHeader([heading,'Name']),{name:1,weight:0});
  }
  for(const head of [['이름','응모권'],['Name','Ticket'],['ID','Name','Ticket number'],['이름','티켓번호'],['번호','이름'],['학번','이름','점수'],['ID','Name','Rank'],['Weight','가중치','Name'],['name'],[]])A.equal(F.sheetHeader(head),null);
  for(const body of [[['A','-1']],[['A','0']],[['','1']],[['A','1'],['B','']],[['A','3.123']],[['A','10001']],[['A'.repeat(81),'1']]]){
    A.equal(F.fromSheet([['항목','가중치'],...body],0,1),null);
  }
  for(const target of ['weighted-wheel','presentation-order']){
    A.equal(F.packet(target,[],42),null);
    A.equal(F.packet(target,['X\nY'],42),null);
    A.equal(F.packet(target,Array.from({length:201},(_,i)=>'A'+i),42).error,'range');
    for(let n=1;n<=200;n++){
      const input=Array.from({length:n},(_,i)=>people[i%people.length]);
      const packet=F.packet(target,input,44);
      A.equal(packet.created,44);
      if(target==='weighted-wheel'){
        const model=W.read(packet.data);
        const expected=[...new Set(input)];
        A.deepEqual(model.rows.map(r=>r.name),expected);
        A.deepEqual(model.rows.map(r=>Number(r.weight)),expected.map(name=>input.filter(x=>x===name).length));
        A.equal(W.compile(model.rows).total,n*100);
      }else{
        const model=P.read(P.initial(packet.names));
        A.deepEqual(model.names,input);A.equal(model.teams,null);A.equal(model.done.length,0);
      }
    }
  }
  const repeated=F.packet('weighted-wheel',[...Array(10000).fill('A'),'B','a'],42);
  A.deepEqual(repeated.data.rows,[{name:'A',weight:'10000'},{name:'B',weight:'1'},{name:'a',weight:'1'}]);
  A.equal(F.packet('weighted-wheel',Array(10001).fill('A'),42).error,'weight');
  A.equal(F.packet('other',['A'],44),null);
  A.equal(F.packet('weighted-wheel',['가'.repeat(81)],44).error,'name');
  console.log('Main wheel:',paths,'ledger language pairs,',imports,'column orders, 400 roster transfers, XLSX text cells and data limits OK');
}
main().catch(error=>{console.error(error);process.exitCode=1});
