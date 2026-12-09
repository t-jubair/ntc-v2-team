/* NTC 1.0 v2 — multi-milestone countdown.
   Three milestones are always shown (registration opens, registration closes, carnival begins);
   the big flip clock follows whichever one matters right now. */
function parts(t){const d=t-nowMs();if(d<=0)return null;const r=Math.floor(d/1e3);return[Math.floor(r/86400),Math.floor(r%86400/3600),Math.floor(r%3600/60),r%60]}
function cd(){clearInterval(timer);const U=["Days","Hours","Minutes","Seconds"];$("#tiles").innerHTML=U.map(u=>`<div class="tile"><div class="fl"><div class="t"><span>00</span></div><div class="b"><span>00</span></div><div class="f"><div class="ff"><span>00</span></div><div class="fb"><span>00</span></div></div></div><small>${u}</small></div>`).join("");
 const fl=[...document.querySelectorAll(".fl")],old=[];
 const set=(f,s,v)=>{f.querySelector(s).textContent=v},all=(f,v)=>["t","b","ff","fb"].forEach(c=>set(f,"."+c+" span",v));
 const MS=[["opens","Registration opens","Opened"],["closes","Registration closes","Closed"],["start","Carnival begins","Started"]];
 const msBox=document.getElementById("cd-ms"),cta=document.getElementById("cd-cta"),ph=document.getElementById("cd-phase");
 if(msBox)msBox.innerHTML=MS.map(m=>`<div class="ms" data-ms="${m[0]}"><span class="ms-dot" aria-hidden="true"></span><small>${m[1]}</small><b class="ms-date"></b><span class="ms-left"></span></div>`).join("");
 const short=t=>{const v=parts(t);if(!v)return"";return v[0]>0?`in ${v[0]}d ${v[1]}h`:v[1]>0?`in ${v[1]}h ${v[2]}m`:`in ${v[2]}m ${v[3]}s`};
 const COPY={
  pre:["Registration opens in",w=>`Registration opens on ${fmtDhaka(w.opens)}. Create your account now so you're ready.`],
  open:["Registration closes in",w=>`Registration is open until ${fmtDhaka(w.closes)}.`],
  closed:["The carnival starts in",w=>`Online registration has closed. See you on campus on ${fmtDhaka(w.start,{day:"numeric",month:"long"})}.`],
  live:["The carnival is live · ends in",()=>"Happening now at SCPSC, Savar Cantonment."],
  over:["NTC 1.0 has wrapped up",()=>"Thank you to every participant, volunteer, partner and guest."]};
 const CTA={
  pre:()=>`${(window.SITE_CONFIG||{}).notify_open===false?"":`<form class="notify" id="notify-form" novalidate><label class="sr-only" for="notify-email">Email address</label><input id="notify-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="200" placeholder="Your email address" required><button class="btn" type="submit">Notify me</button><p class="notify-msg" role="status" aria-live="polite"></p></form>`}<p class="cta-alt">or <a href="#register">create your account now</a> — registration for events opens on ${fmtDhaka(when().opens,{day:"numeric",month:"short"})}.</p>`,
  open:()=>`<div class="row"><a class="btn" href="#events">Register for an event</a><a class="btn o" href="#register">Create an account</a></div>`,
  closed:()=>`<div class="row"><a class="btn" href="#schedule">See the schedule</a><a class="btn o" href="#events">Explore events</a></div>`,
  live:()=>`<div class="row"><a class="btn" href="#schedule">Today's schedule</a><a class="btn o" href="#events">Results by event</a></div>`,
  over:()=>`<div class="row"><a class="btn" href="#gallery">See the gallery</a><a class="btn o" href="/verify/">Verify a certificate</a></div>`};
 const FOCUS={pre:"opens",open:"closes",closed:"start",live:"start",over:""};
 let lastPhase=null;
 const tick=()=>{const w=when(),p=phase(),now=nowMs(),target=p==="pre"?w.opens:p==="open"?w.closes:p==="closed"?w.start:p==="live"?w.end:null,v=target?parts(target):null;
  if(p!==lastPhase){lastPhase=p;if(ph)ph.textContent=COPY[p][0];$("#cdm").textContent=COPY[p][1](w);if(cta)cta.innerHTML=CTA[p]();document.getElementById("tiles").hidden=p==="over";const sec=document.getElementById("countdown");if(sec)sec.dataset.phase=p}
  msBox?.querySelectorAll(".ms").forEach(el=>{const k=el.dataset.ms,t=w[k],done=now>=t.getTime(),m=MS.find(x=>x[0]===k);
   el.classList.toggle("is-now",FOCUS[p]===k);el.classList.toggle("is-done",done);
   el.querySelector(".ms-date").textContent=fmtDhaka(t);el.querySelector(".ms-left").textContent=done?"✓ "+m[2]:short(t)});
  const vals=v||[0,0,0,0];
  fl.forEach((f,i)=>{const s=String(vals[i]).padStart(2,"0"),p=old[i];if(p===s)return;old[i]=s;
   if(p===undefined){all(f,s);return}
   clearTimeout(f._t);set(f,".t span",s);set(f,".b span",p);set(f,".ff span",p);set(f,".fb span",s);
   f.classList.remove("go");void f.offsetWidth;f.classList.add("go");
   f._t=setTimeout(()=>{all(f,s);f.classList.remove("go")},620)})};
 tick();timer=setInterval(tick,1000)}

/* "Notify me" sign-up (works on any page that renders #notify-form) */
document.addEventListener("submit",async e=>{const f=e.target.closest("#notify-form");if(!f)return;e.preventDefault();
 const msg=f.querySelector(".notify-msg"),btn=f.querySelector("button"),email=f.email.value.trim();
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)){msg.textContent="Enter a valid email address.";msg.dataset.state="bad";f.email.focus();return}
 const sb=window.NTC_SB;if(!sb){msg.textContent="Can't reach the server right now. Please try again shortly.";msg.dataset.state="bad";return}
 btn.disabled=true;msg.textContent="Adding you to the list…";msg.dataset.state="";
 const {error}=await sb.rpc("subscribe_notify",{p_email:email,p_name:""});
 btn.disabled=false;
 if(error){msg.textContent=(error.message||"Something went wrong").replace(/^.*?: /,"");msg.dataset.state="bad";return}
 f.reset();msg.textContent="You're on the list. We'll email you when registration opens.";msg.dataset.state="ok"});
