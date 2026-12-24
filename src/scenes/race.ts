import { ctx } from '../core/canvas';
import { input } from '../core/input';
import { clamp, dist } from '../core/math';
import { state } from '../core/state';
import type { Car } from '../core/types';
import { drawArena, getTrackPoints } from '../maps/arena';
import { updateHud } from '../ui/hud';
import { createCar } from '../vehicles/car';
import { drawCar } from '../vehicles/draw';

const MODELS = ['speedster','racer','bandit','tank','nightrider','drifter','pirate','cute','rebel','military'];
const COLORS = ['#e52f2f','#1268e8','#f4b51b','#68a82d','#842de0','#f1f0eb','#0bb5c7','#ef55b7','#252a32','#687b32'];
const TOTAL_LAPS = 4;
interface Meta { model: string; waypoint: number; lap: number; speed: number; cooldown: number; boost: number; finished: boolean; rankProgress: number }
interface Shot { x:number; y:number; vx:number; vy:number; life:number; owner:Car }
const meta = new WeakMap<Car, Meta>();
let shots: Shot[] = [];
let elapsed = 0;
let onFinished: () => void = () => {};

function angleDiff(a:number,b:number):number {
  let d = (b-a) % (Math.PI*2);
  if (d > Math.PI) d -= Math.PI*2;
  if (d < -Math.PI) d += Math.PI*2;
  return d;
}
function makeMeta(car:Car,index:number,waypoint:number,lap:number):void {
  meta.set(car,{model:MODELS[index] ?? MODELS[0]!,waypoint,lap,speed:0,cooldown:0,boost:0,finished:false,rankProgress:lap*6+waypoint});
}
function targetFor(car:Car):{x:number;y:number} {
  const points=getTrackPoints();
  const m=meta.get(car)!;
  return points[m.waypoint % points.length]!;
}
function advanceWaypoint(car:Car):void {
  const m=meta.get(car)!;
  const target=targetFor(car);
  if (dist(car,target)<35) {
    m.waypoint++;
    if (m.waypoint>=6) {
      m.waypoint=0;
      m.lap++;
      if (m.lap>=TOTAL_LAPS) m.finished=true;
    }
  }
  m.rankProgress=m.lap*6+m.waypoint;
}
function fire(car:Car):void {
  const m=meta.get(car)!;
  if (m.cooldown>0) return;
  shots.push({x:car.x+Math.cos(car.a)*18,y:car.y+Math.sin(car.a)*18,vx:Math.cos(car.a)*340,vy:Math.sin(car.a)*340,life:1.15,owner:car});
  m.cooldown=.42;
}
function drawShots():void {
  for (const s of shots) {
    ctx.fillStyle='#ffcf4f';
    ctx.shadowColor='#ff9f2d';
    ctx.shadowBlur=10;
    ctx.beginPath();ctx.arc(s.x,s.y,4,0,Math.PI*2);ctx.fill();
  }
  ctx.shadowBlur=0;
}

export function resetRace(finished: () => void): void {
  onFinished=finished;
  elapsed=0;
  shots=[];
  const player=createCar(state.w*.34,state.h*.79,'#e52f2f',0,1.15);
  state.player=player;
  state.enemies=[];
  state.score=0;state.hp=3;state.weapon='BLASTER';
  makeMeta(player,0,1,0);
  const grid: [number, number][]=[
    [state.w*.30,state.h*.79],[state.w*.30,state.h*.74],[state.w*.35,state.h*.74],
    [state.w*.35,state.h*.79],[state.w*.40,state.h*.79],[state.w*.40,state.h*.74],
    [state.w*.45,state.h*.74],
  ];
  for(let i=0;i<7;i++){
    const [x,y]=grid[i]!;
    const car=createCar(x,y,COLORS[i+1]!,0,1);
    state.enemies.push(car);
    makeMeta(car,i+1,1,0);
  }
  updateHud();
}

export function updateRace(dt:number):void {
  const player=state.player;if(!player)return;
  elapsed+=dt;
  const throttle=input.throttle();
  const turn=input.turn();
  const pm=meta.get(player)!;
  player.a+=turn*2.85*dt*(player.v>0?1:-1);
  player.v=clamp(player.v+throttle*(input.boost()?310:225)*dt,0,input.boost()?285:205);
  player.v*=Math.pow(.985,dt*60);
  player.x+=Math.cos(player.a)*player.v*dt;
  player.y+=Math.sin(player.a)*player.v*dt;
  player.x=clamp(player.x,18,state.w-18);player.y=clamp(player.y,18,state.h-18);
  advanceWaypoint(player);

  for(const rival of state.enemies){
    const m=meta.get(rival)!;
    if(m.finished)continue;
    const target=targetFor(rival);
    const desired=Math.atan2(target.y-rival.y,target.x-rival.x);
    rival.a+=clamp(angleDiff(rival.a,desired),-2.6*dt,2.6*dt);
    const speed=128+(state.enemies.indexOf(rival)%3)*9;
    rival.v+=(speed-rival.v)*Math.min(1,dt*1.5);
    rival.x+=Math.cos(rival.a)*rival.v*dt;
    rival.y+=Math.sin(rival.a)*rival.v*dt;
    advanceWaypoint(rival);
    m.cooldown-=dt;
    if(m.cooldown<=0 && Math.random()<dt*.22 && dist(rival,player)<260)fire(rival);
  }
  pm.cooldown-=dt;
  if(input.fire())fire(player);
  for(const shot of shots){
    shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;shot.life-=dt;
    const targets=shot.owner===player?state.enemies:[player];
    for(const target of targets){
      if(dist(shot,target)<18 && shot.life>0){
        const tm=meta.get(target)!;
        tm.boost=Math.max(tm.boost,0);
        target.v*=.62;shot.life=0;
        if(shot.owner===player)state.score+=25;
      }
    }
  }
  shots=shots.filter(s=>s.life>0&&s.x>-20&&s.x<state.w+20&&s.y>-20&&s.y<state.h+20);
  if(pm.finished){onFinished();return;}
  if(state.enemies.some(e=>meta.get(e)!.finished)){onFinished();return;}
  updateHud();
}

export function renderRace():void {
  drawArena();
  drawShots();
  const all=[...state.enemies,...(state.player?[state.player]:[])];
  all.sort((a,b)=>(meta.get(a)?.rankProgress??0)-(meta.get(b)?.rankProgress??0));
  for(const car of all)drawCar(car,meta.get(car)?.model??'speedster',car===state.player);
  const player=state.player;
  if(player){
    const m=meta.get(player)!;
    const rank=[...state.enemies,player].sort((a,b)=>(meta.get(b)?.rankProgress??0)-(meta.get(a)?.rankProgress??0)).indexOf(player)+1;
    ctx.fillStyle='#111a1dcc';ctx.fillRect(14,62,116,54);
    ctx.fillStyle='#fff';ctx.font='800 11px system-ui';ctx.textAlign='left';ctx.fillText('POSITION',25,80);
    ctx.fillStyle='#f6c64e';ctx.font='900 27px system-ui';ctx.fillText(`${rank}/8`,25,108);
    ctx.fillStyle='#111a1dcc';ctx.fillRect(state.w-124,62,110,54);
    ctx.fillStyle='#fff';ctx.font='800 11px system-ui';ctx.fillText('LAP',state.w-110,80);
    ctx.fillStyle='#f6c64e';ctx.font='900 27px system-ui';ctx.fillText(`${Math.min(TOTAL_LAPS,m.lap+1)}/${TOTAL_LAPS}`,state.w-110,108);
  }
  ctx.fillStyle='#fff';ctx.font='11px system-ui';ctx.textAlign='center';
  ctx.fillText('WASD / ARROWS DRIVE · SPACE FIRE · SHIFT BOOST',state.w/2,state.h-16);
}
