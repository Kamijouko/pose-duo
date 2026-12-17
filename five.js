// Character five. All landmarks are in the approved 1452 × 1083 turnaround.
const fifthHeads=[
 [140,141,331,347,'M147 388 Q161 350 207 309 Q194 306 205 295 Q183 285 202 277 Q188 253 204 239 Q205 228 219 217 Q227 216 261 267 L264 277 Q278 229 333 147 L293 231 Q315 204 343 200 Q368 196 368 233 L379 171 Q395 223 380 267 L394 279 Q415 245 450 234 Q458 242 449 259 Q463 272 443 295 Q459 302 432 321 Q470 355 454 411 L442 391 L448 425 L444 397 Q439 432 408 447 Q383 476 321 482 Q251 477 222 447 L206 441 L201 454 Q188 431 189 405 L171 435 Q153 413 178 369Z',316,338],
 [546,159,317,330,'M566 417 Q539 353 609 302 L640 277 Q631 248 659 227 Q673 224 687 265 Q697 220 727 169 L702 262 L709 261 L733 196 L731 212 Q769 174 821 209 L804 204 Q816 248 836 265 L813 259 Q824 277 809 295 Q849 326 856 371 L843 362 Q859 376 852 405 L834 383 Q846 424 812 456 L818 431 Q795 470 748 475 L733 473 L725 445 L710 447 L706 450 L698 481 Q603 483 586 428 L576 409 L575 390Z',704,344],
 [996,156,320,332,'M1016 427 Q994 358 1048 317 Q1035 314 1033 307 L1021 307 Q1007 301 1021 287 Q1007 273 1023 263 Q1011 257 1025 236 Q1045 238 1083 279 L1081 246 Q1080 202 1103 176 L1098 262 L1107 254 Q1098 210 1127 199 Q1160 194 1177 239 L1157 166 Q1182 197 1201 271 L1204 270 Q1210 251 1249 220 Q1270 240 1261 249 Q1279 258 1263 274 Q1273 282 1260 296 L1250 301 Q1288 333 1304 373 L1280 362 Q1289 399 1275 427 L1260 413 Q1252 457 1177 473 L1170 466 L1154 466 L1149 478 Q1091 478 1053 446 Q1024 435 1026 396Z',1156,342]
];
const ornaments=['j1','j2','pony'],blueTail=['b1','b2','b3','b4','b5','b6'];
const fifthKeys=[...ornaments,'mantle',...blueTail];
Object.assign(labels,{j1:'左耳环',j2:'右耳环',mantle:'左肩披肩',pony:'马尾与飘带',
 b1:'尾根 · 金纹',b2:'尾巴 · 第二节',b3:'尾巴 · 第三节',b4:'尾巴 · 第四节',b5:'尾巴 · 蓝尾根',b6:'尾巴 · 蓝色尾尖'});
const fifthScale=.665;
function headSign(a,i){return a.flip*a.look*(sideOf(a,i)?1:-1)}
// Left/right refer to the wearer. The far earring sits behind the side profile.
function accessoryBase(a,i,k){
 if(k==='mantle')return a.p.s2;
 const spec=fifthHeads[a.view],pt=[
  {j1:[413,446],j2:[221,448],pony:[259,435]},
  {j1:[710,449],j2:[636,408],pony:[758,466]},
  {j1:[1056,447],j2:[1235,447],pony:[1165,469]}
 ][a.view][k];
 const v=[(pt[0]-spec[5])*headSign(a,i),pt[1]-spec[6]];
 return add(a.p.head,rot(mul(v,fifthScale*a.size/100),a.tilt*rad))
}
function changeHead(a,i,key,val){
 const prev={...a};a[key]=val;
 if(!a.p.j1)return;
 for(const k of ornaments){
  const offset=rot(sub(a.p[k],accessoryBase(prev,i,k)),-prev.tilt*rad);
  if(key==='look')offset[0]*=-1;
  if(key==='view'&&k==='pony'){
   const rest=v=>[-42,14,20][v]*headSign(a,i)*a.size/100;
   offset[0]+=rest(val)-rest(prev.view)
  }
  a.p[k]=add(accessoryBase(a,i,k),rot(offset,a.tilt*rad))
 }
}
function initBlueTail(a,i){
 const dir=a.flip*(sideOf(a,i)?1:-1),s=a.size/100;
 const pts=[[72,7],[119,16],[155,-9],[166,-69],[166,-132],[223,-110]];
 pts.forEach(([x,y],j)=>a.p[blueTail[j]]=add(a.p.hip,mul([x*dir,y],s)))
}
function initFive(a,i){
 const scale=a.size/100;
 if(!a.p.b1)initBlueTail(a,i);
 const dir=(sideOf(a,i)?1:-1)*a.flip;
 for(const k of ornaments){
  const pony=k==='pony',x=pony?[-42,14,20][a.view]*headSign(a,i):0;
  const v=rot(mul([x,pony?209:45],scale),a.tilt*rad);
  a.p[k]??=add(accessoryBase(a,i,k),v)
 }
 a.p.mantle??=add(a.p.s2,rot(mul([dir*31,73],scale),angle(sub(a.p.hip,a.p.neck))-Math.PI/2))
}
async function buildFive(){
 const sheet=new Image();sheet.src='five.webp';await sheet.decode();
 fifthHeads.forEach((spec,j)=>originalHead(sheet,spec,j+12));
 function cut(name,x,y,w,h,cx,cy,line){
  const c=canvasOf(w,h),g=c.getContext('2d');
  g.translate(-x,-y);g.clip(new Path2D(line));g.drawImage(sheet,0,0);
  register(name,c,cx-x,cy-y)
 }
 cut('gem1',394,442,39,79,412,446,'M409 445 Q417 442 419 456 L430 508 L423 503 L422 514 L417 509 L412 516 L406 509 L401 513 L400 504 L396 506 Q397 474 409 445Z');
 cut('gem2',199,444,40,75,221,448,'M218 446 L225 447 Q235 488 234 511 L228 505 L224 517 L218 510 L214 516 L211 507 L201 511 Q203 491 218 446Z');
 cut('shawl',328,478,95,131,357,493,'M331 496 L345 485 L364 482 L364 494 L390 500 L383 512 Q404 525 419 553 L401 553 Q416 571 414 588 L396 578 L396 599 L389 592 L385 606 L361 548 L355 554 L348 518 L342 521 L342 498Z');
 cut('mane',1129,459,91,312,1165,468,'M1150 469 Q1166 458 1179 470 L1184 583 Q1188 679 1218 757 L1209 763 L1184 692 L1202 762 L1156 707 L1172 765 L1160 768 L1147 672 L1148 712 Q1121 653 1150 469Z');
 cut('guard',237,789,56,126,265,795,'M240 793 L290 794 L269 914 L262 914Z');
 cut('brushTip',1308,554,110,106,1326,628,'M1319 635 Q1304 589 1358 566 Q1398 556 1414 584 L1378 582 Q1422 592 1409 636 L1394 619 Q1397 638 1384 653 Q1379 604 1332 636Z');
 // Sample the unoccluded half of the tunic to restore the fabric under the movable shawl.
 const c=canvasOf(560,800),g=c.getContext('2d');
 g.translate(280,45);g.scale(2.6,2.6);g.translate(-316,-482);
 g.save();g.clip(new Path2D('M276 480 L319 480 L319 704 Q262 708 216 698 L260 537Z'));g.drawImage(sheet,0,0);g.restore();
 g.save();g.translate(632,0);g.scale(-1,1);
 g.clip(new Path2D('M276 480 L316 480 L316 704 Q262 708 216 698 L260 537Z'));g.drawImage(sheet,0,0);g.restore();
 // Preserve the original loop, including empty space inside the hanging part.
 g.clip(new Path2D('M286 641 L357 641 L354 708 Q350 774 319 774 Q284 771 286 698Z M298 705 Q303 759 320 756 Q334 753 342 705Z'),'evenodd');
 g.drawImage(sheet,0,0); register('robeE',c,280,45);
}
function paintAccessory(a,i,k,piece){
 const origin=accessoryBase(a,i,k),v=sub(a.p[k],origin);
 // The artwork is slightly slanted. Align its actual painted tip with the handle.
 const [id,dx,dy,w]=k==='mantle'?['shawl',28,111,(sideOf(a,i)?1:-1)*a.flip*.73]:
   k==='pony'?['mane',39,292,headSign(a,i)*.71]:['gem'+k[1],k==='j1'?0:-2,68,headSign(a,i)*fifthScale];
 piece(id,origin,angle(v)-Math.PI/2,w*a.size/100,len(v)/Math.hypot(dx,dy),k,Math.atan2(dx,dy))
}
