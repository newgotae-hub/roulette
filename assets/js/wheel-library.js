/* Standard links always use public presets. Custom snapshots require a separate action. A user must explicitly save a named list.
   Saved records use the same validation as file imports, without draw history. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const {lang,ui:u,modes:m,terms,wheel:w,embed,presetPrivacy,shelf,saveImage,picture}=JSON.parse($('wc-data').textContent);
  const make=(tag,text='')=>{const el=document.createElement(tag);el.textContent=text;return el};
  const btn=(label,id)=>{const el=make('button',label);el.type='button';if(id)el.id=id;return el};
  const storageKey='rp:my-wheels:v1';
  function load(){
    const raw=localStorage.getItem(storageKey);
    if(raw===null)return [];
    const list=JSON.parse(raw);
    if(!Array.isArray(list)||!list.every(r=>r&&typeof r.title==='string'&&r.title.trim()&&r.title.length<=60&&
      Number.isFinite(r.updated)&&typeof r.list==='string'&&RPWheelFile.unpack(r.list)?.names.length))throw Error('storage');
    return list;
  }
  function store(list){
    if(list.length)localStorage.setItem(storageKey,JSON.stringify(list));
    else localStorage.removeItem(storageKey);
  }
  function modal(id,label,closeLabel){
    const d=make('dialog'),bar=make('header'),h=make('h2',label),close=btn('×');
    d.id=id;d.className='wc-modal';d.setAttribute('data-clarity-mask','true');
    h.id=id+'-label';d.setAttribute('aria-labelledby',h.id);
    close.className='wc-close';close.setAttribute('aria-label',closeLabel);
    bar.append(h,close);d.append(bar);document.body.append(d);
    close.onclick=()=>d.close();
    return d;
  }
  // The default Share and embed paths never use personal lists.
  let sharedIndex=0;
  function publicPreset(route){
    if(!w||route!=='/'+w.slug+'/')return null;
    return {index:sharedIndex,title:w.name+' · '+w.titles[sharedIndex],privacy:presetPrivacy};
  }
  function appendEmbed(d,t,index=0,range=''){
    const detail=make('details'),summary=make('summary',u[9]),field=make('textarea'),copy=btn(terms[6]),status=make('div');
    detail.id='wc-embed';status.setAttribute('role','status');
    field.dir='ltr';field.readOnly=true;field.spellcheck=false;field.rows=4;field.setAttribute('aria-label',u[9]);
    const target=range&&!w?embed.split('#')[0]+range:embed+(index?'/set-'+index:'');
    field.value='<iframe title="Randomly Pick" src="https://randomly-pick.com'+target+'" width="420" height="510" style="max-width:100%;border:0" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"></iframe>';
    field.onclick=()=>field.select();
    copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(field.value);status.textContent=JSON.parse($('wheel-actions-copy').textContent).copied}
      catch{field.focus();field.select();status.textContent=t.manual}
    };
    detail.ontoggle=()=>{if(detail.open)detail.scrollIntoView({block:'nearest'})};
    detail.append(summary);
    if(!w&&!range)detail.append(make('p',u[10]));
    detail.append(field,copy,status);d.append(detail);
  }
  function mount({read,apply,locked,absentCount,closeLabel,storageError,palettes,drawTheme,defaultList,screenTitle,copyText,copyOK,limit,restored,presetSettings,rosterLabels,readRecord}){
    const menu=$('wc-menu'),variant=$('wc-variant'),open=$('wc-library'),title=$('hero-title');
    const numberTool=w?.slug==='number-wheel'||w?.slug==='student-picker';
    const baseTitle=title.textContent,roster=$('participant-list');
    const langLinks=Array.from(document.querySelectorAll('#rp-languages a[hreflang]'));
    const safeLink=a=>a.getAttribute('href').split('#')[0];
    const note=$('hero-subtitle'),lead=note.textContent;
    // A typed, saved or imported list can exactly match a built-in set.
    // Only choose() can mark the actual roster as public.
    let publicIndex=-1,prepared;
    const pristine=()=>publicIndex>=0&&!read().history.length;
    const confirmReplace=()=>{
      const r=read();
      return !absentCount()&&!r.history.length&&(!r.names.length||pristine()||r.example)||window.confirm(u[7]);
    };
    // Only the untouched built-in list or the exact list created by the
    // range editor may be replaced. Discard drafts when the roster changes.
    let lastRange;
    const altRange=()=>numberTool&&!read().history.length&&(publicIndex>=0||lastRange?.names===read().names);
    function currentRange(){
      if(!numberTool)return;
      if(lastRange?.names===read().names)return lastRange.values;
      if(publicIndex>=0)return {first:w.sets[publicIndex][0],last:w.sets[publicIndex].at(-1)};
      return {first:'1',last:'30'};
    }
    function rangeControls(){
      if(!numberTool)return;
      const {names,before}=read(),disabled=!!before||!!names.length&&!altRange();
      variant.options[variant.options.length-1].disabled=disabled;
      $('rp-numbers').hidden=disabled;
    }
    function rememberRange(values){
      if(!numberTool||read().history.length)return;
      lastRange={names:read().names,values};
      rangeControls();
    }
    const custom=make('option',w?.week?w.week[2]:m[12]);
    const meal=w?.week?btn('','wc-meal-switch'):null;
    const mealAction=meal&&JSON.parse($('rp-copy').textContent).applyLabel;
    if(meal){
      meal.hidden=true;
      meal.setAttribute('aria-controls','participant-list wc-variant');
      $('rp-import').append(meal);
      meal.onclick=()=>{
        if(locked()||publicIndex<0||!confirmReplace())return;
        choose(publicIndex===3?2:3);
        meal.focus({preventScroll:true});
      };
    }
    if(variant){
      custom.value='';custom.disabled=true;variant.prepend(custom);
      if(numberTool){
        const button=$('rp-numbers');
        variant.add(new Option(button.textContent,'custom'));
        $('rp-import').append(button);
      }
    }
    const countryOdds=w?.codes?JSON.parse($('rp-copy').textContent).odds[0]:null;
    const percent=countryOdds&&new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:2});
    function sync(names,source){
      const away=absentCount();
      // Toggling duplicate entries copies the same raw roster.
      if(prepared&&source===prepared)prepared=names;
      if(away||prepared!==names)prepared=undefined;
      publicIndex=prepared?sharedIndex:-1;
      const pool=countryOdds&&names.length&&names.length<=w.sets[0].length&&
        names.every(n=>Object.hasOwn(w.codes,n))&&new Set(names).size===names.length;
      if(variant){
        variant.value=publicIndex<0?'':String(publicIndex);
        if(meal){
          // Keep the two original lunch sets and their shared URLs intact.
          meal.hidden=publicIndex<0;
          const to=publicIndex===3?2:3;
          meal.textContent=w.titles[to];
          meal.setAttribute('aria-label',mealAction+' · '+w.titles[to]);
        }
        if(w?.codes)custom.textContent=pool&&publicIndex<0?names.length+' / '+w.sets[0].length:m[12];
        if(lastRange&&lastRange.names===source)lastRange.names=names;
        if(lastRange&&lastRange.names!==names)lastRange=undefined;
        rangeControls();
      }
      if(w){
        if(publicIndex!==sharedIndex)sharedIndex=0;
        updateLinks();
        const matches=publicIndex>=0;
        if(pool&&publicIndex!==0){
          const count=make('bdi',names.length+' / '+w.sets[0].length);count.dir='ltr';
          note.replaceChildren(w.filter[6]+' ',count,' · '+countryOdds+' ',make('bdi',percent.format(1/names.length)));
        }else if(w.attendance){
          note.textContent=away?w.attendance[4]:lead;
          // This option describes the remaining names, not the number of tickets.
          if(!matches){
            const n=new Set(names).size, total=n+away;
            custom.textContent=away&&total<100?n+' / '+total:String(n);
            if(lang==='ar')custom.dir='ltr';
          }
        }else if(matches||names.length)note.textContent=matches?lead:defaultList;
        if(matches)roster.dataset.example='1';
        else if(!read().example)delete roster.dataset.example;
      }
    }
    function updateLinks(){
      const fragment=sharedIndex?'#set-'+sharedIndex:'';
      for(const a of langLinks)a.href=safeLink(a)+fragment;
      if(location.hash===fragment||location.hash&&!/^#set-\d+$/.test(location.hash))return;
      try{history.replaceState(history.state,'',location.pathname+location.search+fragment)}catch{}
    }
    function choose(i,settings){
      if(!Number.isInteger(i)||!w.sets[i])return;
      const s=read();
      apply({names:w.sets[i],history:[],settings:settings||{...s.settings,exclude:w.exclude,duplicates:true}});
      const current=read().names;
      if(current===s.names)return;
      prepared=current;
      sharedIndex=i;
      sync(current);
    }
    const countries=w?.codes&&window.RPWheelCountries?.({
      w,lang,make,btn,modal,closeLabel,read,apply,choose,locked,confirmReplace
    });
    const presets=Array.from(document.querySelectorAll('.wc-examples [data-wc-apply]'));
    for(const button of presets){
      button.hidden=false;
      button.onclick=()=>{
        const index=Number(button.dataset.wcApply);
        if(locked()||!w?.sets[index])return;
        if(index!==publicIndex){
          if(!confirmReplace())return;
          choose(index);
        }
        const spin=$('spin-button');
        spin.focus({preventScroll:true});
        spin.scrollIntoView({block:'center'});
      };
    }
    function lock(busy){
      for(const button of presets)button.disabled=busy;
      open.disabled=busy;
      for(const control of document.querySelectorAll('#wd-open,#wd-how'))control.disabled=busy;
      if(variant)variant.disabled=busy;
      if(countries)countries.disabled=busy;
      if(meal)meal.disabled=busy;
      if(busy)menu.open=false;
    }
    document.addEventListener('click',e=>{
      if(menu.open&&!menu.contains(e.target))menu.open=false;
    });
    menu.onkeydown=e=>{if(e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}};
    menu.onfocusout=e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false};
    // The logo and Wheel tab point to the name wheel from a preset page.
    // Reuse the same guard as the wheel menu. Never block opening a new tab.
    function leaveWheel(e){
      const link=e.target.closest?.('a[href]');
      if(!link||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||
        link.origin!==location.origin||link.hasAttribute('download')||link.target&&link.target!=='_self')return;
      const home=w&&link.matches('a.rp-brand,.rp-main-nav a,#rp-toolbox a')&&link.pathname===(lang==='ko'?'/':'/'+lang+'/');
      if(!home&&!link.matches('#rp-toolbox a[data-wheel]'))return;
      if(link.pathname!==location.pathname&&(locked()||!confirmReplace()))e.preventDefault();
    }
    document.querySelector('header.rp-header')?.addEventListener('click',leaveWheel);
    $('wc-tools').addEventListener('click',e=>{
      const a=e.target.closest('a');
      if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;
      // Weighted wheels take the current entries. Their action handles history on transfer.
      const moving=a.pathname.endsWith('/weighted-wheel/')&&window.RPWheelActions?.panel&&read().names.length;
      if(locked()||a.getAttribute('aria-current')||!moving&&!confirmReplace())e.preventDefault();
    });
    if(variant){
      variant.onchange=()=>{
        if(variant.value==='custom'){
          sync(read().names);if(!locked())$('rp-numbers').click();return;
        }
        const i=Number(variant.value);
        if(locked()||!confirmReplace()){sync(read().names);return}
        choose(i);
      };
      const initial=/^#set-([1-6])$/.exec(location.hash)?.[1];
      if(!restored)choose(initial&&w.sets[initial]?Number(initial):0,presetSettings);
      else sync(read().names);
      window.addEventListener('hashchange',()=>{
        if(location.hash&&!/^#set-[1-6]$/.test(location.hash))return;
        const i=Number(location.hash.slice(5));
        if(!w.sets[i]||i===publicIndex||locked()||!confirmReplace()){updateLinks();return}
        choose(i);
      });
    }

    // Sort by last explicit use. Do not display any saved title on page load.
    const d=modal('wc-shelf',u[1],closeLabel);
    const form=make('form'),input=make('input'),save=make('button',u[2]),message=make('p'),rows=make('div');
    const label=make('label',u[3]),tip=make('p',u[8]);
    input.id='wc-title';input.placeholder=baseTitle;input.autocomplete='off';input.spellcheck=false;input.maxLength=60;input.required=true;input.dir='auto';
    label.htmlFor=input.id;save.id='wc-save';save.type='submit';form.append(input,save);
    rows.id='wc-saved';message.setAttribute('role','status');message.id='wc-message';
    const add=btn(terms[8],'wc-add');
    add.onclick=()=>{d.close();roster.focus();roster.scrollIntoView({block:'nearest'})};
    // File exports may include results. Named wheels keep just the list and settings.
    const file=$('rpf-toggle'),tools=make('div'),files=btn(shelf[0],'wc-files');
    tools.id='wc-storage';
    files.setAttribute('aria-haspopup','dialog');files.setAttribute('aria-controls','rpf-dialog');
    if(file){
      const icon=file.querySelector('svg');
      if(icon)files.prepend(icon.cloneNode(true));
      files.onclick=()=>{
        if(locked()||file.disabled)return;
        d.close();file.click();
      };
    }
    const search=make('input'),heading=make('h3',shelf[2]),found=make('div');
    const noMatches=JSON.parse($('rp-copy').textContent).odds[5];
    heading.id='wc-local-title';found.id='wc-found';found.setAttribute('role','status');
    search.type='search';search.autocomplete='off';search.id='wc-find';search.dir='auto';
    search.spellcheck=false;search.placeholder=shelf[1];search.setAttribute('aria-label',shelf[1]);
    search.setAttribute('aria-controls','wc-saved');
    rows.setAttribute('role','group');rows.setAttribute('aria-labelledby',heading.id);
    tools.append(add);if(file)tools.append(files);
    d.append(tip,label,form,message,tools,heading,search,found,rows);
    const theme=make('fieldset'),legend=make('legend',u[14]);theme.append(legend);
    const swatches=palettes.map((colors,i)=>{
      const el=btn('');el.setAttribute('aria-label',i?u[14]+' '+i:m[0]);
      for(const color of colors.slice(0,3)){
        const dot=make('span');dot.style.backgroundColor=color;el.append(dot);
      }
      el.onclick=()=>{drawTheme(i);themes()};
      theme.append(el);return el;
    });
    function themes(){swatches.forEach((b,i)=>b.setAttribute('aria-pressed',String(read().settings.palette===i)))}
    d.append(theme);
    const fold=s=>s.trim().normalize('NFKC').toLocaleLowerCase(lang);
    function filter(){
      const needle=fold(search.value);
      let matches=0;
      for(const row of rows.children){
        row.hidden=!!needle&&!fold(row.querySelector('bdi').textContent).includes(needle);
        if(!row.hidden)matches++;
      }
      rows.scrollTop=0;
      found.textContent=!needle?'':matches?shelf[2]+' · '+matches.toLocaleString(lang):noMatches;
    }
    search.oninput=filter;
    // A second tab can change a wheel without changing its roster. Check
    // again after the confirmation and merge against the latest library.
    let shown=[];
    const current=(a,b)=>a===b||!!a&&!!b&&a.title===b.title&&a.list===b.list&&
      a.updated===b.updated&&JSON.stringify(a.appearance)===JSON.stringify(b.appearance);
    function changed(){
      message.textContent=shelf[3];
      list();
      message.tabIndex=-1;
      message.focus();
    }
    function list(){
      rows.replaceChildren();
      heading.hidden=search.hidden=rows.hidden=true;found.textContent='';
      try{
        const items=load();
        shown=items;
        heading.hidden=rows.hidden=!items.length;
        search.hidden=items.length<4;
        if(search.hidden)search.value='';
        for(const item of items){
          const row=make('div'),name=make('bdi',item.title),go=btn(''),del=btn(u[5]);
          const summary=RPWheelFile.rosterSummary(RPWheelFile.unpack(item.list));
          const size=terms[0]+' '+summary.distinct.toLocaleString(lang);
          const repeat=summary.tickets>summary.distinct?' · '+rosterLabels.tickets+' '+summary.tickets.toLocaleString(lang):'';
          const time=make('small',new Date(item.updated).toLocaleDateString(lang)+' · '+size+repeat);
          const body=make('span');body.append(name,time);go.append(body,make('span',u[4]));
          del.setAttribute('aria-label',u[5]+' '+item.title);
          go.onclick=()=>{
            if(locked()||!confirmReplace())return;
            try{
              const entries=load(),match=entries.find(r=>r.title===item.title);
              if(!current(item,match))return changed();
              const {names,settings}=RPWheelFile.unpack(match.list);
              apply({names,settings,history:[]});
              window.RPWheelDesign?.restore(match.appearance,match.title);
              document.dispatchEvent(new Event('rp:wheel-open'));
              d.close();
              try{store([{...match,updated:Date.now()},...entries.filter(r=>r!==match)])}catch{}
              roster.focus({preventScroll:true});
            }catch{message.textContent=storageError}
          };
          del.onclick=()=>{
            if(!window.confirm(u[6]+'\n'+item.title))return;
            try{
              const entries=load(),match=entries.find(r=>r.title===item.title);
              if(!current(item,match))return changed();
              store(entries.filter(r=>r!==match));
              message.textContent='';list();
              if(!rows.childElementCount&&form.hidden&&!message.textContent)message.textContent=terms[7];
              const next=rows.querySelector(':scope > div:not([hidden]) > button');
              (next||(!search.hidden?search:form.hidden?add:input)).focus();
            }catch{message.textContent=storageError}
          };
          row.append(go);
          const design=window.RPWheelDesign;
          if(design?.shareSaved){
            const share=btn('');
            share.className='wc-send';
            share.title=design.savedShare;
            share.setAttribute('aria-label',design.savedShare+' · '+item.title);
            share.setAttribute('aria-haspopup','dialog');
            share.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5M6 12H3v8a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-8h-3"/></svg>';
            const stillCurrent=()=>{
              try{return current(item,load().find(r=>r.title===item.title))}
              catch{return false}
            };
            share.onclick=()=>{
              if(locked())return;
              if(!stillCurrent())return changed();
              design.shareSaved(item,stillCurrent,changed);
            };
            row.append(share);
            del.title=u[5];
            del.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><use href="/assets/rp-icons.svg#trash-2"/></svg>';
          }
          row.append(del);rows.append(row);
        }
        filter();
      }catch{message.textContent=storageError}
    }
    form.onsubmit=e=>{
      e.preventDefault();
      if(locked()||!read().names.length)return;
      const name=input.value.trim();
      if(!name){input.value='';input.reportValidity();return}
      const raw=RPWheelFile.pack(read(),false);
      if(!raw){message.textContent=limit;return}
      try{
        const prior=shown.find(r=>r.title===name);
        if(prior&&!window.confirm(m[13]))return;
        const entries=load();
        if(!current(prior,entries.find(r=>r.title===name)))return changed();
        const appearance=window.RPWheelDesign?.appearance(name);
        store([{title:name,list:raw,appearance,updated:Date.now()},...entries.filter(r=>r.title!==name)]);
        document.dispatchEvent(new Event('rp:wheel-save'));
        search.value='';list();message.textContent=u[13];input.value='';
      }catch{message.textContent=storageError}
    };
    open.onclick=()=>{
      if(locked())return;
      const empty=!read().names.length;
      label.hidden=form.hidden=empty;
      message.textContent=search.value='';
      input.value=empty?'':window.RPWheelDesign?.title||'';
      themes();list();
      add.hidden=!empty;
      if(empty&&!rows.childElementCount&&!message.textContent)message.textContent=terms[7];
      d.showModal();d.scrollTop=0;
      if(!empty)input.focus({preventScroll:true});
    };
    d.onclose=()=>{
      if(d.open)return;
      input.value=search.value=found.textContent='';rows.replaceChildren();
    };
    const result=makeResult({closeLabel,screenTitle,copyText,copyOK,readRecord,historyTitle:rosterLabels.results});
    return {sync,lock,result:entry=>{
      rangeControls();
      result(entry,publicIndex>=0);
    },pristine,canReplaceRange:altRange,currentRange,rememberRange};
  }

  function makeResult({closeLabel,screenTitle,copyText,copyOK,readRecord,historyTitle}){
    const award=$('rp-award'),action=btn(u[11],'wc-image'),color=btn('','wc-hex');
    action.setAttribute('aria-haspopup','dialog');
    const rgb=btn('','wc-rgb'),region=make('p'),codes=make('div');
    region.id='wc-region';codes.id='wc-values';
    codes.append(color,rgb);
    award.append(codes,action);
    if(w?.codes){
      $('rp-round').after(region);
      award.setAttribute('aria-describedby','rp-round wc-region');
    }
    const d=modal('wc-card',u[11],closeLabel),canvas=make('canvas'),ctx=canvas.getContext('2d');
    const row=make('div'),show=make('input'),label=make('label',u[12]),save=btn(saveImage,'wc-download');
    show.type='checkbox';show.id='wc-show';label.prepend(show);
    canvas.width=1200;canvas.height=630;canvas.setAttribute('role','img');
    const titleCheck=make('input'),heading=make('label',picture[0]);
    const privacy=make('span'),buttons=make('span'),share=btn(picture[1],'wc-share-image');
    const note=make('p');note.id='wc-image-note';note.setAttribute('role','status');
    titleCheck.type='checkbox';titleCheck.id='wc-include-title';heading.prepend(titleCheck);
    privacy.append(label,heading);buttons.append(save,share);
    share.hidden=true;
    try{
      const sample=new File([],'randomly-pick.png',{type:'image/png'});
      share.hidden=!(navigator.share&&navigator.canShare?.({files:[sample]}));
    }catch{}
    row.append(privacy,buttons);d.append(canvas,row,note);
    const detail=$('rp-record-detail'),pastImage=btn(u[11],'wc-history-image');
    pastImage.setAttribute('aria-haspopup','dialog');detail.append(pastImage);
    let current,hex,rgbText,place,sharePublic,preview;
    // Balance unusually long names across lines without splitting combined characters.
    const glyphsOf=text=>typeof Intl.Segmenter==='function'
      ?Array.from(new Intl.Segmenter(lang).segment(text),s=>s.segment):Array.from(text);
    function paintName(text,extra){
      const area=extra?220:316,center=extra?258:303;
      ctx.font='bold 100px system-ui';
      const width=ctx.measureText(text).width;
      const lines=[];
      if(width>1500){
        const glyphs=glyphsOf(text);
        const rows=Math.min(glyphs.length,Math.max(2,Math.round(Math.sqrt(width*area/132000))));
        for(let i=0;i<rows;i++){
          const size=Math.ceil(glyphs.length/(rows-i));
          let end=size;
          if(i<rows-1){
            for(let j=size;j>=size*.72;j--)if(/\s/u.test(glyphs[j])){end=j;break}
          }
          lines.push(glyphs.splice(0,end).join('').trim());
        }
      }else lines.push(text);
      const widest=Math.max(...lines.map(line=>ctx.measureText(line).width));
      const px=Math.max(10,Math.floor(Math.min(136,103200/widest,area/(1.28*lines.length))));
      ctx.font='bold '+px+'px system-ui';ctx.textBaseline='middle';
      lines.forEach((line,i)=>ctx.fillText(line,600,center+(i-(lines.length-1)/2)*px*1.28,1040));
      ctx.textBaseline='alphabetic';
    }
    function paint(){
      if(!preview)return;
      const {entry,historical,heading}=preview,rtl=lang==='ar';
      const custom=titleCheck.checked&&heading;
      const title=historical?historyTitle:custom||screenTitle;
      note.textContent='';
      const number='#'+entry.draw.toLocaleString(lang),name=show.checked?entry.name:'••••';
      // An imported record may be unrelated to this page's public color or country set.
      const extra=show.checked&&!historical&&(hex||place);
      ctx.fillStyle='#f4f7fa';ctx.fillRect(0,0,1200,630);
      ctx.fillStyle='#334760';ctx.textAlign='start';ctx.direction=rtl?'rtl':'ltr';
      ctx.font='600 42px system-ui';
      const x=rtl?1126:74;
      if(custom&&ctx.measureText(title).width>744){
        const parts=glyphsOf(title),half=Math.ceil(parts.length/2);
        let end=half;
        for(let k=half;k>=half*.72;k--)if(/\s/u.test(parts[k])){end=k;break}
        ctx.font='600 34px system-ui';
        ctx.fillText(parts.slice(0,end).join('').trim(),x,65,744);
        ctx.fillText(parts.slice(end).join('').trim(),x,108,744);
      }else ctx.fillText(title,x,96,744);
      ctx.direction='ltr';ctx.textAlign=rtl?'left':'right';
      ctx.font='bold 44px system-ui';ctx.fillText(number,rtl?74:1126,96,268);
      ctx.fillStyle='#162133';ctx.textAlign='left';ctx.font='bold 34px system-ui';ctx.fillText('Randomly Pick',74,560);
      ctx.textAlign='right';ctx.font='32px system-ui';ctx.fillStyle='#43536a';ctx.fillText('randomly-pick.com',1126,560);
      ctx.strokeStyle='#cad4e0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(74,488);ctx.lineTo(1126,488);ctx.stroke();
      ctx.fillStyle='#152134';ctx.textAlign='center';ctx.direction=rtl?'rtl':'ltr';
      paintName(name,extra);
      if(extra){
        ctx.direction=place&&rtl?'rtl':'ltr';ctx.font='44px system-ui';
        const value=hex?hex+'   '+rgbText:place;
        if(hex){
          ctx.fillStyle=hex;ctx.beginPath();ctx.arc(560-ctx.measureText(value).width/2,404,21,0,2*Math.PI);ctx.fill();
          ctx.fillStyle='#152134';
        }
        ctx.fillText(value,600,420,980);
      }
      canvas.setAttribute('aria-label',title+' · '+number+' · '+name+(extra?' · '+(hex||place):''));
    }
    function openImage(entry,historical){
      if(!entry||d.open)return;
      preview={entry,historical,heading:historical?'':window.RPWheelDesign?.title||''};
      titleCheck.checked=false;heading.hidden=!preview.heading;
      show.checked=!historical&&sharePublic;
      paint();d.showModal();d.scrollTop=0;
    }
    titleCheck.onchange=show.onchange=paint;
    action.onclick=()=>openImage(current,false);
    pastImage.onclick=()=>openImage(readRecord(),true);
    const filename=()=>'randomly-pick-'+preview.entry.draw+'.png';
    save.onclick=()=>{
      if(!preview||!d.open)return;
      const link=make('a');link.download=filename();
      link.href=canvas.toDataURL('image/png');link.click();
    };
    // Take the exact displayed pixels at the user's click. No cached file
    // survives a change to either privacy switch, a later draw or a cancel.
    share.onclick=async()=>{
      if(!preview||!d.open||share.hidden||share.disabled)return;
      const item=preview;
      share.disabled=true;note.textContent='';
      try{
        const png=atob(canvas.toDataURL('image/png').split(',')[1]);
        const bytes=Uint8Array.from(png,c=>c.charCodeAt(0));
        const files=[new File([bytes],filename(),{type:'image/png'})];
        if(!navigator.canShare({files}))throw Error('PNG');
        await navigator.share({files});
      }catch(error){
        if(error.name!=='AbortError'&&item===preview&&d.open)note.textContent=picture[2];
      }finally{share.disabled=false}
    };
    const copyValue=async(button,text)=>{
      const entry=current;
      try{
        await navigator.clipboard.writeText(text);
        if(current===entry)button.textContent=copyOK+' · '+text;
      }catch{if(current===entry)window.prompt(copyText,text)}
    };
    color.onclick=()=>copyValue(color,hex);
    rgb.onclick=()=>copyValue(rgb,rgbText);
    award.addEventListener('close',()=>{
      if(award.open)return;
      if(d.open&&!preview?.historical)d.close();
      current=undefined;
    });
    detail.addEventListener('close',()=>{
      if(!detail.open&&preview?.historical&&d.open)d.close();
    });
    d.onclose=()=>{
      if(d.open)return;
      preview=undefined;show.checked=titleCheck.checked=false;note.textContent='';ctx.clearRect(0,0,1200,630);canvas.removeAttribute('aria-label');
    };
    return (entry,builtin)=>{
      sharePublic=builtin;current=entry;hex=w?.colors&&Object.hasOwn(w.colors,entry.name)?w.colors[entry.name]:null;
      codes.hidden=color.hidden=rgb.hidden=!hex;
      rgbText=hex?'rgb('+hex.slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ')+')':'';
      color.textContent=hex?m[11]+'  '+hex:'';
      rgb.textContent=rgbText;
      rgb.dir='ltr';
      rgb.setAttribute('aria-label',m[11]+' '+rgbText);
      place='';
      if(w?.codes&&Object.hasOwn(w.codes,entry.name)){
        const i=w.sets.findIndex((pool,j)=>j>0&&pool.includes(entry.name));
        if(i>0)place=w.titles[i]+' · '+w.codes[entry.name];
      }
      region.hidden=!place;
      region.textContent=place;
      color.style.setProperty('--wc-color',hex||'transparent');
    };
  }
  window.RPWheelLibrary={mount,appendEmbed,publicPreset,terms:w?terms:null,prompts:w?.clock?new Set(w.sets.flat()):null,colors:w?.colors,hasDefault:!!w};
})();
