(()=>{
if(CFG.url.includes("YOUR-"))return console.warn("Set config.js to enable accounts");
const sb=supabase.createClient(CFG.url,CFG.key),btn=document.getElementById("login");
let user=null;
const el=(t,p={})=>Object.assign(document.createElement(t),p);
btn.disabled=false;btn.textContent="Log in";
window.SITE_CONFIG=window.SITE_CONFIG||{};
window.EVENT_FLAGS=window.EVENT_FLAGS||{};
function syncEventCatalog(rows){for(const row of rows){let item=EV.find(e=>e[0]===row.slug);if(!CATS.some(c=>c[0]===row.category))continue;if(!item){item=[row.slug,row.name,row.category,"1",row.fee,"TBA",CI[row.category],{}];EV.push(item)}item[1]=row.name;item[2]=row.category;item[3]=row.team_min===row.team_max?String(row.team_min):`${row.team_min}–${row.team_max}`;item[4]=row.fee;item[7]=item[7]||{};if(row.fee!==null)item[7].Fee=row.fee===0?"Free":`৳${row.fee}`;else delete item[7].Fee;window.EVENT_FLAGS[row.slug]=row}}
const referralParam=new URLSearchParams(location.search).get("ca");if(referralParam)sessionStorage.setItem("ca_referral",referralParam);
Promise.all([sb.rpc("get_public_config"),sb.from("events").select("slug,name,category,team_min,team_max,fee,is_open,results_public"),sb.rpc("get_public_cms")]).then(([cr,er,cm])=>{if(cr.error||!cr.data)throw cr.error||new Error("Site settings unavailable");window.SITE_CONFIG=cr.data;if(!er.error)syncEventCatalog(er.data||[]);window.PUBLIC_CMS=cm.error?{}:cm.data||{};window.SITE_CONFIG_READY=true;route();loadPublicResults();btn.disabled=false}).catch(()=>{window.SITE_CONFIG={maintenance_mode:false,registrations_open:false,volunteer_apps_open:false,ca_apps_open:false,results_public:false,show_schedule:true,show_gallery:true,show_sponsors:true,show_faqs:true,show_notices:true,show_certificate_verification:false};window.PUBLIC_CMS={};window.SITE_DATA_OFFLINE=true;window.SITE_CONFIG_READY=true;route();btn.disabled=true;btn.title="Sign-in needs a connection to the event database."});
function ask(title,fields,label,run){
 const d=el("dialog"),f=el("form"),msg=el("p");msg.setAttribute("role","alert");
 f.append(el("h3",{textContent:title}));
 const no=el("button",{type:"button",className:"dialog-close",textContent:"×",ariaLabel:"Close",title:"Close",onclick:()=>d.close()});
 f.append(no);
 for(const [name,text,type="text",req=true,value] of fields){
  if(type==="note"){f.append(el("p",{className:"muted",textContent:text}));continue}
  const l=el("label",{textContent:text+" "});
  const i=Array.isArray(type)?el("select"):type==="textarea"?el("textarea"):el("input",{type});
  if(Array.isArray(type))type.forEach(([v,t])=>i.append(new Option(t,v)));
  i.name=name;i.required=req;if(value!==undefined)i.value=value;l.append(i);f.append(l)}
 const ok=el("button",{className:"btn sm",textContent:label}),paidRegistration=title.startsWith("Register:")&&fields.some(x=>x[0]==="payment_info");let slide=null;
 if(paidRegistration){ok.hidden=true;const range=el("input",{type:"range",min:0,max:100,value:0,step:1,"aria-label":"Slide to confirm paid registration"}),track=el("label",{className:"slide-confirm"},el("span",{textContent:"Slide to confirm registration"}),range);range.oninput=()=>{track.style.setProperty("--slide-progress",range.value+"%");if(+range.value===100){ok.hidden=false;f.requestSubmit();setTimeout(()=>{if(range.isConnected){range.value=0;track.style.setProperty("--slide-progress","0%");ok.hidden=true}},450)}};slide=track}
 f.append(slide||document.createTextNode(""),ok," ",msg);d.append(f);document.body.append(d);d.onclose=()=>d.remove();d.showModal();
 f.onsubmit=async e=>{e.preventDefault();ok.disabled=true;
  const v=Object.fromEntries(new FormData(f));f.querySelectorAll("[type=checkbox]").forEach(c=>v[c.name]=c.checked);
  try{const note=await run(v);if(note)msg.textContent=note;else d.close()}catch(x){msg.textContent=x.message}
  ok.disabled=false};
 return d}
const must=r=>{if(r.error)throw r.error;return r.data};
const creds=[["email","Email","email"],["password","Password (8+ characters)","password"]];
const login=()=>{const d=ask("Log in",[...creds,["isNew","I am new, create my account","checkbox",false]],"Continue",async v=>{
 const c={email:v.email,password:v.password};
 const caCode=new URLSearchParams(location.search).get("ca")||sessionStorage.getItem("ca_referral")||"";
 const data=must(v.isNew?await sb.auth.signUp({...c,options:{data:{ca_code:caCode}}}):await sb.auth.signInWithPassword(c));
 if(!data.session)return "Check your email to confirm, then log in."});
 const f=d.querySelector("form"),note=f.querySelector("[role=alert]");
 f.insertBefore(el("button",{type:"button",className:"btn o sm",textContent:"Forgot password?",onclick:async()=>{
  const m=f.elements.email;if(!m.value||!m.checkValidity()){note.textContent="Enter your email first.";return m.focus()}
  const {error}=await sb.auth.resetPasswordForEmail(m.value,{redirectTo:location.origin+location.pathname});
  note.textContent=error?error.message:"If that email has an account, a reset link is on its way."}}),note)};
const newPassword=()=>ask("Set a new password",[["password","New password (8+ characters)","password"]],"Save password",async v=>{
 must(await sb.auth.updateUser({password:v.password}));return "Password saved."});
P.my=()=>`<div class="wrap pg pre"><h1>My profile &amp; applications</h1><div class="box" id="my">Loading…</div><div id="applications" class="application-grid"></div><section class="box"><h2>Certificates</h2><div id="my-certificates">Loading…</div></section><section class="box"><h2>Notifications</h2><div id="my-notifications">Loading…</div></section></div>`;
async function showMine(){
 const box=document.getElementById("my"),apps=document.getElementById("applications");if(!box)return;
 if(!user){box.textContent="Log in to see your registrations.";loadMyNotifications();loadMyCertificates();return}
 const [{data,error},{data:me},{data:vol},{data:ca}]=await Promise.all([
  sb.from("registrations").select("status,team_name,txn_id,admin_note,events(name)").eq("user_id",user.id).order("created_at"),
  sb.from("profiles").select("exam_code").eq("id",user.id).maybeSingle(),
  sb.from("volunteer_applications").select("*").eq("user_id",user.id).maybeSingle(),
  sb.from("ca_applications").select("*").eq("user_id",user.id).maybeSingle()
 ]);
 if(error){box.textContent="Could not load your registrations. Refresh to try again.";return}
 document.getElementById("code")?.remove();
 if(me?.exam_code)box.before(el("p",{id:"code",className:"lead",textContent:"Your ID: "+me.exam_code}));
 if(!me){box.replaceChildren(el("p",{textContent:"Add your participant profile before registering or applying."}),el("button",{className:"btn sm",textContent:"Complete profile",onclick:()=>profile(showMine)}))}
 else if(!data?.length)box.replaceChildren(el("p",{textContent:"No registrations yet."}),el("a",{className:"btn sm",href:"#events",textContent:"See all events"}));else{
 const label={pending:"Pending review",approved:"Approved",rejected:"Rejected"};
 box.replaceChildren(...data.map(r=>{const row=el("div",{className:"sr"});
  row.append(el("span",{className:"t",textContent:label[r.status]||r.status}),el("span",{textContent:r.events.name+(r.team_name?" (team "+r.team_name+")":"")+(r.txn_id?" · TrxID "+r.txn_id:"")}));if(r.admin_note)row.append(el("small",{textContent:"Organizer note: "+r.admin_note}));return row}))}
  if(apps)apps.replaceChildren(applicationCard("Volunteer",vol,!!me&&!!window.SITE_CONFIG.volunteer_apps_open),applicationCard("Campus Ambassador",ca,!!me&&!!window.SITE_CONFIG.ca_apps_open));loadMyNotifications();loadMyCertificates();
 }
function statusView(app,kind,isOpen){if(!app)return null;const section=el("div",{className:"application-status"},el("p",{className:"application-state",textContent:"Status: "+app.status}));if(app.admin_note)section.append(el("p",{textContent:"Organizer note: "+app.admin_note}));if(kind==="Volunteer"&&app.status==="approved")section.append(el("p",{textContent:"Department: "+(app.assigned_department||"Pending assignment")+" · Shift: "+(app.assigned_shift||"Pending assignment")}),el("p",{textContent:"Kit issued: "+(app.kit_issued?"Yes":"Not yet")}));if(kind==="Campus Ambassador"&&app.status==="approved"){section.append(el("p",{className:"copy-row"},el("span",{textContent:"Your CA code: "+app.ca_code}),el("button",{type:"button",className:"btn o sm copy-button",dataset:{copy:app.ca_code},textContent:"Copy code"})));const u=new URL(location.pathname,location.origin);u.searchParams.set("ca",app.ca_code);section.append(el("label",{className:"field"},el("span",{textContent:"Your referral link"}),el("input",{readOnly:true,value:u.toString(),onclick:e=>e.target.select()})));loadReferrals(app.ca_code,section)}if(app.status==="pending"&&isOpen)section.append(el("button",{className:"btn o sm",textContent:"Edit application",onclick:()=>applicationForm(kind,app)}));return section}
async function loadReferrals(code,section){const {data,error}=await sb.rpc("my_ca_referral_counts",{p_code:code});if(!error&&data)section.append(el("p",{textContent:`Referrals: ${data.total_signups} total · ${data.confirmed_signups} approved / confirmed`}))}
function applicationCard(kind,app,isOpen){const card=el("section",{className:"box application-card"},el("h2",{textContent:"Apply for "+kind}),el("p",{className:"muted",textContent:app?"Your application status and organizer updates.":isOpen?"Applications are open. Complete the form to apply.":"Applications are currently closed."}));const status=app&&statusView(app,kind,isOpen);if(status)card.append(status);if(isOpen&&!app)card.append(el("button",{className:"btn sm",textContent:"Apply now",onclick:()=>applicationForm(kind,null)}));return card}
function applicationForm(kind,existing){const volunteer=kind==="Volunteer",fields=volunteer?[
 ["phone","Phone / WhatsApp","tel"],["institution","Institution"],["class_grade","Class / grade"],["preferred_department","Preferred department",[["Logistics","Logistics"],["Media","Media"],["Tech","Tech"],["Hospitality","Hospitality"],["Registration Desk","Registration Desk"]]],
 ["past_experience","Past experience (optional)","textarea",false],["availability","Availability / preferred days and hours","textarea"],["tshirt_size","T-shirt size",[["XS","XS"],["S","S"],["M","M"],["L","L"],["XL","XL"],["2XL","2XL"],["3XL","3XL"]]],["motivation","Why do you want to volunteer?","textarea"]
 ]:[ ["phone","Phone / WhatsApp","tel"],["institution","Institution"],["class_grade","Class / grade"],["social_url","Social profile URL","url"],["club_roles","Club / community roles","textarea",false],["expected_reach","Expected student reach","number"],["outreach_plan","Outreach plan","textarea"] ];
 fields.forEach(f=>{if(existing&&existing[f[0]]!==undefined)f[4]=existing[f[0]]});
 ask((existing?"Edit ":"Apply for ")+kind+" application",fields,"Save application",async values=>{if(volunteer)await sb.rpc("submit_volunteer_application",{p_data:values}).then(must);else await sb.rpc("submit_ca_application",{p_data:values}).then(must);await showMine();return "Application saved."})}
addEventListener("hashchange",showMine);
addEventListener("hashchange",loadPublicResults);
async function loadPublicResults(){const slot=document.getElementById("public-results"),h=location.hash.slice(1);if(!slot||!h.startsWith("ev-")||!window.SITE_CONFIG.results_public||!window.EVENT_FLAGS?.[h.slice(3)]?.results_public)return;const {data,error}=await sb.rpc("public_results",{p_event:h.slice(3)});if(error||!data?.length)return;const t=el("table"),head=el("tr");["Rank","Participant ID","Name","Marks"].forEach(x=>head.append(el("th",{textContent:x})));t.append(head,...data.map(r=>{const tr=el("tr");[r.rank,r.exam_code,r.full_name,r.score].forEach(v=>tr.append(el("td",{textContent:v})));return tr}));slot.replaceChildren(el("h3",{textContent:"Published results"}),t)}
async function loadMyNotifications(){const box=document.getElementById("my-notifications");if(!box)return;if(!user){box.textContent="Log in to see notifications.";return}const {data,error}=await sb.rpc("my_notifications");if(error){box.textContent="Notifications are unavailable right now.";return}box.replaceChildren(...(data||[]).map(n=>{const row=el("article",{className:"notification-item"},el("h3",{textContent:n.title}),el("p",{textContent:n.body}),el("time",{textContent:new Date(n.created_at).toLocaleString()}));if(n.link&&/^https?:\/\//i.test(n.link))row.append(el("a",{href:n.link,target:"_blank",rel:"noopener noreferrer",textContent:"Open"}));if(!n.read_at)row.append(el("button",{type:"button",className:"btn o sm",textContent:"Mark read",onclick:async()=>{await sb.from("user_notifications").update({read_at:new Date().toISOString()}).eq("id",n.id);row.classList.add("read");row.querySelector("button")?.remove()}}));return row}));if(!data?.length)box.textContent="No notifications yet."}
async function loadMyCertificates(){const box=document.getElementById("my-certificates");if(!box)return;if(!user){box.textContent="Log in to see certificates issued to you.";return}const {data,error}=await sb.rpc("my_certificates");if(error){box.textContent="Certificates are unavailable right now.";return}box.replaceChildren(...(data||[]).map(c=>{const url=new URL("/verify/",location.origin);url.searchParams.set("code",c.code);return el("article",{className:"notification-item"},el("h3",{textContent:c.recipient_type+(c.event?" · "+c.event:"")}),el("p",{className:"copy-row"},el("span",{textContent:"Code: "+c.code}),el("button",{type:"button",className:"btn o sm copy-button",dataset:{copy:c.code},textContent:"Copy code"})),el("a",{href:url.toString(),textContent:"Verify certificate"}))}));if(!data?.length)box.textContent="No certificates have been issued to this account yet."}
window.mountPublicFeatures=()=>{
 const form=document.getElementById("public-support-form");if(form&&!form.dataset.bound){form.dataset.bound="1";form.onsubmit=async ev=>{ev.preventDefault();if(!form.reportValidity()){window.GlassUI?.shake(form);return}const button=form.querySelector("button[type=submit]"),msg=form.querySelector('[role="status"]'),v=Object.fromEntries(new FormData(form));button.disabled=true;button.textContent="Sending…";try{const {error}=await sb.from("support_tickets").insert({user_id:user?.id||null,name:v.name.trim(),email:v.email.trim().toLowerCase(),subject:v.subject.trim(),message:v.message.trim()});if(error)throw error;form.reset();msg.textContent="Your message has been sent to the event team.";button.textContent="✓ Sent";await new Promise(r=>setTimeout(r,1400))}catch(x){msg.textContent=x.message||"Could not send your message.";window.GlassUI?.shake(form)}button.disabled=false;button.textContent="Send message"}}
 const stage=document.querySelector("[data-teaser-stage]"),play=stage?.querySelector("[data-video-play]");if(stage&&play&&!stage.dataset.bound){stage.dataset.bound="1";play.onclick=()=>{const url=window.SITE_CONFIG?.teaser_video_url||"https://www.facebook.com/share/r/1CWLD845Nu/",player=stage.querySelector("[data-teaser-player]"),fallback=stage.querySelector("[data-teaser-fallback]");player.replaceChildren();fallback.href=url;let parsed;try{parsed=new URL(url,location.href)}catch{parsed=null}if(!parsed){window.GlassUI?.shake(stage);return}const path=parsed.pathname.toLowerCase();if(/\.(mp4|webm)$/.test(path)){const v=el("video",{controls:true,autoplay:true,playsInline:true,src:parsed.href});v.setAttribute("playsinline","");player.append(v)}else{let embed="";if(parsed.hostname.includes("youtu.be")){embed="https://www.youtube-nocookie.com/embed/"+parsed.pathname.slice(1)+"?autoplay=1&playsinline=1"}else if(parsed.hostname.includes("youtube.com")){const id=parsed.searchParams.get("v")||parsed.pathname.match(/\/embed\/([^/]+)/)?.[1];if(id)embed="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(id)+"?autoplay=1&playsinline=1"}else if(parsed.hostname.endsWith("facebook.com")){embed="https://www.facebook.com/plugins/video.php?href="+encodeURIComponent(parsed.href)+"&show_text=false&autoplay=true"}if(embed){player.append(el("iframe",{src:embed,title:"SCPSC Carnival video teaser",allow:"autoplay; encrypted-media; picture-in-picture",allowFullscreen:true,loading:"lazy",referrerPolicy:"no-referrer-when-downgrade"}))}else{window.GlassUI?.shake(stage);return}}stage.classList.add("playing");stage.querySelector(".teaser-poster")?.setAttribute("hidden","");play.hidden=true;player.hidden=false;fallback.hidden=false}}
 window.GlassUI?.mount(document)
}
const profile=then=>ask("Your details",[["full_name","Full name"],["phone","Phone","tel"],["school","School or college"],
 ["class","Class",[...[5,6,7,8,9,10,11,12].map(n=>[n,"Class "+n]),[13,"University"]]],
 ["guardian_phone","Guardian phone (if under 18)","tel",false],["consent","My guardian knows and consents (if under 18)","checkbox",false]],"Save details",async v=>{
 must(await sb.from("profiles").upsert({...v,id:user.id,class:+v.class,referred_by_ca:user.user_metadata?.ca_code||null}));then()});
async function register(slug){
 if(!user)return login();
 const p=must(await sb.from("profiles").select("id").eq("id",user.id).maybeSingle());
 if(!p)return profile(()=>register(slug));
 const e=must(await sb.from("events").select("*").eq("slug",slug).single());
 const f=[];
 if(e.team_max>1){f.push(["team","Team name"]);for(let i=1;i<e.team_max;i++)f.push(["m"+i,"Teammate "+i+" email","email",i<e.team_min])}
 if(e.fee>0){f.push(["txn","Payment transaction ID (required unless fully discounted)","text",false]);f.push(["payer_phone","Sender phone / bKash, Nagad or Rocket number","tel",false]);f.push(["promo","Promo code (optional)","text",false])}
 if(e.fee>0){const pay=window.SITE_CONFIG;f.unshift(["payment_info",`Payment: ৳${e.fee}. bKash ${pay.bkash_number||"—"} · Nagad ${pay.nagad_number||"—"} · Rocket ${pay.rocket_number||"—"}. ${pay.payment_instructions||""}`,"note"]);}
 f.push(["agree","I accept the privacy policy and fest protocols","checkbox"]);
 ask("Register: "+e.name,f,"Register",async v=>{
  must(await sb.rpc("register",{p_event:slug,p_team:v.team||null,p_txn:v.txn||null,p_members:Object.keys(v).filter(k=>/^m\d/.test(k)&&v[k]).map(k=>v[k]),p_payer_phone:v.payer_phone||null,p_promo:v.promo||null}));
  showMine();return "Registered. Status: pending review."})}
let shown=null;
sb.auth.onAuthStateChange((event,s)=>{user=s?.user||null;btn.textContent=user?"Log out":"Log in";btn.disabled=false;
 setTimeout(()=>{
  if(event==="PASSWORD_RECOVERY")newPassword();
  const id=user?.id||"";if(id===shown)return;shown=id;
  const at=NAV.findIndex(n=>n[0]==="my");
  if(user&&at<0)NAV.push(["my","My registrations"]);
  if(!user&&at>=0)NAV.splice(at,1);
  route();showMine()})});
btn.onclick=()=>user?sb.auth.signOut():login();
document.addEventListener("click",e=>{const b=e.target.closest("[data-reg]");if(b)register(b.dataset.reg).catch(x=>alert(x.message))});
})();
