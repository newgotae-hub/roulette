'use strict';
/* Only this page loads the picker. Draft choices live in the native dialog. */
window.RPWheelCountries=({w,lang,make,btn,modal,closeLabel,read,apply,choose,locked,confirmReplace})=>{
  const [title,lookup,selectAll,deselectAll,empty,applyLabel,selected]=w.filter;
  const trigger=document.getElementById('wc-country-open');
  const d=modal('wc-countries',title,closeLabel);
  let show,commit,applied;
  function build(){
    const all=w.sets[0],codes=w.codes;
    const search=make('input'),list=make('div'),regions=make('div'),countries=make('div');
    const bar=make('div'),foot=make('div'),status=make('span'),number=make('bdi');
    const take=btn(selectAll),clear=btn(deselectAll),none=make('p',empty);
    search.type='search';search.placeholder=lookup;search.setAttribute('aria-label',lookup);
    search.autocomplete='off';search.spellcheck=false;search.id='wc-country-search';
    search.dir='auto';search.setAttribute('aria-controls','wc-country-list');
    list.id='wc-country-list';regions.id='wc-continents';countries.id='wc-country-rows';
    bar.id='wc-country-actions';foot.id='wc-country-foot';
    none.setAttribute('role','status');none.hidden=true;
    commit=btn(applyLabel,'wc-country-apply');
    number.dir='ltr';status.append(selected+' ',number);status.setAttribute('role','status');
    bar.append(take,clear);list.append(regions,countries,none);foot.append(status,commit);
    d.append(search,bar,list,foot);
    const check=(container,text,code)=>{
      const label=make('label'),box=make('input'),tail=make('bdi',code);
      box.type='checkbox';tail.dir='ltr';label.append(box,make('span',text),tail);
      container.append(label);
      return box;
    };
    const normal=s=>s.trim().normalize('NFKC').toLocaleLowerCase(lang)
      .replace(/\p{Script=Latin}/gu,c=>c.normalize('NFD').replace(/\p{Mark}/gu,''));
    const items=all.map(name=>{
      const box=check(countries,name,codes[name]);
      box.value=codes[name];box.onchange=refresh;
      return {box,name,key:normal(name)};
    });
    const byName=new Map(items.map(({name,box})=>[name,box]));
    const groups=w.sets.slice(1).map((names,i)=>{
      const boxes=names.map(name=>byName.get(name)),box=check(regions,w.titles[i+1],String(names.length));
      box.onchange=()=>{for(const b of boxes)b.checked=box.checked;refresh()};
      return {box,boxes};
    });
    function refresh(){
      const n=items.reduce((sum,r)=>sum+Number(r.box.checked),0);
      number.textContent=n+' / '+all.length;
      commit.disabled=clear.disabled=!n;take.disabled=n===all.length;
      for(const g of groups){
        const total=g.boxes.filter(b=>b.checked).length;
        g.box.checked=total===g.boxes.length;
        g.box.indeterminate=total>0&&!g.box.checked;
      }
    }
    function filter(){
      const term=normal(search.value),code=search.value.trim().toUpperCase();
      const direct=/^[A-Z]{2}$/.test(code)&&items.some(r=>r.box.value===code);
      let visible=0;
      regions.hidden=bar.hidden=!!term;
      for(const {box,key} of items){
        const match=direct?box.value===code:key.includes(term);
        box.parentElement.hidden=!match;
        if(match)visible++;
      }
      none.hidden=!!visible;list.scrollTop=0;
    }
    search.oninput=filter;
    function replace(value){
      for(const r of items)r.box.checked=value;
      refresh();
    }
    take.onclick=()=>replace(true);clear.onclick=()=>replace(false);
    show=()=>{
      const current=new Set(read().names);
      for(const r of items)r.box.checked=current.has(r.name);
      search.value='';filter();refresh();
      d.showModal();d.scrollTop=list.scrollTop=0;
      if(matchMedia('(pointer:fine)').matches)search.focus({preventScroll:true});
    };
    commit.onclick=()=>{
      if(locked())return;
      const names=items.filter(r=>r.box.checked).map(r=>r.name);
      if(!names.length)return;
      const old=read();
      const same=names.length===old.names.length&&old.names.every((x,i)=>names[i]===x);
      if(!same){
        // Re-edit our own selection without a prompt until it is changed or drawn.
        if((old.names!==applied||old.history.length||old.before)&&!confirmReplace())return;
        const i=w.sets.findIndex(pool=>pool.length===names.length&&pool.every((x,j)=>names[j]===x));
        if(i>=0)choose(i,old.settings);
        else apply({names,history:[],settings:old.settings});
        applied=read().names;
        document.dispatchEvent(new Event('rp:wheel-country'));
      }
      d.close();
      const spin=document.getElementById('spin-button');
      spin.focus({preventScroll:true});spin.scrollIntoView({block:'center'});
    };
    d.onclose=()=>{if(!d.open)search.value=''};
  }
  trigger.hidden=false;
  trigger.onclick=()=>{
    if(locked())return;
    if(!show)build();
    show();
  };
  return trigger;
};
