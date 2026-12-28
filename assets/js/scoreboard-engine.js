/* A position is a team identity. Sorting the standings never moves a scoring control.
   Keep only team labels and score changes here, never a source roster. */
(function(factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else window.Scoreboard=api;
})(function(){
  'use strict';
  const LIMIT=9999, MAX_CHANGES=20000;
  function integer(value,lo,hi){
    return Number.isSafeInteger(value)&&value>=lo&&value<=hi;
  }
  function label(value){
    return typeof value==='string'&&value.trim()&&value.trim().length<=64&&
      !/[\u0000-\u001f\u007f\u2028\u2029]/.test(value)?value.trim():null;
  }
  function labels(values){
    if(!Array.isArray(values)||!integer(values.length,2,12))return null;
    const names=Array.from(values,label);
    if(!names.every(Boolean)||new Set(names.map(x=>x.normalize('NFC').toLowerCase())).size!==names.length)return null;
    return names;
  }
  function create(teams,rounds=6,seconds=300,title=''){
    const names=labels(teams);
    if(!names||!integer(rounds,1,99)||!integer(seconds,1,5999)||(title!==''&&!label(title)))return null;
    return {title:title.trim(),names,round:1,rounds,seconds,scores:names.map(()=>0),history:[],undo:[]};
  }
  function standings(state){
    const rows=state.scores.map((score,id)=>({id,score,name:state.names[id]}));
    rows.sort((a,b)=>b.score-a.score||a.id-b.id);
    rows.forEach((row,i)=>{
      row.rank=i&&rows[i-1].score===row.score?rows[i-1].rank:i+1;
      row.tied=rows[i-1]?.score===row.score||rows[i+1]?.score===row.score;
    });
    return rows;
  }
  function change(state,id,amount,action='add'){
    if(!integer(id,0,state.names.length-1)||!integer(amount,-LIMIT,LIMIT)||
       !['add','set','undo'].includes(action))return false;
    const before=state.scores[id],after=action==='add'?before+amount:amount;
    if(after===before||!integer(after,-LIMIT,LIMIT))return false;
    const seq=state.history.length+1;
    let reverses=0;
    if(action==='undo'){
      const prev=state.history[state.undo.at(-1)];
      if(!prev||prev.id!==id||prev.before!==after)return false;
      reverses=prev.seq;state.undo.pop();
    }else{
      if(seq>MAX_CHANGES)return false;
      state.undo.push(seq-1);
    }
    state.scores[id]=after;
    const item={seq,round:state.round,id,action,before,delta:after-before,after,reverses};
    state.history.push(item);
    return item;
  }
  function undo(state){
    const item=state.history[state.undo.at(-1)];
    return item&&change(state,item.id,item.before,'undo')||false;
  }
  function advance(state){
    if(state.round>=state.rounds)return false;
    state.round++;return true;
  }
  function clockText(ms){
    const value=Math.ceil(Math.max(0,ms)/1000);
    const pad=n=>String(n).padStart(2,'0');
    return pad(Math.floor(value/60))+':'+pad(value%60);
  }
  // Read elapsed time on every refresh, including after background tab throttling.
  class Timer{
    constructor(ms,now=()=>performance.now()){
      this.now=now;this.reset(ms);
    }
    reset(ms){
      this.left=ms;this.deadline=null;
    }
    read(){
      if(this.deadline!==null){
        this.left=Math.max(0,Math.ceil(this.deadline-this.now()));
        if(!this.left)this.deadline=null;
      }
      return this.left;
    }
    get running(){return this.deadline!==null}
    start(){
      if(!this.running&&this.left>0)this.deadline=this.now()+this.left;
    }
    pause(){
      this.read();this.deadline=null;
    }
  }
  function snapshot(state,timer){
    return {title:state.title,names:state.names.slice(),round:state.round,rounds:state.rounds,
      seconds:state.seconds,remaining:timer.read(),
      events:state.history.map(row=>[row.round,row.id,row.action,row.after])};
  }
  function restore(data){
    // Rebuild scores, ranks and undo history from a bounded, checked sequence.
    if(!data||!Array.isArray(data.events)||data.events.length>MAX_CHANGES*2||
       !integer(data.round,1,data.rounds)||!integer(data.remaining,0,data.seconds*1000)||
       !integer(data.rounds,1,99)||!integer(data.seconds,1,5999)||typeof data.title!=='string')return null;
    const board=create(data.names,data.rounds,data.seconds,data.title);
    if(!board)return null;
    for(const item of data.events){
      if(!Array.isArray(item)||item.length!==4)return null;
      const [round,id,action,after]=item;
      if(!integer(round,board.round,data.round)||!integer(id,0,board.names.length-1)||
         !['add','set','undo'].includes(action)||!integer(after,-LIMIT,LIMIT))return null;
      board.round=round;
      const value=action==='add'?after-board.scores[id]:after;
      if(!change(board,id,value,action))return null;
    }
    board.round=data.round;
    return {board,remaining:data.remaining};
  }
  function ranks(state,t){
    return {columns:[t.rank,t.team,t.score],rows:standings(state).map(row=>[row.rank,row.name,row.score])};
  }
  function standingsText(state,t){
    const {columns,rows}=ranks(state,t);
    const cell=value=>{
      if(typeof value==='number')return String(value);
      const text=value.replace(/[\t\r\n]+/g,' ').replace(/^(?=\s*[=+\-@＝＋－＠])/u,"'");
      return text.includes('"')?'"'+text.replaceAll('"','""')+'"':text;
    };
    return [columns,...rows].map(row=>row.map(cell).join('\t')).join('\n');
  }
  function sheets(state,t,rtl=false){
    const {columns:titles,rows:result}=ranks(state,t),details=[t.step,t.round,t.team,t.action,t.before,t.delta,t.after,t.reverses];
    const log=state.history.map(e=>[e.seq,e.round,state.names[e.id],t[e.action],e.before,e.delta,e.after,e.reverses||'']);
    return [
      {sheetName:t.standings,columns:titles,rows:result,numericColumns:[0,2],widths:[17,38,18],rtl},
      {sheetName:t.history,columns:details,rows:log,numericColumns:[0,1,4,5,6,7],widths:[12,15,38,23,18,18,18,24],rtl}
    ];
  }
  return {LIMIT,MAX_CHANGES,label,labels,create,standings,change,undo,advance,clockText,Timer,snapshot,restore,sheets,standingsText};
});
