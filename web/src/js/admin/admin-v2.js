// v2 admin polish (additive only): brand, menu search, phone-friendly tables. Removes nothing.
(()=>{
const out=document.getElementById("out");if(!out)return;
document.title="Admin · NTC 1.0";
const KEYS={"payment queue":"bkash nagad rocket trx transaction money fee verify","participants":"students people profiles search directory","segments & results":"marks scores ranking winners","typing rankings":"typing exam speed","volunteer queue":"volunteers applications shifts kit","campus ambassadors":"ca referral codes discount","gate pass scanner":"qr scan entry","check-in desk":"attendance checkin","walk-in roster":"walkin offline cash","certificates":"certificate issue verify","event setup":"segments events fees teams rules add","cyber pass":"quiz pass","site controls":"maintenance registration dates opens deadline announcement payment numbers switches","website cms":"content pages faq sponsors notices gallery","notifications":"notify message push alert","support inbox":"help tickets messages contact","bulk tools & backup":"export csv backup bulk","duplicates & institutions":"merge schools institutions duplicate","participant controls & teams":"ban suspend team roster leader","judging locks":"lock marks tiebreak","trash":"deleted restore","security settings":"sessions logout revoke","admin access":"accounts roles users organizers","audit log":"history log changes"};
const norm=s=>String(s||"").toLowerCase().replace(/\s+/g," ").trim();
function installBtn(side){const f=side.querySelector(".sidebar-foot");if(!f||f.querySelector("[data-install-app]"))return;const b=Object.assign(document.createElement("button"),{type:"button",className:"btn secondary sidebar-install",textContent:"Install admin app",hidden:true});b.setAttribute("data-install-app","");f.prepend(b)}
function brand(side){const b=side.querySelector(".admin-brand");if(!b||b.dataset.v2)return;b.dataset.v2="1";
 b.replaceChildren(Object.assign(document.createElement("img"),{className:"brand-logo",src:"/public/icons/mark-transparent.webp",alt:"",width:36,height:36}),
  Object.assign(document.createElement("span"),{innerHTML:"<b>NTC 1.0</b><small>Admin console</small>"}))}
function search(side){if(side.querySelector(".nav-search"))return;const nav=side.querySelector(".admin-nav");if(!nav)return;
 const wrap=document.createElement("div");wrap.className="nav-search";
 const inp=Object.assign(document.createElement("input"),{type:"search",placeholder:"Search menu",autocomplete:"off",spellcheck:false});
 inp.setAttribute("aria-label","Search the admin menu");
 const kbd=Object.assign(document.createElement("kbd"),{textContent:"/"});kbd.setAttribute("aria-hidden","true");
 const empty=Object.assign(document.createElement("p"),{className:"nav-empty",textContent:"No section matches.",hidden:true});
 wrap.append(inp,kbd);nav.before(wrap);nav.after(empty);
 const apply=()=>{const q=norm(inp.value);let any=0;side.querySelectorAll(".nav-group").forEach(g=>{let n=0;g.querySelectorAll(".nav-item").forEach(i=>{const name=norm(i.firstChild?.textContent||i.textContent),hit=!q||name.includes(q)||(KEYS[name]||"").includes(q);i.hidden=!hit;if(hit)n++});g.hidden=!n;g.classList.toggle("searching",!!q);any+=n});empty.hidden=!!any;wrap.classList.toggle("has-q",!!q)};
 inp.addEventListener("input",apply);
 inp.addEventListener("keydown",e=>{if(e.key==="Enter"){const f=[...side.querySelectorAll(".nav-item")].find(i=>!i.hidden);if(f){f.click();inp.value="";apply()}}if(e.key==="Escape"){inp.value="";apply();inp.blur()}if(e.key==="ArrowDown"){e.preventDefault();[...side.querySelectorAll(".nav-item")].find(i=>!i.hidden)?.focus()}});
 side._v2apply=apply}
function focusSearch(){const shell=document.querySelector(".admin-shell");if(!shell)return;if(matchMedia("(max-width:960px)").matches&&!shell.classList.contains("sidebar-open"))shell.querySelector(".menu-toggle")?.click();setTimeout(()=>shell.querySelector(".nav-search input")?.focus(),60)}
document.addEventListener("keydown",e=>{const t=e.target,typing=t&&(t.isContentEditable||/^(input|textarea|select)$/i.test(t.tagName));
 if((e.key==="k"||e.key==="K")&&(e.metaKey||e.ctrlKey)){e.preventDefault();focusSearch()}else if(e.key==="/"&&!typing){e.preventDefault();focusSearch()}});
function labelTables(root){root.querySelectorAll("table").forEach(t=>{const heads=[...(t.tHead?.rows[0]||t.rows[0]||{cells:[]}).cells].filter(c=>c.tagName==="TH").map(c=>c.textContent.trim());if(!heads.length)return;t.classList.add("v2-stack");
 t.querySelectorAll("tr").forEach(tr=>{[...tr.cells].forEach((td,i)=>{if(td.tagName==="TD"&&heads[i]&&td.dataset.label!==heads[i])td.dataset.label=heads[i]})})})}
// Sign in with an NTC account listed in public.admins (needs DB function admin_login_with_account). The username login above stays.
function accountLogin(form){if(form.querySelector(".acct-login"))return;let client=null;const sbc=()=>client||(client=window.supabase.createClient(CFG.url,CFG.key));
 const msg=Object.assign(document.createElement("p"),{className:"notice acct-msg"});
 const btn=Object.assign(document.createElement("button"),{type:"button",className:"btn secondary acct-btn",textContent:"Continue with my NTC account"});
 const box=document.createElement("div");box.className="acct-login";box.append(Object.assign(document.createElement("div"),{className:"acct-or",textContent:"or"}),btn,msg);form.append(box);
 sbc().auth.getSession().then(({data})=>{const em=data?.session?.user?.email;if(em)btn.textContent="Continue as "+em}).catch(()=>{});
 btn.onclick=async()=>{btn.disabled=true;msg.textContent="";try{const {data}=await sbc().auth.getSession();if(!data?.session){sessionStorage.setItem("ntc_after_login","/admin.html");location.href="/#login";return}
  const {data:tok,error}=await sbc().rpc("admin_login_with_account");if(error)throw error;if(!tok)throw new Error("This NTC account is not an admin.");
  sessionStorage.setItem("adm",tok);sessionStorage.setItem("adm_name",data.session.user.email||"Admin");location.reload()}
 catch(e){msg.textContent=/admin_login_with_account|function|schema cache/i.test(e.message||"")?"Account sign-in isn't switched on yet. Use your organizer username for now.":(e.message||"Could not sign in.")}finally{btn.disabled=false}}}
let busy=false;const run=()=>{busy=false;const side=out.querySelector(".admin-sidebar");if(side){brand(side);search(side);installBtn(side);side._v2apply?.()}const c=out.querySelector(".admin-content");if(c)labelTables(c);const lg=out.querySelector(".admin-login");if(lg&&!lg.dataset.v2){lg.dataset.v2="1";const eb=lg.querySelector(".eyebrow");if(eb)eb.textContent="SCPSC National Tech Carnival 1.0";accountLogin(lg)}if(lg){const n=lg.querySelector(".notice");if(n&&/invalid input syntax for type uuid|session expired/i.test(n.textContent))n.textContent="Your admin session ended. Please sign in again."}};
new MutationObserver(()=>{if(!busy){busy=true;requestAnimationFrame(run)}}).observe(out,{childList:true,subtree:true});run();
})();
