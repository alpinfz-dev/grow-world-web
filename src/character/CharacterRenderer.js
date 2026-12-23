/**
 * GROW WORLD — original pixel avatar renderer.
 * Physics hitbox remains 22x30; visual art is anchored to its ground line.
 */
export const SKIN_COLORS = ['#957262','#f5c4a1','#e0a378','#6b4735','#fae4d2','#7be36f','#9be2ff','#ffd447'];
export const HAIR_STYLES = [
  {name:'Classic Bald',color:null},{name:'Messy Brown',color:'#5c3820'},
  {name:'Spiky Cyan',color:'#25c4eb'},{name:'Flame Red',color:'#e03b28'},
  {name:'Long Blonde',color:'#f2cb52'},{name:'Dark Anime',color:'#1f2229'}
];
export const WEARABLE_PALETTE = {
  angel_wings:{c1:'#fff',c2:'#c4ecff'},devil_wings:{c1:'#6b1426',c2:'#d9264a'},
  fairy_wings:{c1:'#d46bff',c2:'#ffe6ff'},golden_wings:{c1:'#ffd233',c2:'#fff5a3'},
  crown:{c1:'#ffd233',c2:'#ff4040'},halo:{c1:'#ffe047',c2:'#fff8b8'},
  wizard_hat:{c1:'#3c248c',c2:'#ffd233'},cyber_visor:{c1:'#111b2b',c2:'#26f0ff'},
  ninja_mask:{c1:'#1f2329',c2:'#4d5461'},flame_cape:{c1:'#d93014',c2:'#ffb82b'},
  diamond_armor:{c1:'#25b8e8',c2:'#c4f8ff'},pickaxe:{c1:'#52b5e8',c2:'#a8eaff'},
  emerald_staff:{c1:'#18a852',c2:'#8affb8'},royal_sword:{c1:'#ffd233',c2:'#e6f7ff'},
  air_shoes:{c1:'#e63232',c2:'#fff'}
};
export function createCharacterState(overrides={}) {
  return {name:'Player',x:0,y:0,vx:0,vy:0,w:22,h:30,dir:1,skin:0,hair:0,
    isOwner:false,onGround:true,jumpsLeft:1,punchTimer:0,walkPhase:0,blinkTimer:0,
    invuln:0,speech:'',speechTimer:0,wings:null,cape:null,hat:null,face:null,
    body:null,hand:null,feet:null,...overrides};
}
export function updateCharacterAnimation(entity,dt,moving=false) {
  if(!entity||!Number.isFinite(dt)) return;
  for(const key of ['punchTimer','invuln','speechTimer']) if(entity[key]>0) entity[key]=Math.max(0,entity[key]-dt);
  entity.blinkTimer=((entity.blinkTimer||0)+dt)%4.2;
  if(moving&&entity.onGround!==false) entity.walkPhase=(entity.walkPhase||0)+dt*11;
  else if(entity.onGround) entity.walkPhase=0;
}
function shade(hex,delta) {
  const safe=/^#[0-9a-f]{6}$/i.test(hex||'')?hex:'#957262',n=parseInt(safe.slice(1),16);
  const c=v=>Math.max(0,Math.min(255,Math.round(v)));
  return `rgb(${c((n>>16&255)+delta)},${c((n>>8&255)+delta)},${c((n&255)+delta)})`;
}
function colors(id,items) { return (items&&items[id])||WEARABLE_PALETTE[id]||{c1:'#52b5e8',c2:'#a8eaff'}; }
function drawTexture(ctx,id,assets,cx,cy,h,flip=false) {
  const item=assets&&assets[id],img=item&&(item.canvas||item.image);
  if(!img||!item.width||!item.height) return;
  const scale=Math.max(.1,Math.min(4,Number(item.scale)||1)),hh=h*scale,ww=hh*item.width/item.height;
  ctx.save(); if(flip) ctx.scale(-1,1);
  ctx.drawImage(img,cx-ww/2+(Number(item.offsetX)||0),cy-hh/2+(Number(item.offsetY)||0),ww,hh);
  ctx.restore();
}
/** Draws at world hitbox top-left. The feet land exactly at y+30. */
export function drawAvatar(ctx,x,y,o={},items={},assets={}) {
  if(!ctx) return;
  const a=o||{},skin=SKIN_COLORS[a.skin]||SKIN_COLORS[0],out=shade(skin,-26),shadow=shade(skin,-34),hi=shade(skin,16),lid=shade(skin,21),mouth=shade(skin,-66);
  const t=(typeof performance!=='undefined'?performance.now():Date.now())/1000;
  const moving=!!a.isMoving,air=!!a.isJumping||!!a.isFalling,phase=a.walkPhase||0;
  const stride=air?1:(moving?Math.round(Math.sin(phase)*2):0),bob=(!air&&moving&&Math.abs(Math.sin(phase))>.72)?-1:0;
  const dir=a.dir===-1?-1:1;
  ctx.save(); ctx.translate(Math.round(x+11),Math.round(y+15)); ctx.imageSmoothingEnabled=false;
  // Rear RTTEX accessories.
  const wing=colors(a.wings,items),fl=Math.round(Math.sin(t*9)*3);
  if(a.wings){drawTexture(ctx,a.wings,assets,0,-3+fl,18);if(!assets?.[a.wings]){ctx.fillStyle=out;ctx.fillRect(-24,-10+bob+fl,14,15);ctx.fillRect(10,-10+bob+fl,14,15);ctx.fillStyle=wing.c1;ctx.fillRect(-23,-9+bob+fl,12,13);ctx.fillRect(11,-9+bob+fl,12,13);ctx.fillStyle=wing.c2;ctx.fillRect(-21,-6+bob+fl,8,7);ctx.fillRect(13,-6+bob+fl,8,7);}}
  if(a.cape){drawTexture(ctx,a.cape,assets,-7,5+bob,23);if(!assets?.[a.cape]){const c=colors(a.cape,items);ctx.fillStyle=out;ctx.fillRect(-13,-3+bob,10,18);ctx.fillStyle=c.c1;ctx.fillRect(-12,-2+bob,8,16);}}
  ctx.scale(dir,1);
  // Legs and feet.
  const leg=(lx,dy)=>{const ly=7+dy;ctx.fillStyle=out;ctx.fillRect(lx,ly,6,5);ctx.fillStyle=skin;ctx.fillRect(lx+1,ly,4,5);ctx.fillStyle=shadow;ctx.fillRect(lx+4,ly+1,1,3);
    if(a.feet==='air_shoes'){ctx.fillStyle='#121212';ctx.fillRect(lx,ly+5,9,3);ctx.fillStyle='#e63232';ctx.fillRect(lx+1,ly+6,7,1);ctx.fillStyle='#fff';ctx.fillRect(lx+1,ly+7,7,1);}
    else{ctx.fillStyle=out;ctx.fillRect(lx,ly+5,7,1);ctx.fillRect(lx,ly+6,9,2);ctx.fillStyle=skin;ctx.fillRect(lx+1,ly+5,5,1);ctx.fillRect(lx+1,ly+6,7,1);ctx.fillStyle=shadow;ctx.fillRect(lx+1,ly+7,2,1);}
    drawTexture(ctx,a.feet,assets,lx+4,ly+6,5);
  };
  leg(-8-stride,air?-1:0);leg(2+stride,0);
  // Back arm.
  const by=bob+(air?-1:0),bx=-11+(moving?Math.round(stride*.5):0);
  ctx.fillStyle=out;ctx.fillRect(bx+1,-3+by,4,2);ctx.fillRect(bx,-2+by,5,8);
  ctx.fillStyle=skin;ctx.fillRect(bx+1,-2+by,3,8);ctx.fillStyle=shadow;ctx.fillRect(bx+4,-1+by,1,6);
  ctx.fillStyle=out;ctx.fillRect(bx-1,5+by,6,4);ctx.fillStyle=skin;ctx.fillRect(bx,6+by,4,2);ctx.fillStyle=hi;ctx.fillRect(bx,5+by,3,1);
  // Neck and torso.
  ctx.fillStyle=shadow;ctx.fillRect(-7,-5+bob,14,2);ctx.fillStyle=out;ctx.fillRect(-7,-4+bob,14,12);
  ctx.fillStyle=skin;ctx.fillRect(-6,-4+bob,12,11);
  ctx.fillStyle='#b2856e';ctx.fillRect(-5,-5+bob,2,5);ctx.fillRect(3,-5+bob,2,5);
  ctx.fillStyle='#c79a82';ctx.fillRect(-5,-4+bob,1,4);ctx.fillRect(3,-4+bob,1,4);
  ctx.fillStyle='#b2856e';ctx.fillRect(-6,-1+bob,12,6);ctx.fillStyle='#c79a82';ctx.fillRect(-5,bob,10,4);
  ctx.fillStyle='#b2856e';ctx.fillRect(-7,4+bob,14,2);ctx.fillRect(-7,5+bob,6,3);ctx.fillRect(1,5+bob,6,3);
  ctx.fillStyle='#c79a82';ctx.fillRect(-6,5+bob,4,2);ctx.fillRect(2,5+bob,4,2);
  if(a.body==='diamond_armor'){const c=colors(a.body,items);ctx.fillStyle='#0d3b54';ctx.fillRect(-7,-3+bob,14,10);ctx.fillStyle=c.c1;ctx.fillRect(-6,-2+bob,12,8);ctx.fillStyle=c.c2;ctx.fillRect(-5,-1+bob,5,2);}
  drawTexture(ctx,a.body,assets,0,2+bob,15);
  // Front arm and hand.
  const fx=6+(moving?Math.round(stride*.5):0);
  if((a.punchTimer||0)>0){ctx.fillStyle=out;ctx.fillRect(5,-1+bob,13,6);ctx.fillStyle=skin;ctx.fillRect(5,bob,11,4);ctx.fillStyle=out;ctx.fillRect(15,-2+bob,7,8);ctx.fillStyle=skin;ctx.fillRect(16,-1+bob,5,6);ctx.fillStyle=hi;ctx.fillRect(16,-1+bob,4,1);}
  else{ctx.fillStyle=out;ctx.fillRect(fx,-3+by,4,2);ctx.fillRect(fx,-2+by,5,8);ctx.fillStyle=skin;ctx.fillRect(fx+1,-2+by,3,8);ctx.fillStyle=shadow;ctx.fillRect(fx,-1+by,1,6);ctx.fillStyle=out;ctx.fillRect(fx,5+by,6,4);ctx.fillStyle=skin;ctx.fillRect(fx+1,6+by,4,2);ctx.fillStyle=hi;ctx.fillRect(fx+2,5+by,3,1);}
  if(a.hand){drawTexture(ctx,a.hand,assets,(a.punchTimer>0?19:fx+5),-2+by,17);if(!assets?.[a.hand]){const c=colors(a.hand,items);ctx.fillStyle='#121212';ctx.fillRect(fx+2,-9+by,6,15);ctx.fillStyle=c.c1;ctx.fillRect(fx+3,-8+by,4,13);}}
  if((a.punchTimer||0)>0){ctx.strokeStyle='rgba(255,255,255,.92)';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(17,2+bob,13,-1.2,1.2);ctx.stroke();}
  // Head, facial details.
  ctx.fillStyle=out;ctx.fillRect(-10,-22+bob,20,17);ctx.fillRect(-11,-21+bob,22,15);
  ctx.fillStyle=skin;ctx.fillRect(-10,-21+bob,20,15);ctx.fillStyle=hi;
  ctx.fillRect(-9,-21+bob,4,1);ctx.fillRect(2,-21+bob,4,1);ctx.fillRect(7,-20+bob,2,1);ctx.fillRect(-9,-14+bob,1,2);
  ctx.fillStyle=out;ctx.fillRect(-7,-20+bob,5,1);ctx.fillRect(0,-20+bob,4,1);ctx.fillRect(-9,-15+bob,1,3);ctx.fillRect(-8,-12+bob,1,1);
  ctx.fillStyle=out;ctx.fillRect(-3,-18+bob,6,1);ctx.fillRect(4,-18+bob,6,1);ctx.fillStyle=lid;ctx.fillRect(-3,-17+bob,6,2);ctx.fillRect(4,-17+bob,7,2);
  if(a.blink){ctx.fillStyle=lid;ctx.fillRect(-3,-15+bob,6,3);ctx.fillRect(4,-15+bob,7,3);ctx.fillStyle=mouth;ctx.fillRect(-3,-13+bob,6,1);ctx.fillRect(4,-13+bob,7,1);}
  else{ctx.fillStyle='#f2f2f2';ctx.fillRect(-3,-15+bob,6,3);ctx.fillRect(4,-15+bob,7,3);ctx.fillStyle='#050505';ctx.fillRect(0,-15+bob,2,2);ctx.fillRect(7,-15+bob,2,2);}
  ctx.fillStyle=hi;ctx.fillRect(3,-15+bob,1,4);ctx.fillRect(4,-11+bob,1,1);ctx.fillStyle=shadow;ctx.fillRect(1,-10+bob,5,1);
  ctx.fillStyle=mouth;if(a.punchTimer>0)ctx.fillRect(0,-8+bob,5,2);else{ctx.fillRect(0,-7+bob,6,1);ctx.fillRect(-1,-8+bob,1,1);}
  // Hair.
  const hair=HAIR_STYLES[a.hair]?.color;if(hair){ctx.fillStyle='#121212';ctx.fillRect(-11,-24+bob,22,6);ctx.fillStyle=hair;ctx.fillRect(-10,-23+bob,20,4);ctx.fillRect(-10,-19+bob,4,5);ctx.fillStyle='rgba(255,255,255,.24)';ctx.fillRect(-7,-22+bob,10,1);}
  // Face wear and headwear.
  if(a.face==='cyber_visor'){ctx.fillStyle='#121212';ctx.fillRect(-4,-16+bob,16,6);ctx.fillStyle='#26f0ff';ctx.fillRect(-3,-15+bob,14,4);}
  if(a.face==='ninja_mask'){ctx.fillStyle='#1f2329';ctx.fillRect(-10,-10+bob,20,6);}
  if(a.hat==='crown'){ctx.fillStyle='#121212';ctx.fillRect(-9,-28+bob,18,7);ctx.fillStyle='#ffd233';ctx.fillRect(-8,-27+bob,16,5);ctx.fillRect(-8,-30+bob,3,3);ctx.fillRect(-1,-31+bob,3,4);ctx.fillRect(5,-30+bob,3,3);ctx.fillStyle='#ff4040';ctx.fillRect(-1,-25+bob,2,2);}
  else if(a.hat==='halo'){ctx.strokeStyle='#ffe047';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,-27+bob,9,3,0,0,Math.PI*2);ctx.stroke();}
  else if(a.hat==='wizard_hat'){ctx.fillStyle='#121212';ctx.fillRect(-11,-24+bob,22,4);ctx.fillRect(-7,-32+bob,14,9);ctx.fillStyle='#3c248c';ctx.fillRect(-10,-23+bob,20,2);ctx.fillRect(-6,-31+bob,12,8);ctx.fillStyle='#ffe059';ctx.fillRect(-2,-28+bob,3,3);}
  drawTexture(ctx,a.hat,assets,0,-27+bob,13);
  ctx.restore();
  // Labels remain unflipped and outside the avatar transform.
  ctx.save();ctx.font='bold 11px Trebuchet MS,sans-serif';ctx.textAlign='center';
  if(a.name){ctx.fillStyle='#091826';ctx.fillText(a.name,Math.round(x+12),Math.round(y-15));ctx.fillStyle=a.isOwner?'#ffe55a':'#fff';ctx.fillText(a.name,Math.round(x+11),Math.round(y-16));}
  if(a.speech){const tw=Math.min(185,ctx.measureText(a.speech).width+14),bx=Math.round(x+11-tw/2),by2=Math.round(y-49);ctx.fillStyle='rgba(255,255,255,.96)';ctx.strokeStyle='#0b2944';ctx.lineWidth=2;ctx.fillRect(bx,by2,tw,19);ctx.strokeRect(bx,by2,tw,19);ctx.fillRect(Math.round(x+9),by2+18,4,4);ctx.fillStyle='#0b243a';ctx.fillText(a.speech,Math.round(x+11),by2+13);}
  ctx.restore();
}
