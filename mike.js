import * as T from './assets/three.module.min.js';
export function mount(view,fallback){let dirty=false;
const sc=new T.Scene(),cam=new T.OrthographicCamera(-4,4,4,-4,.1,80),renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});
const canvas=renderer.domElement;view.append(canvas);renderer.setClearColor(0x0c0c0c,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;
canvas.addEventListener('webglcontextlost',fallback);
cam.position.set(0,0,14);cam.lookAt(0,0,0);
const root=new T.Group();sc.add(root);let layers=[];
const mat=(color,metalness=.52,roughness=.39)=>new T.MeshStandardMaterial({color,metalness,roughness});
const head=new T.Group();head.position.set(0,1.07,0);root.add(head);
const white=mat(0xfff7e5,.05,.39),felt=mat(0xd5c2a5,.04,.85),hem=mat(0x9b8569,.08,.91),stitch=mat(0xf6e4c9,.03,.87),gold=mat(0xd4a24e,.64,.25),ink=mat(0x24221d,.1,.46);
let yarn=new Uint8Array(256*256*4),seed=44;
for(let n=0;n<yarn.length;n+=4){seed=seed*16807%2147483647;let k=200+seed%56;yarn[n]=k;yarn[n+1]=k;yarn[n+2]=k-3;yarn[n+3]=255}
const tex=new T.DataTexture(yarn,256,256);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(4,2);tex.colorSpace=T.SRGBColorSpace;felt.map=tex;felt.bumpMap=tex;felt.bumpScale=.013;
function mesh(g,geo,m,x,y,z){const v=new T.Mesh(geo,m);v.position.set(x,y,z);g.add(v);return v}
const exp=(a,n)=>Math.sign(a)*Math.pow(Math.abs(a),n);
function round(g,m,x,y,z,a,b,c,n=.7){
 const geo=new T.SphereGeometry(1,48,32),p=geo.attributes.position;
 for(let i=0;i<p.count;i++)p.setXYZ(i,a*exp(p.getX(i),n),b*exp(p.getY(i),n),c*exp(p.getZ(i),n));p.needsUpdate=true;geo.computeVertexNormals();return mesh(g,geo,m,x,y,z)
}
function cord(g,m,pts,r){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),Math.max(10,pts.length*2),r,8,false),m,0,0,0)}
round(head,felt,0,0,0,1.43,1.16,1.09,.74);round(head,white,0,0,.76,1.13,.843,.46,.68);
for(let i of [-1,1]){round(head,felt,i*1.41,-.02,-.02,.23,.43,.4,.9);round(root,felt,i*.59,-2.47,0,.47,.54,.62,.77);let arm=round(root,felt,i*1.20,-1.12,.005,.36,.89,.49,.92);arm.rotation.z=i*.34;cord(root,hem,[[i*1.17,-1.46,.42],[i*1.42,-1.52,.45],[i*1.65,-1.63,.24]],.015)}
round(root,felt,0,-1.12,0,1.10,1.24,.90,.84);round(root,gold,0,-1.03,.913,.074,.61,.042,.49);
mesh(head,new T.CylinderGeometry(.047,.047,.46,32),gold,0,1.31,0);round(head,gold,0,1.68,0,.17,.17,.17,1);
const shape=(a,b,z)=>Array.from({length:145},(_,i)=>{let t=i*Math.PI/72;return [a*exp(Math.cos(t),.72),b*exp(Math.sin(t),.72),z-.075*Math.pow(Math.sin(t*2),2)]});
cord(head,hem,shape(1.113,.827,.965),.027);cord(head,felt,shape(1.14,.847,.951),.042);
const line=shape(1.157,.867,.967);const thread=new T.BufferGeometry().setFromPoints(line.map(q=>new T.Vector3(...q)));head.add(new T.LineSegments(thread,new T.LineBasicMaterial({color:0xeed7b6})));
const faceMark=cord(head,ink,[[-.39,-.01,1.23],[-.16,-.235,1.24],[.44,.31,1.23]],.079);
for(let [x,y] of [[-.39,-.01],[.44,.31]])round(faceMark,ink,x,y,1.23,.079,.079,.079,1);
const stopMark=round(head,mat(0x9b3521,.06,.47),0,0,1.224,.36,.072,.031,.6);stopMark.visible=false;
const signal=gold,glow=gold;
sc.add(new T.HemisphereLight(0xfff3df,0x766e65,1.2));for(let [x,y,z,i,c] of [[-5,6,6,2.22,0xfff6ea],[3,3,-3,3.5,0xffe2b9],[2,-2,3,.5,0x9dbad0]]){let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);sc.add(l)}
renderer.toneMappingExposure=1.02;
const mike=true;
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
