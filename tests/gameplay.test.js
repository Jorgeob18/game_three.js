import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as three from 'three';
import { forEachTouchStep } from '../touch.js';

// Run the actual game logic with a small DOM and renderer double. No production
// testing hooks are exposed to players; time and inputs remain deterministic.
function setup() {
  let now = 10000;
  class Element {
    constructor(id = '') { this.id = id; this.hidden = id === 'end' || id === 'pausemenu'; this.dataset = {}; this.style = {}; this.classList = { add() {}, remove() {}, toggle() {} }; this.listeners = {}; this.parentElement = { classList: this.classList }; this.clientWidth = 800; this.clientHeight = 600; }
    addEventListener(name, fn) { (this.listeners[name] ??= []).push(fn); }
    emit(name, event = {}) { for (const fn of this.listeners[name] ?? []) fn({ preventDefault() {}, ...event }); }
    querySelector() { return new Element(); }
    prepend() {} setPointerCapture() {} setAttribute() {} blur() {}
  }
  const ids = ['stage','score','hearts','intro','end','pausemenu','start','again','pause','resume','restart','exit','mission','toast','sound','timer','endtitle','endlabel','endtext','introtitle','introtext','level2select','level3select','level4select'];
  const elements = Object.fromEntries(ids.map(id => [id, new Element(id)]));
  const levels = [1,2,3,4].map(n => { const e = new Element(); e.dataset.selectLevel = String(n); return e; });
  const window = new Element();
  const document = { body: new Element(), querySelector: s => s === '.hud-label' ? new Element() : elements[s.slice(1)], querySelectorAll: s => s === '[data-select-level]' ? levels : [] };
  class Renderer { constructor() { this.domElement = new Element(); } setPixelRatio() {} setSize() {} render() {} }
  class Audio { constructor() { this.currentTime = 0; this.destination = {}; } createOscillator() { return {frequency:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){return this},start(){},stop(){}}; } createGain() { return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){return this}}; } }
  const source = readFileSync(new URL('../main.js', import.meta.url), 'utf8')
    .replace("import * as T from 'three';", '')
    .replace("import { forEachTouchStep } from './touch.js';", '');
  const inspect = `return {
    state:()=>({level,running,paused,lives,count,caveCount,mirrorsOn,roadDistance,completed:levelCompleted,timeLeft,shieldUntil,shadowsFrozenUntil,
      player:(level===1?capi:level===2?car:level===3?caveCapi:gardenCapi).position,
      targets:level===1?stars.filter(s=>s.visible).map(s=>s.position):level===3?caveCrystals.filter(c=>c.visible).map(c=>c.position):level===4?gardenMirrors.filter(m=>!m.on).map(m=>m.g.position):[],
      obstacles:roadObjects.filter(o=>o.kind==='obstacle').map(o=>o.g.position)}),
    setPlayer:(x,z)=>{const p=level===1?capi:level===2?car:level===3?caveCapi:gardenCapi;p.position.x=x;p.position.z=z},
    setRoadDistance:v=>roadDistance=v, updateRoad, hurt, frame,
    placeObstacle:()=>{const item=roadObjects.find(x=>x.kind==='obstacle');item.g.position.set(car.position.x,0,car.position.z-.36);item.hit=0},
    collide:now=>{if(level===1){const s=snakes[0];s.g.position.copy(capi.position);s.speed=0;s.turnAt=Infinity;s.hit=0;updateIsland(0,now)}else if(level===2){const item=roadObjects.find(x=>x.kind==='obstacle');item.g.position.set(car.position.x,0,car.position.z);item.hit=0;updateRoad(0,now)}else if(level===3){const b=caveBats[0];b.baseX=caveCapi.position.x-Math.sin(now*.0015+b.phase)*1.2;b.baseZ=caveCapi.position.z-Math.cos(now*.0018+b.phase)*.9;b.hit=0;updateCave(0,now)}else{const s=gardenShadows[0];s.baseX=gardenCapi.position.x-Math.sin(now*.0018+s.phase)*1.2;s.baseZ=gardenCapi.position.z-Math.cos(now*.0014+s.phase)*.9;s.hit=0;updateGarden(0,now)}},
    setShield:v=>shieldUntil=v, setFrozen:v=>shadowsFrozenUntil=v
  }`;
  const game = new Function('T','document','window','ResizeObserver','devicePixelRatio','performance','requestAnimationFrame','localStorage','AudioContext','forEachTouchStep','setTimeout','clearTimeout', source + '\n' + inspect)(
    {...three, WebGLRenderer:Renderer}, document, window, class { observe() {} }, 1, {now:()=>now}, ()=>{}, {getItem:()=>null,setItem(){}}, Audio, forEachTouchStep, ()=>0, ()=>{});
  function click(id) { elements[id].onclick?.(); }
  function start(level) { levels[level-1].emit('click'); click('start'); }
  function swipe(dx,dy) { const stage=elements.stage; stage.emit('pointerdown',{pointerType:'touch',pointerId:1,clientX:100,clientY:100,target:{closest:()=>null}}); stage.emit('pointermove',{pointerId:1,clientX:100+dx,clientY:100+dy}); stage.emit('pointerup',{pointerId:1}); }
  return {game,elements,window,click,start,swipe,advance(ms){now+=ms;game.frame(now)},now:()=>now};
}

for (const level of [1,3,4]) test(`level ${level}: touch collects all goals and reaches the win state`, () => {
  const t=setup(); t.start(level);
  for (let attempts=0;t.game.state().targets.length && attempts<30;attempts++) {
    const state=t.game.state(), target=state.targets[0], sensitivity=level===1?.012:.03;
    t.swipe((target.x-state.player.x)/sensitivity,(target.z-state.player.z)/sensitivity);
  }
  assert.equal(t.game.state().targets.length,0);
  if(level!==1) { const p=t.game.state().player;t.swipe(-p.x/.03,(-14-p.z)/.03); }
  assert.equal(t.game.state().completed,true);
  assert.equal(t.elements.end.hidden,false);
  assert.match(t.elements.again.innerHTML,/Siguiente nivel|Volver al menú/);
});

test('road: touch steers around obstacles until the finish', () => {
  const t=setup(); t.start(2);
  for(let i=0;i<1600 && t.game.state().running;i++) {
    const s=t.game.state();
    const nearby=s.obstacles.filter(o=>o.z>s.player.z-3 && o.z<s.player.z+.72);
    const lane=[-2.25,-1.1,0,1.1,2.25].find(x=>nearby.every(o=>Math.abs(o.x-x)>.75));
    if(lane!==undefined && Math.abs(lane-s.player.x)>.05)t.swipe((lane-s.player.x)/.0168,0);
    t.advance(40);
  }
  assert.equal(t.game.state().completed,true);
});

test('road: keyboard movement, finish and final collision are resolved correctly', () => {
  const t=setup(); t.start(2);
  const before=t.game.state().player.x;
  t.window.emit('keydown',{key:'ArrowRight'}); t.advance(40); t.window.emit('keyup',{key:'ArrowRight'});
  assert.ok(t.game.state().player.x>before);
  t.game.setRoadDistance(899.9); t.game.updateRoad(.04,t.now());
  assert.equal(t.game.state().completed,true);
  assert.equal(t.elements.end.hidden,false);
  const collision=setup(); collision.start(2); collision.game.hurt(); collision.game.hurt();
  collision.game.setRoadDistance(899.9); collision.game.placeObstacle(); collision.game.updateRoad(.04,collision.now());
  assert.equal(collision.game.state().completed,false);
  assert.equal(collision.elements.endlabel.textContent,'SIN VIDAS');
});

for (const level of [1,2,3,4]) test(`level ${level}: keyboard and touch both move the player`, () => {
  const t=setup(); t.start(level);
  const start=t.game.state().player.x;
  t.window.emit('keydown',{key:'ArrowRight'}); t.advance(40); t.window.emit('keyup',{key:'ArrowRight'});
  const afterKey=t.game.state().player.x; assert.ok(afterKey>start);
  t.swipe(40,0); assert.ok(t.game.state().player.x>afterKey);
});

for (const level of [1,2,3,4]) test(`level ${level}: loss and retry restore lives`, () => {
  const t=setup(); t.start(level); t.game.hurt(); t.game.hurt(); t.game.hurt();
  assert.equal(t.game.state().running,false); assert.equal(t.elements.end.hidden,false);
  assert.equal(t.elements.endlabel.textContent,'SIN VIDAS'); t.click('again');
  assert.equal(t.game.state().lives,3); assert.equal(t.game.state().running,true);
});

for (const level of [1,2,3,4]) test(`level ${level}: hazard collision removes a life`, () => {
  const t=setup();t.start(level);t.game.collide(t.now());assert.equal(t.game.state().lives,2);
});

test('pause preserves active shield and frozen-shadow durations', () => {
  const t=setup(); t.start(2); t.game.setShield(t.now()+5000); t.click('pause'); t.advance(3000); t.click('resume');
  assert.equal(t.game.state().shieldUntil-t.now(),5000);
  t.click('pause'); t.click('exit'); t.start(4); t.game.setFrozen(t.now()+6000); t.click('pause'); t.advance(4000); t.click('resume');
  assert.equal(t.game.state().shadowsFrozenUntil-t.now(),6000);
});
