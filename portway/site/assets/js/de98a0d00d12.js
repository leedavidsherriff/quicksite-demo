
/* ---------------- data ---------------- */
// Suites, sizes and "best for" are from portwaywellnesscentre.co.uk.
// Rates are GUIDE prices for Porthcawl treatment-room hire — confirm with the centre.
// Lee: rooms are £100 a week (7 Oct 2026) or £25 a day (8 Oct 2026). Monthly = 52 weeks ÷ 12.
const RATES = { 14:{day:25,week:100,month:433}, 16:{day:25,week:100,month:433}, 18:{day:25,week:100,month:433} };
const SUITES = [
  // Re-pitched 7 Oct 2026 (Lee): no beauty, aesthetics, massage/Pilates, osteopathy/podiatry — they'd compete with tenants.
  { no:"01", look:"consult", size:14, tags:["Counselling","Therapy","Psychology"], lede:"A calm, private 14 m² room with a window — a two-chair counselling layout, or a desk if you prefer.",            setup:["Two-chair consulting","Desk & storage","Soft lighting"] },
  { no:"02", look:"consult", size:14, tags:["Allied health","Clinical","Assessment"], lede:"Set up for clinical and assessment work — speech and language, occupational therapy, audiology — with a desk and an examination table on request.", setup:["Consulting desk","Examination table","Storage"] },
  { no:"03", look:"consult", size:16, tags:["Therapy","Groups","Training"],          lede:"A little more floor at 16 m² — room for family or couples sessions, small groups, or a talking-therapy layout.",            setup:["Open floor","Group seating","Two-chair consulting"] },
  { no:"04", look:"treat", size:14, tags:["Holistic","Reflexology","Wellbeing"],     lede:"Set up for holistic treatments — reflexology, reiki, acupuncture or hypnotherapy — with daylight, adjustable lighting and a treatment bed.", setup:["Treatment bed","Reclining chair","Calm lighting"] },
  { no:"05", look:"consult", size:18, tags:["Nutrition","Coaching","Consultancy"],  lede:"The largest suite at 18 m² — space for a consulting desk and a coaching table side by side.",               setup:["Consulting desk","Coaching table","Storage"] }
];
const PRACTICES = [
  { id:"counsel",  label:"Counselling & psychotherapy", fit:["01","03"], near:"Môr Health, a doctor-led private GP, and the centre's health businesses" },
  { id:"psych",    label:"Psychology",                fit:["01","02"], near:"Môr Health (private GP) and the centre's clinical neighbours" },
  { id:"family",   label:"Couples & family therapy",  fit:["03"],      near:"Môr Health and the centre's health businesses" },
  { id:"holistic", label:"Reflexology & reiki",       fit:["04","01"], near:"Invigorate, whose sauna and cold-plunge members look after their wellbeing" },
  { id:"acu",      label:"Acupuncture",               fit:["04"],      near:"Porthcawl Chiropractic Clinic, Porthcawl Physiotherapy and Invigorate" },
  { id:"hypno",    label:"Hypnotherapy",              fit:["01","04"], near:"Môr Health and Invigorate" },
  { id:"nutrition",label:"Nutrition & dietetics",     fit:["05","01"], near:"Môr Health, Invigorate and Porthcawl Physiotherapy" },
  { id:"coaching", label:"Health & life coaching",    fit:["05","03"], near:"Invigorate and Môr Health" },
  { id:"allied",   label:"Speech, OT & allied health",fit:["02","05"], near:"Môr Health, Porthcawl Physiotherapy and Porthcawl Chiropractic Clinic" }
];
const gbp = n => "£" + Math.round(n).toLocaleString("en-GB");

/* ---------------- picker + directory ---------------- */
const picker = document.querySelector(".picker"), dir = document.getElementById("directory");
let practice = null, selected = "01";

PRACTICES.forEach(p => {
  const b = document.createElement("button");
  b.type = "button"; b.className = "chip"; b.textContent = p.label; b.dataset.id = p.id;
  b.setAttribute("aria-pressed","false");
  b.onclick = () => { practice = practice?.id === p.id ? null : p; if (practice) selected = p.fit[0]; render(); };
  picker.appendChild(b);
});

SUITES.forEach(s => {
  const li = document.createElement("li");
  li.className = "suite"; li.role = "option"; li.tabIndex = 0; li.dataset.no = s.no;
  li.innerHTML = `<span class="suite__no">${s.no}</span>
    <span><span class="suite__name">Consultancy Suite ${s.no} · ${s.size} m²</span><br><span class="suite__tags">${s.tags.join(" · ")}</span></span>
    <span class="suite__state"><i></i><span>To let</span></span>`;
  const pick = () => { selected = s.no; render(); };
  li.onclick = pick; li.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } };
  dir.appendChild(li);
});
dir.insertAdjacentHTML("beforeend", `<li class="directory__foot">All five suites are available now (updated 7 October 2026).</li>`);

function render(){
  picker.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", String(practice?.id === c.dataset.id)));
  dir.querySelectorAll(".suite").forEach(li => {
    const fit = practice ? practice.fit.includes(li.dataset.no) : false;
    li.classList.toggle("match", fit);
    li.classList.toggle("dim", !!practice && !fit);
    li.setAttribute("aria-selected", String(li.dataset.no === selected));
  });
  const s = SUITES.find(x => x.no === selected), r = RATES[s.size];
  document.getElementById("dName").textContent = `Consultancy Suite ${s.no}`;
  document.getElementById("dEyebrow").textContent = `Available now · ${s.tags.join(" · ")}`;
  document.getElementById("dLede").textContent = s.lede;
  document.getElementById("dSetup").innerHTML = s.setup.map(x => `<li>${x}</li>`).join("");
  const di = document.getElementById("detailImg");
  di.dataset.size = `${s.size} m²`;
  di.style.backgroundImage = `url(../assets/media/${s.look === "treat" ? "room-treatment" : "room-year-on"}.jpg)`;
  di.setAttribute("aria-label", `A Portway suite set up as a ${s.look === "treat" ? "treatment" : "consulting"} room`);
  document.getElementById("dCap").textContent = `Shown: Suite 01 set up as a ${s.look === "treat" ? "treatment" : "consulting"} room`;
  document.getElementById("rDay").textContent = r.day ? gbp(r.day) : "Ask";
  document.getElementById("rWeek").textContent = r.week ? gbp(r.week) : "Ask";
  document.getElementById("rMonth").textContent = "≈ " + gbp(r.month);
  document.getElementById("dNeighbours").innerHTML = practice
    ? `<b>Already under the roof for ${practice.label.toLowerCase()}:</b> ${practice.near}.`
    : `<b>Next door:</b> nine health, wellness and beauty businesses — pick your practice above to see who suits you.`;
  const btn = document.getElementById("dEnquire");
  btn.querySelector("span").textContent = `Enquire about Suite ${s.no}`;
  btn.onclick = () => { fSuite.value = s.no; if (practice) fPractice.value = practice.label; };
}

/* ---------------- break-even ---------------- */
const calc = { size:14, term:"month" };
const cPrice = document.getElementById("cPrice"), cClients = document.getElementById("cClients");
function seg(id, key){
  document.querySelectorAll(`#${id} button`).forEach(b => b.onclick = () => {
    document.querySelectorAll(`#${id} button`).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    calc[key] = key === "size" ? +b.dataset.size : b.dataset.term; runCalc();
  });
}
seg("cSize","size"); seg("cTerm","term");
let raf = 0;
function runCalc(){
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    const price = +cPrice.value, perWeek = +cClients.value, r = RATES[calc.size];
    document.getElementById("oPrice").textContent = gbp(price);
    document.getElementById("oClients").textContent = perWeek;
    // monthly rent for the chosen way of renting
    const rentMonth = r.month;   // monthly rent
    const clientsMonth = Math.round(perWeek * 4.33);
    const needed = Math.ceil(rentMonth / price);
    const big = document.getElementById("oBreak");
    const keep = clientsMonth * price - rentMonth;
    if (needed > clientsMonth){
      big.firstChild.textContent = `${needed} clients`;
      document.getElementById("oBreakNote").textContent = `a month — more than you've planned. Try fewer days, or a smaller room.`;
    } else {
      big.firstChild.textContent = `client ${needed}`;
      const wk = Math.ceil(needed / perWeek);
      document.getElementById("oBreakNote").textContent = wk <= 1 ? `in your first week of the month` : `in week ${wk} of the month`;
    }
    document.getElementById("oKeep").textContent = keep >= 0 ? gbp(keep) : `−${gbp(-keep)}`;
    const dots = document.getElementById("oDots"), n = Math.min(Math.max(clientsMonth, needed), 120);
    dots.innerHTML = Array.from({length:n}, (_, i) => `<i class="${i < needed ? "rent" : i < clientsMonth ? "keep" : ""}"></i>`).join("");
  });
}
cPrice.oninput = runCalc; cClients.oninput = runCalc; runCalc();

/* ---------------- enquiry: straight to the centre's inbox ----------------
   POSTs to the portway-enquiries Worker (~/portway-enquiries), which emails
   contact@portwaygroup.com and stores nothing. WhatsApp and phone are the
   fallback if it can't send. */
const ENQUIRY_ENDPOINT = "https://portway-enquiries.honest-misty-photo-reader.workers.dev/enquiry";
const WA_NUMBER = "447885578570";   // Curtis (07885 578570, from Lee 7 Oct 2026)
const waLink = text => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
function waText(){
  const s = typeof selected !== "undefined" ? `Suite ${selected}` : "a room";
  return `Hi Curtis, I saw the rooms to let at Portway Wellness Centre${typeof practice !== "undefined" && practice ? ` — I do ${practice.label.toLowerCase()}` : ""}. Could you tell me more about ${s}?`;
}
document.addEventListener("click", e => {
  const a = e.target.closest("[data-wa]");
  if (!a) return;
  a.href = waLink(waText()); a.target = "_blank"; a.rel = "noopener";
  track("Contact", { method: "whatsapp" });
});
function track(ev, data){
  try { if (window.fbq) fbq("track", ev, data); } catch (_) {}
  // our own counter: WhatsApp taps and sent enquiries from the rooms page
  const act = { Lead: "enquiry", Contact: "wa" }[ev];
  if (act && window.pwHit) pwHit("rooms", act);
}
async function sendEnquiry(payload){
  const r = await fetch(ENQUIRY_ENDPOINT, { method:"POST", headers:{ "Content-Type":"application/json" },
    body: JSON.stringify({ ...payload, page: location.pathname + location.search, consent: true }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw new Error(j.error || "send");
  track("Lead", { content_name: payload.source });
  return j.ref;
}

const fPractice = document.getElementById("fPractice"), fSuite = document.getElementById("fSuite");
fPractice.innerHTML = PRACTICES.map(p => `<option>${p.label}</option>`).join("") + `<option>Something else</option>`;
fSuite.innerHTML = `<option value="any">Whichever suits me</option>` + SUITES.map(s => `<option value="${s.no}">Suite ${s.no} · ${s.size} m²</option>`).join("");
const enqForm = document.getElementById("enqForm"), fNote = document.getElementById("fNote"), fSend = document.getElementById("fSend"), fDone = document.getElementById("fDone");
enqForm.onsubmit = async e => {
  e.preventDefault();
  const f = new FormData(enqForm), v = k => (f.get(k) || "").toString().trim();
  const say = (t, el) => { fNote.textContent = t; fNote.style.color = "#F2C27A"; if (el) el.focus(); };
  if (v("name").length < 2) return say("Please add your name.", enqForm.name);
  const phoneOk = v("phone").replace(/\D/g, "").length >= 10, emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"));
  if (!phoneOk && !emailOk) return say("Please add a phone number or an email so we can reply.", enqForm.phone);
  if (v("email") && !emailOk) return say("That email doesn't look right.", enqForm.email);
  if (!enqForm.consent.checked) return say("Please tick the box so we're allowed to contact you.", enqForm.consent);
  fSend.disabled = true; fSend.querySelector("span").textContent = "Sending…";
  const suite = v("suite") === "any" ? "Any suite" : `Suite ${v("suite")}`;
  try {
    const ref = await sendEnquiry({ name:v("name"), phone:v("phone"), email:v("email"), practice:v("practice"), suite,
      term:v("term"), start:v("start"), note:v("notes"), source:"form", website:v("website") });
    [...enqForm.children].forEach(c => { if (c !== fDone) c.hidden = true; });
    fDone.hidden = false;
    fDone.innerHTML = `<b>Thanks ${v("name").split(" ")[0]} — that's with Curtis.</b>He'll be in touch, usually within 24 hours. Your reference is ${ref}.`;
  } catch (_) {
    fSend.disabled = false; fSend.querySelector("span").textContent = "Send room enquiry";
    fDone.hidden = false; fDone.className = "full form__done err";
    fDone.innerHTML = `<b>Sorry — that didn't send.</b>Please ring <a href="tel:+441656856120" data-t="rooms" data-a="call" style="color:#fff">01656 856120</a> or <a data-wa href="#" style="color:#fff">WhatsApp Curtis</a> and we'll sort it straight away.`;
  }
};

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
/* When a phone refuses video outright (iPhone Low Power Mode, some in-app
   browsers) the film is swapped for an animated WebP of the same footage —
   images still animate when video won't, and there's never a play button. */
function animInto(box, src, before){
  let im = box.querySelector(".film-anim");
  if (!im){ im = document.createElement("img"); im.className = "film-anim"; im.alt = ""; im.decoding = "async"; box.insertBefore(im, before || null); }
  if (im.getAttribute("src") !== src) im.src = src;
  return im;
}
/* exterior: plays only on screen */
const ext = document.getElementById("filmExt");
ext.muted = true; ext.setAttribute("muted", "");
ext.addEventListener("playing", () => ext.classList.add("is-playing"));
if (reduce) ext.loop = false;
new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) ext.play().catch(() => { if (!document.hidden && !ext.classList.contains("is-playing")){ fallback(ext); animInto(ext.parentElement, "../assets/media/exterior-anim.webp"); } }); else ext.pause();
}), { threshold: .2 }).observe(ext);

/* ---------------- the film: same room, your way ----------------
   Treatment room = one clip (empty → treatment room). Consulting room = the
   original two-phase chain (empty → furnished → a year on). Each chain plays,
   holds on its last frame, and starts again. Clips are film, not players: no
   controls, revealed only on 'playing', and if the browser refuses to start one
   it is removed from the render and the finished still shows — never a play button. */
const T = document.getElementById("filmT"), A = document.getElementById("filmA"), B = document.getElementById("filmB");
const FILMS = [T, A, B];
const MODES = {
  treat:   { chain:[T],    end:"../assets/media/room-treatment.jpg", anim:"../assets/media/treatment-anim.webp", at:[.22],
             stops:[["Day one","A bright, empty room with a window and a lock."],["Week one","Bed in, trolley stocked, lamp on. Your first clients through the door."]] },
  consult: { chain:[A, B], end:"../assets/media/room-year-on.jpg",   anim:"../assets/media/consult-anim.webp", at:[.17, .55],
             stops:[["Day one","A bright, empty room with a window and a lock."],["Week one","Your desk in. Your first clients through the door."],["Year one","Your regulars, your rebooks, your name on the board."]] }
};
const tl = document.querySelector(".timeline"), bar = document.getElementById("tlBar");
const roomEl = document.getElementById("roomFilm");
let mode = "treat", idx = 0, holding = false, holdTimer = 0, started = false, still = false;
function fallback(v){ v.style.display = "none"; }
function drawStops(){
  tl.querySelectorAll(".stop").forEach(n => n.remove());
  const st = MODES[mode].stops;
  tl.style.gridTemplateColumns = `repeat(${st.length},1fr)`;
  st.forEach(([b, t]) => tl.insertAdjacentHTML("beforeend", `<div class="stop"><b>${b}</b><span>${t}</span></div>`));
}
function setStop(i){ tl.querySelectorAll(".stop").forEach((s, k) => s.classList.toggle("on", k <= i)); }
FILMS.forEach(v => {
  v.muted = true; v.setAttribute("muted", ""); v.removeAttribute("controls");
  v.addEventListener("playing", () => v.classList.add("is-playing"));
  v.addEventListener("ended", () => {
    const c = MODES[mode].chain, i = c.indexOf(v);
    if (i < 0) return;
    if (i < c.length - 1) play(i + 1);
    // Reduce Motion: the film still plays — it's slow and locked-off — but once, then holds.
    else { holding = true; if (!reduce) holdTimer = setTimeout(() => play(0), 3200); }
  });
});
function play(i){
  clearTimeout(holdTimer); holding = false; idx = i;
  const v = MODES[mode].chain[i];
  v.preload = "auto"; v.currentTime = 0;
  FILMS.forEach(o => o.style.zIndex = o === v ? 2 : 1); // newest on top, fades up over the last
  v.play().then(() => {
    started = true;
    // let the new clip fade up over the old one before the old one goes
    setTimeout(() => FILMS.forEach(o => { if (o !== v) { o.classList.remove("is-playing"); o.pause(); } }), 650);
  }).catch(() => {
    if (started) return;
    // A background tab refuses autoplay — wait to be seen before giving up.
    if (document.hidden) { document.addEventListener("visibilitychange", () => play(0), { once:true }); return; }
    stillRoom();
  });
}
function stillRoom(){
  still = true; FILMS.forEach(fallback);
  roomEl.style.backgroundImage = `url(${MODES[mode].end})`;   // shows while the animation loads
  animInto(roomEl, MODES[mode].anim, roomEl.querySelector(".room__tag"));
  setStop(9); bar.style.width = "100%";
}
// Low Power Mode (and some in-app browsers) refuse autoplay outright, so the
// page shows the still. Any touch on the page counts as permission, so the
// first one brings the films back — no play button, ever.
function wake(){
  // (once the animated version is showing it stays — it's already moving)
  if (!started && !still) play(0);
  if (!ext.classList.contains("is-playing")){
    ext.style.display = "";
    const r = ext.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) ext.play().catch(() => {});
  }
  if (started && ext.classList.contains("is-playing")) ["touchend","click","keydown"].forEach(t => document.removeEventListener(t, wake, true));
}
["touchend","click","keydown"].forEach(t => document.addEventListener(t, wake, { capture:true, passive:true }));
function tick(){
  if (!still){
    const c = MODES[mode].chain, v = c[idx];
    const p = holding ? 1 : (idx + (v.currentTime / (v.duration || 8))) / c.length;
    bar.style.width = (Math.min(p, 1) * 100) + "%";
    const at = MODES[mode].at; let s = 0; at.forEach(t => { if (p >= t) s++; });
    setStop(s);
  }
  requestAnimationFrame(tick);
}
function setMode(m){
  if (m === mode) return;
  mode = m;
  document.querySelectorAll(".modes button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
  drawStops();
  if (still){ roomEl.style.backgroundImage = `url(${MODES[mode].end})`; animInto(roomEl, MODES[mode].anim, roomEl.querySelector(".room__tag")); setStop(9); return; }
  FILMS.forEach(o => { if (!MODES[m].chain.includes(o)) o.pause(); });
  play(0);
}
document.querySelectorAll(".modes button").forEach(b => b.onclick = () => setMode(b.dataset.mode));
drawStops();
{
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !started) play(0);
    else if (!e.isIntersecting && started) FILMS.forEach(v => v.pause());
    else if (e.isIntersecting && started && !holding) MODES[mode].chain[idx].play().catch(() => {});
  }), { threshold: .25 });
  io.observe(roomEl);
  requestAnimationFrame(tick);
  // Stalled for 4s and never played: show the still rather than a hole.
  const stall = () => setTimeout(() => { if (!started && !document.hidden) stillRoom(); }, 4000);
  if (document.hidden) document.addEventListener("visibilitychange", stall, { once:true }); else stall();
}

/* reveal + mobile dock */
const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll(".rise").forEach(el => ro.observe(el));
const dock = document.getElementById("dock"), enq = document.getElementById("enquire");
let enqVisible = false;
new IntersectionObserver(es => { enqVisible = es[0].isIntersecting; dockUpdate(); }).observe(enq);
function dockUpdate(){ dock.classList.toggle("show", !enqVisible); }   // on hand from the first second, out of the way at the form
addEventListener("scroll", dockUpdate, { passive:true });

render();
