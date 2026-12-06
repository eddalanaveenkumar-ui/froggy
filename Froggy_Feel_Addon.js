/* ===== FROGGY FEEL ADD-ON v7 ===== */
;(function(){
const _snd=snd,_btn=btn,_txt=txt,_draw=draw,_upd=update;
let mood='idle',mT=0,PB=null,pr=null,ring=[],fly=[],tr=[],sp=[],pulseAt=-9,hudCut=false,streak=0,lastCoin=-9;
const WORDS=['Sweet!','Tasty!','Delicious!','Divine!','Frogtastic!'],CAND=['#ff5d8f','#ffd23f','#4cc9f0','#80ed99','#c77dff','#ff9f1c'],
PAL=[['#fff7ae','#ff9f1c'],['#e0fbff','#22b8ff'],['#ffe3f1','#ff4fa3'],['#e9ffe0','#35d07f']];
const set=(m,t)=>{mood=m;mT=t},praise=(s,c)=>{pr={s,c:c||0,t:0}};
function sprinkle(n){for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.4,v=160+Math.random()*260;parts.push({x:frog.x,y:frog.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.9+Math.random()*.5,c:CAND[i%6]})}}
// ---- sound events drive the frog's feelings ----
function ev(f,d,t){if(ui())return;
 if(t==='sawtooth'){set('dizzy',1.5);streak=0}
 else if(f===1200){set('excited',1.2);praise('Diamond!',1);sprinkle(14)}
 else if(f===900&&t==='sine'){set('happy',.6);streak=time-lastCoin<2?streak+1:1;lastCoin=time;if(streak===5)praise('Yummy!',2);if(streak===10){praise('Sugar Rush!',2);streak=0}}
 else if(t==='triangle'&&d===.15&&f>=580){set('excited',1.4);if(toast.s.startsWith('PERFECT'))toast.t=0;praise(WORDS[Math.min(4,Math.max(0,combo-1))],0);sprinkle(10+combo*4);ring.push({x:frog.x,y:frog.y+R,l:.5})}
 else if(t==='sine'&&f===700){set('excited',1.2);praise('Checkpoint!',3)}
 else if(t==='sine'&&f===300)set('excited',1.1);
 else if(t==='triangle'&&d===.3)set('cheer',3);
 else if(t==='square'&&d===.15)set('happy',.5)}
snd=function(f,d,t,v){try{ev(f,d,t)}catch(e){}return _snd.apply(this,arguments)};
update=function(dt){if(modal||!started||intro){time+=dt;return}_upd(dt);if(ui())return;for(const c of coins)if(c.got&&!c.fl){c.fl=1;fly.push({x:c.x,y:c.y-cam,g:!!c.g,t0:performance.now()})}{const f=frog;for(const p of tr)p.a+=dt;tr=tr.filter(p=>p.a<.34);for(const q of sp){q.x+=q.vx*dt;q.y+=q.vy*dt;q.l-=dt}sp=sp.filter(q=>q.l>0);
  if(ss&&!f.on){tr.push({x:f.x,y:f.y,a:0});if(Math.random()<.55)sp.push({x:f.x+(Math.random()-.5)*10,y:f.y+(Math.random()-.5)*10,vx:-f.vx*.12+(Math.random()-.5)*50,vy:-f.vy*.08+(ss===1?-60:ss===3||ss===7||ss===8?0:30)+(Math.random()-.5)*50,l:.35+Math.random()*.4,s:ss})}}
 if(pr)pr.t+=dt;if(mT>0)mT-=dt;for(const q of ring)q.l-=dt;ring=ring.filter(q=>q.l>0);
 if(toast.s.charCodeAt(0)===8722&&toast.t>1.7){set('sad',1.8);streak=0}
 if(state==='won'&&Math.random()<.45)parts.push({x:Math.random()*W,y:cam-10,vx:(Math.random()-.5)*60,vy:60+Math.random()*80,l:2.4,c:CAND[(Math.random()*6)|0]})};
// ---- candy-style buttons with press animation ----
addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;PB=null;for(const b of btns)if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){PB=b;_snd(520,.06,'triangle',.03);break}},true);
['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>setTimeout(()=>PB=null,90)));
btn=function(x,y,w,h,s,c,fn,sz){
 if(state==='shop'&&!modal&&tab===3&&x===70&&y===385&&w===220&&jl<6){const cost=1000*(jl+1);s='UPGRADE  🪙 '+cost;fn=()=>{if(cw<cost){toast={s:'Not enough coins!',t:1.5};return}ask('Buy Jump Power Lv '+(jl+1)+'?','🪙 '+cost+'  ·  you have '+cw,()=>{cw-=cost;jl++;save()},'BUY')}}
 else if(state==='shop'&&!modal){const q=shopQ(x,y,w,h);if(q&&!q.own&&q.ok){const f0=fn;fn=()=>ask('Buy '+q.name+'?',q.cur+' '+q.cost+'  ·  you have '+q.have,f0,'BUY')}}
 else if(state==='play'&&y===8&&w===34&&(x===W-84||x===W-44)){const f0=fn,hm=x===W-84;fn=()=>ask(hm?'Leave this level?':'Restart this level?',hm?'Your run will be lost.':'You will start from the bottom.',f0)}
 const p=PB&&PB.x===x&&PB.y===y,k=p?.93:(state==='menu'&&((y===410&&w===220)||(y===360&&w===260))?1+.035*Math.sin(time*4):1),cx=x+w/2,cy=y+h/2;
 ctx.save();ctx.translate(cx,cy+(p?2:0));ctx.scale(k,k);ctx.translate(-cx,-cy);
 if(!p){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.roundRect(x,y+4,w,h,12);ctx.fill()}
 _btn(x,y,w,h,'',c,fn,sz);ctx.globalAlpha=.3;ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(x+5,y+3,w-10,Math.max(6,h*.36),9);ctx.fill();ctx.globalAlpha=1;
 if(s)_txt(s,x+w/2,y+h/2+(sz||16)*.35,sz||16);ctx.restore()};
// ---- cleaner HUD: hide the old stacked texts, draw tidy pills ----
const _fr=ctx.fillRect;ctx.fillRect=function(x,y,w,h){if(hudCut&&state==='ready'&&x===40&&y===H-250&&w===W-80&&h===150)return;return _fr.call(this,x,y,w,h)};
txt=function(s,x,y,sz,c,al){if(hudCut&&((al==='left'&&x===12&&(y===30||y===48||y===68||y===86||y===104))||(x===W/2&&(y===34||y===52||y===72))||(state==='ready'&&x===W/2&&(y===H-210||y===H-184||y===H-152||y===H-128||y===H-108))))return;return _txt(s,x,y,sz,c,al)};
function pill(x,y,w,h,col){ctx.fillStyle=col||'rgba(20,10,60,.62)';ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=1.5;ctx.stroke()}
function hud(){const f=frog,L=LV[lvl];if(!L)return;const alt=Math.max(0,Math.round(-(f.y+R)/10)),df=Math.min(5,1+(lvl/25|0)+(lvl%5>=3?1:0));
 pill(8,8,122,40);_txt('↑ '+alt+'/'+(TH/10|0)+' m',16,28,14,'#fff','left');_txt((lvl<0?'TUTORIAL':'LV '+(lvl+1))+' · ☠'+falls,16,42,10,'#ffe66d','left');
 pill(W/2-46,8,92,40);_txt(fmt(runT),W/2,31,20,state==='won'?'#ffd23f':'#fff');_txt(best!==null?'Best '+fmt(best):'No best yet',W/2,43,9,'#d8d0ff');
 const nc=fly.filter(q=>!q.g).length,ng=fly.length-nc,pk=Math.max(0,1-(performance.now()-pulseAt)/220),shC=Math.max(0,cw-nc),shG=Math.max(0,gm-ng);
 ctx.save();ctx.translate(96,65);ctx.scale(1+.1*pk,1+.1*pk);ctx.translate(-96,-65);pill(8,54,176,22,pk>0?'rgba(255,170,0,.55)':null);_txt('🪙 '+shC+'  💎 '+shG+'  ★ '+sc,16,69,11,'#ffe66d','left');ctx.restore();
 ctx.font='800 11px system-ui,sans-serif';TG.gx=16+ctx.measureText('🪙 '+shC+'  ').width+6;
 pill(190,54,110,22);_txt(DL[df-1]+' · '+(L.sp/10|0)+'m gap',245,69,10,DC[df-1]);
 if(combo>1){pill(W/2-48,82,96,22,'rgba(255,110,0,.8)');_txt('🔥 COMBO x'+combo,W/2,97,12,'#fff')}}
// ---- the frog's face: smiles, blinks, cheers, panics, cries ----
function cur(){const f=frog;if(state==='won')return'cheer';if(mT>0)return mood;if(!f.on&&f.vy>700)return'scared';if(f.on&&f.ch>.55)return'strain';return time%3.4<.13?'blink':'idle'}
function face(){const f=frog,fx=f.x,st=f.on?0:Math.min(.35,Math.abs(f.vy)/2500),ry=R*(1-.4*f.ch-f.sq*.5+st),rx=R*(1+.35*f.ch+f.sq*.5-st*.4),cy=f.y-cam+R-ry,ey=cy-ry*.5,mx=fx+f.fc*2,my=cy+ry*.4,m=cur(),fa=sh===7||sh===10,c=ctx,X=[fx+f.fc*3-5,fx+f.fc*3+5],body=sc_();
 c.save();c.lineCap='round';c.strokeStyle='#14532d';c.lineWidth=1.8;
 const cover=r=>{if(fa)return false;c.fillStyle=body;for(const x of X){c.beginPath();c.arc(x,ey,r,0,7);c.fill()}return true},mouth=k=>{c.beginPath();k();c.stroke()};
 if(m==='idle'||m==='happy')mouth(()=>c.arc(mx,my-2,m==='happy'?4.5:3,.25,Math.PI-.25));
 else if(m==='blink'){if(cover(4.6))for(const x of X){c.beginPath();c.moveTo(x-3,ey);c.lineTo(x+3,ey);c.stroke()}mouth(()=>c.arc(mx,my-2,3,.25,Math.PI-.25))}
 else if(m==='excited'||m==='cheer'){if(cover(4.7))for(const x of X){c.beginPath();c.arc(x,ey+2,3,Math.PI*1.1,Math.PI*1.9);c.stroke()}
  c.fillStyle='#7f1d1d';c.beginPath();c.ellipse(mx,my,Math.min(rx*.5,6),4.5+(m==='cheer'?Math.sin(time*14):0),0,0,Math.PI);c.fill();c.fillStyle='#fb7185';c.beginPath();c.ellipse(mx,my+2.5,3,1.6,0,0,Math.PI);c.fill();
  c.fillStyle='rgba(255,105,150,.55)';for(const s of[-1,1]){c.beginPath();c.arc(fx+s*rx*.78,my-1,2.8,0,7);c.fill()}}
 else if(m==='dizzy'){if(cover(4.7))for(const x of X){c.beginPath();c.moveTo(x-3,ey-3);c.lineTo(x+3,ey+3);c.moveTo(x+3,ey-3);c.lineTo(x-3,ey+3);c.stroke()}
  mouth(()=>{c.moveTo(mx-5,my);for(let i=1;i<=4;i++)c.lineTo(mx-5+i*2.5,my+(i%2?-2:1))});for(let k=0;k<3;k++){const a=time*6+k*2.1;_txt('★',fx+Math.cos(a)*14,cy-ry-6+Math.sin(a)*3,8,'#ffd23f')}}
 else if(m==='scared'){if(!fa){c.fillStyle='#fff';c.lineWidth=1.6;for(const x of X){c.beginPath();c.arc(x,ey,5.4,0,7);c.fill();c.stroke()}c.fillStyle='#14532d';for(const x of X){c.beginPath();c.arc(x,ey+1,1.3,0,7);c.fill()}}
  c.fillStyle='#7f1d1d';c.beginPath();c.ellipse(mx,my+1,2.6,3.4,0,0,7);c.fill();c.fillStyle='#7dd3fc';c.beginPath();c.ellipse(fx+rx*.85,cy-ry*.8+Math.sin(time*18)*1.5,2,3,0,0,7);c.fill()}
 else if(m==='strain'){if(!fa)for(const[x,s]of[[X[0],1],[X[1],-1]]){c.beginPath();c.moveTo(x-3.5,ey-5.5-s*1.8);c.lineTo(x+3.5,ey-5.5+s*1.8);c.stroke()}
  mouth(()=>{c.moveTo(mx-4,my);c.lineTo(mx+4,my)});c.fillStyle='#7dd3fc';c.beginPath();c.ellipse(fx+rx*.85,cy-ry*.8,1.6,2.4,0,0,7);c.fill()}
 else if(m==='sad'){if(!fa)for(const[x,s]of[[X[0],1],[X[1],-1]]){c.beginPath();c.moveTo(x-3.5,ey-5.5+s*1.8);c.lineTo(x+3.5,ey-5.5-s*1.8);c.stroke()}
  mouth(()=>c.arc(mx,my+3,3.2,Math.PI+.3,-.3));c.fillStyle='#7dd3fc';c.beginPath();c.ellipse(X[1]+1,ey+6+(time*14%7),1.6,2.4,0,0,7);c.fill()}
 c.restore()}
// ---- Candy-Crush style pop-up praise ----
function praiseDraw(){if(!pr)return;const t=pr.t;if(t>1.4){pr=null;return}const x=Math.min(1,t/.3),e=1+2.70158*Math.pow(x-1,3)+1.70158*Math.pow(x-1,2),a=t>1.1?Math.max(0,1-(t-1.1)/.3):1,P=PAL[pr.c],c=ctx;
 c.save();c.translate(W/2,H*.38-t*14);c.rotate(-.06+Math.sin(t*9)*.03);c.scale(e,e);c.globalAlpha=a;c.font='900 38px system-ui,sans-serif';c.textAlign='center';c.lineJoin='round';
 c.strokeStyle='#4c1d95';c.lineWidth=11;c.strokeText(pr.s,0,0);c.strokeStyle='#fff';c.lineWidth=5;c.strokeText(pr.s,0,0);
 const g=c.createLinearGradient(0,-30,0,6);g.addColorStop(0,P[0]);g.addColorStop(1,P[1]);c.fillStyle=g;c.fillText(pr.s,0,0);
 for(let k=0;k<4;k++){const r=t*3+k*1.57;c.globalAlpha=a*(.5+.5*Math.sin(t*14+k));_txt('✦',Math.cos(r)*(100+k*8),-12+Math.sin(r)*22,14+k*2,'#fff')}c.restore()}
draw=function(){hudCut=!ui();_draw();hudCut=false;
 if(!ui()){for(const q of ring){ctx.strokeStyle='rgba(255,255,255,'+Math.min(1,q.l*2.2)+')';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(q.x,q.y-cam,10+(.5-q.l)*140,(10+(.5-q.l)*140)*.35,0,0,7);ctx.stroke()}
  if(state!=='won')hud();if(typeof drawSuitTrail!=='function')comet(3);face();drawFly();praiseDraw()}
 if(modal)drawModal();if(!started)drawStart();else if(intro&&!ui()&&!modal)drawIntro()};
// ---- world heights: 300 m, then +25% of 300 m (75 m) for each next world ----
for(let g=0;g<100;g++){const L=LV[g],th=g/5|0,d=g%5,q=T_[th][5],h=c=>q.includes(c),N=Math.max(14,Math.round((300+75*th)*10/L.sp));L.N=N;
 const nw=h('w')?Math.min(8,1+d+(N/60|0)):0,nl=h('l')?1+(d>>1)+(N/80|0):0,span=Math.max(1,N-18);
 L.wind=Array.from({length:nw},(_,j)=>{const a=Math.min(6+Math.round(j*span/nw),N-9);return[a,a+5,j%2?-1:1,170+g*2]});
 L.low=Array.from({length:nl},(_,j)=>{const a=Math.min(5+Math.round(j*span/nl),N-9);return[a,a+6]});
 if(L.fly)L.fly=2+(d>>1)+(N/18|0)}
// ---- confirm popups + tap-to-play ----
let modal=null,started=true;
const ask=(t,s,ok,yes)=>{modal={t,s,ok,yes:yes||'YES'}},go1=()=>{if(started)return;started=true;snd(660,.15,'triangle');snd(880,.2,'triangle')};
addEventListener('keydown',e=>{if(!started&&(e.code==='Space'||e.code==='Enter'))go1()});
function shopQ(x,y,w,h){
 if(w===160&&h===84&&tab<2){const i=pg*8+((y-132)/92|0)*2+((x-14)/170|0),L=tab?HT:FR,cost=L[i][2],have=tab?cw:gm;return{name:L[i][0],cost,have,cur:tab?'🪙':'💎',own:(tab?ho:fo)[i],ok:have>=cost}}
 if(w===160&&h===64&&tab===2){const i=((y-130)/70|0)*2+((x-14)/170|0),cost=SU[i][2];return{name:SU[i][0]+' Suit',cost,have:cw,cur:'🪙',own:so[i],ok:cw>=cost}}
 if(x===70&&y===385&&w===220&&tab===3&&jl<6){const cost=100*(jl+1);return{name:'Jump Power Lv '+(jl+1),cost,have:cw,cur:'🪙',own:false,ok:cw>=cost}}}
function drawModal(){const c=ctx;btns.length=0;c.fillStyle='rgba(8,4,32,.72)';c.fillRect(0,0,W,H);
 c.fillStyle='#2b1b6e';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.roundRect(40,230,280,180,22);c.fill();c.stroke();
 _txt(modal.t,W/2,274,19,'#ffd23f');_txt(modal.s,W/2,304,13,'#d8d0ff');
 btn(58,336,116,48,'CANCEL','#6b7280',()=>{modal=null},15);btn(186,336,116,48,modal.yes,'#4ade80',()=>{const f=modal.ok;modal=null;f()},15);btns.push({x:0,y:0,w:W,h:H,fn(){}})}
function drawStart(){const c=ctx;btns.length=0;c.fillStyle='rgba(8,4,32,.62)';c.fillRect(0,0,W,H);
 mini(W/2,250,52,sf,sh,1,ss);_txt('FROGGY SUMMIT',W/2,150,34,'#ffd23f');_txt('100 levels · coins · costumes',W/2,176,12,'#d8d0ff');
 btn(50,360,260,66,'▶  TAP TO PLAY','#4ade80',go1,22);_txt('or press SPACE',W/2,452,12,'#d8d0ff');btns.push({x:0,y:0,w:W,h:H,fn:go1})}
// ---- level intro popup: pick START before the run begins ----
let intro=false,introAt=0;const _go=go;
go=function(l){_go(l);fly=[];tr=[];sp=[];intro=true;introAt=performance.now()};
addEventListener('keydown',e=>{if(intro&&!ui()&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();e.stopImmediatePropagation();intro=false}},true);
function drawIntro(){const c=ctx,th=Math.max(0,lvl/5|0),tm=T_[th],t=(performance.now()-introAt)/1000,x=Math.min(1,t/.35),e=1+2.70158*Math.pow(x-1,3)+1.70158*Math.pow(x-1,2);btns.length=0;
 c.fillStyle='rgba(8,4,32,.7)';c.fillRect(0,0,W,H);c.save();c.translate(W/2,H/2);c.scale(e,e);c.translate(-W/2,-H/2);
 const g=c.createLinearGradient(0,150,0,510);g.addColorStop(0,'#4b34b5');g.addColorStop(1,'#241a66');c.fillStyle=g;c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.roundRect(30,150,300,360,26);c.fill();c.stroke();
 c.fillStyle='rgb('+tm[1]+')';c.beginPath();c.roundRect(33,153,294,10,5);c.fill();
 _txt(tm[6],W/2,228,48);_txt(tm[0],W/2,270,24,'#ffd23f');_txt(lvl<0?'LEVEL 0 · TUTORIAL':'LEVEL '+(lvl+1)+' of 100',W/2,292,13,'#d8d0ff');
 const df=Math.min(5,1+(lvl/25|0)+(lvl%5>=3?1:0)),cell=(x,k,v,col)=>{c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.roundRect(x,310,86,52,12);c.fill();_txt(k,x+43,326,9,'#d8d0ff');_txt(v,x+43,350,15,col)};
 cell(42,'HEIGHT',(TH/10|0)+' m','#fff');cell(137,'DIFFICULTY',DL[df-1],DC[df-1]);cell(232,'BEST',bests[lvl]!==undefined?fmt(bests[lvl]).slice(0,5):'—','#80ed99');
 const ob=[...tm[5]].map(q=>OB[q]);_txt(lvl<0?'Learn to jump & land':ob.length?'Obstacles: '+ob.slice(0,4).join(' · ')+(ob.length>4?' +':''):'Easy start · no obstacles',W/2,388,12,'#ffe66d');
 btn(60,406,240,58,'▶  START GAME','#4ade80',()=>{intro=false;snd(660,.12,'triangle')},22);btn(120,474,120,30,'MENU','#a78bfa',()=>{intro=false;home()},13);
 c.restore();btns.push({x:0,y:0,w:W,h:H,fn(){}})}
// ---- every store item costs 10x ----
for(const L of[FR,HT,SU])for(const it of L)it[2]*=10;
// ---- comet tails behind the flying frog, themed per suit ----
const CT=[null,['#ff3b00','#ffb000','#fff19a'],['#0369d9','#38bdf8','#d9f9ff'],['#4baee0','#b6efff','#ffffff'],['#e69a00','#ffe600','#fffbd1'],['#087c38','#4ade80','#d5ff91'],['#3b1d6e','#7c3aed','#c6a2ff'],['#302080','#8666ff','#f4d5ff'],['#b66b00','#ffcf20','#fff7bd']];
function comet(skip){if(!ss||tr.length<2)return;const c=ctx,K=CT[ss],T=performance.now()/1000,n=tr.length;c.save();c.lineCap='round';
 for(let i=1;i<n-skip;i++){const a=tr[i-1],b=tr[i],t=i/n,fl=ss===1?1+.3*Math.sin(T*35+i*1.7):1,w=R*.9*Math.pow(t,.85)*fl,x0=a.x,y0=a.y-cam,x1=b.x,y1=b.y-cam;
  for(const[k,m,al]of[[0,2,.26],[1,1.25,.5],[2,.5,.8]]){c.strokeStyle=K[k];c.globalAlpha=al*t;c.lineWidth=w*m;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}
  if(ss===4&&i%3===0){c.strokeStyle='#fff';c.globalAlpha=.8*t;c.lineWidth=1.5;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1+Math.sin(T*50+i*3)*9*t,y1+Math.cos(T*47+i)*9*t);c.stroke()}}
 for(const q of sp){const x=q.x,y=q.y-cam,l=Math.min(1,q.l*2.5);c.globalAlpha=l;c.fillStyle=K[q.l>.3?1:0];
  if(q.s===2){c.strokeStyle='#d9f9ff';c.lineWidth=1.5;c.beginPath();c.arc(x,y,2+q.l*5,0,7);c.stroke()}
  else if(q.s===3||q.s===7||q.s===8){c.fillStyle=K[2];c.fillRect(x-1.5,y-4,3,8);c.fillRect(x-4,y-1.5,8,3)}
  else if(q.s===5){c.beginPath();c.ellipse(x,y,5,2.2,q.l*8,0,7);c.fill()}
  else{c.beginPath();c.arc(x,y,q.s===6?5*l:2.5+q.l*3,0,7);c.fill()}}
 c.restore()}
if(typeof drawSuitTrail==='function')drawSuitTrail=function(){comet(0)};
// ---- flying coins: collected coins zoom to the counter at the top left ----
const TG={cx:22,cy:65,gx:80,gy:65};
function drawFly(){const now=performance.now(),c=ctx;
 for(let i=fly.length-1;i>=0;i--){const q=fly[i],T=(now-q.t0)/650;if(T>=1){fly.splice(i,1);pulseAt=now;_snd(q.g?1500:1100,.06,'sine',.03);continue}
  const tx=q.g?TG.gx:TG.cx,ty=TG.cy,P=t=>{const e=t*t*(3-2*t),u=1-e,qx=q.x*.4+tx*.6,qy=Math.min(q.y,ty)-70;return[u*u*q.x+2*u*e*qx+e*e*tx,u*u*q.y+2*u*e*qy+e*e*ty]};
  for(let k=3;k>=1;k--){const t=Math.max(0,T-k*.05),p=P(t);c.globalAlpha=.28/k;c.fillStyle=q.g?'#7ee8ff':'#ffd23f';c.beginPath();c.arc(p[0],p[1],5,0,7);c.fill()}
  const p=P(T);c.globalAlpha=1;c.lineWidth=2;
  if(q.g){c.fillStyle='#5ce1ff';c.strokeStyle='#0b6e99';c.beginPath();c.moveTo(p[0],p[1]-10);c.lineTo(p[0]+8,p[1]);c.lineTo(p[0],p[1]+10);c.lineTo(p[0]-8,p[1]);c.closePath();c.fill();c.stroke()}
  else{c.fillStyle='#ffd23f';c.strokeStyle='#b8860b';c.beginPath();c.ellipse(p[0],p[1],7*Math.max(.35,Math.abs(Math.cos(T*14))),8*(1-.3*T),0,0,7);c.fill();c.stroke()}}}
// ---- empty side space: hills, comets, satellites, planets and a UFO that appear as you climb ----
const CM=[],SATS=[{y:.2,v:22,s:1,ph:0},{y:.38,v:-14,s:1.4,ph:2}];let cmCd=2;
const sm=(a,b,x)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
function extra(dt){if(typeof bctx==='undefined'||bgGutter<18)return;const c=bctx,w=bgW,h=bgH,T=performance.now()/1000,alt=ui()?0:Math.max(0,Math.min(1,-cam/Math.max(1,TH))),off=alt*h*1.15,gs=Math.min(1,bgGutter/150);
 for(let i=0;i<8;i++){const x=((i*191)%100)/100*w,y=((i*71)%70)/100*h,s=4+i%3*2;c.globalAlpha=(.3+.7*Math.abs(Math.sin(T*2+i)))*(.25+alt*.75);c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.moveTo(x-s,y);c.lineTo(x+s,y);c.moveTo(x,y-s);c.lineTo(x,y+s);c.stroke()}c.globalAlpha=1;
 const pa=sm(.3,.6,alt);if(pa>0)for(const[x,y,r,col,rg]of[[bgGutter*.45,h*.28,36*gs,'#ff9f6b',1],[w-bgGutter*.5,h*.5,22*gs,'#7dd3fc',0]]){const yy=y+(1-alt)*h*.5;c.save();c.globalAlpha=pa*.9;c.fillStyle=col;c.beginPath();c.arc(x,yy,r,0,7);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.arc(x+r*.25,yy+r*.15,r*.85,0,7);c.fill();if(rg){c.strokeStyle='rgba(255,230,200,.7)';c.lineWidth=4;c.beginPath();c.ellipse(x,yy,r*1.7,r*.45,-.4,0,7);c.stroke()}c.restore()}
 const sa=sm(.12,.4,alt);if(sa>0)for(const s of SATS){const x=((s.ph*100+T*Math.abs(s.v))%(w+120))-60,xx=s.v<0?w-x:x,y=h*s.y+Math.sin(T*.5+s.ph)*8+alt*h*.1;c.save();c.globalAlpha=sa;c.translate(xx,y);c.scale(s.s,s.s);c.fillStyle='#9aa6c8';c.fillRect(-5,-4,10,8);c.fillStyle='#3b82f6';c.fillRect(-20,-3,13,6);c.fillRect(7,-3,13,6);c.fillStyle='#cbd5e1';c.fillRect(-1,-9,2,5);if(Math.sin(T*4+s.ph)>.3){c.fillStyle='#ff4d4d';c.beginPath();c.arc(0,-10,2,0,7);c.fill()}c.restore()}
 const ua=sm(.65,.85,alt);if(ua>0){const x=((T*40)%(w+160))-80,y=h*.62+Math.sin(T*2)*10;c.save();c.globalAlpha=ua;c.translate(x,y);c.fillStyle='#8fa0c0';c.beginPath();c.ellipse(0,0,24,8,0,0,7);c.fill();c.fillStyle='rgba(150,230,255,.85)';c.beginPath();c.ellipse(0,-5,11,9,0,Math.PI,2*Math.PI);c.fill();for(let k=-1;k<=1;k++){c.fillStyle=Math.sin(T*6+k)>0?'#ffd23f':'#ff7a59';c.beginPath();c.arc(k*13,1,2,0,7);c.fill()}c.restore()}
 cmCd-=dt;if(cmCd<=0&&CM.length<3&&(alt>.08||(ui()&&Math.random()<.2))){CM.push({x:Math.random()*w,y:-20,vx:(Math.random()<.5?-1:1)*(160+Math.random()*180),vy:150+Math.random()*120});cmCd=3.5-alt*2+Math.random()*3}
 for(let i=CM.length-1;i>=0;i--){const m=CM[i];m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.y>h+40||m.x<-80||m.x>w+80){CM.splice(i,1);continue}const L=Math.hypot(m.vx,m.vy),tx=m.x-m.vx/L*150,ty=m.y-m.vy/L*150,g=c.createLinearGradient(m.x,m.y,tx,ty);g.addColorStop(0,'rgba(190,240,255,.95)');g.addColorStop(1,'rgba(120,160,255,0)');c.strokeStyle=g;c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(m.x,m.y);c.lineTo(tx,ty);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(m.x,m.y,4,0,7);c.fill();c.fillStyle='rgba(180,230,255,.35)';c.beginPath();c.arc(m.x,m.y,9,0,7);c.fill()}
 if(off<h){for(let L=0;L<2;L++){c.fillStyle=L?'rgba(30,22,92,.78)':'rgba(66,48,150,.55)';c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=24)c.lineTo(x,h-70-L*34+off*(1+L*.15)-(Math.sin(x*.0105+L*2)*38+Math.sin(x*.026+L)*20));c.lineTo(w,h);c.fill()}
  c.fillStyle='rgba(18,14,60,.85)';for(let x=10;x<w;x+=46){const b=h-104+off*1.15-(Math.sin(x*.0105+2)*38+Math.sin(x*.026+1)*20)+4,s=14+(x%5)*3;c.beginPath();c.moveTo(x,b-s*2);c.lineTo(x-s*.6,b);c.lineTo(x+s*.6,b);c.fill()}}}
// ---- lag fixes + prettier side panels (keeps your own moon / fireflies / clouds animation) ----
if(typeof drawAmbient==='function'){const _da=drawAmbient;let acc=0;drawAmbient=function(dt){acc+=dt;if(acc<.034)return;const d=acc;acc=0;_da(d);extra(d)}}
const sty=document.createElement('style');sty.textContent=`
.wing{--wing-ink:#fff;--wing-muted:#cfc8f5;--wing-chip:rgba(255,255,255,.1);--wing-border:rgba(255,255,255,.16);--wing-gold:#ffd23f;--wing-accent:#80ed99;--wing-bar:rgba(0,0,0,.4)}
.wcard{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:linear-gradient(160deg,rgba(66,46,150,.94),rgba(24,16,64,.95))!important;border:2px solid rgba(255,255,255,.14)!important;border-top:4px solid #ffd23f!important;border-radius:18px!important;box-shadow:0 7px 0 rgba(8,4,28,.55),0 16px 26px rgba(0,0,0,.28)!important}
.wing-right .wcard{border-top-color:#4ade80!important}
.w-kicker{color:#ffd23f!important;letter-spacing:.1em!important}
.w-title{font-size:17px!important;text-shadow:0 2px 0 rgba(0,0,0,.35)}
.w-sub{color:#e4defc!important}
.w-tag{background:rgba(255,210,63,.14)!important;border-color:rgba(255,210,63,.45)!important;color:#ffe66d!important}
.wk{background:linear-gradient(#6d56d6,#3d2c96)!important;color:#fff!important;border:2px solid #1b1340!important;border-radius:8px!important;box-shadow:0 3px 0 #120c2c!important}
.wk.on{background:#4ade80!important;color:#0b2917!important;transform:translateY(3px);box-shadow:none!important}
.w-fill{background:linear-gradient(90deg,#4ade80,#ffd23f,#ff8a4c)!important}
.w-stat{background:rgba(255,255,255,.07)!important;border-radius:12px!important}
.w-stat strong{font-size:14px!important}
.w-dot{box-shadow:0 0 0 3px rgba(255,255,255,.25)}
@keyframes wInL{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}
@keyframes wInR{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}
.wing-left.show .wcard{animation:wInL .5s ease both}.wing-right.show .wcard{animation:wInR .5s ease both}
.wing .wcard:nth-child(2){animation-delay:.12s}`;document.head.appendChild(sty);
})();
