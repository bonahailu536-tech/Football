const $=s=>document.querySelector(s),rnd=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cfg={me:"ars",cpu:"mun",f0:"4-2-3-1",f1:"4-2-3-1",diff:"Amateur",stad:"Night",len:"3"};
const DIFF={Beginner:.75,Amateur:.87,Professional:.97,"World Class":1.07};
const STAD={Day:0x87bde8,Night:0x07101f,Sunset:0xd9825b};

// ---------- menu ----------
function menu(){
 const opt=(k,l,a)=>`<label>${l} <select data-k="${k}">${a.map(v=>`<option ${cfg[k]==v?"selected":""}>${v}</option>`).join("")}</select></label>`;
 const cards=(k,title)=>`<h3>${title}</h3><div class="row">`+Object.entries(TEAMS).map(([id,t])=>
  `<div class="card ${cfg[k]==id?"sel":""}" data-t="${k}:${id}" style="border-color:#${t.color.toString(16).padStart(6,"0")}"><h3>⬢ ${t.name}</h3>${t.form}<br>`+
  t.players.map(p=>`${p[1]} ${p[0]} (${p[2]}) <b>${Math.round(p.slice(3).sort((a,b)=>b-a).slice(0,4).reduce((a,b)=>a+b)/4)}</b>`).join("<br>")+`</div>`).join("")+`</div>`;
 $("#menu").hidden=false;
 $("#menu").innerHTML=`<h2>Real Football Championship 3D</h2>${cards("me","Your club")}${cards("cpu","Opponent")}<div class="row">
 ${opt("f0","Your shape",Object.keys(FORMS))}${opt("f1","Their shape",Object.keys(FORMS))}${opt("diff","Difficulty",Object.keys(DIFF))}${opt("stad","Stadium",Object.keys(STAD))}${opt("len","Minutes per half",["2","3","5"])}</div><button id="go">Start match</button>`;
}
$("#menu").onclick=e=>{const c=e.target.closest("[data-t]");
 if(c){const[k,id]=c.dataset.t.split(":"),o=k=="me"?"cpu":"me",y=$("#menu").scrollTop;if(cfg[o]==id)cfg[o]=cfg[k];cfg[k]=id;menu();$("#menu").scrollTop=y}
 if(e.target.id=="go")start();if(e.target.id=="res"){paused=false;$("#menu").hidden=true}
 if(e.target.id=="quit"){running=false;$("#hud").hidden=$("#pad").hidden=true;menu()}};
$("#menu").onchange=e=>cfg[e.target.dataset.k]=e.target.value;

// ---------- 3D world ----------
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(48,1,1,500),ren=new THREE.WebGLRenderer({antialias:true});
ren.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(ren.domElement);
const resize=()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize=resize;resize();
scene.add(new THREE.HemisphereLight(0xffffff,0x335533,1.05));
const mat=c=>new THREE.MeshLambertMaterial({color:c});
function box(w,h,d,c,x,y,z,p=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);p.add(m);return m}
for(let i=0;i<14;i++)box(7.5,.1,76,i%2?0x2f8f3a:0x37a043,-48.75+i*7.5,-.06,0);
const line=(w,d,x,z)=>box(w,.02,d,0xffffff,x,.01,z);
line(105,.2,0,34);line(105,.2,0,-34);line(.2,68,0,0);
for(const s of[-1,1]){line(.2,68,52.5*s,0);line(.2,40,36*s,0);line(16.5,.2,44.25*s,20);line(16.5,.2,44.25*s,-20);
 for(const z of[-3.7,3.7])box(.2,2.5,.2,0xffffff,52.5*s,1.25,z);box(.2,.2,7.6,0xffffff,52.5*s,2.5,0);
 const net=new THREE.Mesh(new THREE.BoxGeometry(2.4,2.5,7.4,4,4,10),new THREE.MeshBasicMaterial({color:0xcccccc,wireframe:true}));net.position.set(53.8*s,1.25,0);scene.add(net);
 for(const z of[-34,34])box(.3,1.6,.3,0xffd23f,52.5*s,.8,z)}
const ring=new THREE.Mesh(new THREE.TorusGeometry(9.15,.1,4,48),mat(0xffffff));ring.rotation.x=Math.PI/2;scene.add(ring);
for(let r=0;r<5;r++){box(120,1.5,2,0x34415c,0,r*1.5,-40-r*2);for(let i=0;i<90;i++)box(.6,.8,.6,[0xdd3333,0xffffff,0x3377dd,0xffcc22][i*7+r&3],-58+i*1.3,r*1.5+1.1,-40-r*2);}
for(let i=0;i<10;i++)box(10,1,.3,i%2?0x102a7a:0xc4123f,-49.5+i*11,.5,-36.5);
const ballM=new THREE.Mesh(new THREE.SphereGeometry(.35,12,10),mat(0xffffff));scene.add(ballM);
const mark=new THREE.Mesh(new THREE.ConeGeometry(.5,.9,4),mat(0xffd23f));mark.rotation.x=Math.PI;scene.add(mark);

// ---------- match state ----------
let P=[],ball,sel,score,half,time,freeze,running=false,paused,dir,stats,poss,last,msgT=0;
const joy={x:0,y:0},held={};
const say=(t,s=2)=>{$("#msg").textContent=t;msgT=s};
function makePlayer(d,t,i,color){
 const g=new THREE.Group(),keeper=i==0;
 box(.8,.9,.45,keeper?(t?0x222222:0x39d353):color,0,1.25,0,g);box(.45,.45,.45,0xb07a55,0,1.95,0,g);
 const legs=[-.22,.22].map(x=>box(.25,.8,.25,t?0x111111:0xffffff,x,.4,0,g));scene.add(g);
 return{g,legs,t,i,name:d[0],spd:d[3],sho:d[4],pas:d[5],dri:d[6],def:d[7],str:d[8],x:0,z:0,fx:1,fz:0,lock:0,sta:100,down:0}}
function start(){
 P.forEach(p=>scene.remove(p.g));P=[];
 [cfg.me,cfg.cpu].forEach((id,t)=>TEAMS[id].players.forEach((d,i)=>P.push(makePlayer(d,t,i,TEAMS[id].color))));
 scene.background=new THREE.Color(STAD[cfg.stad]);
 score=[0,0];half=1;time=0;dir=[1,-1];poss=[0,0];stats={Shots:[0,0],"On target":[0,0],Passes:[0,0],Tackles:[0,0],Saves:[0,0],Corners:[0,0]};
 running=true;paused=false;$("#menu").hidden=true;$("#hud").hidden=$("#pad").hidden=false;kickoff(0);
 document.documentElement.requestFullscreen?.().then(()=>screen.orientation.lock?.("landscape")).catch(()=>{});
}
const form=t=>FORMS[t?cfg.f1:cfg.f0];
function kickoff(t){
 for(const p of P){const[f,s]=form(p.t)[p.i];p.x=Math.min(f,-3)*dir[p.t];p.z=s*dir[p.t];p.down=p.lock=0}
 restart(t,0,0,10,"Kick-off");
}
function restart(t,x,z,who,text){
 const mine=P.filter(p=>p.t==t);
 const p=who!=null?mine[who]:mine.slice(1).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
 p.x=x;p.z=z;p.fx=dir[t];p.fz=0;
 for(const o of P)if(o.t!=t&&Math.hypot(o.x-x,o.z-z)<7)o.x=clamp(x-dir[o.t]*8,-52,52);
 ball={x,y:.35,z,vx:0,vy:0,vz:0,owner:p};last=p;if(!t)sel=p;freeze=1.2;say(text,1.2);
}
// ---------- actions ----------
function kick(p,tx,tz,v,up){
 const dx=tx-ball.x,dz=tz-ball.z,d=Math.hypot(dx,dz)||1,err=(100-p.pas)*.0015*(rnd()-.5);
 ball.vx=(dx/d-dz/d*err)*v;ball.vz=(dz/d+dx/d*err)*v;ball.vy=up;ball.owner=null;last=p;p.lock=.5;p.fx=dx/d;p.fz=dz/d;
}
function pass(p,through){
 let best,bs=-1e9;
 for(const m of P)if(m.t==p.t&&m!=p){const dx=m.x-p.x,dz=m.z-p.z,d=Math.hypot(dx,dz),open=Math.min(...P.filter(o=>o.t!=p.t).map(o=>Math.hypot(o.x-m.x,o.z-m.z)));
  const s=(dx*p.fx+dz*p.fz)/d*(p.t?5:25)+Math.min(open,10)*2+dx*dir[p.t]*(through?.8:p.t?.4:0)-Math.abs(d-16)*.5;if(s>bs){bs=s;best=m}}
 const tx=best.x+(through?dir[p.t]*8:0),d=Math.hypot(tx-p.x,best.z-p.z);
 stats.Passes[p.t]++;kick(p,tx,best.z,clamp(8+d*.75,12,30),d>30?6:0);if(!p.t)sel=best;
}
function shoot(p){
 const gx=52.5*dir[p.t],z=(rnd()-.5)*(6+(100-p.sho)*.2),d=Math.hypot(gx-p.x,p.z);
 stats.Shots[p.t]++;if(Math.abs(z)<3.6)stats["On target"][p.t]++;
 kick(p,gx,z,20+p.sho*.13,1+rnd()*d*.14);
}
function tackle(p){
 const o=ball.owner;p.lock=.8;
 if(o&&o.t!=p.t&&o.i&&Math.hypot(o.x-p.x,o.z-p.z)<2.6){
  if(rnd()<.5+(p.def-o.dri)*.01){ball.owner=p;last=p;o.lock=1;o.down=.7;stats.Tackles[p.t]++;if(!p.t)sel=p}else p.down=.6}
}
function switchP(){sel=P.filter(p=>!p.t&&p.i&&p!=sel).sort((a,b)=>Math.hypot(a.x-ball.x,a.z-ball.z)-Math.hypot(b.x-ball.x,b.z-ball.z))[0]}
function act(a){
 if(!running||paused||freeze>0)return;const p=sel,has=ball.owner==p;
 if(a=="Switch")switchP();else if(a=="Tackle")tackle(p);
 else if(a=="Skill"&&has){p.x=clamp(p.x+p.fz*2.5,-52,52);p.z=clamp(p.z-p.fx*2.5,-33,33)}
 else if(!has)return;
 else if(a=="Pass")pass(p);else if(a=="Through")pass(p,true);else if(a=="Shoot")shoot(p);
 else if(a=="Cross")kick(p,41*dir[0],(rnd()-.5)*12,22,9);
 else if(a=="Clear")kick(p,p.x+dir[0]*40,p.z*1.5,27,10);
}
// ---------- controls ----------
["Cross","Skill","Clear","Switch","Through","Shoot","Tackle","Pass","Sprint"].forEach(n=>{
 const b=document.createElement("button");b.textContent=n;$("#btns").append(b);
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add("on");held[n]=true;act(n)};
 b.onpointerup=b.onpointercancel=()=>{b.classList.remove("on");held[n]=false}});
const J=$("#joy"),knob=J.firstElementChild;let jid=null;
function move(e){if(e.pointerId!=jid)return;const r=J.getBoundingClientRect();let x=(e.clientX-r.left-65)/50,y=(e.clientY-r.top-65)/50;const d=Math.max(1,Math.hypot(x,y));joy.x=x/d;joy.y=y/d;knob.style.transform=`translate(${joy.x*40}px,${joy.y*40}px)`}
J.onpointerdown=e=>{jid=e.pointerId;J.setPointerCapture(jid);move(e)};J.onpointermove=move;
J.onpointerup=J.onpointercancel=()=>{jid=null;joy.x=joy.y=0;knob.style.transform=""};
$("#pause").onclick=()=>{paused=true;$("#menu").hidden=false;$("#menu").innerHTML=`<h2>Paused</h2><div class="row"><button id="res">Resume</button><button id="go">Restart match</button><button id="quit">Change teams or settings</button></div>`};

// ---------- AI and movement ----------
function run(p,dx,dz,speed,dt){
 const d=Math.hypot(dx,dz);if(d<.3)return;const v=Math.min(speed*dt,d);
 p.fx=dx/d;p.fz=dz/d;p.x=clamp(p.x+p.fx*v,-53,53);p.z=clamp(p.z+p.fz*v,-34,34);
 p.g.rotation.y=Math.atan2(p.fx,p.fz);p.legs[0].rotation.x=Math.sin(performance.now()/80)*.8;p.legs[1].rotation.x=-p.legs[0].rotation.x;
}
function think(dt){
 const o=ball.owner,near=[0,1].map(t=>P.filter(p=>p.t==t&&p.i&&!p.down).sort((a,b)=>Math.hypot(a.x-ball.x,a.z-ball.z)-Math.hypot(b.x-ball.x,b.z-ball.z)));
 for(const p of P){
  p.lock=Math.max(0,p.lock-dt);if(p.down>0){p.down-=dt;continue}
  const k=p.t?DIFF[cfg.diff]:.95,D=dir[p.t],speed=(4.5+p.spd*.04)*k;
  if(p==sel){const m=Math.hypot(joy.x,joy.y),sp=held.Sprint&&p.sta>5&&m>0;p.sta=clamp(p.sta+dt*(sp?-12:6),0,100);
   if(m>.1)run(p,joy.x*9,joy.y*9,speed*(sp?1.4:1)*m,dt);else if(!o)run(p,ball.x-p.x,ball.z-p.z,speed*.8,dt);continue}
  if(o==p){
   if(!p.i){p.hold=(p.hold||0)+dt;if(p.hold>1){p.hold=0;pass(p)}continue}
   const gx=52.5*D,press=P.some(q=>q.t!=p.t&&Math.hypot(q.x-p.x,q.z-p.z)<3.5);
   if(Math.hypot(gx-p.x,p.z)<22)shoot(p);else if(rnd()<dt*(press?2.5:.35))pass(p);else run(p,gx-p.x,-p.z*.5+(press?(p.z>0?-9:9):0),speed*.85,dt);
   continue}
  let tx,tz;
  if(!p.i){const own=-52.5*D;tx=own+D*1.5;tz=clamp(ball.z*.35,-3.3,3.3);if(!o&&Math.abs(ball.x-own)<14&&Math.abs(ball.z)<16){tx=ball.x;tz=ball.z}}
  else if((!o&&p==near[p.t][0])||(o&&o.t!=p.t&&(p==near[p.t][0]||(k>.9&&p==near[p.t][1])))){
   tx=ball.x+ball.vx*.3;tz=ball.z+ball.vz*.3;if(o&&o.i&&p.lock==0&&Math.hypot(o.x-p.x,o.z-p.z)<1.8&&rnd()<dt*2*k)tackle(p)}
  else{const[f,s]=form(p.t)[p.i],att=o?o.t==p.t:0;
   tx=clamp(f*D+ball.x*.55+(att?14:-3)*D,-48,48);tz=clamp(s*D*(att?1.15:.85)+ball.z*.3,-31,31);
   for(const q of P)if(q!=p&&Math.hypot(q.x-p.x,q.z-p.z)<3){tx+=(p.x-q.x)*2;tz+=(p.z-q.z)*2}}
  run(p,tx-p.x,tz-p.z,speed*(p.i?1:.9),dt);
 }
}
// ---------- ball and rules ----------
function physics(dt){
 const b=ball,o=b.owner;
 if(o){const k=Math.min(1,dt*14);b.x+=(o.x+o.fx*.9-b.x)*k;b.z+=(o.z+o.fz*.9-b.z)*k;b.y=.35;b.vx=b.vz=b.vy=0}
 else{b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.vy-=14*dt;
  if(b.y<.35){b.y=.35;b.vy=b.vy<-2?-b.vy*.55:0}
  const f=Math.pow(b.y<.4?.5:.85,dt);b.vx*=f;b.vz*=f;
  for(const p of P){const d=Math.hypot(p.x-b.x,p.z-b.z),gk=!p.i;
   if(p.lock>0||p.down>0||d>(gk?2:1.2)||b.y>(gk?2.7:2.1))continue;
   const v=Math.hypot(b.vx,b.vz);
   if(gk&&v>17&&last.t!=p.t){stats.Saves[p.t]++;p.lock=.6;if(rnd()<.6){b.vx*=-.3;b.vz=(rnd()-.5)*14;b.vy=4;last=p;say("Save!",1);break}}
   else if(!gk&&v>22&&rnd()<.5){p.lock=.4;continue}
   b.owner=p;last=p;if(!p.t&&p.i)sel=p;break}}
 if(Math.abs(b.x)>52.5){const s=Math.sign(b.x),att=dir[0]==s?0:1;
  if(Math.abs(b.z)<3.6&&b.y<2.5){score[att]++;say("GOAL! "+last.name,2.5);kickoff(1-att);freeze=2.5;say("GOAL! "+last.name,2.5)}
  else if(last.t!=att){stats.Corners[att]++;restart(att,52*s,33.5*Math.sign(b.z||1),null,"Corner")}
  else restart(1-att,47*s,0,0,"Goal kick")}
 else if(Math.abs(b.z)>34)restart(1-last.t,b.x,33.5*Math.sign(b.z),null,"Throw-in");
}
function end(){
 running=false;$("#hud").hidden=$("#pad").hidden=true;$("#msg").textContent="";
 const n=[cfg.me,cfg.cpu].map(i=>TEAMS[i].name),tot=poss[0]+poss[1]||1;
 $("#menu").hidden=false;$("#menu").innerHTML=`<h2>Full time</h2><h3>${n[0]} ${score[0]} - ${score[1]} ${n[1]}</h3><p>${score[0]==score[1]?"Draw":n[score[0]>score[1]?0:1]+" win"}</p><p>Possession ${Math.round(poss[0]/tot*100)}% - ${Math.round(poss[1]/tot*100)}%</p>`+
 Object.entries(stats).map(([k,v])=>`<p>${k}: ${v[0]} - ${v[1]}</p>`).join("")+`<div class="row"><button id="go">Match again</button><button id="quit">Change teams</button></div>`;
}
// ---------- loop ----------
let prev=0;
function loop(now){
 requestAnimationFrame(loop);const dt=Math.min((now-prev)/1000,.05);prev=now;
 if(!running||paused)return;
 if(msgT>0&&(msgT-=dt)<=0)$("#msg").textContent="";
 if(freeze>0)freeze-=dt;else{
  think(dt);physics(dt);time+=dt;if(ball.owner)poss[ball.owner.t]+=dt;
  if(time>=cfg.len*60){if(half==1){half=2;time=0;dir=[-1,1];kickoff(1);say("Second half",2)}else return end()}}
 for(const p of P){p.g.position.set(p.x,0,p.z);p.g.rotation.z=p.down>0?1.3:0}
 ballM.position.set(ball.x,ball.y,ball.z);mark.position.set(sel.x,3.2,sel.z);
 const cx=clamp(ball.x,-38,38);cam.position.x+=(cx-cam.position.x)*.06;cam.position.set(cam.position.x,27,ball.z*.3+34);cam.lookAt(cam.position.x,0,ball.z*.4);
 const m=Math.floor((half-1)*45+time/(cfg.len*60)*45);
 $("#score").textContent=`${TEAMS[cfg.me].code} ${score[0]} - ${score[1]} ${TEAMS[cfg.cpu].code}`;
 $("#clock").textContent=m+"'";$("#info").textContent=`${sel.name}, stamina ${Math.round(sel.sta)}%`;
 ren.render(scene,cam);
}
menu();requestAnimationFrame(loop);
