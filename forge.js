import * as T from './assets/three.module.min.js';
export function mount(view,fallback){let dirty=false;
const sc=new T.Scene(),cam=new T.OrthographicCamera(-4,4,4,-4,.1,80),renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});
const canvas=renderer.domElement;view.append(canvas);renderer.setClearColor(0x0c0c0c,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;
canvas.addEventListener('webglcontextlost',fallback);
cam.position.set(0,0,14);cam.lookAt(0,0,0);
const root=new T.Group();sc.add(root);let layers=[];
const mat=(color,metalness=.52,roughness=.39)=>new T.MeshStandardMaterial({color,metalness,roughness});
const basic=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
const body=mat(0x292a2a),edge=mat(0x6b6a66,.77,.27),black=mat(0x0d0e0e,.29),steel=mat(0x9e9c94,.73,.25),ceramic=mat(0x2c2c29,.34,.33),brass=mat(0xc19551,.69,.29),alloy=mat(0xe9c680,.65,.21),board=mat(0x222421,.4,.49),voidM=basic(0x080908),signal=basic(0xffcf70),type=basic(0xf5ecd2),ebb=basic(0x7b6744),dim=basic(0x353532);
const cube=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,16),batches=new Map();
function batch(g,geo,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 const key=g.id+':'+geo.id+':'+m.id;if(!batches.has(key))batches.set(key,{g,geo,m,arr:[]});let a=batches.get(key).arr;
 a.push(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d)));
}
const box=(g,m,x,y,z,w,h,d,...rot)=>batch(g,cube,m,x,y,z,w,h,d,...rot);
const pin=(g,m,x,y,z,r,h,rx=0)=>batch(g,cyl,m,x,y,z,r,h,r,rx);
function plate(g,m,y,w,h,d,r=.10,x=0,z=0){
 const path=new T.Shape(),a=w/2,b=d/2;path.moveTo(-a+r,-b);path.lineTo(a-r,-b);path.quadraticCurveTo(a,-b,a,-b+r);path.lineTo(a,b-r);path.quadraticCurveTo(a,b,a-r,b);path.lineTo(-a+r,b);path.quadraticCurveTo(-a,b,-a,b-r);path.lineTo(-a,-b+r);path.quadraticCurveTo(-a,-b,-a+r,-b);
 const bev=Math.min(h*.22,.027);let geo=new T.ExtrudeGeometry(path,{depth:h-bev*2,bevelThickness:bev,bevelSize:bev,bevelSegments:3,curveSegments:5});geo.translate(0,0,-h/2+bev);geo.rotateX(-Math.PI/2);
 let mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);g.add(mesh);
}
function label(g,str,x,y,z,w,h,top=false,col='#e3dbc4'){
 let a=document.createElement('canvas');a.width=768;a.height=Math.max(36,Math.round(768*h/w));let c=a.getContext('2d');c.font='600 '+Math.round(a.height*.76)+'px Mono,monospace';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(str,a.width/2,a.height/2,w/h*a.height*.97);let tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 let mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));mesh.position.set(x,y,z);if(top)mesh.rotation.x=-Math.PI/2;g.add(mesh)
}
function light(x,y,z,p,c){let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);sc.add(l)}
sc.add(new T.HemisphereLight(0xfff9ee,0x45433e,1.1));light(-4,7,4,3.9,0xfff8ed);light(4,3,-5,4.4,0xffdea4);light(2,0,4,1.1,0xfff9ef);
const glow=new T.PointLight(0xffb443,3.8,3.8,1.6);glow.position.set(0,.68,1);root.add(glow);
for(let n=0;n<4;n++){
 let g=new T.Group();layers.push(g);root.add(g);
 plate(g,black,-.18,4.26,.15,3.36);plate(g,n===2?brass:edge,-.105,4.33,.055,3.43);
 plate(g,body,.025,4.34,.235,3.44);plate(g,n===2?alloy:steel,.148,4.29,.041,3.39);
 plate(g,n===3?ceramic:board,.18,4.21,.055,3.31);
 for(let side of [-1,1]){
 for(let i=0;i<36;i++)box(g,black,side*2.194,.025,(i-17.5)*.085,.023,.155,.047);
 for(let z of [-1.45,1.45]){pin(g,black,side*1.93,.223,z,.072,.035);pin(g,steel,side*1.93,.244,z,.048,.017);box(g,black,side*1.93,.254,z,.069,.009,.013,0,.64,0)}
 for(let z of [-1.53,1.53]){box(g,edge,side*2.142,.02,z,.122,.21,.14)}
 }
 // Machined face with vent fins, handles, index lights and silk-screened layer names.
 box(g,black,0,.02,1.737,4.01,.212,.044);
 for(let i=0;i<30;i++)box(g,i%5?edge:steel,-1.02+i*.078,.024,1.763,.026,.144,.034,0,0,-.24);
 for(let i=0;i<6;i++)box(g,i<3?(n===2?signal:type):dim,1.48+i*.065,.025,1.766,.034,.074,.025);
 for(let s of [-1,1]){
 box(g,steel,s*1.97,.028,1.79,.055,.255,.125);box(g,black,s*1.971,.023,1.857,.031,.077,.014);
 pin(g,black,s*1.97,.02,1.865,.017,.009,Math.PI/2)}
 label(g,['01  BUILD','02  HASH','03  SIGN','04  VERIFY'][n],-1.53,.02,1.763,.65,.115);
 if(n!==3){
  for(let side of [-1,1])for(let i=0;i<9;i++){
   let z=(i-4)*.294;
   box(g,black,side*1.54,.257,z,.66,.10,.22);
   box(g,ceramic,side*1.54,.318,z,.58,.026,.175);
   for(let j=0;j<4;j++)box(g,brass,side*1.168,.239,z-.08+j*.052,.082,.03,.026);
   box(g,n===2?alloy:edge,side*.86,.219,z,.48,.019,.012);
  }
  plate(g,black,.254,1.5,.083,1.5,.06);plate(g,n===2?alloy:edge,.31,1.31,.06,1.31,.05);plate(g,body,.35,1.18,.04,1.18,.04);
  label(g,n===2?'SIGN':n===1?'HASH':'BUILD',0,.374,0,.7,.2,true);
  for(let j=-16;j<=16;j++){for(let side of [-1,1]){box(g,brass,j*.05,.225,side*.98,.014,.024,.37);box(g,edge,j*.05,.223,side*1.3,.027,.025,.125)}}
  box(g,n===2?signal:brass,0,.222,1.564,3.45,.032,.054);
 }else{
  for(let side of [-1,1])for(let i=0;i<16;i++){
   let x=side*(.92+i*.061);
   box(g,black,x,.219,0,.038,.026,2.45);box(g,edge,x+.017,.235,0,.009,.01,2.43)}
  plate(g,black,.224,1.63,.05,1.63,.1);plate(g,brass,.264,1.48,.041,1.48,.09);plate(g,black,.296,1.4,.035,1.4,.08);
  const map=new T.TextureLoader().load('assets/MR.svg',()=>{dirty=true;requestAnimationFrame(update)});map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  let mark=new T.Mesh(new T.PlaneGeometry(.96,.96),new T.MeshBasicMaterial({map,transparent:true,toneMapped:false}));mark.rotation.x=-Math.PI/2;mark.position.y=.318;g.add(mark);
  label(g,'R I G F O R G E',0,.224,1.2,1.56,.19,true);
  for(let i=0;i<23;i++)box(g,i%5?edge:brass,(i-11)*.067,.224,-1.23,.026,.018,i%5?.122:.25)
 }
}
for(const {g,geo,m,arr} of batches.values()){let im=new T.InstancedMesh(geo,m,arr.length);arr.forEach((t,i)=>im.setMatrixAt(i,t));g.add(im)}
const mike=false;
let spin=0,drag=null,aim=0,last=0;
function paint(t){
 if(mike){
 root.rotation.set(.01,spin+.22-.65*t,.015);head.rotation.y=-.1+.4*t;head.rotation.z=.04-.125*t;faceMark.visible=!document.body.classList.contains('hold');stopMark.visible=!faceMark.visible;
 }else{
 root.rotation.set(.47+t*.26,spin-.67+t*1.86,-.07+t*.12,'XYZ');
 layers.forEach((g,k)=>{g.position.set(k===1?-.85*t:0,(k-1.5)*(.84+t*.34),k===1?.64*t:0)});
 signal.color.setHex(document.body.classList.contains('hold')||t>.5?0xff6930:0xffca65)
 }
 renderer.render(sc,cam);view.classList.add('live');dirty=false
}
function size(){
 const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;
 const ratio=w/h,sz=mike?Math.max(6.42,4.6/ratio):Math.max(6.24,6.6/ratio);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,1120/Math.max(w,h)));renderer.setSize(w,h,false);
 Object.assign(cam,{left:-sz*ratio/2,right:sz*ratio/2,top:sz/2,bottom:-sz/2});cam.updateProjectionMatrix();paint(aim)
}
new ResizeObserver(size).observe(view);size();
view.onpointerdown=e=>{drag=[e.clientX,spin];view.setPointerCapture(e.pointerId)};
view.onpointermove=e=>{if(drag){spin=drag[1]+(e.clientX-drag[0])*.013;paint(aim)}};
view.onpointerup=view.onpointercancel=()=>drag=null;
let ticking=false;
function update(){ticking=false;aim=document.body.classList.contains('paused')?0:Math.min(1,scrollY/Math.max(1,innerHeight));view.parentNode.style.setProperty('--deg',aim*112+'deg');if(view.getBoundingClientRect().bottom>0&&(aim!==last||dirty)){paint(aim);last=aim}}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(update)}},{passive:true});
addEventListener('turn',e=>{spin+=Number(e.detail)||0;dirty=true;update()});
view.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();spin+=e.key==='ArrowLeft'?-.5:.5;paint(aim)}});
update();setTimeout(update,600)
}
