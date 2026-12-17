let ready=false; const $=id=>document.getElementById(id),view=$('view'), icons={
undo:'M9 4L3 10L9 16M3 10H14C22 10 23 20 15 20',redo:'M15 4L21 10L15 16M21 10H10C2 10 1 20 9 20',folder:'M2 18V5H9L11 8H20V11M2 19L5 11H22L19 19Z',download:'M12 3V15M7 10L12 15L17 10M3 15V20H21V15',pointer:'M4 3L20 11L13 13L10 20Z',hand:'M7 13V5a1.5 1.5 0 013 0V11V3a1.5 1.5 0 013 0V11V5a1.5 1.5 0 013 0V12V8a1.5 1.5 0 013 0V15Q19 22 12 22Q8 22 6 18L2 12Q2 9 5 11Z',grid:'M4 4H20V20H4ZM4 12H20M12 4V20',help:'M22 12a10 10 0 11-20 0a10 10 0 1120 0M9 9a3 3 0 116 0c0 2-3 2-3 5M12 17h.01',image:'M3 4H21V20H3ZM3 16L8 11L13 16L16 13L21 18M17 8a1.3 1.3 0 11-2.6 0a1.3 1.3 0 112.6 0',eye:'M2 12Q12 -3 22 12Q12 27 2 12M15 12a3 3 0 11-6 0a3 3 0 116 0',move:'M12 2V22M2 12H22M9 5L12 2L15 5M5 9L2 12L5 15M19 9L22 12L19 15M9 19L12 22L15 19',expand:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',minus:'M5 12H19',plus:'M5 12H19M12 5V19',fit:'M3 9V4H8M16 4H21V9M21 15V20H16M8 20H3V15M8 9H16V15H8Z',reset:'M3 5V11H9M4 10A8.5 8.5 0 1110 20',mirror:'M12 2V5M12 8V11M12 14V17M12 20V22M8 5V19H2ZM16 5V19H22Z',layers:'M2 8L12 3L22 8L12 13ZM2 12L12 17L22 12M2 16L12 21L22 16',link:'M10 13A5 5 0 0110 6L13 3A5 5 0 0120 10L17 13M14 11A5 5 0 0114 18L11 21A5 5 0 014 14L7 11',cane:'M8 8a4 4 0 118 0L13 21',circle:'M21 12a9 9 0 11-18 0a9 9 0 1118 0M15 12a3 3 0 11-6 0a3 3 0 116 0',close:'M6 6L18 18M18 6L6 18',left:'M15 5L8 12L15 19',right:'M9 5L16 12L9 19',up:'M5 15L12 8L19 15',down:'M5 9L12 16L19 9',collapse:'M9 3V9H3M15 3V9H21M3 15H9V21M15 21V15H21'};
const icon=k=>'<svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
icons.frame='M3 7V4H7 M17 4H21V7 M21 17V20H17 M7 20H3V17 M6 8H18V16H6Z';
const moves={left:[-1,0],up:[0,-1],down:[0,1],right:[1,0]};
Object.keys(moves).forEach((key,i)=>$('nudge').innerHTML+='<button class="secondary" title="向'+'左上下右'[i]+'微调" data-i="'+key+'" id="'+key+'"></button>');
document.querySelectorAll('[data-i]').forEach(el=>{el.insertAdjacentHTML('afterbegin',icon(el.dataset.i));if(el.title)el.setAttribute('aria-label',el.title)});

const fields=[['size','角色大小',40,165,'%'],['turn','整体旋转',-180,180,'°'],['tilt','头部倾斜',-180,180,'°']];
for(const [id,name,l,h,unit] of fields)$('fields').innerHTML+='<div class="field"><div class="row"><label for="'+id+'">'+name+'</label><span class="number"><input type="number" aria-label="'+name+'数值" min="'+l+'" max="'+h+'" id="'+id+'N">'+unit+'</span></div><input type="range" min="'+l+'" max="'+h+'" id="'+id+'"></div>';
let scene=start(),active=0,joint='root',undo=[],redo=[],mode='pick',grid=true,ref=false,clean=false,z=1,delta=[0,0],sw=0,sh=0,scale=1,origin=[0,0],drag=null,pinch=null,pointers=new Map(),timer,space=false;
const keyName='pose.duo.v1',copy=o=>JSON.parse(JSON.stringify(o)),clamp=(a,b,c)=>Math.min(c,Math.max(a,b)),actor=()=>scene.actors[active];
function checked(obj){
const init=basePose(),templates=init.actors,n=obj?.actors?.length;
if(obj?.version!==1||!Array.isArray(obj.actors)||!n||!Number.isInteger(obj.top)||obj.top<0||obj.top>=n||typeof obj.cane!=='boolean')throw Error();
init.cane=obj.cane;init.top=obj.top;
if(obj.canvas!==undefined){if(!validSize(obj.canvas))throw Error();init.canvas=obj.canvas.slice()}
if(obj.layers!==undefined){
 const order=obj.layers;
 if(!Array.isArray(order)||order.length!==n||new Set(order).size!==n||order.some(i=>!Number.isInteger(i)||i<0||i>=n)||order[n-1]!==obj.top)throw Error();
 stack(init,order.slice())
}
init.actors=obj.actors.map((b,i)=>{
 const a=copy(templates[i?1:0]);
 if(![-1,1].includes(b.flip))throw Error();
 a.flip=b.flip;
 for(const [k,valid] of Object.entries({view:[0,1,2],look:[1,-1],near:[1,2],side:[0,1],standing:[true,false],cane:[true,false]})){
  if(b[k]!==undefined){if(!valid.includes(b[k]))throw Error();a[k]=b[k]}
 }
for(let [k,,min,max] of fields){if(!Number.isFinite(b[k])||b[k]<min||b[k]>max)throw Error();a[k]=b[k]}
const kind=b.kind===undefined?i:b.kind;
if(!Number.isInteger(kind)||!cast[kind])throw Error();
delete a.p.c1;delete a.p.c2;
for(const group of [['c1','c2'],['h1','h2'],tailKeys,blueTail,ornaments,['mantle']]){
 if(group.some(k=>b.p[k]!==undefined))for(const k of group)a.p[k]=null;
}
for(let k in a.p){let p=b.p[k];if(!Array.isArray(p)||p.length!==2||!p.every(n=>Number.isFinite(n)&&Math.abs(n)<1e5))throw Error();a.p[k]=p.slice()}
importParts(a,b.parts);setKind(a,i,kind);return a
});return init}
// Preserve user edits, but replace untouched copies of the previous default.
try{
 const saved=checked(JSON.parse(localStorage.getItem(keyName)));
 if(JSON.stringify(saved)!==JSON.stringify(checked(originalPose())))scene=saved
}catch{}
function say(message){clearTimeout(timer);$('notice').textContent=message;$('notice').hidden=false;timer=setTimeout(()=>$('notice').hidden=true,2600)}
function save(){try{localStorage.setItem(keyName,JSON.stringify(scene));$('saved').textContent='已保存到本机'}catch{$('saved').textContent='请导出保存'}}
function snapshot(state=scene){return {state,active,joint}}
function push(prev,entry=snapshot(prev)){
 if(!prev||JSON.stringify(prev)===JSON.stringify(scene))return;
 undo.push(entry);if(undo.length>90)undo.shift();redo=[];save()
}
function change(fn){const entry=snapshot(copy(scene));fn();push(entry.state,entry);sync();draw()}
function step(back){
 const from=back?undo:redo,to=back?redo:undo;if(!from.length)return;
 const old=sizeOf(scene);
 to.push(snapshot());({state:scene,active,joint}=from.pop());save();sync();
 if(dist(old,sizeOf(scene)))fit();else draw()
}
function select(i,k='root'){active=i;joint=k;sync();draw()}
function rangeVal(el){el.style.setProperty('--val',((+el.value-el.min)/(el.max-el.min)*100)+'%')}
function sync(){
if(!ready)return;
if(!enabledPoint(actor(),joint,hasCane(scene,actor())))joint='root';
const kind=actor().kind;
syncRoster();syncParts();
for(const el of $('cast').children){
 const picked=Number(el.dataset.kind)===kind;
 el.classList.toggle('active',picked);el.setAttribute('aria-pressed',picked)
}
$('cane').closest('label').hidden=kind!==0;
$('tailPanel').hidden=kind!==2&&kind!==4;
$('extras').hidden=kind!==4;
for(const el of $('extras').children)el.setAttribute('aria-pressed',el.dataset.part===joint);
for(let n=0;n<3;n++){
 let el=$('pose'+n),cur=actor().view===n;
 el.classList.toggle('active',cur);el.setAttribute('aria-pressed',cur);
 let img=el.querySelector('img'),idx=3*kind+n;
 if(img.dataset.frame!==String(idx)){img.src=sprites['head'+idx].url;img.dataset.frame=idx+''}
 img.style.transform='scaleX('+(headSign(actor(),active))+')'
}
$('leg').textContent=actor().near===1?'腿一在前':'腿二在前';

$('clean').innerHTML=icon('eye')+(clean?'编辑':'预览');
document.documentElement.style.setProperty('--theme',actorColor(active));
document.documentElement.style.setProperty('--pale',actorColor(active)+'10');
for(let [k] of fields){$(k).value=Math.round(actor()[k]);$(k+'N').value=$(k).value;rangeVal($(k))}
$('undo').disabled=!undo.length;$('redo').disabled=!redo.length;$('cane').checked=hasCane(scene,actor());
$('joint').innerHTML=Object.entries(labels).filter(([k])=>(k in actor().p||k==='root'||k==='body')&&enabledPoint(actor(),k,hasCane(scene,actor()))).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');$('joint').value=joint;
lengthSync();
$('guide').textContent=joint==='mantle'?'拖方块调整左肩披肩，手臂和身体保持不动。':joint==='pony'?'拖动发尾调整马尾和飘带的长度与方向。':/^j[12]$/.test(joint)?'拖动耳环末端，左右耳环互不影响。':/^[qb][1-6]$/.test(joint)?($('linked').checked?'移动这一节会带动后面的尾巴。':'单独拖动青色圆点，或输入长度调整这一节。'):/^h[12]$/.test(joint)?'拖方块只调整裤腿，腿的位置和角度保持不变。':joint==='root'?'拖动胸前的十字圆标，整体移动角色并保留姿势。':joint==='body'?(kind===0?'拖衣服移动人物，手杖留在原处。':'拖衣服移动整个人物。'):$('linked').checked?'已开启「带动末端」，可关闭后独立调节点。':'仅移动选中的点，其余关节保持原位。';
for(let [k,b] of Object.entries({grid,ref,clean,pick:mode==='pick',pan:mode==='pan'})){$(k).classList.toggle('on',b);$(k).setAttribute('aria-pressed',b)}
$('blend').hidden=!ref||clean;rangeVal($('opacity'));view.classList.toggle('pan',space||mode==='pan'||clean);
}
function dim(){const [W,H]=sizeOf(scene);sw=view.clientWidth;sh=view.clientHeight;const small=sw<600,pad=small?12:Math.min(sw*.041,48),vpad=sh<380?49:sh<520?56:80;
scale=Math.max(.005,Math.min((sw-pad*2)/W,(sh-2*vpad)/H))*z;
let limits=[Math.max(0,(W*scale-sw)/2+sw*.35),Math.max(0,(H*scale-sh)/2+sh*.3)];
delta=delta.map((n,i)=>clamp(n,-limits[i],limits[i]));origin=add([(sw-W*scale)/2,(sh-H*scale)/2],delta)}
const screen=p=>add(mul(p,scale),origin),world=p=>mul(sub(p,origin),1/scale);
function keys(i){
 const list=Object.keys(scene.actors[i].p).filter(k=>k!=='head'&&enabledPoint(scene.actors[i],k,hasCane(scene,scene.actors[i])));
 if(i===active&&list.includes(joint))return list.filter(k=>k!==joint).concat(joint);
 return list
}
// A derived root keeps previous pose files compatible and stays centred after local edits.
function rootOf(a){return mid(a.p.neck,a.p.hip)}
function rootHandle(i){
 const c=actorColor(i),chosen=active===i&&joint==='root',pt=[0,0];
 const r=sw<560?10:12;
 return '<g data-actor="'+i+'" data-hit="root" transform="translate('+pt+')" style="cursor:move" aria-label="Root · 整体移动"><title>Root · 整体移动</title>'+
 (chosen?circ([0,0],r+4,c+'33',c,1):'')+
 circ([0,0],r,c,'white',1.8)+
 '<g fill="none" stroke="white" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" transform="scale('+(r/12)+')"><path d="M-7 0H7M0 -7V7M-5 -2L-7 0L-5 2M5 -2L7 0L5 2M-2 -5L0 -7L2 -5M-2 5L0 7L2 5"/></g></g>'
}
function showHandles(i){const a=scene.actors[i],c=actorColor(i);let html=rootHandle(i);
if(scene.actors.length>2&&i!==active)return html;
for(let k of keys(i)){let pt=[0,0],chosen=i===active&&k===joint;
if(/^[qb][1-6]$/.test(k)){
 const r=(sw<560?4.6:5.6)+(chosen?1.6:0);
 html+='<g data-actor="'+i+'" data-hit="'+k+'" aria-label="'+labels[k]+'"><title>'+labels[k]+'</title>'+
 (chosen?circ(pt,r+5,'#06796c44','#06796c',1):'')+circ(pt,r,'#08786b','white',1.6)+circ(pt,2,chosen?'#ffce59':'#adf9df')+'</g>';continue
}
if(k==='mantle'||/^h[12]$/.test(k)){
 const r=(sw<560?4.5:5.6)+(chosen?1.5:0);
 html+='<g data-actor="'+i+'" data-hit="'+k+'" aria-label="'+labels[k]+'"><title>'+labels[k]+'</title>'+
 (chosen?circ(pt,r+6,c+'33',c,1):'')+
 '<rect x="'+(-r)+'" y="'+(-r)+'" width="'+(2*r)+'" height="'+(2*r)+'" rx="2" fill="'+c+'" stroke="white" stroke-width="1.6"/>'+
 '<path d="M-2.5 0H2.5" stroke="white" stroke-width="1.6" stroke-linecap="round"/></g>';
 continue
}
if(ornaments.includes(k)){
 const r=(sw<560?5:6)+(chosen?1.5:0);
 html+='<g data-actor="'+i+'" data-hit="'+k+'" aria-label="'+labels[k]+'"><title>'+labels[k]+'</title>'+
 (chosen?circ(pt,r+5,'#5448c833','#5546ae',1):'')+circ(pt,r,'#5546ae','white',1.6)+circ(pt,2,'white')+'</g>';continue
}
if(/^[ft]/.test(k)){
 let v=(sw<560?3.7:4.9)+(chosen?1.5:0);
 html+=group(pt,45,1,1,(chosen?circ([0,0],v+6,c+'33',c,1):'')+'<rect x="'+(-v*.8)+'" y="'+(-v*.8)+'" width="'+(v*1.6)+'" height="'+(v*1.6)+'" rx="1.2" fill="'+c+'" stroke="white" stroke-width="1.4"/>',''+k).replace('<g ','<g data-actor="'+i+'" ');
 continue
}
let r=(sw<560?4.4:5.3)+(chosen?1.7:0);
const halo=chosen?circ(pt,r+6,c+'33',c,.85):'';
html+='<g data-actor="'+i+'" data-hit="'+k+'">'+halo+circ(pt,r+1.7,'#ffffff','#00000022',1)+circ(pt,r,c)+circ(pt,r*.53,chosen?c:'white')+'</g>'}
if(i===active&&joint==='head')html+='<g data-actor="'+i+'" data-hit="head">'+circ([0,0],10,'#ffffffaa',c,2)+'</g>';
return html}
const surface=$('paint'),context=surface.getContext('2d'),hits=[],adam=new Image();
let scheduled=0,layoutKey='',handles=[],rasterKey='',pattern;
adam.onload=()=>schedule();adam.src='adam.webp';
function schedule(){if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;draw()})}
function showControls(){
 const visible=!clean&&$('dots').checked;
 const token=visible?[active,joint,...scene.actors.map(a=>a.kind+(hasCane(scene,a)?'y':'n')),sw<560].join('/'):'off';
 if(layoutKey!==token){
  layoutKey=token;
  $('live').innerHTML=visible?scene.actors.map((_,i)=>i===active?'':showHandles(i)).join('')+showHandles(active):'';
  handles=Array.from($('live').querySelectorAll('[data-actor][data-hit]'),el=>({el,k:el.dataset.hit,i:+el.dataset.actor,last:''}))
 }
 for(let item of handles){
  const {el,k,i}=item,a=scene.actors[i],xy=screen(k==='root'?rootOf(a):a.p[k]);
  const val='translate('+xy+')'+(/^[ft]/.test(k)?' rotate(45)':'');
  if(val!==item.last){el.setAttribute('transform',val);item.last=val}
 }
}
function draw(){
 if(!ready)return;
 dim();
 const [W,H]=sizeOf(scene);
 const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(3800000/Math.max(1,sw*sh))),width=Math.max(1,Math.round(sw*ratio)),height=Math.max(1,Math.round(sh*ratio));
 if(surface.width!==width||surface.height!==height){surface.width=width;surface.height=height}
 const g=context;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,width,height);
 g.setTransform(ratio,0,0,ratio,origin[0]*ratio,origin[1]*ratio);g.scale(scale,scale);
 g.fillStyle='#fff';g.fillRect(0,0,W,H);g.lineWidth=1/scale;g.strokeStyle='#ddded9';g.strokeRect(0,0,W,H);
 if(grid&&!clean){
  if(!pattern){const dot=canvasOf(32,32),dc=dot.getContext('2d');dc.fillStyle='#dcdeda';dc.beginPath();dc.arc(16,16,1.3,0,Math.PI*2);dc.fill();pattern=g.createPattern(dot,'repeat')}
  g.fillStyle=pattern;g.fillRect(0,0,W,H)
 }
 if(ref&&!clean&&adam.naturalWidth){
  const r=Math.min(W/adam.naturalWidth,H/adam.naturalHeight),w=adam.naturalWidth*r,h=adam.naturalHeight*r;
  g.globalAlpha=$('opacity').value/100;g.drawImage(adam,(W-w)/2,(H-h)/2,w,h);g.globalAlpha=1
 }
 g.save();
 if(clean){g.beginPath();g.rect(0,0,W,H);g.clip()}
 hits.length=0;paintArt(g,scene,hits);g.restore();
 if(!clean&&scene.canvas){
  g.save();g.beginPath();g.rect(-origin[0]/scale,-origin[1]/scale,sw/scale,sh/scale);g.rect(0,0,W,H);
  g.fillStyle='rgba(244,244,241,.62)';g.fill('evenodd');g.restore()
 }
 showControls();
 const percent=Math.round(z*100)+'%';
 if(percent!==rasterKey){$('zoom').textContent=rasterKey=percent;$('out').disabled=z<=.5;$('in').disabled=z>=6}
}
function zoom(v,where=[sw/2,sh/2],anchor=world(where)){z=clamp(v,.5,6);dim();delta=add(delta,sub(where,screen(anchor)));draw()}
function fit(){z=1;delta=[0,0];draw()}
function transform(b,ratio,deg,mirror=false){let a=actor(),center=rootOf(b);
for(let k in b.p){let q=sub(b.p[k],center);if(mirror)q[0]*=-1;a.p[k]=add(center,mul(rot(q,deg*rad),ratio))}
a.tilt=norm((mirror?-b.tilt:b.tilt)+deg);a.turn=norm((mirror?-b.turn:b.turn)+deg);if(mirror)a.flip=-b.flip}
function adjust(k,v,b){if(k==='size'){transform(b,v/b.size,0);actor().size=v}else if(k==='tilt')changeHead(actor(),active,'tilt',v);else {transform(b,1,v-b.turn);actor().turn=v}}
function move(b,k,d,linked=false){
 const o=b.p,p=actor().p,shift=u=>p[u]=add(o[u],d);
 if(k==='root'){for(const u in o)shift(u);return}
 if(k==='body'||k==='staff'){for(let u in o)if((k==='staff')===u.startsWith('c'))shift(u);return}
 shift(k);
 if(o.j1&&(k==='head'||(linked&&k==='neck')))ornaments.forEach(shift);
 if(o.mantle&&(k==='s2'||(linked&&k==='neck')))shift('mantle');
 if(k==='hip'&&o.q1)tailKeys.forEach(shift);
 if(k==='hip'&&o.b1)blueTail.forEach(shift);
 if(!linked)return;
 if(blueTail.includes(k))blueTail.slice(Number(k[1])).forEach(shift);
 if(k[0]==='q')tailKeys.slice(Number(k[1])).forEach(shift);
 const j=k[1];
 const chain={s:'ewt',e:'wt',w:'t',k:'af',a:'f'}[k[0]];
 if(chain)for(let c of chain)shift(c+j);
 if(k==='neck')['s1','s2','head'].forEach(shift)
}
function segment(b=actor(),k=joint,i=active){
 const p=b.p;
 if(k==='root'||k==='body')return null;
 let pos,label;
 if(k==='head'){pos=p.neck;label='头颈间距'}
 else if(k==='hip'||k==='neck'){pos=p[k==='hip'?'neck':'hip'];label='躯干长度'}
 else if(k==='mantle'||ornaments.includes(k)){pos=accessoryBase(b,i,k);label=k==='mantle'?'披肩长度':k==='pony'?'马尾长度':'耳环长度'}
 else if(/^[qb][1-6]$/.test(k)){pos=k[1]==='1'?p.hip:p[k[0]+(Number(k[1])-1)];label=k[1]==='6'?'尾尖长度':'尾节长度'}
 else if(k==='c1'||k==='c2'){pos=p[k==='c1'?'c2':'c1'];label='手杖长度'}
 else {
  const j=k[1],id=k[0],src={s:'neck',e:'s'+j,w:'e'+j,t:'w'+j,a:'k'+j,f:'a'+j}[id];
  pos=(id==='k'||id==='h')?thighRoot(b,i,+j):p[src];
  label={s:'肩颈间距',e:'上臂长度',w:'前臂长度',t:'手部长度',h:'裤腿长度',k:'大腿长度',a:'小腿长度',f:'脚部长度'}[id]
 }
 const axis=sub(p[k],pos);
 return {pos,label,value:len(axis),theta:angle(axis)}
}
function lengthSync(setBounds=true){
 const m=segment(),range=$('lengthRange'),val=$('lengthValue');
 $('lengthField').hidden=!m;$('measure').hidden=true;if(!m)return;
 if(setBounds)range.max=Math.max(60,Math.ceil(m.value*2/20)*20);
 $('lengthLabel').textContent=m.label;
 val.value=Number(m.value.toFixed(1));range.value=m.value;rangeVal(range)
}
function resizePart(b,v){
 const m=segment(b);
 if(!m||!Number.isFinite(v)||v<0||v>1e5)return;
 const target=add(m.pos,rot([v,0],m.theta));
 move(b,joint,sub(target,b.p[joint]),$('linked').checked)
}
let stretchStart=null;
$('lengthRange').oninput=e=>{
 stretchStart??=copy(scene);
 resizePart(stretchStart.actors[active],Number(e.target.value));
 $('lengthValue').value=e.target.value;rangeVal(e.target);schedule()
};
$('lengthRange').onchange=()=>{push(stretchStart);stretchStart=null;sync()};
$('lengthValue').onchange=e=>{
 const v=e.target.valueAsNumber;
 change(()=>resizePart(copy(actor()),v))
};
$('lengthValue').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
function pt(e){let r=rect||view.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function hit(e,q){
if(mode==='pan'||clean||space||e.button===1)return null;
let target=e.target.closest('[data-hit]'),id=e.target.closest('[data-actor]')?.dataset.actor;
if(target&&target.dataset.hit!=='head'&&target.dataset.hit!=='body'&&target.dataset.hit!=='staff')return [+id,target.dataset.hit];
let best=e.pointerType==='touch'?(target?13:19):11,found;
const candidates=[active,...layerOrder(scene).reverse().filter(i=>i!==active)];
if($('dots').checked)for(let i of candidates.length>2?[active]:candidates)for(let k of keys(i)){let d=dist(q,screen(scene.actors[i].p[k]));if(d<best){best=d;found=[i,k]}}
if($('dots').checked)for(let i of candidates){
 const d=dist(q,screen(rootOf(scene.actors[i])));
 if(d<(found?best:e.pointerType==='touch'?21:14)){found=[i,'root'];best=d}
}
if(found)return found;
if(target)return [+id,target.dataset.hit];
if(id!=null)return [+id,'body'];
return pickArt(hits,world(q))
}
let pendingMove=null,dragFrame=0,rect=null;
function applyMove(){
 const current=pendingMove;pendingMove=null;if(!current)return;
 const {q,shift}=current;
 if(pinch&&pointers.size>=2){const [a,b]=[...pointers.values()];zoom(pinch.z*dist(a,b)/pinch.d,mid(a,b),pinch.p);return}
 if(!drag)return;
 let d=sub(q,drag.q);
 if(drag.prev){
  move(drag.prev.actors[active],drag.k,mul(d,1/drag.s),$('linked').checked&&!shift);
  const m=segment();
  if(m&&drag.k!=='staff'){
    const tag=$('measure');tag.textContent=m.label+' '+Number(m.value.toFixed(1))+' px';
    tag.style.transform='translate(-50%,-50%) translate('+clamp(q[0],81,sw-81)+'px,'+(q[1]<95?q[1]+54:q[1]-54)+'px)';
    tag.hidden=false;
  }
 }else delta=add(drag.delta,d);
 draw()
}
function flushDrag(){
 if(dragFrame)cancelAnimationFrame(dragFrame);dragFrame=0;applyMove()
}
view.onpointerdown=e=>{
 if(!ready||e.button>1)return;
 flushDrag();rect=view.getBoundingClientRect();
 const q=pt(e),h=hit(e,q);view.setPointerCapture(e.pointerId);pointers.set(e.pointerId,q);
 if(pointers.size===2){if(drag?.prev){push(drag.prev);sync()}drag=null;$('measure').hidden=true;let [a,b]=[...pointers.values()];pinch={z,d:dist(a,b)||1,p:world(mid(a,b))};return}
 if(pointers.size>2)return;
 if(h){const [i,k]=h;select(i,k==='staff'?'c1':k);drag={k,q,prev:copy(scene),s:scale}}
 else drag={q,delta};view.classList.add('busy')
};
view.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return;
 const q=pt(e);pointers.set(e.pointerId,q);pendingMove={q,shift:e.shiftKey};
 if(!dragFrame)dragFrame=requestAnimationFrame(()=>{dragFrame=0;applyMove()})
};
function end(e){
 if(!pointers.has(e.pointerId))return;
 if(e.type==='pointerup'&&drag&&dist(pt(e),pointers.get(e.pointerId))>.01)pendingMove={q:pt(e),shift:e.shiftKey};
 flushDrag();$('measure').hidden=true;pointers.delete(e.pointerId);
 if(pointers.size<2)pinch=null;
 const prev=drag?.prev;drag=null;view.classList.remove('busy');
 if(prev)push(prev);if(!pointers.size){rect=null;sync()}
}
view.onpointerup=view.onpointercancel=view.onlostpointercapture=end;
function releaseAll(){
 flushDrag();pointers.clear();pinch=null;const prev=drag?.prev;drag=null;rect=null;view.classList.remove('busy');$('measure').hidden=true;
 if(prev){push(prev);sync()}
}
window.addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll()});
view.addEventListener('wheel',e=>{e.preventDefault();zoom(z*Math.exp(-e.deltaY*.0015),pt(e))},{passive:false});
window.addEventListener('resize',draw);new ResizeObserver(draw).observe(view);
let before;
for(let [k,,min,max] of fields){let el=$(k),num=$(k+'N');el.oninput=()=>{before??=copy(scene);adjust(k,+el.value,before.actors[active]);num.value=el.value;rangeVal(el);if(k==='turn'){$('tiltN').value=$('tilt').value=Math.round(actor().tilt);rangeVal($('tilt'))}schedule()};el.onchange=()=>{push(before);before=null;sync()};
num.onchange=()=>change(()=>adjust(k,clamp(Number(num.value),min,max),copy(actor())));num.onkeydown=e=>{if(e.key==='Enter')num.blur()}}
$('joint').onchange=e=>{clean=false;mode='pick';$('dots').checked=true;select(active,e.target.value)};
function nudge(k,step=1){if(!moves[k])return;change(()=>move(copy(actor()),joint,mul(moves[k],step),$('linked').checked))}
for(let k in moves){let id,delay,held=false,b=$(k),stop=()=>{clearTimeout(delay);clearInterval(id)};b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held=false;delay=setTimeout(()=>{held=true;id=setInterval(()=>nudge(k),70)},380)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=stop;b.onclick=e=>{if(!held||!e.detail)nudge(k);held=false}}
function syncRoster(){
 const row=$('roster'),addBtn=$('addActor'),n=scene.actors.length;
 $('count').textContent=n+' 人';
 $('removeActor').hidden=n<2;
 while(row.children.length>n+1)row.children[n].remove();
 scene.actors.forEach((a,i)=>{
  let button=row.children[i];
  if(button===addBtn){
   button=document.createElement('button');button.className='choice';
   button.innerHTML='<b aria-hidden="true"></b><img alt="" draggable="false"><span></span>';
   row.insertBefore(button,addBtn)
  }
  button.id='char'+i;button.onclick=()=>select(i);
  button.classList.toggle('active',active===i);
  button.setAttribute('aria-pressed',active===i);
  button.style.setProperty('--actor',actorColor(i));
  button.setAttribute('aria-label','第 '+(i+1)+' 位 · '+cast[a.kind]);
  button.querySelector('b').textContent=i+1;
  const img=button.querySelector('img');
  img.style.transform='scaleX('+(sideOf(a,i)?1:-1)+')';
  if(button.dataset.kind!==String(a.kind)){
   img.src=sprites['head'+a.kind*3].url;
   button.querySelector('span').textContent=cast[a.kind];button.dataset.kind=a.kind
  }
 })
}
// Spawn new cast members in a relaxed, front-facing pose without changing the existing pair.
function standingActor(i,kind,center,size,side){
 const p={head:[0,-176],neck:[0,-88],hip:[0,88],
  s1:[-32,-79],e1:[-56,-4],w1:[-69,61],t1:[-80,94],
  s2:[32,-79],e2:[56,-4],w2:[69,61],t2:[80,94],
  k1:[25,177],a1:[30,267],f1:[62,273],k2:[-25,177],a2:[-30,267],f2:[-62,273]};
 if(!side)for(const k in p)if(/^[sewt]/.test(k))p[k][0]*=-1;
 if(kind===0){p.c1=[side?-76:76,89];p.c2=[side?-80:80,273]}
 for(const k in p)p[k]=add(center,mul(p[k],size/100));
 const a={size,turn:0,tilt:0,flip:1,view:0,look:1,near:1,side,standing:true,p};
 setKind(a,i,kind);return a
}
function spawnSpot(kind,size){
 const [W,H]=sizeOf(scene),s=size/100;
 // Favour free space around heads, bodies and roots. Account for the tail on the outside.
 const samples=scene.actors.flatMap(a=>{
  const r=a.size/100,pts=[[rootOf(a),100*r],[a.p.head,130*r],[a.p.hip,77*r]];
  for(const key of Object.keys(a.p))if(/^[ewktafbqjc]/.test(key)&&enabledPoint(a,key,hasCane(scene,a)))pts.push([a.p[key],20*r]);
  return pts
 });
 let score=-Infinity,position;
 const wide=kind===2||kind===4;
 for(const side of [1,0]){
  const margin=(wide?(kind===2?318:264):130)*s+9;
  const left=side?130*s+9:margin,right=W-(side?margin:130*s+9);
  for(let j=0;j<=32;j++)for(let k=0;k<=6;k++){
   const x=left<right?left+(right-left)*j/32:W/2,y=H/2+(k-3)*Math.max(0,H/2-311*s-6)/3;
   let room=Infinity;
   for(const [[px,py],r] of samples){
    const dx=x-px,dy=Math.max(0,Math.abs(y-py)-185*s);
    room=Math.min(room,Math.hypot(dx,dy)-r);
    if(room<score-1)break
   }
   room-=Math.abs(y-H/2)*.03;
   if(room>score){score=room;position={center:[x,y],side}}
  }
 }
 return position
}
function resetActor(){
 const a=actor(),side=sideOf(a,active);
 const fresh=a.standing?standingActor(active,a.kind,rootOf(a),a.size,side):start().actors[side];
 if(!a.standing)shiftPose(fresh,mul(sub(sizeOf(scene),defaultSize),.5));
 if(a.side!==undefined)fresh.side=side;
 if(a.cane!==undefined)fresh.cane=a.cane;
 setKind(fresh,active,a.kind);scene.actors[active]=fresh
}
function insertActor(){
 const i=scene.actors.length,order=layerOrder(scene);
 const free=cast.findIndex((_,k)=>!scene.actors.some(a=>a.kind===k));
 const kind=free<0?i%cast.length:free,size=Math.max(40,Math.min(Math.max(45,76-5*Math.max(0,i-3)),Math.floor(sizeOf(scene)[1]/6.25),Math.floor(sizeOf(scene)[0]/4.9)));
 const {center,side}=spawnSpot(kind,size);
 scene.actors.push(standingActor(i,kind,center,size,side));
 stack(scene,order.concat(i));active=i;joint='root'
}
function removeActor(){
 const n=scene.actors.length;if(n<2)return;
 const order=layerOrder(scene).filter(i=>i!==active).map(i=>i>active?i-1:i);
 // Do not mirror a right-hand slot or change its accessories after deleting slot zero.
 if(active===0)scene.actors[1].side=sideOf(scene.actors[1],1);
 scene.actors.splice(active,1);stack(scene,order);
 active=Math.min(active,n-2);joint='root'
}
$('addActor').onclick=()=>{
 if(!ready)return;
 releaseAll();clean=false;mode='pick';
 change(insertActor);
 const [x,y]=screen(rootOf(actor()));
 if(x<20||x>sw-20||y<55||y>sh-55)fit();
 $('addActor').scrollIntoView({block:'nearest'});
};
$('removeActor').onclick=()=>{
 if(scene.actors.length<2)return;
 releaseAll();change(removeActor);say('已移除选中角色，可撤销')
};

$('undo').onclick=()=>step(true);$('redo').onclick=()=>step(false);
$('mirror').onclick=()=>change(()=>transform(copy(actor()),1,0,true));$('front').onclick=()=>{change(()=>stack(scene,layerOrder(scene).filter(i=>i!==active).concat(active)));say('已将选中角色置于前面')};
$('resetOne').onclick=()=>{change(()=>{resetActor();joint='root'});say('已重置当前角色，可撤销')};
$('reset').onclick=()=>{change(()=>{scene=start();active=0;joint='root'});fit();say('已还原双人姿势，可撤销')};
$('cane').onchange=e=>change(()=>{actor().cane=e.target.checked;if(!actor().cane&&joint[0]==='c')joint='root'});
$('dots').onchange=draw;$('linked').onchange=e=>{sync();say(e.target.checked?'移动关节时会带动末端，长度仍可调':'自由伸缩，仅移动选中的点')};
function refresh(){sync();draw()}
$('pick').onclick=()=>{clean=false;mode='pick';refresh()};$('pan').onclick=()=>{mode='pan';refresh()};
$('grid').onclick=()=>{clean=false;grid=!grid;refresh()};
$('ref').onclick=()=>{ref=!ref;clean=false;refresh()};$('opacity').oninput=e=>{$('opText').textContent=e.target.value+'%';rangeVal(e.target);schedule()};
$('clean').onclick=()=>{clean=!clean;$('clean').innerHTML=icon('eye')+(clean?'编辑':'预览');refresh()};
$('expand').onclick=()=>{let b=$('app').classList.toggle('full');$('expand').innerHTML=icon(b?'collapse':'expand');fit()};
$('in').onclick=()=>zoom(z*1.3);$('out').onclick=()=>zoom(z/1.3);$('fit').onclick=fit;
window.onkeydown=e=>{if($('modal').open||$('canvasDialog').open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();step(!e.shiftKey&&e.key.toLowerCase()==='z')}
else if(e.key.startsWith('Arrow')){e.preventDefault();nudge(e.key.slice(5).toLowerCase(),e.shiftKey?10:1)}
else if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();space=true;sync()}
else if(e.key==='Escape'){clean=false;mode='pick';refresh()}};
window.onkeyup=e=>{if(e.code==='Space'){space=false;sync()}};
function modal(type){
 const opened=type==='open',dl=type===true;
 $('title').textContent=opened?'打开姿势':dl?'导出姿势':'摆姿帮助';
 $('instructions').hidden=dl||opened;$('download').hidden=!dl;$('openPane').hidden=!opened;
 $('fileNote').hidden=true;
 if(!$('modal').open)$('modal').showModal();
 $('modal').scrollTop=0
}
$('help').onclick=()=>modal(false);$('close').onclick=()=>$('modal').close();
$('modal').onclick=e=>{let r=$('modal').getBoundingClientRect();if(e.target===$('modal')&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))$('modal').close()};
function note(t){$('fileNote').textContent=t;$('fileNote').hidden=false;$('fileNote').scrollIntoView({block:'nearest'})}
function chunk(scene){
const data=new TextEncoder().encode('PoseDuo\0'+JSON.stringify(scene)),block=new Uint8Array(data.length+12),v=new DataView(block.buffer);
v.setUint32(0,data.length);block.set([116,69,88,116],4);block.set(data,8);let c=0xffffffff;
for(let n=4;n<block.length-4;n++){c^=block[n];for(let m=0;m<8;m++)c=(c>>>1)^((c&1)?0xedb88320:0)}
v.setUint32(block.length-4,(c^0xffffffff)>>>0);return block
}
function extract(bytes){let v=new DataView(bytes.buffer),dec=new TextDecoder();
if(v.getUint32(0)!==0x89504e47)return checked(JSON.parse(dec.decode(bytes)));
for(let i=8;i+12<=bytes.length;){let n=v.getUint32(i);if(n+i+12>bytes.length)break;
if(v.getUint32(i+4)===0x74455874&&n<24000000){let data=dec.decode(bytes.slice(i+8,i+8+n));if(data.startsWith('PoseDuo\0'))return checked(JSON.parse(data.slice(8)))}
i+=n+12}throw Error('metadata')
}
let pngFile,counter=0,exportState=null;
function stamp(){return 'PoseDuo-'+new Date().toISOString().slice(0,19).replace(/[-:]/g,'')}
const slotsKey='pose.duo.slots.v1';
function getSlots(){
 try{const list=JSON.parse(localStorage.getItem(slotsKey)||'[]');return Array.isArray(list)?list:[]}catch{return []}
}
function writeSlots(list){
 try{localStorage.setItem(slotsKey,JSON.stringify(list));return true}
 catch{note('浏览器不能写入本机存档。请复制姿势码或下载 JSON。');return false}
}
function storePose(name){
 const now=new Date(),entry={name:name.trim()||'姿势 '+now.toLocaleString('zh-CN',{hour12:false}),time:now.getTime(),pose:copy(scene)};
 const list=getSlots();list.unshift(entry);
 if(writeSlots(list)){listSlots();note('已存入本机，可从「打开」中恢复。')}
}
function listSlots(){
 let box=$('slots');box.replaceChildren();
 const all=getSlots();
 if(!all.length){const p=document.createElement('p');p.textContent='还没有存档，点「保存当前姿势」即可留一份。';box.append(p)}
 for(const item of all){
  const row=document.createElement('div'),btn=document.createElement('button'),del=document.createElement('button');
  row.className='slot';btn.className='slotName';btn.textContent=item.name;del.className='small';del.textContent='删除';
  btn.onclick=()=>{try{restore(checked(item.pose))}catch{note('存档数据不完整，已保留当前姿势。')}};
  del.onclick=()=>{
   if(del.textContent==='删除'){del.textContent='确认删除';setTimeout(()=>del.textContent='删除',3000);return}
   if(writeSlots(getSlots().filter(it=>it.time!==item.time)))listSlots()
  };
  row.append(btn,del);box.append(row)
 }
}
$('saveLocal').onclick=()=>storePose($('saveName').value);
$('storeCurrent').onclick=()=>storePose('');
$('copyCode').onclick=async()=>{
 const field=$('outCode');
 try{await navigator.clipboard.writeText(field.value);note('姿势码已复制。')}
 catch{field.focus();field.select();field.setSelectionRange(0,field.value.length);note('已选中姿势码，请长按文本复制。')}
};
function clearDownload(id){
 const a=$(id),src=a.getAttribute('href');
 if(src?.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(src),30000);
 a.removeAttribute('href')
}
function setDownload(id,blob,name){
 clearDownload(id);
 $(id).href=URL.createObjectURL(blob);$(id).download=name
}
function dataURL(blob){
 return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(blob)})
}
function readBytes(f){
 if(f.arrayBuffer)return f.arrayBuffer();
 return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsArrayBuffer(f)})
}
function encodeCanvas(c){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('timeout')),14000);
  c.toBlob(b=>{clearTimeout(timer);if(b)resolve(b);else reject(Error('encode'))},'image/png')
 })
}
async function buildPNG(state,alpha,factor){
 const [W,H]=sizeOf(state),c=canvasOf(W*factor,H*factor),ctx=c.getContext('2d',{willReadFrequently:true});
 if(!ctx)throw Error('canvas');
 ctx.scale(factor,factor);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 paintArt(ctx,state);
 let clipped=false;
 for(let [x,y,w,h] of [[0,0,c.width,1],[0,c.height-1,c.width,1],[0,0,1,c.height],[c.width-1,0,1,c.height]]){
  if(ctx.getImageData(x,y,w,h).data.some((n,i)=>i%4===3&&n>50))clipped=true
 }
 if(!alpha){ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H)}
 const b=await encodeCanvas(c);c.width=c.height=1;
 const image=new Blob([b.slice(0,-12),chunk(state),b.slice(-12)],{type:'image/png'});
 return {clipped,image}
}
async function renderPNG(){
 const seq=++counter,alpha=$('alpha').checked,state=exportState,name=stamp();
 $('png').setAttribute('aria-disabled','true');
 $('share').hidden=true;clearDownload('png');$('sample').hidden=true;
 $('info').textContent='正在绘制…';$('fileNote').hidden=true;
 const [W,H]=sizeOf(state);
 for(const factor of W*H<=4000000?[2,1]:[1]){
  try{
   const {clipped,image}=await buildPNG(state,alpha,factor);
   if(seq!==counter)return;
   const src=await dataURL(image);if(seq!==counter)return;
   $('sample').src=src;$('sample').hidden=false;
   setDownload('png',image,name+'.png');$('png').removeAttribute('aria-disabled');
   $('info').textContent=(clipped?'角色碰到边缘，可能被裁切。':'')+(factor===1?'已降低分辨率。':'')+W*factor+' × '+H*factor+' 像素 · '+(alpha?'透明背景':'白色背景')+' · 含关节数据';
   try{pngFile=new File([image],name+'.png',{type:'image/png'});$('share').hidden=!(navigator.share&&navigator.canShare?.({files:[pngFile]}))}catch{}
   return
  }catch(err){if(seq!==counter)return;if(factor===1)$('info').textContent='无法生成图片，请下载 JSON 或复制姿势码。'}
 }
}
$('export').onclick=()=>{
 flushDrag();exportState=copy(scene);$('outCode').value=JSON.stringify(exportState);
 setDownload('json',new Blob([JSON.stringify(exportState,null,2)],{type:'application/json'}),stamp()+'.json');
 $('outText').open=false;$('saveName').value='';modal(true);renderPNG()
};
$('alpha').onchange=renderPNG;
$('share').onclick=async()=>{try{await navigator.share({files:[pngFile]})}catch(e){if(e.name!=='AbortError')note('当前浏览器不支持分享，请长按预览图保存。')}};
$('modal').addEventListener('close',()=>{counter++;pngFile=null;$('sample').removeAttribute('src');clearDownload('png');clearDownload('json')});
function restore(obj){
 change(()=>{scene=obj;active=0;joint='root';mode='pick';clean=false});fit();
 $('modal').close();say('已载入 '+scene.actors.length+' 人姿势，可撤销')
}
$('load').onclick=()=>{listSlots();$('inText').open=false;$('inCode').value='';modal('open')};
$('readCode').onclick=()=>{try{restore(checked(JSON.parse($('inCode').value.trim())))}catch{note('姿势码不完整，请从导出面板复制全部内容。')}};
async function openFile(f){
 if(!f)return;
 if(f.size>24000000){note('文件太大，请选择本站导出的 PNG 或 JSON。');return}
 try{
   const bytes=new Uint8Array(await readBytes(f));
   if(!$('modal').open||$('openPane').hidden)return;
   restore(extract(bytes))
 }catch(e){
  note(e.message==='metadata'?'图片中没有姿势数据。请使用未压缩的 PNG 原文件、JSON 或姿势码。':'无法读取此文件。请检查是否为本站导出的 PNG 原文件或 JSON。')
 }
}
$('file').onchange=e=>{const file=e.target.files[0];openFile(file);e.target.value=''};
$('openPane').ondragover=e=>e.preventDefault();
$('openPane').ondrop=e=>{e.preventDefault();openFile(e.dataTransfer.files[0])};
for(let n=0;n<3;n++)$('pose'+n).onclick=()=>change(()=>{changeHead(actor(),active,'view',n)});
$('look').onclick=()=>change(()=>changeHead(actor(),active,'look',-actor().look));
$('leg').onclick=()=>change(()=>{toggleLeg(actor());joint='k'+actor().near});
$('export').disabled=true;
$('tailReset').onclick=()=>change(()=>{if(actor().kind===4){initBlueTail(actor(),active);joint='b3'}else{initTail(actor(),active);joint='q3'}});
for(const btn of $('extras').children)btn.onclick=()=>{
 clean=false;mode='pick';$('dots').checked=true;select(active,btn.dataset.part)
};
const names={body:'身体',head:'头部',leg1:'腿一',leg2:'腿二',pant1:'裤腿一',pant2:'裤腿二',tail:'尾巴',staff:'手杖',j1:'左耳环',j2:'右耳环',mantle:'左披肩',pony:'马尾和飘带'};
const partLabel=(a,k)=>names[k]||((a.kind===2?'袖子':'手臂')+(k==='arm1'?'一 · 伸出侧':'二 · 另一侧'));
const inFront=(order)=>['arm1','arm2'].every(k=>order.indexOf(k)>order.indexOf('body'));
let listKey='',sorting=null;
function syncParts(){
 const a=actor(),order=partsFor(a);
 $('armSwap').textContent=(a.kind===2?'双袖':'双臂')+(inFront(order)?'移到身后':'移到身前');
 if($('partPanel').hidden)return;
 const key=[active,a.kind,hasCane(scene,a),...order].join('/');
 if(key===listKey)return;
 listKey=key;sorting=null;
 const visible=order.filter(k=>k!=='staff'||hasCane(scene,a)).reverse();
 $('partList').innerHTML=visible.map((id,j)=>{
  const name=partLabel(a,id);
  return '<div class="partRow '+(id.startsWith('arm')?'arms':id)+'" role="listitem" data-layer="'+id+'">'+
   '<button class="grip" tabindex="-1" aria-label="拖动'+name+'排序"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">'+[3,8,13].map(y=>'<circle cx="5" cy="'+y+'" r="1.3"/><circle cx="11" cy="'+y+'" r="1.3"/>').join('')+'</svg></button><span>'+name+'</span>'+
   '<button data-step="-1" title="'+name+'上移一层" '+(j===0?'disabled':'')+'>'+icon('up')+'</button>'+
   '<button data-step="1" title="'+name+'下移一层" '+(j===visible.length-1?'disabled':'')+'>'+icon('down')+'</button></div>'
 }).join('')
}
function reorderPart(id,target){
 if(!target||id===target)return;
 change(()=>{
  const order=partsFor(actor()).slice(),from=order.indexOf(id),to=order.indexOf(target);
  if(from<0||to<0)return;
  order.splice(from,1);order.splice(to,0,id);putParts(actor(),order)
 })
}
$('partsBtn').onclick=()=>{
 const panel=$('partPanel');panel.hidden=!panel.hidden;
 $('partsBtn').setAttribute('aria-expanded',!panel.hidden);syncParts()
};
$('armSwap').onclick=()=>change(()=>armsOver(actor(),!inFront(partsFor(actor()))));
$('partsReset').onclick=()=>change(()=>{actor().near=1;resetParts(actor())});
const listEl=$('partList');
listEl.onclick=e=>{
 const b=e.target.closest('[data-step]');if(!b)return;
 const row=b.closest('[data-layer]'),dir=Number(b.dataset.step),dest=dir<0?row.previousElementSibling:row.nextElementSibling;
 if(!dest)return;
 const id=row.dataset.layer;reorderPart(id,dest.dataset.layer);
 const button=listEl.querySelector('[data-layer="'+id+'"] [data-step="'+dir+'"]');
 if(!button.disabled)button.focus({preventScroll:true})
};
listEl.onpointerdown=e=>{
 if(!e.target.closest('.grip')||sorting||e.button!==0)return;
 const row=e.target.closest('[data-layer]');listEl.setPointerCapture(e.pointerId);
 sorting={row,pointer:e.pointerId};row.classList.add('dragging')
};
function dragTarget(e){
 let closest=null,d=Infinity;
 for(const el of listEl.children){
  const rect=el.getBoundingClientRect(),delta=Math.abs(rect.y+rect.height/2-e.clientY);
  if(delta<d){d=delta;closest=el}
 }
 return closest
}
listEl.onpointermove=e=>{
 if(sorting?.pointer!==e.pointerId)return;
 const next=dragTarget(e);
 if(sorting.target===next)return;
 sorting.target?.classList.remove('over');sorting.target=next;next.classList.add('over')
};
listEl.onpointerup=listEl.onpointercancel=listEl.onlostpointercapture=e=>{
 if(sorting?.pointer!==e.pointerId)return;
 const {row,target}=sorting;sorting=null;
 row.classList.remove('dragging');target?.classList.remove('over');
 if(e.type==='pointerup')reorderPart(row.dataset.layer,dragTarget(e)?.dataset.layer)
};
const dialogSize=$('canvasDialog'),mini=canvasOf(1,1);
$('sheetBox').append(mini);
const readSize=()=>[$('cw').valueAsNumber,$('ch').valueAsNumber];
function showSize(){
 const next=readSize(),[w,h]=next,valid=validSize(next);
 $('applySize').disabled=!valid;
 $('sheetBox').hidden=!valid;
 for(const el of $('presets').children)el.setAttribute('aria-pressed',el.dataset.size===next.join(','));
 if(!valid){$('sizeHint').textContent='宽和高都请填写 64 到 4096 之间的整数。';return}
 const scale=Math.min(660/w,230/h),r=Math.min(($('sheetPreview').clientWidth-32)/w,($('sheetPreview').clientHeight-20)/h);
 $('sheetBox').style.width=w*r+'px';$('sheetBox').style.height=h*r+'px';
 mini.width=Math.max(1,Math.round(w*scale));mini.height=Math.max(1,Math.round(h*scale));
 const ctx=mini.getContext('2d');ctx.scale(scale,scale);ctx.translate(...mul(sub(next,sizeOf(scene)),.5));paintArt(ctx,scene);
 const [oldW,oldH]=sizeOf(scene);
 $('sizeHint').textContent='以画布中心调整，人物大小不变。'+(w<oldW||h<oldH?'缩小后，画布外的部分会被裁掉。':'')+'宽高范围为 64–4096 px。'
}
function fillSize([w,h]){$('cw').value=w;$('ch').value=h;showSize()}
$('canvasBtn').onclick=()=>{releaseAll();dialogSize.showModal();fillSize(sizeOf(scene))};
$('canvasForm').oninput=showSize;
$('swapSize').onclick=()=>fillSize(readSize().reverse());
for(const el of $('presets').children)el.onclick=()=>fillSize(el.dataset.size.split(',').map(Number));
$('cancelSize').onclick=$('closeCanvas').onclick=()=>dialogSize.close();
$('canvasForm').onsubmit=e=>{
 e.preventDefault();const size=readSize();if(!validSize(size))return;
 dialogSize.close();change(()=>reframe(scene,size));fit();say('画布已设为 '+size.join(' × ')+' px')
};

Promise.all([buildSprites().then(buildCast),buildFive()]).then(()=>{
  view.innerHTML='<g id="live"></g>';
  for(let n=0;n<3;n++)$('pose'+n).insertAdjacentHTML('afterbegin','<img alt="" draggable="false">');
  $('addActor').disabled=false;
  cast.forEach((name,i)=>{
    const btn=document.createElement('button');
    btn.dataset.kind=i;btn.title=name;btn.setAttribute('aria-label','角色'+'一二三四五'[i]+' · '+name);
    btn.innerHTML='<img alt="" draggable="false" src="'+sprites['head'+i*3].url+'"><span>角色'+'一二三四五'[i]+'</span>';
    btn.onclick=()=>change(()=>{setKind(actor(),active,i);joint='root';clean=false;mode='pick'});
    $('cast').append(btn)
  });
  ready=true;$('export').disabled=false;refresh()
}).catch(e=>{console.error(e);say('角色素材加载失败，请刷新页面再试。')});
