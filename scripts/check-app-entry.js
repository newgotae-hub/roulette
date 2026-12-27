'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const {ALL_LOCALES:langs}=require('./legal-shared'),{asset,prefix}=require('./event-page');
const app=require('./app-entry'),strings=require('./app-copy.json');
const code=fs.readFileSync('assets/js/shortcut.js','utf8');
const read=url=>fs.readFileSync('.'+url,'utf8');
function png(file,size){
  const bytes=fs.readFileSync('.'+file);
  assert.equal(bytes.readUInt32BE(0),0x89504e47);
  assert.equal(bytes.readUInt32BE(16),size);assert.equal(bytes.readUInt32BE(20),size);
}
png('/assets/app/touch.png',180);
for(const [leaf,n] of [['icon-192',192],['icon-512',512],['maskable',512]])png('/assets/app/'+leaf+'.png',n);
let pages=0,destinations=0,scenarios=0;
function fixture(copy,userAgent,standalone=false){
  const nodes={},handlers={};
  const node=id=>({
    id,hidden:true,open:false,disabled:false,textContent:'',
    append(...items){this.textContent+=items.map(v=>typeof v==='string'?v:v.textContent).join('')},
    addEventListener(event,fn){this['on'+event]=fn},
    showModal(){this.open=true},close(){this.open=false;this.onclose?.()},focus(){document.activeElement=this}
  });
  for(const i of ['add-shortcut-btn','rp-install-dialog','rp-install-manual','rp-install-close','rp-install-now','rp-install-copy','rp-toolbox','rp-all'])nodes[i]=node(i);
  nodes['rp-install-copy'].textContent=JSON.stringify(copy);
  const document={getElementById:id=>nodes[id],createElement:node,readyState:'complete'};
  const window={addEventListener:(event,f)=>{handlers[event]=f}};
  const api={navigator:{userAgent,standalone,maxTouchPoints:userAgent.includes('iPad')?5:0},matchMedia:()=>({matches:false}),document,window};
  vm.runInNewContext(code,api);
  return {button:nodes['add-shortcut-btn'],dialog:nodes['rp-install-dialog'],manual:nodes['rp-install-manual'],
    close:nodes['rp-install-close'],install:nodes['rp-install-now'],document,handlers};
}
async function test(lang){
  const mock=strings[lang],p=prefix(lang),url='/assets/app/'+lang+'.webmanifest';
  const manifest=JSON.parse(read(url));
  assert.deepEqual(manifest,app.makeManifest(lang));
  assert.equal(manifest.start_url,p);assert.equal(manifest.id,'/');assert.equal(manifest.scope,'/');
  assert.equal(manifest.lang,lang);assert.equal(manifest.dir,lang==='ar'?'rtl':'ltr');
  assert.equal(manifest.shortcuts.length,4);
  assert.deepEqual(manifest.icons.map(i=>i.sizes),['192x192','512x512','512x512']);
  for(const s of manifest.shortcuts){
    assert(s.name&&s.url.startsWith(p)&&!/[?#:]/.test(s.url));
    assert(read(s.url+'index.html').includes('href="https://randomly-pick.com'+s.url+'"'));
    destinations++;
  }
  for(const slug of ['','luckydraw/','ladder/']){
    const text=read(p+slug+'index.html');
    assert.equal(text.split('rel="manifest"').length,2);
    assert(text.includes('rel="manifest" href="'+url+'"'));
    assert(text.includes('rel="apple-touch-icon" sizes="180x180" href="/assets/app/touch.png"'));
    assert.equal(text.split(asset('/assets/js/shortcut.js')).length,2);
    assert.equal(text.split(asset('/assets/css/shortcut.css')).length,2);
    assert.equal(text.split('id="add-shortcut-btn"').length,2);
    assert(!/<button[^>]*id="add-shortcut-btn"[^>]*fixed/.test(text));
    assert(text.includes(mock.title));
    assert(text.includes('id="rp-install-dialog"'));
    pages++;
  }
  for(const [device,message] of [['iPhone',mock.ios],['iPad Macintosh',mock.ios],['Android',mock.mobile],
    ['Macintosh',mock.desktop.replace('{key}','⌘ + D')],['Windows',mock.desktop.replace('{key}','Ctrl + D')]]){
    const view=fixture(mock,device);
    assert(!view.button.hidden&&!view.dialog.open&&view.install.hidden);
    view.button.onclick();assert(view.dialog.open);assert.equal(view.manual.textContent,message);
    view.close.onclick();assert(!view.dialog.open);assert.equal(view.document.activeElement.id,'rp-all');scenarios++;
  }
  const saved=fixture(mock,'iPhone',true);assert(saved.button.hidden);
  for(const outcome of ['accepted','dismissed','error']){
    let called=0,stopped=false;
    const v=fixture(mock,'Android');
    v.handlers.beforeinstallprompt({preventDefault(){stopped=true},async prompt(){called++;if(outcome==='error')throw Error('unsupported');return {outcome}}});
    assert(stopped&&!called&&!v.dialog.open);
    v.button.onclick();assert(!v.install.hidden&&v.manual.hidden);
    await Promise.all([v.install.onclick(),v.install.onclick()]);
    assert.equal(called,1);assert.equal(v.dialog.open,outcome!=='accepted');
    assert(v.install.hidden&&!v.manual.hidden);
    v.handlers.appinstalled();assert(!v.dialog.open&&v.button.hidden);
    scenarios++;
  }
}
(async()=>{for(const lang of langs)await test(lang);
  console.log('Home screen:',pages,'pages,',destinations,'localized shortcuts,',scenarios,'device and prompt fixtures, 4 icon sizes');
})().catch(error=>{console.error(error);process.exitCode=1});
