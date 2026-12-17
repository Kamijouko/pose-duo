const colors=['#eb592c','#2778cc','#087e6a','#8650bc','#af3871','#997012','#167594','#6065b6'],ink='#202024',rad=Math.PI/180;
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,b)=>a.map(v=>v*b),
rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)],len=a=>Math.hypot(...a),angle=a=>Math.atan2(a[1],a[0]),dist=(a,b)=>len(sub(a,b)),mid=(a,b)=>mul(add(a,b),.5),norm=a=>((a+540)%360+360)%360-180;
const actorColor=i=>colors[i%colors.length];
// A character keeps its original facing and shoulder even if another slot is removed.
const sideOf=(a,i)=>a.side??(i===0?0:1);
const hasCane=(state,a)=>a.cane??state.cane;
function layerOrder(state){
 return state.layers??state.actors.map((_,i)=>i).filter(i=>i!==state.top).concat(state.top)
}
function stack(state,order){
 state.top=order[order.length-1];
 if(order.length>2)state.layers=order;
 else delete state.layers
}
// Painter order, back to front. Keep the two sleeves and their armbands together.
function defaultParts(a){
 const k=a.kind,parts=[];
 if(k===2||k===4)parts.push('tail');
 if(k===4&&a.view!==2)parts.push('pony');
 if(k===0)parts.push('staff');
 for(const j of [3-a.near,a.near]){
  parts.push('leg'+j);
  if(k===1)parts.push('pant'+j)
 }
 parts.push('arm2','arm1','body');
 if(k===4){
  parts.push('mantle');
  if(a.view===1)parts.push('j2');
 }
 parts.push('head');
 if(k===4){
  if(a.view===2)parts.push('pony');
  if(a.view!==1)parts.push('j2');
  parts.push('j1')
 }
 return parts
}
function partsFor(a){return a.parts?.[a.kind]??defaultParts(a)}
function putParts(a,list){
 a.near=list.indexOf('leg1')>list.indexOf('leg2')?1:2;
 (a.parts??={})[a.kind]=list
}
function resetParts(a){
 if(!a.parts)return;
 delete a.parts[a.kind];
 if(!Object.keys(a.parts).length)delete a.parts
}
function toggleLeg(a){
 if(!a.parts?.[a.kind]){a.near=3-a.near;return}
 putParts(a,partsFor(a).map(id=>/^(leg|pant)[12]$/.test(id)?id.slice(0,-1)+(3-Number(id.at(-1))):id))
}
function armsOver(a,front){
 const order=partsFor(a),arms=order.filter(k=>k.startsWith('arm'));
 const rest=order.filter(k=>!arms.includes(k));
 rest.splice(rest.indexOf('body')+Number(front),0,...arms);
 putParts(a,rest)
}
function importParts(a,parts){
 if(parts===undefined)return;
 if(!parts||typeof parts!=='object'||Array.isArray(parts))throw Error();
 for(const [k,order] of Object.entries(parts)){
  if(!/^[0-4]$/.test(k))throw Error();
  const allowed=defaultParts({...a,kind:+k});
  if(!Array.isArray(order)||order.length!==allowed.length||new Set(order).size!==order.length||!order.every(id=>allowed.includes(id)))throw Error();
  (a.parts??={})[k]=order.slice()
 }
}
const defaultSize=[1536,697];
function sizeOf(state){return state.canvas??defaultSize}
function validSize(v){return Array.isArray(v)&&v.length===2&&v.every(n=>Number.isInteger(n)&&n>=64&&n<=4096)}
function shiftPose(a,offset){
 for(const k in a.p)a.p[k]=add(a.p[k],offset)
}
function reframe(state,size){
 if(!validSize(size))throw Error();
 const offset=mul(sub(size,sizeOf(state)),.5);
 for(const a of state.actors)shiftPose(a,offset);
 if(size[0]===defaultSize[0]&&size[1]===defaultSize[1])delete state.canvas;
 else state.canvas=size.slice()
}
// Load a fresh copy on every reset. Legacy poses have no explicit cuff anchors.
function basePose(){return {
  "version": 1,
  "top": 0,
  "cane": true,
  "actors": [
    {
      "size": 100,
      "turn": 0,
      "tilt": 6,
      "flip": 1,
      "view": 1,
      "look": 1,
      "near": 1,
      "p": {
        "head": [436.9853971428848, 276.9023703351264],
        "neck": [420.9853971428848, 359.9023703351264],
        "hip": [512.9853971428847, 523.9023703351263],
        "s1": [450.9853971428848, 352.9023703351264],
        "e1": [546.7718087285057, 365.0159852409022],
        "w1": [659.7915463526604, 333.0779882919377],
        "t1": [723.7915463526604, 356.0779882919377],
        "s2": [391.9853971428848, 372.9023703351264],
        "e2": [339.9592931755725, 442.57685887738387],
        "w2": [403.78561853947895, 508.74897459740595],
        "t2": [439.78561853947895, 523.7489745974059],
        "k1": [634.4051919103156, 440.0845910562068],
        "a1": [617.2864186663917, 585.5955237426803],
        "f1": [654.2864186663917, 591.5955237426803],
        "k2": [591.761329024298, 580.4712708648657],
        "a2": [685.4030238679159, 628.9463342630061],
        "f2": [729.403023867916, 631.9463342630061],
        "c1": [326.30372991328994, 493.7244295461651],
        "c2": [432.300803599569, 650.5073396958609]
      }
    },
    {
      "size": 100,
      "turn": 0,
      "tilt": -15,
      "flip": 1,
      "view": 0,
      "look": 1,
      "near": 1,
      "p": {
        "head": [935.3245924741993, 137.50952937020455],
        "neck": [979.3245924741993, 213.50952937020452],
        "hip": [1131.197745763218, 332.68983624281907],
        "s1": [940.3245924741993, 234.50952937020455],
        "e1": [888.2752059632744, 290.20314174741065],
        "w1": [806.0518247771529, 329.027626857653],
        "t1": [744.1821127615291, 339.7015044561662],
        "s2": [1012.3245924741993, 201.50952937020455],
        "e2": [1095.6457588879139, 165.3187716103362],
        "w2": [1176.1423144157195, 191.91445817537374],
        "t2": [1217.1423144157193, 228.9144581753737],
        "k1": [1251.8327056627859, 361.7916503249401],
        "a1": [1287.6483637780925, 406.75134192155855],
        "f1": [1317.3657056078605, 422.80362049542543],
        "k2": [1226.853166064071, 403.6245693782734],
        "a2": [1301.8838533255278, 389.6190112344941],
        "f2": [1333.8838533255278, 369.6190112344941]
      }
    }
  ]
}}
function start(){
 const scene=basePose();scene.actors.forEach((a,i)=>a.kind=i);
 initHems(scene.actors[1]);
 return scene
}
function initHems(a){
 const s=a.size/100;
 for(const j of [1, 2]){
  if(a.p['h'+j]!==undefined)continue;
  const root=thighRoot(a,1,j),v=sub(a.p['k'+j],root);
  const length=Math.min(70*s,Math.max(26*s,len(v)*.51));
  a.p['h'+j]=add(root,rot([length,0],angle(v)))
 }
}
function originalPose(){return {version:1,top:0,cane:true,actors:[
{size:100,turn:0,tilt:6,flip:1,view:0,look:1,near:1,p:{head:[178,265],neck:[162,348],hip:[254,512],s1:[192,341],e1:[368,345],w1:[511,293],t1:[575,316],s2:[133,361],e2:[59,468],w2:[115,483],t2:[151,498],k1:[429,374],a1:[358,546],f1:[395,552],k2:[433,587],a2:[608,649],f2:[652,652],c1:[47,505],c2:[139,652]}},
{size:100,turn:0,tilt:-15,flip:1,view:0,look:1,near:1,p:{head:[955,135],neck:[999,211],hip:[1195,331],s1:[960,232],e1:[756,301],w1:[647,313],t1:[592,317],s2:[1032,199],e2:[1163,143],w2:[1270,167],t2:[1311,204],k1:[1324,339],a1:[1401,439],f1:[1438,458],k2:[1305,388],a2:[1462,377],f2:[1494,357]}}
]}}
const labels={root:'Root · 整体',body:'人物本体',head:'头部',neck:'颈部',hip:'腰部',s1:'伸出侧 · 肩',e1:'伸出侧 · 肘',w1:'伸出侧 · 腕',t1:'伸出侧 · 指尖',s2:'另一侧 · 肩',e2:'另一侧 · 肘',w2:'另一侧 · 腕',t2:'另一侧 · 指尖',h1:'腿一 · 裤脚',k1:'腿一 · 膝',a1:'腿一 · 踝',f1:'腿一 · 脚尖',h2:'腿二 · 裤脚',k2:'腿二 · 膝',a2:'腿二 · 踝',f2:'腿二 · 脚尖',c1:'杖柄',c2:'杖尖'};
function path(d,fill='none',w=4,stroke=ink){return '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'}
function circ(p,r,fill,stroke='none',w=0){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'}
function group(p,a,sx,sy,inner,hit=''){return '<g transform="translate('+p+') rotate('+a+') scale('+sx+' '+sy+')" '+(hit?'data-hit="'+hit+'"':'')+'>'+inner+'</g>'}
function thighRoot(a,i,j){
 const v=sub(a.p.hip,a.p.neck),offset=(j===1?1:-1)*a.flip*(sideOf(a,i)?18:14)*a.size/100;
 return add(a.p.hip,rot([offset,0],angle(v)-Math.PI/2))
}
// Keep the textured coat until its local shape changes. Moving the entire
// character, a hand or a foot never requires retessellating its coat.
const coatCache=[];
function getCoat(a,i,u,d,s){
 const p=a.p,id=['robeA','robeB','robeC','robeD','robeE'][a.kind],src=sprites[id],sx=[.35,.344,.35,.34,.28][a.kind]*s*a.flip,sy=Math.max(.001,d/([570,589,554,577,544][a.kind]));
 const shoulder=[p.s1,p.s2].map(q=>{
   const v=rot(sub(q,p.neck),-u);
   return [v[0]/sx,v[1]/sy]
 }).sort((l,r)=>l[0]-r[0]);
 const cache=(coatCache[i]??={}),key=id+shoulder.flat().map(x=>Math.round(x*100)).join('/');
 if(cache.key===key)return {texture:cache.texture,sx,sy};
 const at=[82,99,60,99,107][a.kind],top=[35,47,84,62,34][a.kind];
 const delta=shoulder.map(([x,y],j)=>{
   const sign=j?1:-1;
   return [(Math.max(at*.35,x*sign)-at)*sign,Math.min(365,y-top)]
 });
 // Keep the tie anchored while the outer blue fabric follows the sleeve.
 const xx=a.kind===2?[-src.x,-at,-32,0,32,at,src.w-src.x]:[-src.x,-at,0,at,src.w-src.x];
 const yy=[-src.y,top,126,280,480];
 const target=([x,y])=>{
   if(!x)return [x,y];
   const [dx,dy]=delta[x<0?0:1];
   const inner=Math.abs(x)<at;
   const weight=inner?(dx*x<0?Math.abs(x)/at:.07):1;
   const f=weight*(y<=top?1:y>=480?0:(480-y)/(480-top));
   return [x+dx*f,y+dy*f]
 };
 const left=Math.ceil(src.x+Math.max(0,-delta[0][0]))+2,right=Math.ceil(src.w-src.x+Math.max(0,delta[1][0]))+2;
 const above=Math.ceil(src.y+Math.max(0,-delta[0][1],-delta[1][1]))+2,below=src.h-src.y+2;
 const resolution=Math.min(1,1400/(left+right),1400/(above+below));
 const w=Math.ceil((left+right)*resolution),h=Math.ceil((above+below)*resolution);
 const c=cache.canvas??=canvasOf(w,h);
 if(c.width<w||c.height<h){c.width=Math.ceil(w/128)*128;c.height=Math.ceil(h/128)*128}
 const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
 g.scale(resolution,resolution);g.translate(left,above);
 function patch(A,B,C){
   const P=target(A),Q=target(B),R=target(C);
   const [dx,dy]=mul(sub(Q,P),1/(B[0]-A[0])),[ex,ey]=mul(sub(R,P),1/(C[1]-A[1]));
   const center=mul(add(add(A,B),C),1/3);
   g.save();g.transform(dx,dy,ex,ey,P[0]-A[0]*dx-A[1]*ex,P[1]-A[0]*dy-A[1]*ey);
   g.beginPath();
   for(const q of [A,B,C])g.lineTo(...add(q,mul(sub(q,center),.042)));
   g.closePath();g.clip();
   const x=Math.max(0,Math.min(A[0],B[0])+src.x-6),y=Math.max(0,Math.min(A[1],C[1])+src.y-6);
   const tw=Math.min(src.w-x,Math.abs(A[0]-B[0])+12),th=Math.min(src.h-y,Math.abs(C[1]-A[1])+12);
   g.drawImage(src.image,x,y,tw,th,x-src.x,y-src.y,tw,th);g.restore()
 }
 for(let j=1;j<yy.length;j++)for(let col=1;col<xx.length;col++){
   const l=xx[col-1],r=xx[col],t=yy[j-1],b=yy[j],out=r<=0?l:r,inn=r<=0?r:l;
   patch([out,t],[inn,t],[out,b]);patch([inn,b],[out,b],[inn,t])
 }
 const h0=src.h-src.y-478;
 g.drawImage(src.image,0,src.y+478,src.w,h0,-src.x,478,src.w,h0);
 cache.key=key;cache.texture={image:c,x:left,y:above,w,h,resolution};
 return {texture:cache.texture,sx,sy}
}
function paintActor(ctx,state,i,hits){
 const a=state.actors[i],p=a.p,s=a.size/100,flip=a.flip,axis=sub(p.hip,p.neck),d=len(axis),u=angle(axis)-Math.PI/2;
 function piece(sprite,pos,r,sx,sy,hit,extra=0){
   const t=typeof sprite==='string'?sprites[sprite]:sprite;
   if(!sx||!sy)return;
   ctx.save();ctx.translate(...pos);ctx.rotate(r);ctx.scale(sx,sy);if(extra)ctx.rotate(extra);
   if(t.resolution){ctx.scale(1/t.resolution,1/t.resolution);ctx.drawImage(t.image,0,0,t.w,t.h,-t.x,-t.y,t.w,t.h)}
   else ctx.drawImage(t.image,-t.x,-t.y);
   ctx.restore();
   if(hits&&hit)hits.push({i,hit,pos,r,sx,sy,t,extra})
 }
 function bone(from,to,w,id='arm',hit='body'){
   const v=sub(to,from),width=w*s;
   piece(id,from,angle(v)-Math.PI/2,width/8.5,len(v)/sprites[id].h,hit);
   ctx.fillStyle='#151518';
   for(const pt of [from,to]){ctx.beginPath();ctx.arc(pt[0],pt[1],width*.44,0,Math.PI*2);ctx.fill()}
 }
 function limb(j,arm){
   const root=arm?p['s'+j]:thighRoot(a,i,j),elbow=p[(arm?'e':'k')+j],wrist=p[(arm?'w':'a')+j],tip=p[(arm?'t':'f')+j];
   const v=sub(tip,wrist),r=len(v),theta=angle(v),side=v[0]>0?1:-1;
   // Always draw the complete thigh. The trouser texture only masks the part it covers.
   if(arm&&a.kind===2){
     const axis=angle(sub(wrist,elbow)),cap=add(wrist,rot([-10*s,0],axis));
     paintSleeve(ctx,root,elbow,cap,s,piece,j);
     const dx=j===1?309:254,dy=j===1?-24:-15;
     piece(j===1?'mintpoint':'mintrelax',wrist,theta,r/Math.hypot(dx,dy),side*s*.18,'body',-Math.atan2(dy,dx));
     piece('cuff',wrist,axis-2.25,1.13*s,s,'body');return
   }
   bone(root,elbow,arm?7:8,arm?'arm':'shin');
   bone(elbow,wrist,arm?7:8,arm?'shin':'arm');
   if(arm){
     const dx=j===1?309:254,dy=j===1?-24:-15;
     piece(j===1?'point':'relax',wrist,theta,r/Math.hypot(dx,dy),side*s*(j===1?.19:.16),'body',-Math.atan2(dy,dx))
   }else{
     if(a.kind===4){
       const tibia=sub(wrist,elbow);
       piece('guard',elbow,angle(tibia)-Math.PI/2,flip*s*.69,len(tibia)/118,'body')
     }
     piece('shoe'+j,wrist,theta,(j===1?-1:1)*r/(j===1?206:205),s*.175,'body');
   }
 }
 for(const part of partsFor(a)){
  switch(part){
   case 'tail':paintTail(ctx,p,s,piece,a.kind===4);break;
   case 'pony':case 'j1':case 'j2':case 'mantle':paintAccessory(a,i,part,piece);break;
   case 'staff':
    if(hasCane(state,a)){
     bone(p.c1,p.c2,8,'staffInk','staff');ctx.save();ctx.translate(...p.c1);ctx.rotate(angle(sub(p.c2,p.c1))-Math.PI/2);ctx.scale(s,s);
     ctx.lineWidth=7;ctx.lineCap='round';ctx.strokeStyle='#171719';ctx.stroke(new Path2D('M-16 9 Q-21 -12 -1 -12 Q16 -13 15 5 M0 -10 L0 3'));ctx.restore()
    }
    break;
   case 'leg1':case 'leg2':limb(+part.at(-1),false);break;
   case 'arm1':case 'arm2':limb(+part.at(-1),true);break;
   case 'pant1':case 'pant2':{
    const j=+part.at(-1),root=thighRoot(a,i,j),v=sub(p['h'+j],root);
    piece(part,root,angle(v)-Math.PI/2,flip*s*.215,len(v)/270,'body');break
   }
   case 'body':{
    bone(p.head,p.neck,13);
    const coat=getCoat(a,i,u,d,s);
    piece(coat.texture,p.neck,u,coat.sx,coat.sy,'body');break
   }
   case 'head':{
    const k=a.kind*3+a.view,ratio=[.99,1,1,1.045,1.06,1.06,.81,.81,.81,.89,.91,.89,fifthScale,fifthScale,fifthScale][k]*s;
    piece('head'+k,p.head,a.tilt*rad,ratio*headSign(a,i),ratio,'head');break
   }
  }
 }
}
function paintArt(ctx,state,hits){
 coatCache.length=state.actors.length;
 for(const i of layerOrder(state))paintActor(ctx,state,i,hits)
}
function pickArt(hits,q){
 for(let j=hits.length-1;j>=0;j--){
   const {i,hit,t,pos,r,sx,sy,extra}=hits[j],v=rot(sub(q,pos),-r),scale=t.resolution||1;
   const local=rot([v[0]/sx,v[1]/sy],-extra);
   const x=(local[0]+t.x)*scale,y=(local[1]+t.y)*scale;
   if(x<0||x>=t.w||y<0||y>=t.h)continue;
   if((t.resolution||fifthKeys.includes(hit)||hit==='head')&&!t.image.getContext('2d').getImageData(Math.floor(x),Math.floor(y),1,1).data[3])continue;
   return [i,hit]
 }
 return null
}
