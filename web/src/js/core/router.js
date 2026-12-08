let pend=null,timer=null;
function scrollTo_(id){const el=document.getElementById(id);if(!el)return;el.scrollIntoView({block:id.startsWith("cat-")?"start":"center"});if(id.startsWith("c-")){el.classList.add("hi");setTimeout(()=>el.classList.remove("hi"),1800)}}
function route(){if(window.SITE_CONFIG_READY!==true)return;const h=location.hash.slice(1)||"home";let r=h,html;
 const cfg=window.SITE_CONFIG||{},allowedNav=NAV.filter(n=>!(n[0]==="schedule"&&!cfg.show_schedule)&&!(n[0]==="gallery"&&!cfg.show_gallery));
 const login=document.getElementById("login");if(login)login.hidden=!!cfg.maintenance_mode;
 if(cfg.maintenance_mode){html=`<div class="wrap pg pre"><div class="box maintenance"><h1>We’ll be back soon</h1><p></p></div></div>`;r="home"}
 else if(h.startsWith("ev-")){html=P.detail(h.slice(3));r="events"}else{html=(P[h]||P.home)();if(!P[h])r="home"}
 if(!cfg.maintenance_mode&&((h==="schedule"&&!cfg.show_schedule)||(h==="gallery"&&!cfg.show_gallery)))html=`<div class="wrap pg"><h1>${h==="schedule"?"Schedule":"Gallery"}</h1><p class="lead">This section is temporarily unavailable.</p></div>`;
 $("#app").innerHTML=html;clearInterval(timer);
 const nav=$("#nav");nav.innerHTML='<i class="ln"></i>'+allowedNav.map(n=>`<a href="#${n[0]}" class="${n[0]===r?"on":""}">${n[1]}</a>`).join("");
 if(cfg.maintenance_mode){$("#app .maintenance p").textContent=cfg.maintenance_message||"We will be back shortly."}
 else if(cfg.announcement_enabled&&cfg.announcement_text){const b=document.createElement("div");b.className="site-announcement";b.textContent=cfg.announcement_text;if(cfg.announcement_url&&/^https?:\/\//i.test(cfg.announcement_url)){const a=document.createElement("a");a.href=cfg.announcement_url;a.rel="noopener";a.textContent="Details";b.append(" ",a)}$("#app").prepend(b);}
 if(!cfg.maintenance_mode){for(const s of document.querySelectorAll("#app section")){const h2=s.querySelector("h2");if(!h2)continue;const text=h2.textContent.toLowerCase();if((!cfg.show_sponsors&&text.includes("partners and sponsors"))||(!cfg.show_faqs&&text==="faq")||(!cfg.show_notices&&text.includes("notices")))s.hidden=true}}
 if(typeof renderPublicCMS==="function")renderPublicCMS();if(typeof window.mountPublicFeatures==="function")window.mountPublicFeatures();
 if(r!=="home"&&r!=="maintenance"){$("#foot").hidden=false}else $("#foot").hidden=!!cfg.maintenance_mode;
 document.title=(h==="home"?"":(NAV.find(n=>n[0]===r)||[0,h])[1]+" · ")+"SCPSC National Tech Carnival 2027";
 if($("#tiles"))cd();
 lgScan();dock();navLens();reveal();
 if(pend){const t=pend;pend=null;setTimeout(()=>scrollTo_(t),50)}else scrollTo({top:0,behavior:"instant"})}
document.addEventListener("click",e=>{const a=e.target.closest("[data-go]"),b=e.target.closest("[data-cat]");
 if(a){if(location.hash.slice(1)==="events"){e.preventDefault();scrollTo_(a.dataset.go)}else pend=a.dataset.go}
 if(b&&location.hash.slice(1)!=="events"){pend="cat-"+b.dataset.cat;location.hash="#events"}else if(b){document.querySelectorAll(".strip button").forEach(x=>x.classList.toggle("on",x===b));scrollTo_("cat-"+b.dataset.cat)}});
addEventListener("hashchange",route);route();

/* phone menu */
(()=>{const h=document.querySelector("header"),b=document.createElement("button");
b.type="button";b.id="menu";b.className="btn o sm";b.textContent="Menu";b.setAttribute("aria-controls","nav");
const set=o=>{h.classList.toggle("open",o);b.setAttribute("aria-expanded",o)};
b.onclick=()=>set(!h.classList.contains("open"));set(false);
h.querySelector(".bar").prepend(b);
addEventListener("hashchange",()=>set(false));
document.getElementById("nav").addEventListener("click",e=>{if(e.target.closest("a"))set(false)});
addEventListener("keydown",e=>{if(e.key==="Escape")set(false)});
document.addEventListener("click",e=>{if(!h.contains(e.target))set(false)})})();
