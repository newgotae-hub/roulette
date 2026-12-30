/* Local wheel presentation and explicit sharing. No history, storage or network writes. */
(()=>{
  'use strict';
  if(!window.RPInvite?.readStyle)return;
  const $=id=>document.getElementById(id);
  const t=JSON.parse($('wd-data').textContent);
  const weighted=$('ww-wheel')?window.RPWeighted:null;
  const {ui,lang,wheel}=weighted?{ui:t.ui,lang:document.documentElement.lang,wheel:{slug:'weighted-wheel'}}:JSON.parse($('wc-data').textContent);
  const copy=JSON.parse($(weighted?'ev-copy':'rp-copy').textContent);
  const stage=()=>weighted?document.querySelector('.ww-center'):$('roulette-center');
  const node=(tag,text,cls)=>{
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  };
  function button(text,action,style=''){
    const b=node('button',text,style);b.type='button';b.onclick=action;return b;
  }
  const baseName=$('hero-title').textContent;
  const colors=['#ffffff','#eef6fc','#fcf5e8'];
  const destination='https://randomly-pick.com/'+(lang==='ko'?'':lang+'/')+(wheel?wheel.slug+'/':'');
  let io,current={title:'',background:0,tone:0,confetti:null};
  function change(prefs){
    const {title,background,tone,confetti}=prefs;
    current={title,background,tone,confetti};
    const heading=$('hero-title');
    heading.textContent=title||baseName;
    heading.classList.toggle('wd-custom',!!title);
    if(title)heading.dir='auto';else heading.removeAttribute('dir');
    heading.setAttribute('data-clarity-mask','true');
    stage().style.setProperty('--wd-bg',background?colors[background]:'transparent');
  }
  function counts(names,duplicates){
    const result=new Map();
    for(const name of names)result.set(name,duplicates?(result.get(name)||0)+1:1);
    return result;
  }
  // The miniature uses exactly the same sector weights and colors as a new spin.
  // A link containing only settings must not reveal even the shape of the roster.
  function faceStyle({settings:s,names,rows}){
    const palette=io.palettes[s.palette];
    let ratio,offset=0;
    if(weighted&&rows?.length){
      const model=weighted.compile(rows);
      if(model.total)ratio=model.items.map(r=>[r.label,r.units/model.total]);
    }else if(names?.length&&names.length<=200){
      const weights=counts(names,s.duplicates);
      const total=s.duplicates?names.length:weights.size;
      offset=-180/total;
      ratio=Array.from(weights,([name,n])=>[name,n/total]);
    }
    const parts=ratio||palette.map(()=>[null,1/palette.length]);
    let end=0;
    const stops=parts.map(([name,p],i)=>{
      const start=end;
      end=i===parts.length-1?100:end+100*p;
      const fill=ratio?io.color(i,parts.length,s.palette,name):palette[i];
      return fill+' '+start+'% '+end+'%';
    });
    return 'conic-gradient(from '+offset+'deg,'+stops.join(',')+')';
  }
  function summary(w){
    const box=node('div',null,'wd-preview');
    const heading=node('bdi',w.title||baseName);
    const face=node('span',null,'wd-face');
    face.setAttribute('aria-hidden','true');
    face.style.background=faceStyle(w);
    box.style.backgroundColor=colors[w.background];box.append(face,heading);
    return box;
  }

  function breakdown(columns,labels,caption){
    const region=node('div',null,'wd-table');
    region.tabIndex=0;region.setAttribute('role','region');region.setAttribute('aria-label',caption);
    const table=node('table'),head=table.createTHead().insertRow();
    table.setAttribute('aria-label',caption);
    for(const label of labels){
      const h=node('th',label);h.scope='col';head.append(h);
    }
    const body=table.createTBody();
    for(const [name,count,chance] of columns){
      const row=body.insertRow(),th=node('th');th.scope='row';
      th.append(node('bdi',name));row.append(th);
      row.insertCell().append(node('bdi',count));row.insertCell().append(node('bdi',chance));
    }
    region.append(table);return region;
  }
  function weightedTable(rows,model=weighted.compile(rows)){
    if(!model.total)return;
    const number=new Intl.NumberFormat(lang,{maximumFractionDigits:2});
    const labels=new Map(model.items.map(r=>[r.i,r.label]));
    const pairs=rows.map(({name,weight},i)=>{
      const units=weighted.ticks(weight);
      return [labels.get(i)||name,number.format(units/100),io.percent(units/model.total)];
    });
    return breakdown(pairs,[copy.item,copy.weight,copy.chance],copy.nav);
  }
  function weightedDetails(prefs,editing){
    const box=node('div',null,'wd-rules'),{settings,rows}=prefs;
    if(!editing)box.append(node('span',copy.duration+' · '+settings.seconds.toLocaleString(lang)));
    if(rows.length){
      const table=weightedTable(rows);
      if(table)box.append(table);
    }
    return box;
  }
  function details(w,editing=false){
    if(weighted)return weightedDetails(w,editing);
    const {settings:s,names}=w;
    const text=node('div',null,'wd-rules');
    const rule=s.duplicates&&new Set(names).size<names.length?copy.dial.excludeTicket:copy.autoExcludeLabel;
    const info=[[copy.durationLabel,copy.seconds.replace('{value}',s.seconds)],[copy.allowDuplicatesLabel,s.duplicates?t.on:t.off],
      [rule,s.exclude?t.on:t.off],[t.tone,[t.basic,t.bell,t.silent][w.tone]],[t.confetti,w.confetti?t.on:t.off]];
    for(const [name,value] of info)text.append(node('span',name+' · '+value));
    if(names.length){
      const count=new Set(names).size, tickets=s.duplicates?names.length:count;
      const {entries:entry,tickets:ticket}=io.rosterLabels;
      text.append(node('strong',entry+' '+count.toLocaleString(lang)+' · '+ticket+' '+tickets.toLocaleString(lang)));
      if(count<names.length){
        const odds=node('details'),caption=copy.odds[0];
        const fmt=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:4});
        const pairs=Array.from(counts(names,s.duplicates),([name,n])=>[name,n.toLocaleString(lang),fmt.format(n/tickets)]);
        odds.append(node('summary',caption),breakdown(pairs,copy.odds.slice(2,5),caption));
        text.append(odds);
      }
      const list=node('ol',null,'wd-list');
      list.tabIndex=0;list.setAttribute('aria-label',copy.rosterTitle);
      for(const item of names){
        const row=node('li');row.append(node('bdi',item));list.append(row);
      }
      text.append(list);
    }
    return text;
  }
  function modal(title){
    // close() clears open immediately, but its close event runs in a later task.
    document.querySelector('#wd-dialog:not([open])')?.remove();
    const d=node('dialog');d.id='wd-dialog';d.setAttribute('data-clarity-mask','true');
    d.setAttribute('aria-labelledby','wd-heading');
    const bar=node('header'),h=node('h2',title),x=button('×',()=>d.close(),'wd-close');
    x.setAttribute('aria-label',t.skip);h.id='wd-heading';
    const content=node('section');bar.append(h,x);d.append(bar,content);
    d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);
    return {d,h,content};
  }
  function labeledSelect(control,name,options,value){
    const label=node('label',name);
    for(const [index,text] of options.entries()){
      const option=node('option',text);option.value=String(index);control.append(option);
    }
    control.value=String(value);label.append(control);return label;
  }
  function check(label,checked,id){
    const row=node('label',null,'wd-check'),control=node('input');
    control.id=id;control.type='checkbox';control.checked=checked;control.autocomplete='off';
    row.append(control,node('span',label));return row;
  }
  function project(canvas){
    if($('wd-project')?.open)return;
    const screen=node('dialog'),dismiss=button('',()=>screen.close());
    screen.id='wd-project';
    screen.setAttribute('aria-label',t.qr);
    screen.setAttribute('data-clarity-mask','true');
    dismiss.setAttribute('aria-label',t.skip);
    const copy=canvas.cloneNode(false);
    copy.getContext('2d').drawImage(canvas,0,0);
    copy.setAttribute('aria-hidden','true');
    dismiss.append(copy,node('span','×'));screen.append(dismiss);
    document.body.append(screen);
    screen.addEventListener('close',()=>{
      screen.remove();
      $('wd-enlarge')?.focus({preventScroll:true});
    },{once:true});
    screen.showModal();
  }
  async function qr(url,wrap,feedback){
    try{
      const {QrCode}=await import('./wheel-qr.js?v=14a3176769');
      if(!wrap.isConnected)return;
      const code=QrCode.encodeText(url,QrCode.Ecc.MEDIUM);
      const canvas=node('canvas'),scale=6,border=4;
      const units=code.size+2*border;
      canvas.width=canvas.height=units*scale;
      // A non-integer pitch can blur or omit alternating modules on dense QR codes.
      canvas.style.setProperty('--wd-grid',units/(window.devicePixelRatio||1)+'px');
      canvas.setAttribute('aria-label',t.qr);canvas.setAttribute('role','img');
      const g=canvas.getContext('2d');
      g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height);g.fillStyle='#111827';
      for(let y=0;y<code.size;y++)for(let x=0;x<code.size;x++){
        if(code.getModule(x,y))g.fillRect((x+border)*scale,(y+border)*scale,scale,scale);
      }
      const expand=button('',()=>project(canvas));
      expand.id='wd-enlarge';
      expand.setAttribute('aria-label',t.large);
      expand.setAttribute('aria-haspopup','dialog');
      expand.append(canvas,node('span',t.large));
      const save=button(t.save,()=>{
        const link=node('a');link.download='randomly-pick-qr.png';link.href=canvas.toDataURL('image/png');link.click();
      },'wd-save');
      wrap.append(expand,save);
    }catch{if(wrap.isConnected)feedback.append(node('p',t.failed))}
  }
  function present(shell,prefs,url,shared,back){
    const {content,h}=shell;
    shell.d.classList.add('wd-show-code');
    h.textContent=t.share;
    const notice=node('p',shared?t.warn:t.safe,'wd-note');
    if(shared){
      const n=(weighted?prefs.rows:prefs.names).length;
      const fields=[prefs.title&&t.titleLabel,n&&t.items+' ('+n.toLocaleString(lang)+')'].filter(Boolean);
      const included=node('strong',[t.publish,...fields].join(' · '),'wd-included');
      notice.prepend(included);
    }
    const output=node('textarea');output.dir='ltr';output.value=url;output.readOnly=true;
    output.rows=2;output.spellcheck=false;output.setAttribute('aria-label','URL');output.onclick=()=>output.select();
    const status=node('p',null,'wd-feedback');status.setAttribute('role','status');
    const actions=node('div',null,'wd-actions');
    const sharedLink=()=>document.dispatchEvent(new Event('rp:invite-share'));
    const copyLink=button(t.copy,async()=>{
      try{
        await navigator.clipboard.writeText(url);
        sharedLink();
        document.dispatchEvent(new Event('rp:wheel-copy-link'));status.textContent=t.copied;
      }catch{output.focus();output.select();status.textContent=t.manual}
    },'wd-main');
    copyLink.id='wd-copy';actions.append(copyLink);
    if(typeof navigator.share==='function'){
      actions.append(button(t.share,async()=>{
        try{
          await navigator.share({url,title:prefs.title||baseName});
          sharedLink();
          document.dispatchEvent(new Event('rp:wheel-send-link'));
        }catch(e){if(e.name!=='AbortError'){output.focus();output.select();status.textContent=t.manual}}
      }));
    }
    const wrap=node('div',null,'wd-code');
    // A slow QR failure must not replace a copy confirmation or instructions
    // for manually copying the already selected URL.
    const qrStatus=node('div');qrStatus.setAttribute('aria-live','polite');
    content.replaceChildren(summary(prefs),notice,actions,status,output,qrStatus,wrap,node('p',t.note),button(t.change,back,'wd-edit'));
    content.scrollTop=shell.d.scrollTop=0;
    // At high zoom the copy button can be entirely below the fold. Start on
    // the disclosure, so the next Tab reaches a visible, deliberate action.
    const end=Math.min(content.getBoundingClientRect().bottom,shell.d.getBoundingClientRect().bottom);
    if(copyLink.getBoundingClientRect().bottom+5>end){
      notice.tabIndex=-1;
      notice.focus({preventScroll:true});
      notice.scrollIntoView({block:'nearest'});
    }else copyLink.focus({preventScroll:true});
    qr(url,wrap,qrStatus);
  }
  // A saved record may use a private filing label. Only an explicitly saved
  // public heading can be offered; never consult the live title or draw history.
  function shareSaved(item,stillCurrent,onStale){
    const {names,settings}=RPWheelFile.unpack(item.list);
    const style=item.appearance;
    const prefs=style&&RPInvite.readStyle({
      background:style.background,tone:style.tone,confetti:style.confetti,
      title:style.heading===true?item.title:''
    });
    edit({names,settings,prefs:prefs||{title:'',tone:0,background:0,confetti:!!settings.palette},stillCurrent,onStale});
  }
  function edit(saved=null){
    if(io.locked()||$('wd-dialog')?.open)return;
    const title=saved?t.savedShare:t.heading;
    const shell=modal(title),{d,h,content}=shell;
    if(saved)d.classList.add('wd-saved');
    const snapshot=saved||io.read();
    const selected=saved?{...saved.prefs,settings:{...snapshot.settings}}:
      {...current,confetti:current.confetti??!!snapshot.settings.palette,settings:{...snapshot.settings},tone:snapshot.sound?current.tone===2?0:current.tone:2};
    const name=node('input');name.id='wd-title';name.type='text';name.dir='auto';name.value=selected.title;
    name.maxLength=60;name.autocomplete='off';name.placeholder=baseName;name.spellcheck=false;
    const label=node('label',ui[3]);label.append(name);
    const preview=node('div'),group=node('fieldset',null,'wd-swatches');group.append(node('legend',ui[14]));
    function update(){
      selected.title=name.value.trim();
      preview.replaceChildren(summary({...selected,rows:snapshot.rows,names:snapshot.names}));
      for(const [i,b] of [...group.querySelectorAll('button')].entries())b.setAttribute('aria-pressed',String(i===selected.settings.palette));
    }
    const themeNames=t.themes.split('|');
    for(const [i,palette] of io.palettes.entries()){
      const btn=button('',()=>{selected.settings.palette=i;update();showList()});
      btn.title=themeNames[weighted?[0,2,4,3,1][i]:i];
      btn.setAttribute('aria-label',btn.title);
      for(const c of palette.slice(0,3)){const dot=node('span');dot.style.backgroundColor=c;btn.append(dot)}
      group.append(btn);
    }
    const grid=node('div',null,'wd-grid'),bg=node('select'),tone=node('select');
    grid.append(labeledSelect(bg,t.bg,[t.paper,t.cool,t.warm],selected.background));
    if(weighted){
      const seconds=$('ww-duration').cloneNode(true);seconds.removeAttribute('id');
      seconds.value=String(selected.settings.seconds);
      seconds.onchange=()=>{selected.settings.seconds=Number(seconds.value);showList()};
      const length=node('label',copy.duration);length.append(seconds);grid.append(length);
    }else grid.append(labeledSelect(tone,t.tone,[t.basic,t.bell,t.silent],selected.tone));
    bg.onchange=()=>{selected.background=Number(bg.value);update();showList()};
    tone.onchange=()=>{selected.tone=Number(tone.value);showList()};
    const celebrate=check(t.confetti,selected.confetti,'wd-confetti');
    const posting=node('fieldset',null,'wd-include');
    const entries=weighted?snapshot.rows:snapshot.names;
    const entryLabel=t.items+' ('+entries.length.toLocaleString(lang)+')';
    const publish=check(entryLabel,false,'wd-publish'),consent=publish.querySelector('input');
    const caption=check(t.titleLabel,false,'wd-include-title'),withTitle=caption.querySelector('input');
    consent.disabled=!entries.length;
    posting.append(node('legend',t.publish));
    if(!saved||selected.title)posting.append(caption);
    posting.append(publish);
    const note=node('p',t.safe,'wd-note'),inspect=node('div');
    note.id='wd-privacy';
    for(const input of [withTitle,consent])input.setAttribute('aria-describedby',note.id);
    const disclosed=()=>withTitle.checked||consent.checked;
    function syncTitle(){
      withTitle.disabled=!selected.title;
      if(withTitle.disabled)withTitle.checked=false;
      note.textContent=disclosed()?t.warn:t.safe;
    }
    note.setAttribute('aria-live','polite');
    const status=node('p',null,'wd-feedback');status.setAttribute('role','alert');
    // Validate exactly the chosen fields. Never silently drop an item, shorten
    // a name, or enable a previously unchecked option to make the URL fit.
    const titleError=()=>selected.title&&!RPInvite.validText(selected.title,60)?t.titleLabel+' · '+t.characters:'';
    function prepare(){
      if(withTitle.checked&&titleError())return {error:titleError()};
      if(consent.checked){
        if(entries.length>200)return {error:t.long};
        if(weighted){
          const issue=weighted.compile(entries).errors[0];
          if(issue){
            const row=issue.i==null?'':copy.sheetRow.replace('{n}',(issue.i+1).toLocaleString(lang))+' · ';
            return {error:row+copy[issue.key]};
          }
        }
        for(const [i,entry] of entries.entries()){
          const text=weighted?entry.name:entry;
          if(text.length>1024)return {error:t.size};
          if(!RPInvite.validText(text,1024))return {error:t.items+' '+(i+1).toLocaleString(lang)+' · '+t.characters};
        }
      }
      const shared=disclosed();
      const publicData={...selected,confetti:celebrate.querySelector('input').checked,
        title:withTitle.checked?selected.title:''};
      const published=consent.checked?entries:[];
      if(shared&&!publicData.title&&!published.length)return {error:t.empty};
      if(weighted)publicData.rows=published;
      else publicData.names=published;
      const token=weighted?RPInvite.encodeWeighted(publicData,shared,weighted):RPInvite.encode(publicData,shared,wheel?.codes);
      return token?{publicData,token,shared}:{error:t.size};
    }
    function notify(error='',focus=false){
      if(status.textContent!==error)status.textContent=error;
      if(focus){
        status.tabIndex=-1;
        status.focus({preventScroll:true});
        status.scrollIntoView({block:'nearest'});
      }
    }
    const actions=node('div',null,'wd-actions');
    const apply=button(weighted?copy.apply:copy.applyLabel,()=>{
      if(io.locked())return;
      if(titleError())return notify(titleError(),true);
      selected.confetti=celebrate.querySelector('input').checked;
      change(selected);
      if(weighted)io.setStyle(selected.settings);
      else io.setStyle(selected.settings.palette,selected.tone!==2);
      d.close();
    });
    const generate=button(t.link,()=>{
      if(io.locked())return;
      if(saved&&!saved.stillCurrent()){d.close();saved.onStale();return}
      const {error,publicData,token,shared}=prepare();
      if(error)return notify(error,true);
      present(shell,publicData,destination+token,shared,()=>{form();generate.focus()});
    },'wd-main');
    generate.id='wd-generate';
    if(!saved)actions.append(apply);
    actions.append(generate);
    function showList(){
      syncTitle();
      notify(prepare().error);
      inspect.replaceChildren();
      if(consent.checked&&!status.textContent){
        inspect.append(details({...selected,rows:snapshot.rows,names:snapshot.names},true));
      }
    }
    consent.onchange=withTitle.onchange=showList;
    celebrate.querySelector('input').onchange=e=>{selected.confetti=e.target.checked;showList()};
    name.oninput=()=>{
      const checkAgain=withTitle.checked||!!status.textContent;
      update();syncTitle();
      if(checkAgain){
        const prior=!!status.textContent;
        notify(prepare().error);
        if(prior!==!!status.textContent)showList();
      }
    };
    function form(){
      d.classList.remove('wd-show-code');
      h.textContent=title;
      const controls=saved?[]:[label,group,grid,...(weighted?[]:[celebrate])];
      content.replaceChildren(preview,...controls,posting,note,inspect,status,actions);
      update();showList();
    }
    form();d.showModal();
  }
  function inviteLanguage(d,content,token,protectedWork){
    const original=$('rp-language'),globe=original?.querySelector('svg');
    if(!globe)return;
    const name=original.getAttribute('aria-label')||lang;
    const list=node('section'),toggle=button('',()=>show(list.hidden));
    list.id='wd-languages';list.hidden=true;
    toggle.id='wd-language';toggle.title=name;
    toggle.setAttribute('aria-label',name);
    toggle.setAttribute('aria-controls',list.id);
    toggle.setAttribute('aria-expanded','false');
    toggle.append(globe.cloneNode(true));
    function show(open){
      list.hidden=!open;content.hidden=open;
      toggle.setAttribute('aria-expanded',String(open));
      (open?list.querySelector('[aria-current]'):toggle)?.focus();
    }
    for(const a of document.querySelectorAll('#rp-languages a[hreflang]')){
      const key=a.hreflang;
      if(!/^[a-z]{2}(?:-[a-z]{2})?$/.test(key))continue;
      const option=button(a.textContent,()=>{
        show(false);
        if(key===lang||protectedWork())return;
        const url=new URL(location.origin);
        url.pathname=(key==='ko'?'/':'/'+key+'/')+(wheel?wheel.slug+'/':'');
        url.hash=token;
        location.replace(url.href);
      });
      option.lang=key;option.dir='auto';
      if(key===lang)option.setAttribute('aria-current','true');
      list.append(option);
    }
    if(!list.querySelector('[aria-current]'))return;
    d.querySelector('.wd-close').before(toggle);d.append(list);
    d.addEventListener('cancel',event=>{
      if(!list.hidden){event.preventDefault();show(false)}
    });
  }
  function receive(token){
    if(!io||$('wd-dialog')?.open)return;
    const prefs=weighted?RPInvite.decodeWeighted(token,weighted):RPInvite.decode(token,wheel?.codes);
    const shared=prefs&&(prefs.title||(weighted?prefs.rows:prefs.names).length);
    const {d,content}=modal(shared?t.receive:t.settingsOnly);
    if(!prefs){content.append(node('p',t.invalid));d.showModal();return}
    const status=node('p',null,'wd-feedback');status.setAttribute('role','alert');
    const protectedWork=()=>{
      if(io.locked()||current.title)return true;
      if(weighted)return !io.canImport();
      const state=io.read();
      return state.history.length||state.lastDraw||state.before||state.names.length&&!io.isPreset();
    };
    // Only a validated, current-route invitation is opened. Never expose its
    // fragment on a DOM link or copy the source tab's session storage.
    const separate=button(t.openTab,()=>{
      window.open(location.origin+location.pathname+token,'_blank','noopener,noreferrer');
    },'wd-main');
    separate.id='wd-new';
    function protect(){
      status.textContent=t.stay;
      status.classList.add('wd-kept');
      use.replaceWith(separate);
    }
    const use=button(t.apply,()=>{
      if(protectedWork()){protect();separate.focus();return}
      const state=io.read();
      if(weighted){
        io.applyRows(prefs.rows);change(prefs);io.setStyle(prefs.settings);
      }else{
        if(prefs.names.length)io.apply({settings:prefs.settings,names:prefs.names,history:[]});
        else io.setRules(prefs.settings);
        // A link can request silence, but never turn sound back on.
        change(prefs);io.setStyle(prefs.settings.palette,state.sound&&prefs.tone!==2);
      }
      document.dispatchEvent(new Event('rp:invite-apply'));
      // One completed draw on this page after acceptance. No identity, link
      // or claim that the recipient kept the original settings/participants.
      document.addEventListener('rp:tool-result',()=>{
        document.dispatchEvent(new Event('rp:invite-result'));
      },{once:true});
      d.close();
      const target=weighted?($('ww-spin').disabled?$('ww-add'):$('ww-spin')):io.read().names.length?$('spin-button'):$('participant-list');
      target.focus({preventScroll:true});
      if(stage().getBoundingClientRect().bottom>innerHeight)target.scrollIntoView({block:'center'});
    },'wd-main');
    use.id='wd-use';
    content.append(summary(prefs),details(prefs),status,use);
    if(protectedWork())protect();
    else inviteLanguage(d,content,token,protectedWork);
    d.showModal();
    document.dispatchEvent(new Event('rp:invite-preview'));
  }
  function launcher(parent){
    const b=button(t.edit,()=>{if(io.locked())return;parent?.close();edit()},'wd-launch');
    b.setAttribute('aria-haspopup','dialog');
    return b;
  }
  function forLanguage(){
    const {title,background,tone,confetti}=current;
    if(weighted){
      const {palette}=io.read().settings;
      if(palette||title||background)return RPInvite.readStyle({title,background,palette},true);
    }else if(title||background||tone||confetti!==null){
      return RPInvite.readStyle({title,background,tone,confetti});
    }
  }
  function mount(api){
    io=api;
    const initial=RPInvite.readStyle(api.presentation,!!weighted);
    if(initial){
      change({tone:0,confetti:null,...initial});
      if(weighted)io.setStyle({...io.read().settings,palette:initial.palette});
    }
    const btn=launcher();btn.id='wd-open';
    btn.title=t.edit;btn.setAttribute('aria-label',t.edit);
    const word=node('span',t.compact,'wd-text');
    word.append(node('span',t.edit.slice(t.compact.length),'wd-extra'));btn.replaceChildren(word);
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('width','18');icon.setAttribute('height','18');icon.setAttribute('viewBox','0 0 24 24');
    icon.setAttribute('aria-hidden','true');
    const p=document.createElementNS(icon.namespaceURI,'path');
    p.setAttribute('d','M14.5 5.5l4 4M4 20l4.8-.8L21 7a2 2 0 0 0 0-2.8l-1.2-1.2A2 2 0 0 0 17 3L4.8 15.2 4 20Z');
    p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.8');p.setAttribute('fill','none');
    icon.append(p);btn.prepend(icon);
    if(weighted){
      btn.classList.add('ev-button','ev-quiet');
      $('ww-undo').before(btn);
    }else $('wc-library').after(btn);
    const label=$('wd-how-label');
    if(label){
      const action=launcher();action.id='wd-how';label.replaceWith(action);
    }
    const storage=$('wc-storage');
    storage?.append(launcher(storage.closest('dialog')));
    document.dispatchEvent(new Event('rp:invite-ready'));
  }
  // Never interrupt a draw or put an incoming roster on the projector.
  // Only the most recent invitation waits in memory, until opened or dismissed.
  let pending=null;
  function stopWaiting(){
    document.removeEventListener('close',wake,true);
    document.removeEventListener('rp:tool-result',wake);
  }
  function showPending(){
    if(pending===null||io.locked()||document.querySelector('dialog[open]'))return;
    stopWaiting();
    if($('wd-pending'))return;
    const note=node('div');note.id='wd-pending';
    const review=button(t.receive,()=>{
      if(io.locked())return;
      const token=pending;
      dismiss();receive(token);
    });
    review.id='wd-review';review.setAttribute('aria-haspopup','dialog');
    const close=button('×',dismiss,'wd-dismiss');
    close.setAttribute('aria-label',t.skip);
    function dismiss(){
      pending=null;note.remove();
      const edit=$('wd-open');
      (edit?.offsetWidth?edit:$('wc-library'))?.focus({preventScroll:true});
    }
    const text=node('span');text.setAttribute('role','status');
    note.append(text,close);
    $('hero-title').closest('[data-rp-heading]').after(note);text.append(review);
  }
  function wake(){requestAnimationFrame(showPending)}
  function offer(token){
    if(!io)return;
    if(!io.locked()&&!document.querySelector('dialog[open]')){
      stopWaiting();pending=null;$('wd-pending')?.remove();receive(token);return;
    }
    pending=token;
    document.addEventListener('close',wake,true);
    document.addEventListener('rp:tool-result',wake);
  }
  // The library stores no second, hidden copy of the title. A private
  // library label only appears on screen if it was already the visible title.
  function appearance(label){
    const state=io.read(),{background,tone,confetti,title}=current;
    if(confetti===null&&!title&&!background&&!tone)return;
    return {background,tone:state.sound?(tone===2?0:tone):2,
      confetti:confetti??!!state.settings.palette,heading:title!==''&&title===label};
  }
  function restore(style,label){
    const state=io.read();
    const valid=style&&Number.isInteger(style.background)&&colors[style.background]&&
      [0,1,2].includes(style.tone)&&typeof style.confetti==='boolean';
    if(!valid){
      change({background:0,tone:0,confetti:null,title:''});
      return;
    }
    const title=style.heading===true&&RPInvite.encode({settings:state.settings,background:style.background,tone:style.tone,confetti:style.confetti,
      title:label,names:[]},true)?label:'';
    change({...style,title});
    if(style.tone===2&&state.sound)io.setStyle(state.settings.palette,false);
  }
  // Device sound and private headings never travel with a JSON backup.
  function fileVisual(){
    const {background,confetti}=current;
    const {palette}=io.read().settings;
    return weighted?{background,palette}:{background,confetti:confetti??!!palette};
  }
  function applyVisual(visual){
    if(!visual||!Number.isInteger(visual.background)||!colors[visual.background])return;
    if(weighted){
      if(!Number.isInteger(visual.palette)||!io.palettes[visual.palette])return;
      io.setStyle({...io.read().settings,palette:visual.palette});
    }else if(typeof visual.confetti!=='boolean')return;
    change({...current,background:visual.background,confetti:weighted?null:visual.confetti});
  }
  window.RPWheelDesign={fileVisual,applyVisual,shareSaved:weighted?null:shareSaved,savedShare:t.savedShare,weightedTable:weighted?weightedTable:null,mount,receive,offer,launcher,appearance,restore,forLanguage,get title(){return current.title},
    clearTitle(){if(current.title)change({...current,title:''})},
    restoreTitle(title){if(title&&!current.title)change({...current,title})},
    get tone(){return current.tone},get confetti(){return current.confetti}};
})();
