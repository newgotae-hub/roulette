(() => {
  'use strict';
  const F=window.RPFormats,$=id=>document.getElementById('fmt-'+id);
  const t=JSON.parse($('copy').textContent),settings=document.querySelector('.fmt-form');
  const num=new Intl.NumberFormat(document.documentElement.lang);
  const label=(key,n)=>t[key].replace('{n}',num.format(n));
  function read(){
    const [h,m]=$('start').value.split(':').map(Number);
    const p={start:h*60+m,bronze:$('bronze').checked,double:$('double').checked};
    for(const id of ['teams','courts','minutes','budget'])p[id]=$(id).valueAsNumber;
    return p;
  }
  function render(){
    const p=read();
    $('bronze').disabled=p.teams<4;
    if($('bronze').disabled)p.bronze=$('bronze').checked=false;
    const ok=F.valid(p);
    $('error').hidden=ok;
    $('results').hidden=!ok;
    if(!ok){$('status').textContent='';return}
    $('limit').textContent=num.format(p.budget);
    const estimates=F.compare(p),reports=[];
    const span=Math.max(p.budget,estimates.bracket.duration,estimates.league.duration);
    for(const section of document.querySelectorAll('.fmt-result')){
      const kind=section.dataset.format,calc=estimates[kind];
      const part=id=>section.querySelector('[data-field="'+id+'"]');
      const over=calc.left<0;
      const diff=label(over?'short':'extra',Math.abs(calc.left));
      part('left').textContent=diff;
      part('left').dataset.over=over;
      part('slots').textContent=num.format(calc.slots);
      part('games').textContent=num.format(calc.games);
      part('rounds').textContent=num.format(calc.rounds.length);
      part('duration').textContent=label('minutes',calc.duration);
      part('end').textContent=F.time(calc.end);
      part('courts').textContent=calc.minCourts?num.format(calc.minCourts):t.cannot;
      part('max').textContent=calc.maxLength?label('minutes',calc.maxLength):'< '+label('minutes',1);
      section.style.setProperty('--span',(calc.duration/span*100)+'%');
      section.style.setProperty('--limit',(p.budget/span*100)+'%');
      const action=section.querySelector('.fmt-fit');
      action.hidden=!over||calc.maxLength<1;
      action.textContent=label('fit',calc.maxLength);
      action.onclick=()=>{
        $('minutes').value=String(calc.maxLength);
        render();
        $('minutes').focus({preventScroll:true});
      };
      reports.push(section.querySelector('h2').textContent+' '+label('minutes',calc.duration)+', '+diff);
    }
    $('status').textContent=reports.join('. ');
  }
  settings.addEventListener('input',render);
  document.querySelectorAll('.fmt-start').forEach(anchor=>{
    anchor.addEventListener('click',e=>{
      if(e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||e.defaultPrevented)return;
      const p=read();
      if(!F.valid(p)){e.preventDefault();render();return}
      const kind=anchor.closest('[data-format]').dataset.format;
      const data=F.draft(kind,p,t.team);
      const route=kind==='league'?'round-robin':'bracket-maker';
      try{
        sessionStorage.setItem('rp:'+route+':resume',JSON.stringify({created:Date.now(),data}));
      }catch{
        if($('storage').hidden){e.preventDefault();$('storage').hidden=false}
      }
    });
  });
  window.addEventListener('pageshow',render);
  render();
})();
