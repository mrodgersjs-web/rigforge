const find=s=>document.querySelector(s),mike=document.body.classList.contains('mike'),video=find('video'),motion=matchMedia('(prefers-reduced-motion:reduce)');
function turn(angle=0){dispatchEvent(new CustomEvent('turn',{detail:angle}))}
function setMotion(off){
 document.body.classList.toggle('paused',off);find('#pause').textContent=off?'Resume motion':'Pause motion';find('#pause').setAttribute('aria-pressed',String(off));
 if(video){if(off)video.pause();else{if(!video.src)video.src='assets/Denver.mp4';video.loop=true;video.muted=true;video.play().catch(()=>{})}}
 turn()
}
find('#pause').onclick=()=>setMotion(!document.body.classList.contains('paused'));motion.onchange=()=>setMotion(motion.matches);
document.body.classList.toggle('paused',motion.matches);
if(motion.matches)setMotion(true);else addEventListener('load',()=>{if(!document.body.classList.contains('paused'))setMotion(false)});
find('#right').onclick=()=>turn(.6);find('#left').onclick=()=>turn(-.6);
const view=find('.obj');
function fallback(){view.classList.remove('live');view.removeAttribute('tabindex');view.removeAttribute('aria-label');find('.spin').style.display='none'}
import(mike?'./mike.js':'./forge.js').then(m=>m.mount(view,fallback)).catch(e=>{console.warn('Using the static illustration.',e.message);fallback()});
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
 const pass=b.dataset.pick==='yes';
 document.querySelectorAll('[data-pick]').forEach(a=>a.setAttribute('aria-pressed',String(a===b)));
 find('#answer').textContent=mike?(pass?'Bill ten. The other two stay open until a second shipment is recorded.':'Hold that invoice. Two chairs haven’t shipped. Try billing ten instead.'):(pass?'Right call. The signature check failed. The changed file no longer has a signed record you can trust.':'Stop the release. The updated hash matches, but the original signature fails on the edited record.');
 if(!mike){let status=find('dl div:last-child dd');status.textContent='Failed';status.dataset.state='failed'}document.body.classList.toggle('hold',!pass);turn()
});
find('#copy').onclick=async e=>{const button=e.currentTarget;try{await navigator.clipboard.writeText(find('code').textContent);button.textContent='Copied'}catch{let r=document.createRange();r.selectNodeContents(find('code'));getSelection().removeAllRanges();getSelection().addRange(r);button.textContent='Text selected'}setTimeout(()=>button.textContent='Copy',2700)};
