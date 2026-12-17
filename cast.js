// Original turnaround artwork. These contours follow the outer ink only.
const cast=['白发双角','黑发黄领','薄荷龙尾','黑发短裙','金发蓝角'];
const moreHeads=[
[54,139,289,285,'M61 321 Q80 308 106 307 L126 267 L127 232 L141 246 Q133 195 163 192 Q197 189 188 145 Q214 194 166 207 L160 233 L177 222 L184 229 L211 220 L233 226 L240 213 Q250 195 274 205 Q302 205 281 164 Q308 173 299 205 Q288 231 261 220 L247 234 Q294 252 299 314 L336 326 L309 340 Q335 369 308 386 Q276 401 262 376 L238 405 L242 364 Q189 393 134 349 L135 371 L129 378 L135 416 L116 382 Q80 397 68 371 Q63 350 84 332Z',197,281],
[379,150,205,300,'M386 320 Q407 311 405 284 L391 301 Q392 256 427 240 L430 228 L451 218 L454 229 L466 227 L476 207 Q485 193 498 198 Q531 207 512 158 Q544 179 527 208 Q517 221 492 217 L485 230 Q554 236 573 306 Q580 339 562 361 Q558 396 515 394 L494 373 L466 375 L417 442 Q438 417 441 372 Q397 361 386 320Z',479,278],
[619,151,273,252,'M629 322 Q654 309 671 309 Q674 273 697 257 L701 241 Q663 252 664 222 Q664 213 681 201 Q697 174 655 188 Q685 159 696 195 Q699 210 682 216 Q672 233 693 228 Q707 222 723 237 L754 228 L758 235 L763 228 Q781 226 803 242 Q817 222 802 214 Q765 207 805 157 Q782 196 810 203 Q841 211 821 253 L829 248 L826 268 Q839 284 842 308 Q862 309 882 321 L856 334 Q876 354 863 374 Q838 404 804 382 L771 390 L757 380 L753 390 L704 383 Q668 406 645 374 Q637 355 652 335Z',757,293],
[955,185,255,196,'M964 342 Q951 309 994 246 Q1047 181 1101 193 Q1183 209 1200 304 Q1204 326 1194 343 L1190 329 Q1187 352 1157 359 L1160 347 L1131 365 Q1070 390 1017 352 L1019 362 L993 349 L998 357 L976 329Z',1083,282],
[1234,187,214,191,'M1242 320 L1244 275 Q1265 193 1344 194 Q1415 197 1434 277 Q1451 323 1430 347 L1426 329 Q1415 354 1386 364 L1392 345 L1360 369 L1360 364 L1337 373 L1345 339 L1325 373 Q1263 372 1242 320Z',1341,279],
[1473,186,237,195,'M1485 347 Q1468 292 1516 230 Q1553 191 1580 194 Q1633 188 1673 234 Q1712 291 1695 345 L1687 329 Q1681 355 1652 365 L1659 344 L1621 370 L1619 365 L1599 375 L1590 359 L1585 372 L1552 368 L1548 356 L1549 364 L1520 343 L1523 360 L1494 329Z',1589,281]
];
async function buildCast(){
 const sheet=new Image();sheet.src='duo34.png';await sheet.decode();
 moreHeads.forEach((h,j)=>originalHead(sheet,h,j+6));
 function cut(id,path,cx,cy,x,y,w,h,sx=1,sy=1){
  const c=canvasOf(w,h),g=c.getContext('2d');g.translate(x,y);g.scale(sx,sy);g.translate(-cx,-cy);
  g.clip(new Path2D(path));g.drawImage(sheet,0,0);register(id,c,x,y)
 }
 // Only the collar, tie and blue tunic belong in the shoulder warp.
 // The three-pixel ink border follows the seam, not the outside of the arm.
 cut('robeC','M183 377 L209 377 L209 382 L218 382 L235 402 L221 412 L216 409 Q220 434 228 457 L239 498 L255 551 L266 584 L256 581 L251 588 L241 568 L233 594 L202 583 L188 591 L182 565 L158 594 L153 582 L144 590 L138 575 L117 585 Q136 546 149 501 L161 455 L174 410 L170 412 L156 404 L161 392 L173 381 L183 383Z',195,380,212,36,424,686,2.52,2.75);
 // Sample the two ink bands separately. The top edge that was covered by
 // the collar gets an ink underlay so raising a sleeve never exposes paper.
 function shoulderBand(id,cx,cy,angle){
  const c=canvasOf(100,68),g=c.getContext('2d');
  g.translate(50,34);g.scale(2,2);
  const shape=new Path2D('M-19 -11 Q-14 -12 -6 -11 L9 -11.7 L18 -11 L20 3 L21.4 10.5 Q11 12.2 2 11.5 L-8 12 L-18 11 L-21 11.4 L-20 4Z');
  g.fillStyle='#100f10';g.fill(shape);g.clip(shape);
  g.rotate(-angle);g.drawImage(sheet,-cx,-cy);
  const pix=g.getImageData(0,0,c.width,c.height),data=pix.data;
  for(let i=0;i<data.length;i+=4){
   if(data[i+3]&&Math.max(data[i],data[i+1],data[i+2])>36){
    data[i]=14;data[i+1]=13;data[i+2]=14
   }
  }
  g.putImageData(pix,0,0);register(id,c,50,34)
 }
 shoulderBand('band1',233,420,-.49);
 shoulderBand('band2',157,419,.46);
 cut('robeD','M1034 397 L1066 373 L1107 370 L1119 366 L1147 376 L1151 405 L1133 414 L1125 416 L1168 611 Q1096 648 1001 614 L1045 407Z',1084,374,218,35,436,694,2.58,2.31);
 // Wrist, spike and ring are independent so the ring stays round when stretched.
 cut('cuff','M46 515 L56 505 L92 534 L82 545Z',64,530,38,26,76,53,1,1);
 cut('ring','M293 609 Q300 597 321 602 L319 609 Q307 605 306 612 Q310 620 326 621 Q338 623 331 612 L332 606 Q352 616 343 629 Q327 641 300 627 Q290 619 293 609Z',320,617,32,21,64,44);
 cut('spike','M315 619 Q324 583 344 569 Q333 583 329 622Z',322,619,12,54,40,60);
 // Use the watercolour sleeve of the approved pose as a continuous strip.
 const cloth=canvasOf(120,288),g=cloth.getContext('2d');
 for(let y=0;y<288;y++){
   const t=y/288, x=148-66*t, v=432+82*t, w=12+13*t;
   g.setTransform(1,0,0,1,0,y);g.save();g.beginPath();g.rect(0,0,120,1);g.clip();
   g.translate(60,0);g.scale(60/w,2);g.rotate(-.68);g.drawImage(sheet,-x,-v);g.restore()
 }
 register('fabric',cloth);
 for(const id of ['point','relax']){
  const t=sprites[id],c=canvasOf(t.w,t.h),g=c.getContext('2d');
  g.drawImage(t.image,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='#28635e';g.fillRect(0,0,t.w,t.h);
  g.globalCompositeOperation='destination-over';g.filter='brightness(0)';
  for(const p of [[4,0],[-4,0],[0,4],[0,-4]])g.drawImage(t.image,...p);
  register('mint'+id,c,t.x,t.y)
 }
}
const tailKeys=['q1','q2','q3','q4','q5','q6'];
tailKeys.forEach((k,i)=>labels[k]=['尾巴 · 第一节','尾巴 · 第二节','尾巴 · 第三节','尾巴 · 第四节','尾巴 · 绿环','尾巴 · 尾尖'][i]);
function initTail(a,i){
 const nodes=sideOf(a,i)?[[10,83],[62,150],[143,177],[227,161],[277,94],[291,38]]:[[-43,61],[-112,89],[-184,66],[-222,14],[-233,-52],[-219,-105]];
 nodes.forEach(([x,y],j)=>a.p[tailKeys[j]]=add(a.p.hip,rot(mul([x*a.flip,y],a.size/100),a.turn*rad)))
}
function setKind(a,i,kind){
 a.kind=kind;
 if(a.parts?.[kind]){
  const order=a.parts[kind];
  a.near=order.indexOf('leg1')>order.indexOf('leg2')?1:2
 }
 if(kind===4)initFive(a,i);
 if(kind===0&&!a.p.c1){
  a.p.c1=add(a.p.hip,rot(mul([sideOf(a,i)?155:-186, -30],a.size/100),a.turn*rad));
  a.p.c2=add(a.p.c1,rot(mul([sideOf(a,i)?-105:106,157],a.size/100),a.turn*rad))
 }
 if(kind===1)initHems(a);
 if(kind===2&&!a.p.q1)initTail(a,i)
}
function enabledPoint(a,k,cane){
 if(fifthKeys.includes(k))return a.kind===4;
 if(/^h[12]$/.test(k))return a.kind===1;
 if(k[0]==='q')return a.kind===2;
 if(k[0]==='c')return a.kind===0&&cane;
 return true
}
// Curves use local, distance-limited tangents. Short segments never inherit
// a huge overshoot from a much longer neighbouring bone.
function tailCurve(points){
 const out=[],n=points.length-1;
 const tangent=points.map((p,i)=>{
  if(!i)return sub(points[1],p);
  if(i===n)return sub(p,points[i-1]);
  const u=sub(p,points[i-1]),v=sub(points[i+1],p);
  return mul(add(mul(u,1/(len(u)||1)),mul(v,1/(len(v)||1))),.5*Math.min(len(u),len(v)))
 });
 for(let i=0;i<n;i++){
  const a=points[i],b=points[i+1];
  for(let j=0;j<12;j++){
   const t=j/12,f=t*t*(3-2*t);
   out.push(add(add(mul(a,1-f),mul(b,f)),add(mul(tangent[i],t*(1-t)**2),mul(tangent[i+1],-t*t*(1-t)))))
  }
 }
 out.push(points[n]);return out
}
function paintTail(g,p,s,piece,blue=false){
 const keys=blue?blueTail:tailKeys;
 const line=tailCurve([p.hip,...keys.slice(0,5).map(k=>p[k])]);
 const normals=line.map((a,j)=>{
  let v=sub(line[Math.min(j+1,60)],line[Math.max(j-1,0)]);
  return mul([-v[1],v[0]],s/(len(v)||1))
 });
 const at=(j,d)=>add(line[j],mul(normals[j],d));
 g.save();g.lineJoin=g.lineCap='round';
 // One fill per wash. Rounded joins also cover folds and coincident nodes.
 function stroke(start,end,color,width,offset=0){
  const path=new Path2D();
  let last=null,prev=0;
  for(let i=start;i<=end;i++){
   const pos=at(i,typeof offset==='function'?offset(i):offset),r=Math.max(.1,s*width(i)/2);
   if(last){
    const n=mul(normals[i-1],1/s),m=mul(normals[i],1/s);
    path.moveTo(...sub(last,mul(n,prev)));path.lineTo(...sub(pos,mul(m,r)));
    path.lineTo(...add(pos,mul(m,r)));path.lineTo(...add(last,mul(n,prev)));path.closePath()
   }
   // The outside bend only needs a round cap at a turn. Nearly
   // straight samples share cross-sections rather than stacking circles.
   if(i===start||i===end||dist(normals[i-1],normals[i+1])>.24*s||i%12===0){
    path.moveTo(pos[0]+r,pos[1]);path.arc(...pos,r,0,Math.PI*2)
   }
   last=pos;prev=r
  }
  g.fillStyle=color;g.fill(path)
 }
 if(blue){
  const thick=i=>Math.max(5,39-34*(i/60)**1.4+Math.sin(i*1.8)*.7);
  stroke(0,60,'#19191d',i=>thick(i)+4);
  stroke(0,60,'#373639',thick);
  stroke(2,47,'#514d4b',i=>thick(i)*.62, i=>thick(i)*.13);
  stroke(4,36,'#68615b',i=>thick(i)*.19*(1+.38*Math.sin(i*.8)),i=>thick(i)*.3);
  for(const sign of [-1,1])stroke(8,16,'#efbe64',()=>4.3,i=>sign*(i-12)*3.7);
  g.restore();
  const v=sub(p.b6,p.b5),dir=v[0]>=0?1:-1;
  piece('brushTip',p.b5,angle(v)- (dir===1?-.24:Math.PI+.24),dir*len(v)/85,s*.68,'body');
  return
 }
 // Add volume along the middle, preserving the hip and ring diameters.
 const w=i=>19+12*Math.sin(i*.043)+7.5*Math.sin(Math.PI*i/60)**2+.6*Math.sin(i*2.31);
 stroke(0,60,'#141515',i=>w(i)+6);
 stroke(0,60,'#218e7f',w);
 stroke(1,59,'#47b3a0',i=>w(i)*.78,i=>2+Math.sin(i*.41));
 stroke(3,56,'#74c8b3',i=>w(i)*.44,i=>w(i)*.24);
 stroke(12,52,'#a5dac5',i=>3+2*Math.cos(i*.32),i=>w(i)*.33);
 stroke(45,60,'#f4c958',i=>Math.max(1,(i-45)*1.43),i=>6-(i-45)*.39);
 stroke(50,59,'#ffe794',i=>1+(i-50)*.71,i=>6-(i-50)*.18);
 stroke(21,43,'#28302b',i=>.7+.5*Math.sin(i*1.7),i=>-w(i)*.5-4.1);
 g.restore();
 const v=sub(p.q6,p.q5),theta=angle(v)+Math.PI/2;
 piece('spike',p.q5,theta,s*.94,len(v)/54.6,'body',-.41);
 piece('ring',p.q5,theta-.34,s*.94,s*.94,'body')
}
function paintSleeve(g,a,b,c,s,piece,side){
 const r=[17,25,34].map(n=>n*s),pts=[a,b,c],u=angle(sub(b,a)),v=angle(sub(c,b)),path=new Path2D();
 function edge(i,theta,sign){return add(pts[i],rot([0,sign*r[i]],theta))}
 for(let j=0;j<2;j++){
  const t=j?v:u;
  path.moveTo(...edge(j,t,-1));path.lineTo(...edge(j+1,t,-1));path.lineTo(...edge(j+1,t,1));path.lineTo(...edge(j,t,1));path.closePath();
 }
 path.moveTo(b[0]+r[1],b[1]);path.arc(...b,r[1],0,Math.PI*2);
 g.save();g.lineJoin='round';g.lineWidth=5*s;g.strokeStyle='#141416';g.stroke(path);
 g.fillStyle='#514f50';g.fill(path);g.clip(path);
 for(let j=0;j<2;j++){
  const l=dist(pts[j],pts[j+1]),w=r[j+1]+s;
  g.save();g.translate(...pts[j]);g.rotate((j?v:u)-Math.PI/2);
  const over=j?r[j]:r[0];
  g.drawImage(sprites.fabric.image,0,144*j,120,144,-w,-over,2*w,l+over+(j?0:r[1]));g.restore()
 }
 g.restore();
 // The band is part of the sleeve, perpendicular to the upper arm.
 const axis=dist(a,b)>.01?u:v;
 piece('band'+side,add(a,rot([3*s,0],axis)),axis-Math.PI/2,.55*s,.56*s,'body');
 g.save();g.translate(...c);g.rotate(v);g.fillStyle='#121214';g.fillRect(-5*s,-r[2],6*s,2*r[2]);g.restore()
}
