import * as THREE from 'three';
import './style.css';

const canvas=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0xb8d8e8);
scene.fog=new THREE.Fog(0xb8d8e8,35,145);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,250);
camera.position.set(0,7,13);
const hemi=new THREE.HemisphereLight(0xeafaff,0x647b8a,2.0);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff4df,2.6);sun.position.set(-12,24,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);

const mat=(color,roughness=.9)=>new THREE.MeshStandardMaterial({color,roughness});
const SLOPE=.18, START_Z=4;
const roadY=z=>-SLOPE*(START_Z-z);
function makeSlope(width,length,segments,material){const v=[],ix=[];for(let i=0;i<=segments;i++){const z=8-length*i/segments,y=roadY(z);v.push(-width/2,y,z,width/2,y,z)}for(let i=0;i<segments;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,material);m.receiveShadow=true;scene.add(m);return m}
const snow=mat(0xeaf5f7),road=mat(0x718d9b),ice=mat(0xb9e4ed,.28),dark=mat(0x294655),windowMat=new THREE.MeshStandardMaterial({color:0x8cc5d7,emissive:0x356a80,emissiveIntensity:.28}),red=mat(0xe86f68),yellow=mat(0xffd16b),blue=mat(0x55b6d0);
makeSlope(240,650,260,snow);makeSlope(13,650,260,road);
for(const x of [-6.9,6.9]){const curb=new THREE.Mesh(new THREE.BoxGeometry(.8,.35,650),snow);curb.position.set(x,0,-317);curb.rotation.x=Math.atan(SLOPE);scene.add(curb)}
// Distant blocks and close city facades
function building(x,z,w,h,d,color){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));body.position.y=h/2-.2;body.castShadow=true;body.receiveShadow=true;g.add(body);const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.18,.22,d+.18),snow);roof.position.y=h-.18;g.add(roof);for(let y=1.5;y<h-1;y+=2.15)for(let xx=-w/2+.8;xx<w/2-.35;xx+=1.35){const win=new THREE.Mesh(new THREE.BoxGeometry(.65,.85,.06),windowMat);win.position.set(xx,y,d/2+.04);g.add(win)}g.position.set(x,roadY(z),z);scene.add(g);return g}
const palette=[0x9bb9c5,0xc0cdd0,0x829eac,0xd1dadd,0x9eafb5];
const cityBlocks=[];
for(let z=-10;z>-155;z-=13){cityBlocks.push(building(-12-(Math.random()*2),z,5+Math.random()*3,8+Math.random()*13,6,palette[Math.floor(Math.random()*palette.length)]));cityBlocks.push(building(12+Math.random()*2,z-5,5+Math.random()*3,9+Math.random()*12,6,palette[Math.floor(Math.random()*palette.length)]))}
// Sidewalk props: lamps, trees, benches and street signs
const props=[];
function lamp(x,z){const g=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,3.5,8),dark);pole.position.y=1.75;g.add(pole);const arm=new THREE.Mesh(new THREE.BoxGeometry(.9,.08,.08),dark);arm.position.set(.35,3.35,0);g.add(arm);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshStandardMaterial({color:0xffedbd,emissive:0xffd47a,emissiveIntensity:1.3}));bulb.position.set(.7,3.2,0);g.add(bulb);g.position.set(x,roadY(z),z);scene.add(g);props.push(g)}
function tree(x,z){const g=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,1.7,7),mat(0x705f50));trunk.position.y=.8;g.add(trunk);for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(1.05-i*.18,2.2,8),mat(0x507c80));c.position.y=2+i*.85;g.add(c)}const cap=new THREE.Mesh(new THREE.SphereGeometry(.75,8,6),snow);cap.scale.y=.28;cap.position.y=4.4;g.add(cap);g.position.set(x,0,z);scene.add(g);props.push(g)}
for(let z=-8;z>-150;z-=12){lamp(-7.7,z);lamp(7.7,z-5);if(Math.random()>.25){tree(-9.5,z-3);tree(9.5,z-8)}}
const roadMarks=[];
for(let z=-8;z>-150;z-=9)for(const x of [-2.15,2.15]){const mark=new THREE.Mesh(new THREE.BoxGeometry(.075,.025,2.5),mat(0xd6e8eb));mark.position.set(x,roadY(z)+.025,z);scene.add(mark);roadMarks.push(mark)}

// Penguin on a round snow saucer
const player=new THREE.Group();scene.add(player);
const saucer=new THREE.Mesh(new THREE.CylinderGeometry(.92,1.02,.22,40),new THREE.MeshStandardMaterial({color:0x27a8c7,metalness:.25,roughness:.32}));saucer.position.y=.35;saucer.castShadow=true;player.add(saucer);
const rim=new THREE.Mesh(new THREE.TorusGeometry(.83,.09,10,40),mat(0x9debf3,.35));rim.rotation.x=Math.PI/2;rim.position.y=.48;player.add(rim);
const body=new THREE.Mesh(new THREE.SphereGeometry(.58,24,18),mat(0x263d4c));body.scale.set(.78,1.12,.72);body.position.set(0,1.15,0);body.castShadow=true;player.add(body);
const belly=new THREE.Mesh(new THREE.SphereGeometry(.43,20,16),mat(0xf4f4ed));belly.scale.set(.78,1.05,.38);belly.position.set(0,1.14,.28);player.add(belly);
const head=new THREE.Mesh(new THREE.SphereGeometry(.42,24,18),mat(0x263d4c));head.position.set(0,1.88,.02);head.castShadow=true;player.add(head);
for(const x of [-.16,.16]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.055,12,10),mat(0xffffff));eye.position.set(x,1.94,.385);player.add(eye);const pupil=new THREE.Mesh(new THREE.SphereGeometry(.027,10,8),mat(0x14242e));pupil.position.set(x,1.94,.433);player.add(pupil)}
const beak=new THREE.Mesh(new THREE.ConeGeometry(.12,.25,5),yellow);beak.rotation.x=Math.PI/2;beak.position.set(0,1.79,.48);player.add(beak);
const wings=[];for(const x of [-.48,.48]){const wing=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),mat(0x263d4c));wing.scale.set(.7,1.5,.65);wing.position.set(x,1.25,.02);wing.rotation.z=x<0?.35:-.35;player.add(wing);wings.push(wing)}
for(const x of [-.2,.2]){const foot=new THREE.Mesh(new THREE.SphereGeometry(.16,12,8),yellow);foot.scale.set(1,.45,1.4);foot.position.set(x,.78,.28);player.add(foot)}
player.position.set(0,roadY(START_Z),START_Z);

// Repeating snowbanks and traffic props move toward player to create endless city
const obstacles=[];const pickups=[];
function crate(x,z){const g=new THREE.Group();const box=new THREE.Mesh(new THREE.BoxGeometry(1.25,.9,1),red);box.position.y=.45;box.castShadow=true;g.add(box);const stripe=new THREE.Mesh(new THREE.BoxGeometry(1.28,.14,1.03),snow);stripe.position.y=.52;g.add(stripe);g.position.set(x,roadY(z),z);scene.add(g);obstacles.push(g)}
function snowman(x,z){const g=new THREE.Group();for(let i=0;i<3;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.42-i*.07,14,12),snow);s.position.y=.42+i*.55;g.add(s)}const nose=new THREE.Mesh(new THREE.ConeGeometry(.07,.25,6),red);nose.rotation.x=Math.PI/2;nose.position.set(0,1.45,.38);g.add(nose);g.position.set(x,0,z);scene.add(g);obstacles.push(g)}
function streetBarrier(x,z){const g=new THREE.Group();const beam=new THREE.Mesh(new THREE.BoxGeometry(1.9,.42,.38),red);beam.position.y=.85;beam.castShadow=true;g.add(beam);const stripe=new THREE.Mesh(new THREE.BoxGeometry(1.92,.13,.4),snow);stripe.position.set(0,.86,.205);g.add(stripe);for(const sx of [-.7,.7]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.16,.8,.18),dark);leg.position.set(sx,.4,0);g.add(leg)}g.position.set(x,0,z);scene.add(g);obstacles.push(g)}
function snowDrift(x,z){const g=new THREE.Group();const mound=new THREE.Mesh(new THREE.SphereGeometry(.78,16,10),snow);mound.scale.set(1.25,.48,.8);mound.position.y=.27;mound.castShadow=true;g.add(mound);g.position.set(x,0,z);scene.add(g);obstacles.push(g)}
function coin(x,z){const g=new THREE.Group();const c=new THREE.Mesh(new THREE.TorusGeometry(.34,.09,10,24),yellow);g.add(c);const dot=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),yellow);g.add(dot);g.position.set(x,roadY(z)+1.15,z);scene.add(g);pickups.push(g)}
for(let i=0;i<32;i++){const z=-18-i*6.5;const lane=[-4,0,4][Math.floor(Math.random()*3)];if(i%4===0)crate(lane,z);else if(i%4===1)snowman(lane,z);else if(i%4===2)streetBarrier(lane,z);else snowDrift(lane,z);if(i%2===0)coin([-4,0,4].filter(v=>v!==lane)[Math.floor(Math.random()*2)],z-2.5)}
// Snow particles
const snowGeo=new THREE.BufferGeometry(),count=900,positions=new Float32Array(count*3);for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*42;positions[i*3+1]=Math.random()*18;positions[i*3+2]=-Math.random()*150+15}snowGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));const flakes=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xffffff,size:.12,transparent:true,opacity:.8}));scene.add(flakes);

let active=false,dead=false,speed=0,lateral=0,velocityX=0,velocityZ=0,runCoins=0,distance=0,totalCoins=Number(localStorage.getItem('sled-coins')||0),jump=0,jumpV=0;
const GRAVITY=9.81,DRAG=.085,SNOW_FRICTION=.22,BRAKE_FORCE=8.5;
const upgrades=JSON.parse(localStorage.getItem('sled-upgrades')||'{"steer":0,"jump":0,"magnet":0,"shield":0}');
const upgradeDefs=[{id:'steer',name:'Управление',desc:'Тарелка быстрее реагирует на повороты',base:35,max:5},{id:'jump',name:'Пружинная подвеска',desc:'Выше и дольше прыжок',base:45,max:5},{id:'magnet',name:'Магнит снежинок',desc:'Собирает снежинки с большего расстояния',base:55,max:5},{id:'shield',name:'Защитный бампер',desc:'Один раз спасает от столкновения за заезд',base:90,max:1}];
let shieldReady=false;
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.code==='Space'){e.preventDefault();keys.space=true}});addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.code==='Space')keys.space=false});
const $=id=>document.getElementById(id);$('coins').textContent=totalCoins;
function start(){active=true;dead=false;shieldReady=upgrades.shield>0;speed=0;velocityX=0;velocityZ=0;lateral=0;runCoins=0;distance=0;jump=0;jumpV=0;player.position.set(0,roadY(START_Z),START_Z);for(let i=0;i<obstacles.length;i++){obstacles[i].position.z=-18-i*6.5;obstacles[i].position.x=[-4,0,4][Math.floor(Math.random()*3)];obstacles[i].position.y=roadY(obstacles[i].position.z)}for(let i=0;i<pickups.length;i++){pickups[i].position.z=-27-i*10;pickups[i].position.x=[-4,0,4][Math.floor(Math.random()*3)];pickups[i].position.y=roadY(pickups[i].position.z)+1.15} $('menu').classList.add('hidden');$('result').classList.add('hidden');$('hud').classList.remove('hidden')}
function finish(){active=false;dead=true;totalCoins+=runCoins;localStorage.setItem('sled-coins',totalCoins);$('coins').textContent=totalCoins;$('finalDistance').textContent=Math.floor(distance)+' м';$('finalCoins').textContent=runCoins;$('hud').classList.add('hidden');$('result').classList.remove('hidden')}
function renderShop(){
 $('shopCoins').textContent=totalCoins;
 $('upgradeList').innerHTML=upgradeDefs.map(u=>{
  const level=upgrades[u.id]||0,price=u.base*(level+1);
  const done=level>=u.max;
  return '<div class="upgrade-item"><div class="upgrade-info"><b>'+u.name+' · '+level+'/'+u.max+'</b><small>'+u.desc+'</small></div><button data-upgrade="'+u.id+'" '+(done||totalCoins<price?'disabled':'')+'>'+(done?'МАКС.':'❄ '+price)+'</button></div>';
 }).join('');
 document.querySelectorAll('[data-upgrade]').forEach(btn=>btn.onclick=()=>{
  const id=btn.dataset.upgrade,u=upgradeDefs.find(x=>x.id===id),level=upgrades[id]||0,price=u.base*(level+1);
  if(level>=u.max||totalCoins<price)return;
  totalCoins-=price;upgrades[id]=level+1;
  localStorage.setItem('sled-coins',totalCoins);localStorage.setItem('sled-upgrades',JSON.stringify(upgrades));
  $('coins').textContent=totalCoins;renderShop();
 });
}
$('play').onclick=start;$('again').onclick=start;$('home').onclick=()=>{$('result').classList.add('hidden');$('menu').classList.remove('hidden')};
$('shop').onclick=()=>{$('shopPanel').classList.remove('hidden');renderShop()};
$('closeShop').onclick=()=>$('shopPanel').classList.add('hidden');
$('daily').onclick=()=>{
 const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-'),claimed=localStorage.getItem('sled-daily');
 if(claimed===today){$('dailyMessage').textContent='Сегодня ты уже получил подарок. Возвращайся завтра!'}
 else{
  const yesterday=new Date(now);yesterday.setDate(now.getDate()-1);
  const prev=[yesterday.getFullYear(),String(yesterday.getMonth()+1).padStart(2,'0'),String(yesterday.getDate()).padStart(2,'0')].join('-');
  let streak=Number(localStorage.getItem('sled-streak')||0);streak=claimed===prev?streak+1:1;
  const reward=Math.min(150,50+(streak-1)*10);totalCoins+=reward;
  localStorage.setItem('sled-coins',totalCoins);localStorage.setItem('sled-daily',today);localStorage.setItem('sled-streak',streak);
  $('coins').textContent=totalCoins;$('dailyMessage').textContent='Тебе начислено '+reward+' снежинок! Серия входов: '+streak+' дн.';
 }
 $('dailyPanel').classList.remove('hidden');
};
$('closeDaily').onclick=()=>$('dailyPanel').classList.add('hidden');
const touch=(id,key)=>{const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true;el.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>keys[key]=false))};
touch('leftTouch','arrowleft');touch('rightTouch','arrowright');$('jumpTouch').addEventListener('pointerdown',e=>{e.preventDefault();keys.space=true});$('jumpTouch').addEventListener('pointerup',()=>keys.space=false);$('jumpTouch').addEventListener('pointercancel',()=>keys.space=false);

const trailCount=140,trailPositions=new Float32Array(trailCount*3);
for(let i=0;i<trailCount;i++){trailPositions[i*3]=0;trailPositions[i*3+1]=-.15;trailPositions[i*3+2]=4}
const trailGeo=new THREE.BufferGeometry();trailGeo.setAttribute('position',new THREE.BufferAttribute(trailPositions,3));
const trail=new THREE.Points(trailGeo,new THREE.PointsMaterial({color:0xe9fbff,size:.16,transparent:true,opacity:.0,depthWrite:false}));scene.add(trail);
const clock=new THREE.Clock();let elapsed=0,cameraShake=0;
function update(dt){
 elapsed+=dt;
 if(active){
  const steer=(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);
  const angle=Math.atan(SLOPE),gravityAccel=GRAVITY*Math.sin(angle),brake=!!(keys.s||keys.arrowdown),boost=!!(keys.w||keys.arrowup);
  let accel=gravityAccel-SNOW_FRICTION-DRAG*speed;if(brake)accel-=BRAKE_FORCE;if(boost)accel+=2.2;
  speed=Math.max(0,Math.min(32,speed+accel*dt));velocityZ=-speed;
  velocityX+=steer*(2.2+Math.min(speed,24)*.32)*(1+upgrades.steer*.12)*dt;
  velocityX*=Math.exp(-(brake?2.4:1.05)*dt);velocityX=THREE.MathUtils.clamp(velocityX,-Math.max(3,speed*.72),Math.max(3,speed*.72));
  player.position.x+=velocityX*dt;player.position.z+=velocityZ*dt;
  if(player.position.x<-5.2||player.position.x>5.2){player.position.x=THREE.MathUtils.clamp(player.position.x,-5.2,5.2);velocityX*=-.32}
  lateral=velocityX;player.position.y=roadY(player.position.z)+jump;
  player.rotation.x=THREE.MathUtils.damp(player.rotation.x,-angle+(jump>0?-.15:0),5,dt);
  player.rotation.z=THREE.MathUtils.damp(player.rotation.z,-steer*.16-velocityX*.035,4,dt);player.rotation.y=THREE.MathUtils.damp(player.rotation.y,-steer*.12,4,dt);
  if(keys.space&&jump<=0&&speed>2)jumpV=6.4+upgrades.jump*1.05;
  jumpV-=GRAVITY*dt;jump=Math.max(0,jump+jumpV*dt);if(jump===0)jumpV=0;
  body.rotation.z=Math.sin(elapsed*8)*.025;head.rotation.x=Math.sin(elapsed*5)*.035;
  wings[0].rotation.z=.35+Math.sin(elapsed*12)*.07;wings[1].rotation.z=-.35-Math.sin(elapsed*12)*.07;
  saucer.rotation.y=THREE.MathUtils.damp(saucer.rotation.y,velocityX*.045,3,dt);
  cameraShake=THREE.MathUtils.damp(cameraShake,Math.abs(steer)*.025,5,dt);distance+=speed*dt/3.6;
  for(const o of obstacles){
   if(o.position.z>player.position.z+9){o.position.z-=185+Math.random()*35;o.position.x=[-4,0,4][Math.floor(Math.random()*3)];o.position.y=roadY(o.position.z)}
   if(Math.abs(o.position.z-player.position.z)<1.1&&Math.abs(o.position.x-player.position.x)<1.2&&jump<.48){if(shieldReady){shieldReady=false;o.position.z=player.position.z-190;speed=Math.max(0,speed-4);cameraShake=.2}else{cameraShake=.3;finish();break}}
  }
  for(const p of pickups){p.rotation.y+=dt*2.5;if(p.position.z>player.position.z+8){p.position.z-=190+Math.random()*30;p.position.x=[-4,0,4][Math.floor(Math.random()*3)];p.position.y=roadY(p.position.z)+1.15}if(Math.abs(p.position.z-player.position.z)<1.2&&Math.abs(p.position.x-player.position.x)<1.1+upgrades.magnet*.55){runCoins++;p.position.z=player.position.z-200}}
  for(const b of cityBlocks)if(b.position.z>player.position.z+28){b.position.z-=220;b.position.y=roadY(b.position.z)}
  for(const p of props)if(p.position.z>player.position.z+24){p.position.z-=210;p.position.y=roadY(p.position.z)}
  for(const m of roadMarks)if(m.position.z>player.position.z+15){m.position.z-=220;m.position.y=roadY(m.position.z)+.025}
  $('distance').textContent=Math.floor(distance)+' м';$('runCoins').textContent=runCoins;
 }
 for(let i=0;i<count;i++){positions[i*3+1]-=dt*2.3;positions[i*3+2]+=active?speed*dt*.35:0;if(positions[i*3+1]<0){positions[i*3+1]=18;positions[i*3]=(Math.random()-.5)*42}if(positions[i*3+2]>15)positions[i*3+2]=-145}
 snowGeo.attributes.position.needsUpdate=true;
 const followZ=player.position.z+10;
 camera.position.x=THREE.MathUtils.damp(camera.position.x,player.position.x*.25,2,dt)+(Math.random()-.5)*cameraShake;
 camera.position.y=THREE.MathUtils.damp(camera.position.y,roadY(followZ)+7.5,3,dt)+jump*.15+(Math.random()-.5)*cameraShake;
 camera.position.z=THREE.MathUtils.damp(camera.position.z,followZ,3,dt);
 camera.lookAt(player.position.x*.25,roadY(player.position.z-12)+1.2,player.position.z-12);
 const drifting=active&&Math.abs(velocityX)>1.8&&speed>4;trail.material.opacity=drifting?.72:0;
 for(let i=0;i<trailCount;i++){const a=i*3;trailPositions[a]=player.position.x+(Math.random()-.5)*1.4;trailPositions[a+1]=roadY(player.position.z+2)+.08+Math.random()*.18;trailPositions[a+2]=player.position.z+1+Math.random()*2.4}
 trailGeo.attributes.position.needsUpdate=true;
}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);update(dt);renderer.render(scene,camera)}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
