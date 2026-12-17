// Sprite coordinates in the original 1536 x 864 character sheet.
// Closed ink contours determine which near-white areas are face/hair and which are paper.
const outlines=[
[61,154,229,220,'M68 281 L103 250 L91 241 L86 242 Q102 224 126 211 L148 160 L144 205 Q175 186 190 198 Q205 189 219 195 L217 161 L230 204 Q264 230 279 267 L259 249 L283 299 L264 291 L265 313 L250 304 Q242 349 205 358 Q169 368 124 368 Q101 368 95 348 Q79 321 105 290 L92 289 L99 280 Z',174,290],
[318,158,191,209,'M325 305 Q340 294 339 255 L330 266 L341 238 L331 241 L358 217 Q365 190 379 178 L372 214 L391 206 Q403 182 420 164 L408 204 Q451 198 487 255 L481 250 L494 279 L483 270 L501 308 L482 302 L476 336 L469 329 L448 350 L444 340 L434 350 L430 344 L430 350 L410 354 L396 357 L383 358 Q333 363 325 316Z',408,281],
[526,166,207,205,'M532 285 Q545 248 579 222 Q580 197 594 176 L594 215 Q612 203 623 215 Q633 201 661 214 L660 173 Q678 204 681 223 L718 261 L703 264 L727 305 L702 300 Q717 364 672 364 L665 356 L648 359 L640 354 L625 363 L612 353 L610 360 L604 358 L583 351 L560 335 L557 313 L537 323 L548 280Z',629,284],
[818,167,208,171,'M826 271 Q840 256 850 224 L835 231 Q902 158 943 187 Q968 169 1001 232 L1017 254 L999 254 Q1003 283 988 304 L987 287 L970 318 L975 305 Q947 334 897 331 Q863 328 857 290 L849 304 Q842 295 846 271Z',923,254],
[1066,173,181,163,'M1073 235 Q1097 185 1159 180 L1165 184 Q1217 172 1231 246 L1240 275 L1225 269 L1216 305 L1216 299 L1200 317 L1196 311 L1188 322 L1185 315 L1176 324 L1171 319 L1167 325 Q1105 340 1085 286 L1092 256 L1085 264 Q1075 253 1082 226Z',1156,253],
[1283,165,196,171,'M1289 259 Q1306 253 1315 215 Q1338 182 1358 188 Q1370 171 1384 172 L1368 181 Q1407 166 1464 231 L1450 225 Q1459 259 1471 274 L1454 269 L1446 304 L1443 294 Q1434 315 1419 324 L1418 317 L1407 325 Q1381 319 1350 326 L1333 318 L1323 300 L1318 303 Q1302 296 1306 257Z',1379,251]
];
const sprites={};
const canvasOf=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function register(id,c,x=0,y=0){
  sprites[id]={image:c,url:id.startsWith("head")?c.toDataURL():null,w:c.width,h:c.height,x,y}
}
function originalHead(img,spec,n){
  const [x,y,w,h,d,cx,cy]=spec, c=canvasOf(w,h),ctx=c.getContext('2d'),mask=canvasOf(w,h).getContext('2d'),line=new Path2D(d);
  ctx.drawImage(img,-x,-y);mask.translate(-x,-y);mask.fill(line);
  const core=mask.getImageData(0,0,w,h).data, pixels=ctx.getImageData(0,0,w,h),a=pixels.data;
  // Keep the actual ink grain either side of the traced edge. Never key out eye whites.
  mask.lineWidth=n>=12?13:9;mask.lineJoin='round';mask.stroke(line);
  const band=mask.getImageData(0,0,w,h).data;
  mask.clearRect(x,y,w,h);mask.stroke(line);const rim=mask.getImageData(0,0,w,h).data;
  const exterior=new Uint8Array(w*h),q=[],dark=new Uint8Array(w*h);
  for(let j=0;j<w*h;j++)dark[j]=a[j*4+1]<141;
  function visit(j){
    if(j<0||j>=w*h||exterior[j])return;
    if(band[j*4+3] && (!rim[j*4+3]||dark[j] ||
       ((dark[j-1]||dark[j+1])&&(dark[j-w]||dark[j+w]))||
       (dark[j-1]&&dark[j+1])||(dark[j-w]&&dark[j+w])))return;
    exterior[j]=1;q.push(j)
  }
  for(let j=0;j<w*h;j++)if(!band[j*4+3])visit(j);
  for(let m=0;m<q.length;m++){let j=q[m];visit(j-1);visit(j+1);visit(j-w);visit(j+w)}
  const trim=[
    [137,220,356],[380,432,347],[589,667,355],
    [894,972,320],[1131,1188,322],[1333,1426,319], [137,233,370],[452,504,367],[716,799,380],[1034,1154,365],[1280,1394,363],[1540,1654,366],[200,426,445],[594,773,445],[1032,1252,446]
  ][n];
  for(let j=0;j<w*h;j++){
    let k=j*4,X=x+j%w,Y=y+Math.floor(j/w);
    if(!band[k+3]){a[k+3]=0;continue}
    if(Y>=trim[2] && X>=trim[0]&&X<=trim[1]){
      a[k+3]=core[k+3];continue
    }
    const edge=exterior[j-1]||exterior[j+1]||exterior[j-w]||exterior[j+w];
    if(!exterior[j]&&!(edge&&rim[k+3]&&a[k+1]>95&&!core[k+3]))continue
    if(core[k+3]&&n===1&&X>388&&X<432&&Y>333)continue;
    const v=(a[k]+a[k+1]+a[k+2])/3;
    const paper=n>=12&&Y>=203&&Y<=210?173:230;
    let opacity=Math.min(1,Math.max(0,(paper-v)/(paper-26)));
    for(let z=0;z<3;z++)a[k+z]=Math.max(0,a[k+z]-(1-opacity)*221);
    a[k+3]=opacity*band[k+3]
  }
  ctx.putImageData(pixels,0,0);
  if(n===13){
    // Complete the hair behind the movable near-side earring.
    ctx.save();ctx.translate(-x,-y);ctx.globalCompositeOperation='destination-over';
    ctx.strokeStyle='#181617';ctx.lineWidth=4;
    ctx.stroke(new Path2D('M688 479 Q715 481 744 474'));
    ctx.fillStyle='#ffebcb';
    ctx.fill(new Path2D('M688 478 L693 432 L735 432 L743 473 Q718 479 688 478Z'));
    ctx.restore()
  }
  register('head'+n,c,cx-x,cy-y)
}
function tile(img,id,x,y,w,h,cx,cy){
  const c=canvasOf(w,h);c.getContext('2d').drawImage(img,-x,-y);register(id,c,cx-x,cy-y)
}
// The pencil and brush streaks in the source legs and staff make the reusable limb strips.
function strip(img,id,x0,y0,x1,y1){
  let h=y1-y0,w=20,c=canvasOf(w,h),ctx=c.getContext('2d');
  for(let y=0;y<h;y++){let x=x0+(x1-x0)*y/h;ctx.drawImage(img,Math.round(x)-w/2,y+y0,w,1,0,y,w,1)}
  let pixels=ctx.getImageData(0,0,w,h),a=pixels.data;
  for(let i=0;i<a.length;i+=4){
    let d=Math.abs((i/4)%w-9.5),k=Math.min(1,Math.max(0,(235-a[i+1])/212));
    a[i+3]=Math.max(k,d<1.7?.6:0)*255;a[i]=18;a[i+1]=18;a[i+2]=21}
  ctx.putImageData(pixels,0,0);register(id,c,10,0)
}
async function buildSprites(){
  const [sheet,cloth,hands]=await Promise.all(['sheet.webp','outfits.png','digits.png'].map(async f=>{let img=new Image();img.src=f;await img.decode();return img}));
  outlines.forEach((o,i)=>originalHead(sheet,o,i));
  strip(sheet,'arm',898,607,900,664);strip(sheet,'shin',949,607,951,664);strip(sheet,'staffInk',72,493,86,665);
  tile(cloth,'robeA',85,95,394,672,282,123);
  tile(cloth,'robeB',616,91,392,694,811,121);
  tile(cloth,'pant1',145,1006,270,372,283,1092);
  tile(cloth,'pant2',671,1006,270,372,803,1092);
  // Repeat the dry edge of an original brush stroke along the fabric seams.
  const hems={
    robeA:[[110,74,13,636],[283,88,375,640],[13,632,150,654],[256,652,379,634],[161,119,145,649]],
    robeB:[[87,110,16,646],[314,102,375,633],[12,640,132,678],[257,676,384,636]],
    pant1:[[51,19,11,334],[226,14,254,342],[6,337,138,356]],
    pant2:[[36,21,11,334],[224,17,258,333],[107,351,262,335]]
  };
  for(const [id,lines] of Object.entries(hems)){
    let item=sprites[id],texture=canvasOf(item.w,item.h),g=texture.getContext('2d'),base=item.image,brush=sprites.arm.image;

    g.drawImage(base,0,0);
    for(const [x,y,X,Y] of lines){
      g.save();g.translate(x,y);g.rotate(Math.atan2(Y-y,X-x)-Math.PI/2);
      g.globalAlpha=.88;g.drawImage(brush,-9,-4,18,Math.hypot(X-x,Y-y)+10);
      g.globalAlpha=.48;g.drawImage(brush,-13,0,9,Math.hypot(X-x,Y-y)*.86);g.restore()
    }
    register(id,texture,item.x,item.y)
  }
  tile(hands,'point',148,301,347,160,171,361);
  tile(hands,'relax',780,263,291,182,803,365);
  tile(hands,'shoe1',181,890,255,127,397,955);
  tile(hands,'shoe2',819,890,254,127,857,955);
}
