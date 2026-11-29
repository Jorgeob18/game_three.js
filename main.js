import * as T from 'three';

const stage=document.querySelector('#stage'), score=document.querySelector('#score'), hearts=document.querySelector('#hearts');
const intro=document.querySelector('#intro'), end=document.querySelector('#end'), pausemenu=document.querySelector('#pausemenu'), startButton=document.querySelector('#start'), again=document.querySelector('#again');
const pauseButton=document.querySelector('#pause'), resumeButton=document.querySelector('#resume'), restartButton=document.querySelector('#restart'), exitButton=document.querySelector('#exit');
const mission=document.querySelector('#mission'), toast=document.querySelector('#toast'), soundButton=document.querySelector('#sound'), timer=document.querySelector('#timer');
const endtitle=document.querySelector('#endtitle'), endlabel=document.querySelector('#endlabel'), endtext=document.querySelector('#endtext');
let renderer;
try { renderer=new T.WebGLRenderer({antialias:true,alpha:false}); } catch { intro.querySelector('h2').textContent='Este navegador no puede abrir la isla'; throw new Error('WebGL no disponible'); }

const scene=new T.Scene(), camera=new T.OrthographicCamera();
scene.background=new T.Color(0x80c9dd); scene.fog=new T.Fog(0x80c9dd,10,24);
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.outputColorSpace=T.SRGBColorSpace; stage.prepend(renderer.domElement);
camera.position.set(0,14,15);camera.lookAt(0,0,0);
new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight,a=w/h,v=Math.max(7.15,7.25/a);camera.left=-v*a;camera.right=v*a;camera.top=v;camera.bottom=-v;camera.near=.1;camera.far=50;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}).observe(stage);

scene.add(new T.HemisphereLight(0xfff6de,0x496b82,2.7));
const sun=new T.DirectionalLight(0xffd9a3,2.8);sun.position.set(-7,10,4);sun.castShadow=false;scene.add(sun);
const moonlight=new T.PointLight(0xe7cbff,1.5,12);moonlight.position.set(0,5,-3);scene.add(moonlight);
const mats={}; const mat=(c,em=0)=>mats[c+em]??=new T.MeshStandardMaterial({color:c,roughness:.78,emissive:em,emissiveIntensity:em?.35:0});
const sphere=new T.SphereGeometry(1,18,14);
function mesh(parent,g,m,x=0,y=0,z=0){const q=new T.Mesh(g,m);q.position.set(x,y,z);parent.add(q);return q}
function oval(parent,c,x,y,z,a,b,d){const q=mesh(parent,sphere,mat(c),x,y,z);q.scale.set(a,b,d);return q}
function box(parent,c,x,y,z,a,b,d){return mesh(parent,new T.BoxGeometry(a,b,d),mat(c),x,y,z)}
function cone(parent,c,x,y,z,r,h,n=12){return mesh(parent,new T.ConeGeometry(r,h,n),mat(c),x,y,z)}
function cyl(parent,c,x,y,z,r1,r2,h,n=16){return mesh(parent,new T.CylinderGeometry(r1,r2,h,n),mat(c),x,y,z)}

// Agua viva e isla por capas.
const water=mesh(scene,new T.PlaneGeometry(70,70,20,20),new T.MeshStandardMaterial({color:0x5bb6d0,roughness:.25,metalness:.08}),0,-.95,0);water.rotation.x=-Math.PI/2;
const waves=[];water.geometry.attributes.position.array.forEach?.(()=>{}); // conserva la geometría editable para el oleaje
cyl(scene,0xe5c587,0,-.47,0,6.62,6.92,.55,64);cyl(scene,0x7fb66e,0,-.18,0,6.52,6.68,.22,64);
for(let i=0;i<70;i++){const a=i*2.3999,r=6.7+(i%5)*.32;oval(scene,i%4?0xa8e7ed:0xf9d386,Math.cos(a)*r,-.81,Math.sin(a)*r,.11+(i%3)*.06,.016,.07+(i%4)*.025)}
for(let i=0;i<18;i++){const a=i*1.73,r=1.1+(i%5)*.76;oval(scene,i%3?0x8dca78:0x70b56f,Math.cos(a)*r,.00,Math.sin(a)*r,.18,.025,.13)}
function tree(x,z,c){cyl(scene,0x9d6749,x,.43,z,.12,.18,.85);oval(scene,c,x,.98,z,.52,.58,.46);oval(scene,c,x+.27,.87,z+.05,.33,.34,.32);}
tree(-3.8,-2.3,0x4eaa86);tree(3.75,-2.05,0x329a82);tree(-4.3,.9,0x62b781);tree(3.9,1.65,0x4aa777);tree(-.8,4.25,0x68b779);
for(let i=0;i<44;i++){const a=i*2.24,r=5.25+(i%4)*.16;oval(scene,i%3?0xffce78:0xf3a4bd,Math.cos(a)*r,.06,Math.sin(a)*r,.09,.075,.09)}

// Refugios: dentro de estas casitas el reloj y el peligro se detienen.
const safeZones=[{x:-4.35,z:2.85,r:.72},{x:4.35,z:1.75,r:.72},{x:-3.7,z:-2.75,r:.72}];
safeZones.forEach((safe,i)=>{const g=new T.Group();g.position.set(safe.x,0,safe.z);scene.add(g);cyl(g,0xf6dca0,0,.07,0,.86,.86,.14,24);cyl(g,0xc18d62,0,.48,0,.08,.1,.78,10);cone(g,i%2?0x7e6a9b:0xc47a77,0,1.02,0,.74,.72,8);const glow=oval(g,0xffed9d,0,.5,.5,.11,.11,.05);glow.material=glow.material.clone();glow.material.emissive.setHex(0xffc55d);glow.material.emissiveIntensity=.7});

// Casa y la gran linterna final.
const house=new T.Group();house.position.set(0,0,-3.72);scene.add(house);box(house,0xf3b987,0,.52,0,1.52,1.04,1.02);const roof=cone(house,0x875a83,0,1.36,0,1.14,.66,4);roof.rotation.y=Math.PI/4;box(house,0x8d5b64,0,.31,.53,.34,.62,.07);
const houseWindows=[];for(const x of[-.49,.49]){box(house,0xffe2a4,x,.66,.52,.33,.31,.075);const w=box(house,0x4f5475,x,.66,.568,.25,.23,.025);w.material=w.material.clone();houseWindows.push(w)}
const lantern=new T.Group();lantern.position.set(0,1.15,-3.08);scene.add(lantern);cyl(lantern,0x445273,0,0,0,.2,.24,.5);const lamp=oval(lantern,0xffde72,0,.42,0,.3,.38,.3);lamp.material=lamp.material.clone();lantern.visible=false;
function kitten(x,c){const g=new T.Group();g.position.set(x,0,-2.95);scene.add(g);oval(g,c,0,.18,0,.2,.19,.16);oval(g,c,0,.43,.02,.22,.18,.18);for(const s of[-1,1]){cone(g,c,s*.12,.61,.04,.10,.18,3);oval(g,0x342e46,s*.08,.47,.19,.026,.032,.018)}oval(g,0xe78394,0,.4,.21,.03,.023,.015)} kitten(-1.05,0xf5d6bb);kitten(1.05,0xb4a8d3);

const capi=new T.Group();scene.add(capi);const fur=0xb97d54;oval(capi,fur,0,.40,-.16,.36,.35,.5);oval(capi,fur,0,.61,.25,.33,.34,.33);oval(capi,0xd7a274,0,.51,.5,.28,.22,.25);for(const s of[-1,1]){cone(capi,fur,s*.22,.88,.21,.11,.24,3);oval(capi,0x2b2940,s*.15,.69,.54,.035,.05,.02);oval(capi,0x9d664b,s*.22,.13,-.34,.13,.13,.13);oval(capi,0x9d664b,s*.22,.13,.08,.13,.13,.13)}oval(capi,0x533b39,0,.6,.74,.08,.05,.025);const tail=oval(capi,fur,.35,.46,-.36,.12,.12,.37);tail.rotation.x=.45;

const starShape=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.16:.34;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?starShape.lineTo(x,y):starShape.moveTo(x,y)}starShape.closePath();
const starGeo=new T.ExtrudeGeometry(starShape,{depth:.11,bevelEnabled:true,bevelThickness:.03,bevelSize:.025,bevelSegments:2});
const stars=Array.from({length:8},(_,i)=>{const glow=new T.PointLight(0xffc55d,.55,2.7);scene.add(glow);const s=mesh(scene,starGeo,new T.MeshStandardMaterial({color:0xffd855,emissive:0xff9f4a,emissiveIntensity:.55}),0,.68,0);s.userData={glow,index:i};return s});
const shrines=[[-3.5,-.3],[3.55,2.2],[.2,3.95]].map(([x,z])=>{const g=new T.Group();g.position.set(x,0,z);scene.add(g);for(let i=0;i<3;i++){const a=i*Math.PI*2/3;cone(g,0x7d719a,Math.cos(a)*.35,.32,Math.sin(a)*.35,.13,.62,5)}const orb=oval(g,0x6b628d,0,.85,0,.2,.2,.2);orb.material=orb.material.clone();return{g,orb,on:false}});
function makeSnake(){const g=new T.Group();scene.add(g);for(let i=0;i<5;i++){const part=oval(g,i===0?0x668348:0x7f9a52,0,.18,-i*.16,.15-i*.014,.12,.17);part.userData.offset=i*.16}oval(g,0x202535,-.055,.24,.13,.025,.025,.018);oval(g,0x202535,.055,.24,.13,.025,.025,.018);return{g,dir:new T.Vector2(1,0),turnAt:0,hit:0,speed:.42+Math.random()*.20}}
const snakes=Array.from({length:4},makeSnake);

let running=false,paused=false,count=0,lives=3,timeLeft=90,muted=false,last=performance.now(),audio;const keys=new Set(),held=new Map();
const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
function chirp(f=660,d=.09){if(muted)return;audio??=new AudioContext();const o=audio.createOscillator(),gain=audio.createGain();o.frequency.value=f;gain.gain.setValueAtTime(.045,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(gain).connect(audio.destination);o.start();o.stop(audio.currentTime+d)}
function say(text){toast.textContent=text;toast.classList.add('show');clearTimeout(say.timer);say.timer=setTimeout(()=>toast.classList.remove('show'),1900)}
function isSafePosition(x,z){return safeZones.some(s=>Math.hypot(x-s.x,z-s.z)<s.r)}
function randomPoint(occupied=[]){for(let tries=0;tries<120;tries++){const angle=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*5.45,x=Math.cos(angle)*r,z=Math.sin(angle)*r;const awayFromHome=Math.hypot(x,z+3.7)>1.15,awayFromStart=Math.hypot(x,z-2.72)>1.15,farEnough=occupied.every(p=>Math.hypot(x-p.x,z-p.z)>.88);if(awayFromHome&&awayFromStart&&!isSafePosition(x,z)&&farEnough)return{x,z}}return{x:0,z:1.4}}
function randomizeRound(){const occupied=[];stars.forEach(s=>{const p=randomPoint(occupied);s.position.set(p.x,.68,p.z);s.userData.glow.position.set(p.x,.8,p.z);occupied.push(p)});snakes.forEach(s=>{const p=randomPoint(occupied);s.g.position.set(p.x,.18,p.z);s.dir.set(Math.random()-.5,Math.random()-.5).normalize();s.speed=.42+Math.random()*.20;s.turnAt=0;s.hit=0;occupied.push(p)})}
function updateHud(){score.innerHTML=`${count} <small>/ 8</small>`;hearts.textContent='♥ '.repeat(lives).trim()||'—';const seconds=Math.max(0,Math.ceil(timeLeft));timer.textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;timer.parentElement.classList.toggle('danger',seconds<=20)}
function reset(){paused=false;count=0;lives=3;timeLeft=90;capi.position.set(0,0,2.72);capi.rotation.y=0;randomizeRound();stars.forEach(s=>{s.visible=true;s.userData.glow.visible=true});shrines.forEach(x=>{x.on=false;x.orb.material.emissive.setHex(0);x.orb.material.emissiveIntensity=0});houseWindows.forEach(w=>w.material.emissiveIntensity=0);lantern.visible=false;end.hidden=true;pausemenu.hidden=true;endtitle.textContent='¡La isla vuelve a brillar!';endlabel.textContent='MISIÓN CUMPLIDA';mission.innerHTML='<b>El sendero despierta</b><br>Encuentra las 8 estrellas antes de que acabe el tiempo.';updateHud()}
function activateShrines(){for(const sh of shrines)if(!sh.on&&Math.hypot(capi.position.x-sh.g.position.x,capi.position.z-sh.g.position.z)<.75){sh.on=true;sh.orb.material.emissive.setHex(0xffca70);sh.orb.material.emissiveIntensity=1;chirp(430,.15);say('✦ ¡Santuario encendido!')}}
function collect(){for(const s of stars)if(s.visible&&Math.hypot(s.position.x-capi.position.x,s.position.z-capi.position.z)<.5){s.visible=false;s.userData.glow.visible=false;count++;chirp(620+count*45,.13);if(count===stars.length){mission.innerHTML='<b>¡Todas las estrellas están a salvo!</b><br>La gran linterna vuelve a encenderse.';say('✦ ¡Encontraste la última estrella!')}else{say('★ Una estrella regresa al cielo');if(count>=5)mission.innerHTML='<b>Ya casi lo logras</b><br>Busca las últimas estrellas de la isla.'}updateHud()}}
function hurt(){lives--;chirp(160,.18);capi.position.set(0,0,2.72);say(lives?'¡Cuidado con las serpientes!':'Capi necesita un descanso');if(!lives){setTimeout(reset,800)}updateHud()}
function finish(){if(count===stars.length){running=false;lantern.visible=true;lamp.material.emissive.setHex(0xffbd5f);lamp.material.emissiveIntensity=1.6;houseWindows.forEach(w=>{w.material.emissive.setHex(0xffc35d);w.material.emissiveIntensity=1.5});end.hidden=false;endtext.textContent='Encontraste las ocho estrellas y la gran linterna ha devuelto la luz a los gatitos.';chirp(880,.35)}}
function move(dx,dz,amount){if(!running||paused)return;const wasSafe=isSafePosition(capi.position.x,capi.position.z),x=capi.position.x+dx*amount,z=capi.position.z+dz*amount,r=Math.hypot(x,z),scale=Math.min(1,5.55/(r||1));capi.position.set(x*scale,0,z*scale);capi.rotation.y=Math.atan2(dx,dz);const nowSafe=isSafePosition(capi.position.x,capi.position.z);if(nowSafe&&!wasSafe)say('⌛ Refugio seguro: el tiempo se detiene');if(!nowSafe&&wasSafe)say('Saliendo del refugio: ¡cuidado!');collect();activateShrines();finish()}
function togglePause(){if(!running)return;paused=!paused;keys.clear();held.clear();pausemenu.hidden=!paused;pauseButton.textContent=paused?'▶':'Ⅱ';pauseButton.setAttribute('aria-label',paused?'Reanudar juego':'Pausar juego')}
window.addEventListener('keydown',e=>{if(e.key==='Escape'){togglePause();return}if(directions[e.key]&&end.hidden&&!paused){e.preventDefault();keys.add(e.key)}});window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>keys.clear());
for(const b of document.querySelectorAll('[data-dir]')){b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.dir)});for(const event of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>held.delete(e.pointerId));b.addEventListener('click',e=>{if(e.detail===0){const d=directions[b.dataset.dir];move(d[0],d[1],.32)}})}
function timeout(){running=false;paused=false;endlabel.textContent='EL TIEMPO TERMINÓ';endtitle.textContent='La noche se apagó';endtext.textContent=`Encontraste ${count} de ${stars.length} estrellas. Inténtalo otra vez: ¡cada partida cambia!`;end.hidden=false;chirp(220,.3)}
startButton.onclick=()=>{reset();intro.hidden=true;running=true;chirp(520,.14);say('Tienes 90 segundos. ¡Evita las serpientes!')};again.onclick=()=>{reset();running=true;again.blur();say('Una nueva noche comienza')};pauseButton.onclick=togglePause;resumeButton.onclick=togglePause;restartButton.onclick=()=>{reset();running=true;say('La isla se acomodó de nuevo')};exitButton.onclick=()=>{running=false;paused=false;keys.clear();held.clear();pausemenu.hidden=true;intro.hidden=false;pauseButton.textContent='Ⅱ';pauseButton.setAttribute('aria-label','Pausar juego')};soundButton.onclick=()=>{muted=!muted;soundButton.textContent=muted?'♩':'♪';soundButton.setAttribute('aria-label',muted?'Activar sonido':'Silenciar sonido')};
function frame(now){const dt=Math.min(.04,(now-last)/1000);last=now;const capiSafe=isSafePosition(capi.position.x,capi.position.z);if(running&&!paused&&!capiSafe){timeLeft-=dt;updateHud();if(timeLeft<=0){timeLeft=0;updateHud();timeout()}}const pressed=new Set([...keys,...held.values()]);let dx=0,dz=0;for(const k of pressed){const d=directions[k];if(d){dx+=d[0];dz+=d[1]}}if(dx||dz){const q=1/Math.hypot(dx,dz);move(dx*q,dz*q,dt*3.1)}stars.forEach((s,i)=>{s.rotation.y=now*.0018+i;s.position.y=.68+Math.sin(now*.003+i)*.1});shrines.forEach((s,i)=>{s.orb.position.y=.85+Math.sin(now*.002+i)*.08;s.orb.rotation.y=now*.002});if(!paused)snakes.forEach((s,i)=>{if(now>s.turnAt){s.dir.rotateAround(new T.Vector2(0,0),(Math.random()-.5)*1.8).normalize();s.turnAt=now+650+Math.random()*1500}s.g.position.x+=s.dir.x*s.speed*dt;s.g.position.z+=s.dir.y*s.speed*dt;if(Math.hypot(s.g.position.x,s.g.position.z)>5.35||isSafePosition(s.g.position.x,s.g.position.z)){s.dir.multiplyScalar(-1);s.g.position.multiplyScalar(.96)}s.g.rotation.y=Math.atan2(s.dir.x,s.dir.y);s.g.children.forEach((part,j)=>{part.position.x=Math.sin(now*.012+j*1.5)*.035*(j/4);part.position.y=.18+Math.sin(now*.009+j)*.018});if(running&&!capiSafe&&now-s.hit>900&&Math.hypot(capi.position.x-s.g.position.x,capi.position.z-s.g.position.z)<.48){s.hit=now;hurt()}});capi.position.y=Math.abs(Math.sin(now*.008))* .025;renderer.render(scene,camera);requestAnimationFrame(frame)}
reset();requestAnimationFrame(frame);
