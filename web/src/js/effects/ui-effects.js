/* ===== liquid glass lens (SVG displacement map used as a backdrop filter) ===== */
const LGON=/Chrome\/|Chromium\//.test(navigator.userAgent)&&!/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
if(!LGON)document.documentElement.classList.add("nolg");
const LGSEL=".bar,.box,.info,.card.flat,.soon,.gl,.ig,.btn,.strip,.strip button,.tip,.ct";
const lgDefs=(()=>{if(!LGON)return null;const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("width","0");s.setAttribute("height","0");s.setAttribute("style","position:absolute;pointer-events:none");s.setAttribute("aria-hidden","true");const d=document.createElementNS("http://www.w3.org/2000/svg","defs");s.appendChild(d);document.body.appendChild(s);return d})();
const lgCache=new Map();
function lgId(w,h,r){const k=w+"x"+h+"x"+r;let id=lgCache.get(k);if(id)return id;id="lg"+lgCache.size;lgCache.set(k,id);
 const hw=w/2,hh=h/2,rr=Math.min(r,hw,hh),bz=Math.max(5,Math.min(rr,28)),c=document.createElement("canvas");c.width=w;c.height=h;
 const x=c.getContext("2d"),im=x.createImageData(w,h),d=im.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const px=i+.5-hw,py=j+.5-hh,qx=Math.abs(px)-(hw-rr),qy=Math.abs(py)-(hh-rr);let sd,gx,gy;
  if(qx>0&&qy>0){const l=Math.hypot(qx,qy);sd=l-rr;gx=Math.sign(px)*qx/l;gy=Math.sign(py)*qy/l}
  else if(qx>qy){sd=qx-rr;gx=Math.sign(px);gy=0}else{sd=qy-rr;gx=0;gy=Math.sign(py)}
  const dist=-sd;let a=128,b=128;
  if(dist>=0&&dist<bz){const t=1-dist/bz,m=Math.pow(t,1.6);a=128-127*gx*m;b=128-127*gy*m}
  const o=(j*w+i)*4;d[o]=a;d[o+1]=b;d[o+2]=128;d[o+3]=255}
 x.putImageData(im,0,0);
 const f=document.createElementNS("http://www.w3.org/2000/svg","filter");f.setAttribute("id",id);f.setAttribute("filterUnits","userSpaceOnUse");f.setAttribute("primitiveUnits","userSpaceOnUse");
 f.setAttribute("x","0");f.setAttribute("y","0");f.setAttribute("width",w);f.setAttribute("height",h);f.setAttribute("color-interpolation-filters","sRGB");
 f.innerHTML='<feImage href="'+c.toDataURL()+'" x="0" y="0" width="'+w+'" height="'+h+'" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="'+(bz*1.9).toFixed(1)+'" xChannelSelector="R" yChannelSelector="G"/>';
 lgDefs.appendChild(f);return id}
function lgApply(el){if(!LGON)return;const w=Math.round(el.offsetWidth),h=Math.round(el.offsetHeight);
 if(!w||!h||w>1000||h>520||w*h>420000){el.style.removeProperty("--lf");return}
 let r=parseFloat(getComputedStyle(el).borderTopLeftRadius)||0;if(r<10)r=16;
 el.style.setProperty("--lf","url(#"+lgId(w,h,Math.round(Math.min(r,w/2,h/2)))+")")}
const lgRO=typeof ResizeObserver==="function"?new ResizeObserver(es=>es.forEach(e=>lgApply(e.target))):null;
function lgScan(){if(!LGON||!lgRO)return;lgRO.disconnect();document.querySelectorAll(LGSEL).forEach(e=>lgRO.observe(e))}

/* ===== nav: glass indicator that glides between links ===== */
let LNP=null;
function navLens(){const n=document.getElementById("nav"),ln=n.querySelector(".ln");if(!ln)return;const ls=[...n.querySelectorAll("a")],on=ls.find(a=>a.classList.contains("on"));
 const to=a=>{LNP={x:a.offsetLeft,w:a.offsetWidth};ln.style.width=LNP.w+"px";ln.style.transform="translateX("+LNP.x+"px)"};
 const rest=()=>{if(on)to(on);else ln.style.width="0px"};
 if(LNP){ln.style.transition="none";ln.style.width=LNP.w+"px";ln.style.transform="translateX("+LNP.x+"px)";void ln.offsetWidth;ln.style.transition=""}
 else if(on){ln.style.transition="none";to(on);void ln.offsetWidth;ln.style.transition=""}
 rest();ls.forEach(a=>{a.addEventListener("pointerenter",()=>to(a));a.addEventListener("focus",()=>to(a));a.addEventListener("blur",rest)});n.onpointerleave=rest}

/* ===== Dock-style magnification for the segment icons ===== */
function dock(){const s=document.querySelector(".strip");if(!s)return;
 const bs=[...s.querySelectorAll("button")],tip=s.querySelector(".tip"),fine=matchMedia("(hover:hover) and (pointer:fine)").matches&&!matchMedia("(prefers-reduced-motion:reduce)").matches;
 let mx=null;
 function lay(){const one=new Set(bs.map(b=>b.offsetTop)).size===1,on=fine&&one,sl=s.getBoundingClientRect().left+s.clientLeft,w=bs[0].offsetWidth,
  c=bs.map(b=>b.offsetLeft+b.offsetWidth/2),
  sc=bs.map((b,i)=>{const base=b.classList.contains("on")?1.2:1;if(!on||mx===null)return base;const t=Math.min(1,Math.abs(mx-(sl+c[i]))/120);return Math.max(base,1+.7*Math.pow(Math.cos(t*Math.PI/2),2))}),
  e=sc.map(v=>(v-1)*w),E=e.reduce((a,b)=>a+b,0);let acc=0,hi=-1;
  bs.forEach((b,i)=>{const tx=acc+e[i]/2-E/2;acc+=e[i];b.style.setProperty("--s",sc[i].toFixed(3));b.style.setProperty("--x",on?tx.toFixed(1)+"px":"0px");b.style.setProperty("--y",on?(-(sc[i]-1)*7).toFixed(1)+"px":"0px");
   if(mx!==null&&on&&sc[i]>1.08&&(hi<0||sc[i]>sc[hi]))hi=i;
   b._tx=tx});
  if(hi<0&&mx===null)hi=bs.findIndex(b=>b.classList.contains("on"));
  if(tip){if(hi<0||!on)tip.classList.remove("on");else{const b=bs[hi];tip.textContent=b.title;tip.style.left=(c[hi]+(on?b._tx:0))+"px";tip.style.top=(b.offsetTop+w*(1-sc[hi])-(sc[hi]-1)*7-38)+"px";tip.classList.add("on")}}}
 s.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;mx=e.clientX;s.classList.remove("rest");lay()});
 s.addEventListener("pointerleave",()=>{mx=null;s.classList.add("rest");lay()});
 s.addEventListener("click",()=>setTimeout(lay,0));
 s.classList.add("rest");lay()}


function reveal(){if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 const els=[...document.querySelectorAll(".card:not(.flat),.cat h2")];
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const t=e.target;t.classList.remove("rv");io.unobserve(t);setTimeout(()=>{t.style.transitionDelay=""},900)}}),{rootMargin:"0px 0px -6% 0px",threshold:.05});
 els.forEach((el,i)=>{if(el.getBoundingClientRect().top>innerHeight*.92){el.classList.add("rv");el.style.transitionDelay=(i%3)*80+"ms";io.observe(el)}})}

