'use strict';
// Optional icon build only. Render our existing vector at Web App Manifest sizes.
// Use @resvg/resvg-js 2.6.2 on NODE_PATH. Neither the site nor its CI requires the renderer.
const fs=require('node:fs'),path=require('node:path'),{Resvg}=require('@resvg/resvg-js');
const assets=path.join(__dirname,'../assets');
const logo=fs.readFileSync(path.join(assets,'rp-mark.svg'),'utf8');
const folder=path.join(assets,'app');
fs.mkdirSync(folder,{recursive:true});
for(const [size,padding,leaf] of [[180,4,'touch'],[192,4,'icon-192'],[512,4,'icon-512'],[512,8,'maskable']]){
  const full=40+2*padding;
  const svg=logo.replace('viewBox="0 0 40 40"','viewBox="-'+padding+' -'+padding+' '+full+' '+full+'"');
  if(svg===logo)throw Error('Check the mark viewBox');
  const png=new Resvg(svg,{background:'#ffffff',fitTo:{mode:'width',value:size}}).render().asPng();
  const dest=path.join(folder,leaf+'.png');
  if(process.argv.includes('--check')){
    if(!fs.readFileSync(dest).equals(png))throw Error('Regenerate '+leaf);
  }else fs.writeFileSync(dest,png);
  console.log(leaf,size,png.length);
}
