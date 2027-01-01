(() => {
  'use strict';
  const $=id=>document.getElementById(id),lab=$('outcome-lab');
  if(!lab)return;
  const O=window.RPOutcomes,kind=lab.dataset.kind,dice=kind==='dice';
  const slider=$(kind+'-count'),count=$('oc-n'),target=$('oc-target'),op=$('oc-op');
  const use=$('oc-use'),plot=$('oc-graph'),observations=new Map();
  const locale=document.documentElement.lang,num=new Intl.NumberFormat(locale);
  const format=new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:2});
  const zero=format.format(0),full=format.format(1);
  function pct(p){
    const normal=format.format(p);
    if(p>0&&normal===zero)return '<'+format.format(.0001);
    if(p<1&&normal===full)return '>'+format.format(.9999);
    return normal;
  }
  function data(){
    const n=Number(count.value),model=O.distribution(kind,n);
    const event=O.measure(model,op.value,Number(target.value),observations.get(n));
    return {model,event};
  }
  function setup(n){
    count.value=String(n);
    const model=O.distribution(kind,n);
    target.replaceChildren(...model.ways.map((_,i)=>new Option(num.format(i+model.low),String(i+model.low))));
    target.value=String(Math.ceil((model.low+model.high)/2));
    plot.replaceChildren(...model.ways.map((v,i)=>{
      const btn=document.createElement('button'),bar=document.createElement('i'),text=document.createElement('b');
      btn.type='button';btn.className='oc-bar';btn.dataset.value=i+model.low;
      btn.title=num.format(i+model.low)+' · '+pct(v/model.total);
      btn.setAttribute('aria-label',btn.title);
      text.textContent=num.format(i+model.low);
      bar.style.height=(v/Math.max(...model.ways)*100)+'%';
      btn.append(bar,text);return btn;
    }));
    render(true);
  }
  // The horizontal plot is ordered by value, left to right in every locale.
  // Keep one tab stop even with 61 bars. Moving focus never changes the event.
  plot.setAttribute('role','toolbar');
  function tabStop(button){
    const previous=plot.querySelector('button[tabindex="0"]');
    if(previous&&previous!==button)previous.tabIndex=-1;
    button.tabIndex=0;
  }
  plot.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const bar=e.target.closest('button[data-value]');
    if(!bar)return;
    let next;
    switch(e.key){
      case 'ArrowLeft':next=bar.previousElementSibling;break;
      case 'ArrowRight':next=bar.nextElementSibling;break;
      case 'Home':next=plot.firstElementChild;break;
      case 'End':next=plot.lastElementChild;break;
      default:return;
    }
    e.preventDefault();
    if(next){tabStop(next);next.focus()}
  };
  function render(center){
    const {model,event}=data();
    $('oc-label').textContent=$('oc-value-label').textContent+' '+({eq:'=',le:'≤',ge:'≥'})[op.value]+' '+num.format(Number(target.value));
    $('oc-prob').textContent=pct(event.probability);
    $('oc-frac').textContent=event.fraction.map(v=>num.format(v)).join(' / ');
    $('oc-ways').textContent=num.format(event.hits)+' / '+num.format(model.total);
    $('oc-observed').textContent=event.sampleSize?num.format(event.observed)+' / '+num.format(event.sampleSize)+' · '+pct(event.observed/event.sampleSize):'—';
    event.rows.forEach((r,i)=>{
      const el=plot.children[i];
      el.setAttribute('aria-pressed',r.included);
      const current=r.value===Number(target.value);
      el.classList.toggle('oc-focus',current);
      el.tabIndex=(plot.contains(document.activeElement)?el===document.activeElement:current)?0:-1;
      el.title=num.format(r.value)+' · '+pct(r.ways/model.total)+(event.sampleSize?' · '+$('oc-observed-label').textContent+' '+num.format(r.seen):'');
      el.setAttribute('aria-label',el.title);
    });
    if(center&&plot.scrollWidth>plot.clientWidth){
      const active=plot.querySelector('.oc-focus');
      plot.scrollLeft=active.offsetLeft-(plot.clientWidth-active.offsetWidth)/2;
    }
  }
  count.onchange=()=>setup(Number(count.value));
  op.onchange=()=>render(false);target.onchange=()=>render(true);
  plot.onclick=e=>{
    const b=e.target.closest('button[data-value]');
    if(!b)return;
    target.value=b.dataset.value;op.value='eq';render(false);
  };
  function followSlider(){
    if(slider.value!==count.value)setup(Number(slider.value));
  }
  if(slider){
    slider.addEventListener('input',followSlider);
    const sync=()=>{use.disabled=slider.disabled};
    new MutationObserver(sync).observe(slider,{attributes:true,attributeFilter:['disabled']});
    sync();
    use.onclick=()=>{
      if(slider.disabled)return;
      if(slider.value!==count.value){
        slider.value=count.value;
        slider.dispatchEvent(new Event('input',{bubbles:true}));
      }
      const button=[$(dice?'roll-button':'flip-button'),$(dice?'roll-button-mobile':'flip-button-mobile')].find(item=>item?.getClientRects().length);
      if(!button)return;
      button.focus({preventScroll:true});
      (button.closest('#coin-stage-panel,#dice-stage-panel')||button).scrollIntoView({block:'center',behavior:'instant'});
    };
  }else use.hidden=true;
  document.addEventListener('rp:'+kind+'-result',({detail})=>{
    if(dice && detail.held?.length)return;
    const roll=O.record(kind,detail,observations);
    if(!roll)return;
    if(roll.n===Number(count.value))render(false);else setup(roll.n);
  });
  document.addEventListener('rp:'+kind+'-log',({detail})=>{
    if(!Array.isArray(detail))return;
    observations.clear();
    for(const result of detail)O.record(kind,result,observations);
    render(false);
  });
  $('oc-export').onclick=()=>{
    const {model,event}=data();
    const columns=Array.from($('oc-n').closest('label').parentElement.querySelectorAll('label span'),s=>s.textContent);
    const {hits,total,trials}=$('oc-export').dataset;
    const metrics=[hits,total,$('oc-prob').previousElementSibling.textContent,$('oc-observed-label').textContent,trials];
    const table=[
      [...columns,...metrics],
      [model.count,op.selectedOptions[0].textContent,target.value,event.hits,model.total,event.probability,event.sampleSize?event.observed:'',event.sampleSize],[],
      [columns[2],...metrics],
      ...event.rows.map(r=>[r.value,r.ways,model.total,r.ways/model.total,event.sampleSize?r.seen:'',event.sampleSize])
    ];
    const csv=table.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;a.download='randomly-pick-'+kind+'-'+model.count+'.csv';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  };
  render(true);
})();
