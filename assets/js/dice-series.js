/* Score completed rolls only. The match has no access to the random source. */
(function (factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.RPDiceSeries = api;
})(function () {
  'use strict';
  const goals = [0, 2, 3, 5];
  const {clean,pair,pasteNames,csv,validTime,validPair}=typeof module==='object'&&module.exports
    ? require('./chance-table') : window.RPChanceTable;
  function begin(target = 0, previous) {
    if (!goals.includes(target)) throw RangeError('Unknown match format');
    return {target, game: previous ? previous.game + Number(previous.round > 0 && previous.target > 0) : 1,
      round: 0, names: [], odd: 0, even: 0, won: false};
  }
  function finish(previous, rolls, players) {
    if (previous.won) throw Error('Match already complete');
    if (!Array.isArray(rolls) || rolls.length < 1 || rolls.length > 12 ||
        !Array.from(rolls).every(n => Number.isInteger(n) && n >= 1 && n <= 6)) throw RangeError('Invalid rolls');
    const total = rolls.reduce((a,b) => a+b,0);
    const side = total % 2 ? 'odd' : 'even';
    const names = previous.target && previous.round ? previous.names : players.map(clean);
    const score = {...previous, names, round: previous.round + 1, [side]: previous[side]+1};
    score.won = !!score.target && score[side] === score.target;
    return {score, side, total, rolls: rolls.slice(), average: Number((total/rolls.length).toFixed(2))};
  }
  function faces(record, separator) {
    return record.rolls.map((n,i)=>record.held?.includes(i)?'['+n+']':n).join(separator);
  }
  function book(history, labels, rtl, includeNames=false) {
    const {t, m, copy} = labels;
    return {
      sheetName: copy[7], rtl, numericColumns:[0,2,4,5,8,9,12,13],
      widths:[10,27,12,40,13,13,20,29,13,15,28,28,17,17,32],
      columns:[t.runLabel, 'UTC', t.countShort, t.rollsShort, copy[5], copy[6], t.parityTitle, t.winner,
        m.game, m.goal, copy[2], copy[3], copy[2]+' · '+m.score, copy[3]+' · '+m.score, m.champion],
      rows:history.map((record,i) => {
        const {time, rolls,total,average,score:s,side}=record;
        const k=side==='odd'?0:1;
        const names=includeNames?s.names:['',''];
        const name=names[k]||copy[k+2];
        return [i+1,time,rolls.length,faces(record,' / '),total,average,copy[k+2],name,
          s.target?s.game:'',s.target||'',...names,s.target?s.odd:'',s.target?s.even:'',s.won?name:''];
      })
    };
  }
  // Recalculate match points from completed rolls. Do not trust stored
  // totals, winner flags, or any future face values.
  function replay(data){
    if(!data||!goals.includes(data.target)||!Array.isArray(data.rows)||data.rows.length>10000)return null;
    const rows=[];
    let score=begin();
    try{
      for(const entry of data.rows){
        const {rolls,held,names,time,target,first}=entry;
        if(!validTime(time)||!validPair(names)||!goals.includes(target)||!Array.isArray(held)||
           !Array.isArray(rolls)||held.length>=rolls.length||new Set(held).size!==held.length||
           !held.every(i=>Number.isInteger(i)&&i>=0&&i<rolls.length)||
           (held.length&&(first||target||rolls.length!==rows.at(-1)?.rolls.length||
             held.some(i=>rows.at(-1).rolls[i]!==rolls[i]))))return null;
        if(first)score=begin(target,score);
        if(score.target!==target)return null;
        const row=finish(score,rolls,names);
        row.held=held;row.time=time;rows.push(row);score=row.score;
      }
      if(data.fresh)score=begin(data.target,score);
      if(score.target!==data.target)return null;
      return {rows,score};
    }catch{return null}
  }
  const api={goals, pair, begin, finish, replay, book, csv, mount, done:()=>false, lock:()=>{}, next:()=>{}};
  function mount(lang, copy, stage) {
    const $ = id => document.getElementById(id);
    const node = (tag,cls='',text='') => {
      const el=document.createElement(tag);
      el.className=cls;
      el.textContent=text;
      return el;
    };
    const t=JSON.parse($('ds-copy').textContent);
    const m=t.series;
    const target=$('ds-target'), board=$('ds-board'), restart=$('ds-new');
    const fields=[$('odd-player'),$('even-player')];
    const inputs=()=>fields.map(field=>clean(field.value));
    const modes=Array.from(target.querySelectorAll('input[name="ds-goal"]'));
    const currentMode=()=>modes.find(mode=>mode.checked);
    let state=begin(Number(currentMode()?.value||0)), locked=$('roll-button').disabled;
    const history=[];
    const buttons=[];
    const fileOptions=node('div','cn-file'),includeLabel=node('label'),names=node('input');
    names.type='checkbox';names.id='ds-names';names.autocomplete='off';names.checked=false;
    includeLabel.append(names,m.include);includeLabel.hidden=true;fileOptions.append(includeLabel);
    const report=()=>book(history,{t,m,copy},lang==='ar',names.checked);
    const result = node('div','rp-dice-total ds-totals');
    result.setAttribute('role','status');
    result.setAttribute('aria-atomic','true');
    const total = node('strong','','—'), mean=node('strong','','—');
    const win=node('bdi','ds-win');
    const left=node('span','',copy[5]),right=node('span','',copy[6]);
    left.append(total);right.append(mean);result.append(left,right,win);
    stage.prepend(result);
    const list=node('ol','rp-rolls');
    const group=node('div','rp-dice-log');
    const head=node('div','rp-log-head');
    head.append(node('h3','',copy[7]));
    const save=node('div','ds-files');
    const date=()=> 'rlt-dice-'+new Date().toISOString().slice(0,10);
    const notice=$('ds-notice');
    function download(id,label,run) {
      const btn=node('button','rp-quiet',label);
      btn.type='button';
      btn.id=id;
      btn.disabled=true;
      btn.onclick=()=>{
        if (!history.length) return;
        try {run(report()); notice.textContent='';}
        catch {notice.textContent=m.fail;notice.scrollIntoView({block:'nearest'});}
      };
      buttons.push(btn);
      save.append(btn);
    }
    if (window.PickWorkbook) download('ds-excel','Excel',sheet=>window.PickWorkbook.download(sheet,date()));
    download('export-history',copy[8],sheet=>{
      const link=node('a');
      link.href=URL.createObjectURL(new Blob([csv(sheet)],{type:'text/csv;charset=utf-8'}));
      link.download=date()+'.csv';
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),5000);
    });
    head.append(save);
    list.setAttribute('aria-label',copy[7]);
    group.append(head,fileOptions,list);
    $('dice-history-panel').firstElementChild.append(group);
    const number=new Intl.NumberFormat(lang,{maximumFractionDigits:2});

    function sync(){
      const active=!!state.target && state.round>0 && !state.won;
      target.disabled=locked || active;
      restart.hidden=!active;
      for(const mode of modes)mode.checked=Number(mode.value)===state.target;
      restart.disabled=locked;
      for(const field of fields)field.readOnly=active || state.won;
      const names=state.round&&state.target?state.names:inputs();
      board.hidden=!state.target;
      if(state.target){
        ['odd','even'].forEach((key,i)=>{
          const label=$('ds-'+key+'-label');
          label.textContent=names[i]?copy[i+2]:'';
          const name=$('ds-'+key);
          name.textContent=names[i]||copy[i+2];
          name.title=name.textContent;
        });
        $('ds-odd-score').textContent=number.format(state.odd);
        $('ds-even-score').textContent=number.format(state.even);
        board.dataset.won=state.won?'true':'false';
      }
    }
    function change(goal) {
      state=begin(goal,state);
      api.clearResult();
      $('roll-label').textContent=t.roll;
      notice.textContent='';
      sync();
      document.dispatchEvent(new Event('rp:dice-ready'));
    }
    api.free=()=>state.target===0;
    api.clearResult=()=>{
      total.textContent=mean.textContent='—';
      win.textContent='';
      result.removeAttribute('data-result');
    };
    api.done=()=>state.won;
    api.next=()=>{if(!locked && state.won) change(state.target);};
    api.lock=busy=>{
      locked=busy;
      sync();
      if(!busy && state.won)$('roll-label').textContent=m.next;
    };
    target.onchange=()=>{
      if(locked||state.target&&state.round&&!state.won){sync();return;}
      const mode=currentMode();
      if(mode&&Number(mode.value)!==state.target)change(Number(mode.value));
    };
    restart.onclick=()=>{
      if(locked||!state.round||!window.confirm(m.again))return;
      change(state.target);
      currentMode()?.focus({preventScroll:true});
    };
    for(const field of fields){
      field.maxLength=120;
      field.dir='auto';
      field.setAttribute('aria-describedby','bet-label ds-help ds-notice');
      field.addEventListener('input',()=>{notice.textContent='';sync();});
      field.addEventListener('paste',event=>{
        if(locked||field.readOnly) return;
        if(!pasteNames(event,field,fields,()=>notice.textContent=m.two))return;
        notice.textContent='';
        sync();
      });
    }
    function settle(event){
      if(state.won)return;
      const record=finish(state,event.detail.rolls,inputs());
      record.held=event.detail.held?.slice() || [];
      record.time=new Date().toISOString();
      append(record);
      sync();
    }
    function append(record){
      state=record.score;
      history.push(record);
      const side=record.side==='odd'?0:1;
      const label=copy[2+side];
      const winner=state.names[side];
      result.dataset.result='true';
      total.textContent=number.format(record.total);
      mean.textContent=number.format(record.average);
      win.textContent=[state.won?m.champion:'',label,winner].filter(Boolean).join(' · ');
      const item=node('li');
      const text=node('span','',faces(record,' · '));
      const detail=node('small','ds-row');
      detail.append(node('bdi','',[label,winner].filter(Boolean).join(' · ')));
      if(state.target){
        const points=lang==='ar'?[state.even,state.odd]:[state.odd,state.even];
        const line=node('bdi','',points.map(v=>number.format(v)).join(' – '));
        line.dir='ltr';
        detail.prepend(line);
        if(state.won)detail.prepend(node('b','',m.champion));
      }
      text.dir='ltr';
      detail.dir=lang==='ar'?'rtl':'ltr';
      text.append(detail);
      item.append(node('span','','#'+number.format(history.length)),text,node('b','',number.format(record.total)));
      if(state.names.some(Boolean))includeLabel.hidden=false;
      list.prepend(item);
      list.tabIndex=0;
      list.scrollTop=0;
      buttons.forEach(button=>button.disabled=false);
    }
    api.snapshot=()=>({
      target:state.target,fresh:state.round===0,
      rows:history.map(({rolls,held,time,score})=>({rolls,held,time,names:score.names,target:score.target,first:score.round===1}))
    });
    api.restore=({rows,score})=>{
      if(history.length)return;
      rows.forEach(append);
      state=score;
      if(!state.round)api.clearResult();
      sync();
    };
    document.addEventListener('rp:dice-result',settle);
    sync();
    document.dispatchEvent(new Event('rp:dice-mounted'));
  }
  return api;
});
