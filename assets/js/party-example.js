/* Small exercises use only their own example inputs and can also render on the server. */
(function(factory){
  const exercise=factory();
  if(typeof module==='object'&&module.exports){module.exports=exercise;return}
  const box=document.querySelector('.party-exercise');
  if(!box)return;
  const fields=Array.from(box.querySelectorAll('select,input')),answer=box.querySelector('output');
  const update=()=>{
    const values=fields.map(el=>el.value);
    const value=exercise.result(box.dataset.exercise,values,document.documentElement.lang);
    answer.textContent=value??box.dataset.error;
    answer.classList.toggle('mistake',value===null);
  };
  box.addEventListener('input',update);
  box.addEventListener('change',update);
  update();
})(function(){
  'use strict';
  const specs={
    bus:{fields:[[1,12,2,60],[2,4,1,60]],caption:3},
    market:{fields:[[1,17,2,60],[4,4,2,5]],caption:5},
    race:{fields:[[6,12.1482,0,45],[7,12.1571,0,45]],caption:8},
    bridge:{fields:[[9,7,1,60],[10,2,1,60]],caption:11},
    orbit:{fields:[[12,0,0,1]],caption:15},
    marble:{fields:[[6,8.7425,0,45],[7,14.1309,0,45]],caption:8}
  };
  function result(mode,values,lang){
    const spec=specs[mode];
    if(!spec||spec.fields.length!==values.length)return null;
    const parsed=values.map((v,i)=>{
      const normalized=String(v).trim().replace(/[٠-٩]/g,x=>x.charCodeAt(0)-1632).replace(/[,٫]/,'.');
      if(!(mode==='race'||mode==='marble'?/^\d{1,2}(?:\.\d{1,4})?$/:/^\d{1,2}$/).test(normalized))return NaN;
      const n=Number(normalized),[,,min,max]=spec.fields[i];
      return n>=min&&n<=max?n:NaN;
    });
    if(!parsed.every(Number.isFinite))return null;
    const [a,b]=parsed;
    const number=new Intl.NumberFormat(lang,{maximumFractionDigits:4});
    const fmt=n=>number.format(n);
    switch(mode){
      case 'bus':return b>a?null:fmt(a-b);
      case 'market':return b>a?null:Array.from({length:b},(_,i)=>fmt(Math.floor(a/b)+(i<a%b?1:0))).join(' · ');
      case 'marble':
      case 'race':{
        if(mode==='marble'&&b<a)return null;
        const gap=Math.abs(Math.round(a*1e4)-Math.round(b*1e4))/1e4;
        return new Intl.NumberFormat(lang,{style:'unit',unit:'second',unitDisplay:'short',minimumFractionDigits:4,maximumFractionDigits:4}).format(gap);
      }
      case 'bridge':return new Intl.NumberFormat(lang,{signDisplay:'exceptZero'}).format(a-b);
      case 'orbit':return a===0?'A → B → C':'C → B → A';
    }
  }
  return {specs,result};
});
