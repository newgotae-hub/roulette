'use strict';
const A=require('node:assert/strict');
const F=require('../assets/js/format-engine'),B=require('../assets/js/bracket-engine'),L=require('../assets/js/league-engine');
const example=F.compare(F.defaults);
A.equal(example.bracket.duration,60);
A.equal(example.league.duration,210);
A.equal(example.league.minCourts,null);
A.equal(example.league.maxLength,6);
A.equal(example.bracket.minCourts,2);
A.equal(F.compare({...F.defaults,minutes:6}).league.left,6);
A.equal(F.compare({...F.defaults,minutes:12,courts:4}).league.duration,84);
let checked=0;
for(let teams=2;teams<=32;teams++)for(let courts=1;courts<=16;courts++)for(const bronze of [false,true])for(const double of [false,true]){
  const settings={teams,courts,minutes:1+(courts*teams)%360,start:1430,bronze,double,budget:1+((courts*teams*79)%1500)};
  const stats=F.compare(settings);
  for(const kind of ['bracket','league']){
    const data=F.draft(kind,settings,'Team {n}'),s=stats[kind];
    A.equal(data.names.length,teams);A.equal(new Set(data.names).size,teams);
    const plan=kind==='bracket'?B.schedule(B.build(data.order,false,data.bronze),data.plan):L.schedule(L.draw(data.order,data.legs),data);
    A.equal(s.slots,plan.slots);
    A.equal(s.end,plan.end);
    A.equal(F.time(s.end),B.time(plan.end));
    A.equal(s.games,kind==='bracket'?plan.rows.length:plan.rounds.reduce((k,r)=>k+r.matches.length,0));
    A.ok(s.maxLength*s.slots<=settings.budget&&settings.budget<(s.maxLength+1)*s.slots);
    const canFit=k=>s.rounds.reduce((t,n)=>t+Math.ceil(n/k)*settings.minutes,0)<=settings.budget;
    if(s.minCourts===null)A.ok(!canFit(16));
    else {A.ok(canFit(s.minCourts));if(s.minCourts>1)A.ok(!canFit(s.minCourts-1))}
    checked++;
  }
}
for(const v of [{budget:0},{budget:10081},{teams:33},{teams:1},{teams:3.5},{courts:0},{courts:17},{minutes:361},{minutes:0},{start:1440},{start:NaN},{bronze:'no'},{double:1}])A.throws(()=>F.compare({...F.defaults,...v}));
console.log('Tournament guide:',checked,'estimates agree with both production scheduling engines.');
