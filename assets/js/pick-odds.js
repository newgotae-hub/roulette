(() => {
  'use strict';
  const el=id=>document.getElementById('odds-'+id);
  const {compare,percent,MAX}=window.PickDrawOdds;
  const lang=document.documentElement.lang;
  const fmt=new Intl.NumberFormat(lang,{maximumFractionDigits:4});
  const inputs=['total','mine','draws'].map(el),goal=el('goal');
  const vals=Array.from(document.querySelectorAll('#odds [data-odds]'));
  const order=['removed','returned'];
  const headers=Array.from(document.querySelectorAll('#odds th[scope=col]'),th=>th.textContent);
  const until=document.querySelector('.odds-draws th').textContent;
  let timer;
  function render(){
    const [n,m,d]=inputs.map(x=>x.valueAsNumber);
    inputs[1].max=String(Number.isInteger(n)&&n>0&&n<=MAX?n:MAX);
    for(const field of inputs)field.setAttribute('aria-invalid',String(!field.validity.valid));
    const data=compare(n,m,d,Number(goal.value)/100);
    el('invalid').hidden=!!data;
    el('result').hidden=!data;
    clearTimeout(timer);
    if(!data)return;
    el('excess').hidden=!!data.removed;
    for(const field of vals){
      const [mode,key]=field.dataset.odds.split('.'),col=data[mode];
      field.textContent=!col?'—':['draws','mean'].includes(key)?fmt.format(col[key]):percent(col,key,lang);
      if(key==='any'){
        const meter=field.nextElementSibling;
        meter.hidden=!col;
        meter.firstElementChild.style.width=((col?.any||0)*100)+'%';
      }
    }
    timer=setTimeout(()=>{
      el('live').textContent=order.map((k,i)=>{
        const col=data[k];
        return col?headers[i]+' '+percent(col,'any',lang)+', '+until+' '+fmt.format(col.draws):el('excess').textContent;
      }).join('. ');
    },200);
  }
  inputs.forEach(field=>field.addEventListener('input',render));
  goal.addEventListener('change',render);
  el('demo').addEventListener('click',()=>{
    inputs.forEach((field,i)=>{field.value=[10,2,3][i]});
    goal.value='50';
    el('explanation').open=true;
    render();
  });
  // Only the fixed example from the number draw. No visitor data in the link.
  if(location.hash==='#odds-30'&&inputs.every(field=>field.value===field.defaultValue)){
    inputs[0].value='30';
    inputs[1].value='1';
  }
  render();
})();
