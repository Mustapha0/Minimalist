/* Phonology course widgets. Lightweight companion to the shared Lesson player. */
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el=(tag,cls,html)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(html!=null)n.innerHTML=html;return n;};
function widget(cap,say,build){return {type:'widget',cap,say,build};}
function boxBuild(fn){return b=>fn(b);}
function svgGraph(g){
 if(!g)return el('div','kit-empty',''); const W=g.W||520,H=g.H||300,svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('role','img');svg.setAttribute('aria-label',g.alt||'Diagram');svg.classList.add('kit-svg');
 const add=(tag,attrs,parent=svg)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));parent.appendChild(n);return n;};
 (g.deco||[]).forEach(d=>{if(typeof d==='string')add('path',{d,fill:'none',class:'kg-deco'});});
 const map=new Map((g.nodes||[]).map(n=>[n.id,n]));
 (g.edges||[]).forEach(e=>{const a=map.get(e.a),b=map.get(e.b);if(!a||!b)return;add('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,class:'kg-edge','data-edge':e.id||''});});
 (g.nodes||[]).forEach(n=>{let group=add('g',{class:'kg-node k-'+(n.k||'plain'),'data-node':n.id||''});let w=n.w||90,h=n.h||48;add('rect',{x:n.x-w/2,y:n.y-h/2,width:w,height:h,rx:10},group);let t=add('text',{x:n.x,y:n.sub?n.y-3:n.y+5,'text-anchor':'middle'},group);t.textContent=n.t||'';if(n.sub){let st=add('text',{x:n.x,y:n.y+15,'text-anchor':'middle',class:'kg-sub'},group);st.textContent=n.sub;}});
 return svg;
}
function tableNode(t){const table=el('table','kt-tab');if(t.head){const thead=el('thead'),tr=el('tr');t.head.forEach(x=>tr.append(el('th','',x)));thead.append(tr);table.append(thead);}const body=el('tbody');(t.rows||[]).forEach(r=>{const tr=el('tr');r.forEach(c=>tr.append(el('td','',c)));body.append(tr);});table.append(body);return table;}
function vis(o){return widget(o.cap,o.say||o.cap,b=>{
  const host=el('div','kit-vis');if(o.graph)host.append(svgGraph(o.graph));if(o.table)host.append(tableNode(o.table));
  const lines=o.lines||[];if(lines.length){const text=el('p','kit-line','');const controls=el('div','kit-controls');let active=-1;
   const buttons=lines.map((l,i)=>{const btn=el('button','kit-step',String(i+1));btn.title=l.t;btn.onclick=()=>{active=i;text.innerHTML=l.t;buttons.forEach((x,j)=>x.classList.toggle('on',j===i));host.querySelectorAll('[data-node]').forEach(n=>{const id=n.getAttribute('data-node'),d=l.do||{};n.classList.toggle('dim',!!(d.off||[]).includes(id));n.classList.toggle('highlight',!!(d.hl||[]).includes(id));n.style.display=(d.show&&!d.show.includes(id))?'none':'';});host.querySelectorAll('[data-edge]').forEach(n=>{const id=n.getAttribute('data-edge'),d=l.do||{};n.style.display=(d.edge&&!d.edge.includes(id))?'none':'';});host.querySelectorAll('tbody tr').forEach((n,j)=>{const d=l.do||{};n.classList.toggle('row-on',!!(d.row||[]).includes(j)||!!(d.hlrow||[]).includes(j));n.style.opacity=(d.offrow||[]).includes(j)?'.25':'';});};controls.append(btn);return btn;});b.append(host,controls,text);buttons[0].click();
  }else b.append(host);
 });}
function pts(cap,list,say){return widget(cap,say||cap,b=>{const ul=el('ol','kit-points');(list||[]).forEach(x=>ul.append(el('li','',x)));b.append(ul);});}
function summary(list){return widget('Summary','Key points',b=>{const ul=el('ul','kit-summary');(list||[]).forEach(x=>ul.append(el('li','',x)));b.append(ul);});}
function finish(o){return widget(o.title||'Chapter complete','Chapter complete',b=>{b.append(el('div','kit-finish',`<div class="kit-check">✓</div><h2>${esc(o.title||'Chapter complete')}</h2><p>You have reached the end of this chapter.</p>${o.next?`<a class="btn" href="${esc(o.next)}">Next chapter →</a>`:''}`));});}
function quiz(o){return {type:'quiz',cap:o.cap,qs:o.qs||[]};}
function run(o){const cfg={label:o.title||`Chapter ${o.n}`,home:'../index.html',sections:o.sections};if(window.Lesson&&Lesson.start)Lesson.start(cfg);else document.body.textContent='Lesson engine could not be loaded.';}
function tree(data,opts={}){const nodes=[],edges=[];let leaf=0;const W=opts.W||520,gap=opts.gapY||90;function walk(n,depth=0,parent=null){const kids=n.kids||[];let x;if(kids.length){const xs=kids.map(k=>walk(k,depth+1,n.id));x=xs.reduce((a,b)=>a+b,0)/xs.length;}else{x=70+leaf++*100;}const id=n.id||('node'+nodes.length);nodes.push({id,x,y:45+depth*gap,t:n.t||'',sub:n.sub,k:n.k||'plain',w:Math.max(62,Math.min(130,(String(n.t||'').length*11)+24)),h:n.sub?58:44});if(parent)edges.push({id:'e'+edges.length,a:parent,b:id});return x;}walk(data);const maxX=Math.max(...nodes.map(n=>n.x),W);const shift=Math.max(0,(maxX-W+35)/2);nodes.forEach(n=>n.x-=shift);return {W,H:Math.max(160,...nodes.map(n=>n.y+65)),alt:opts.alt||'Tree diagram',nodes,edges};}
function profile(prefix,x,y,segments){const nodes=[],edges=[];segments.forEach((s,i)=>{const id=prefix+i;nodes.push({id,x:x+i*64,y:y-(s[1]||1)*35,t:s[0],k:'cat',w:48,h:42});if(i)edges.push({id:prefix+'e'+i,a:prefix+(i-1),b:id});});return {nodes,edges};}
function Graph(g){const svg=svgGraph(g);const wrap={svg,nodes:g.nodes||[],edges:g.edges||[],reset(){svg.querySelectorAll('.kg-node').forEach(n=>n.classList.remove('highlight','dim'));},run(state){const show=state&&state.show||[];const edges=state&&state.edge||[];svg.querySelectorAll('[data-node]').forEach(n=>n.classList.toggle('highlight',show.includes(n.getAttribute('data-node'))));svg.querySelectorAll('[data-edge]').forEach(n=>n.classList.toggle('highlight',edges.includes(n.getAttribute('data-edge'))));}};return wrap;}
function vnodes(id,t,sub){return {id,t,sub,k:'vowel'};}
const VPOS={i:[88,48],e:[132,108],'ɛ':[150,168],a:[188,320],'ɑ':[432,320],ɔ:[400,260],o:[388,168],u:[432,48],y:[132,48],ø:[170,108],œ:[190,168],ɶ:[220,320],ɒ:[470,320],ʌ:[350,260],ɤ:[350,168],ɯ:[432,48],ɨ:[260,48],ʉ:[330,48],ə:[260,190],ɜ:[260,260],ɐ:[260,320]};
function vnodes(arr,k='leaf'){return (arr||[]).map((t,i)=>{const p=VPOS[t]||[70+(i%8)*54,90+Math.floor(i/8)*70];return {id:t,x:p[0],y:p[1],t,k,w:42,h:42};});}
const VDECO='M88 48 L188 320 L432 320 L432 48 Z';
function grid(items,opts={}){const nodes=[],edges=[];(items||[]).forEach((it,i)=>{nodes.push({id:'g'+i,x:100+i*150,y:100,t:it.t||String(it),sub:it.h?'weight '+it.h:'',k:'cat',w:120,h:58});});return {W:520,H:220,alt:opts.alt||'Grid',nodes,edges};}
const Kit={run,quiz,vis,pts,summary,finish,tree,profile,Graph,grid,vnodes,VDECO,VPOS};
if(window.Lesson&&!Lesson.speak)Lesson.speak=(t)=>{try{if('speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(t||''));u.lang='en-US';speechSynthesis.speak(u);}}catch(e){}};
window.Kit=Kit;
})();
