const DATA = {"invigorate": {"name": "Invigorate", "cat": "Hot & cold therapy", "tag": "Reset. Recharge.", "body": "The centre's own wellness club: a stone sauna and cold plunge, with showers, changing and massage guns. Drop in for a casual 50-minute session or join as a member.", "img": "assets/media/tenants/invigorate.webp", "logo": {"src": "assets/media/tenants/invigorate-logo.jpg", "wide": false}, "cta": ["Book online", "https://online.wellyx.com/invigor8theportwaylimited/porthcawluk/classes?utm_source=portwaywellnesscentre&utm_medium=referral&utm_campaign=tenant-directory", true, "book"], "page": true}, "chiropractic": {"name": "Porthcawl Chiropractic Clinic", "cat": "Chiropractic", "tag": "Keeping the community well adjusted since 2008.", "body": "Expert chiropractic care for back pain, neck pain, joint problems and posture, from a female-run clinic with no over-promising. By appointment — Olwen prefers you to ring her directly.", "img": "assets/media/tenants/chiropractic.webp", "logo": {"src": "assets/media/tenants/chiropractic-logo.jpg", "wide": false}, "cta": ["Call 01656 331551", "tel:+441656331551", false, "call"], "page": true}, "physiotherapy": {"name": "Porthcawl Physiotherapy", "cat": "Physiotherapy", "tag": "Move better. Live better.", "body": "Porthcawl Physiotherapy & Sports Injury Clinic: assessment and treatment for sports injuries, rehabilitation, chronic pain and mobility, with personalised treatment plans.", "img": "assets/media/tenants/physiotherapy.webp", "logo": {"src": "assets/media/tenants/physiotherapy-logo.jpg", "wide": false}, "cta": ["Call 01656 782362", "tel:+441656782362", false, "call"], "page": true}, "mor-health": {"name": "Môr Health", "cat": "Private GP", "tag": "Longer appointments, with the same doctor.", "body": "A doctor-led private GP service offering longer appointments with the same doctor, for continuity and a more personal approach to your care. Face-to-face appointments on Mondays and Fridays.", "img": "assets/media/tenants/mor-health.webp", "logo": {"src": "assets/media/tenants/mor-health-logo.png", "wide": true}, "cta": ["Book online", "https://www.morhealth.co.uk/book?utm_source=portwaywellnesscentre&utm_medium=referral&utm_campaign=tenant-directory", true, "book"], "page": true}, "trueskin": {"name": "TrueSkin Studio", "cat": "Aesthetics", "tag": "Real results. True confidence.", "body": "The centre's skin aesthetics studio, by appointment: Hydrafacials, HIFU for non-surgical skin tightening, and RF microneedling for visible skin results.", "img": "assets/media/tenants/trueskin.webp", "logo": {"src": "assets/media/tenants/trueskin-logo.jpg", "wide": false}, "cta": ["Message to book", "https://www.instagram.com/trueskinstudio.uk/", true, "dm"], "page": true}, "sabrinas": {"name": "Sabrina's Beauty", "cat": "Nails, lashes & brows", "tag": "Beauty with attitude.", "body": "A bold, creative one-woman studio for nails, lashes and brows from a fully qualified beauty therapist. Appointments only — message her to book. Use The Tan Lounge entrance.", "img": "assets/media/tenants/sabrinas.webp", "logo": {"src": "assets/media/tenants/sabrinas-logo.jpg", "wide": false}, "cta": ["Message to book", "https://www.instagram.com/sabrinasbeautyyy/", true, "dm"], "page": true}, "tan-lounge": {"name": "The Tan Lounge", "cat": "Tanning", "tag": "Your glow, perfected.", "body": "Porthcawl's friendly sunbed salon, with staff who'll show you how to get the best from the beds. Walk in, pay by the minute, and look out for their Sunday specials and gift cards.", "img": "assets/media/tenants/tan-lounge-own.jpg", "logo": {"src": "assets/media/tenants/tan-lounge-logo.jpg", "wide": false}, "cta": ["Call 01656 856120", "tel:+441656856120", false, "call"], "page": true}, "portway-financial": {"name": "Portway Financial", "cat": "Financial services", "tag": "Fund. Secure. Protect.", "body": "A Porthcawl financial brokerage covering personal and business insurance, finance, and estate planning including trusts and wills.", "img": "assets/media/tenants/portway-financial.webp", "logo": {"src": "assets/media/tenants/portway-financial-logo.png", "wide": true}, "cta": ["Call 01656 856120", "tel:+441656856120", false, "call"], "page": false}};

/* ---------- films: film, never a player ----------
   No controls; revealed only on 'playing'; plays only while on screen. If the
   browser refuses (Low Power Mode, some in-app browsers) the poster stays as
   a still and the first touch anywhere starts it. Reduce Motion: plays once. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const films = ["frontFilm", "bandFilm"].map(id => document.getElementById(id)).filter(Boolean);
  const ANIM = { frontFilm: "assets/media/exterior-anim.webp", bandFilm: "assets/media/treatment-anim.webp" };
  const onScreen = v => { const r = v.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
  // A phone that refuses video (iPhone Low Power Mode, some in-app browsers) gets
  // an animated WebP of the same footage in its place — images still move.
  const toAnim = v => {
    if (v.classList.contains("is-playing") || v.dataset.anim) return;
    v.dataset.anim = "1"; v.pause(); v.style.display = "none";
    const im = document.createElement("img"); im.className = "film-anim"; im.alt = ""; im.decoding = "async"; im.src = ANIM[v.id];
    v.after(im);
  };
  films.forEach(v => {
    v.muted = true; v.setAttribute("muted", ""); v.removeAttribute("controls");
    if (reduce) v.loop = false;
    v.addEventListener("playing", () => v.classList.add("is-playing"));
    let tried = false;
    new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) {
        if (v.dataset.anim || (reduce && v.ended)) return;
        v.play().catch(err => { if (!document.hidden && err && err.name === "NotAllowedError") toAnim(v); });
        // stalled: on screen for 4s and still not moving
        if (!tried) { tried = true; setTimeout(() => { if (!document.hidden && onScreen(v) && !v.classList.contains("is-playing")) toAnim(v); }, 4000); }
      } else v.pause();
    }), { threshold: .2 }).observe(v);
  });
  const wake = () => films.forEach(v => { if (!v.dataset.anim && !v.classList.contains("is-playing") && onScreen(v)) v.play().catch(() => {}); });
  ["touchend", "click", "keydown"].forEach(t => document.addEventListener(t, wake, { capture: true, passive: true }));
})();

/* ---------- the lobby board ----------
   Strips start dark; when the board scrolls into view they come on one by
   one like lobby lights, then the first business is shown. Tap or arrow-key
   a strip to light it and bring that business's card up beside the board. */
(() => {
  const lobby = document.getElementById("lobby"); if (!lobby) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const strips = [...lobby.querySelectorAll(".strip")], card = document.getElementById("lobbyCard");
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
  let picked = false;   // once someone chooses, the intro never overrides them
  function show(strip, focus){
    strips.forEach(s => s.setAttribute("aria-selected", String(s === strip)));
    const id = strip.dataset.id;
    card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap");
    if (id === "free"){
      card.className = "lobby__card lobby__card--free swap";
      card.style.backgroundImage = "url(assets/media/room-treatment.jpg)";
      const idea = strip.querySelector("b").textContent.replace("?", "");
      const an = /^[aeiou]/i.test(idea) ? "an" : "a";
      const fit = idea !== "Available" && idea !== "Your practice" ? `Perfect for ${an} ${idea.toLowerCase()}.` : "Your practice, next week.";
      card.innerHTML = `<small>● Available now</small><h3>Consultancy Suite ${strip.dataset.suite}</h3>
        <p class="tag">${esc(fit)}</p>
        <p>A private, daylit room set up for therapy, wellness or clinical work — £100 a week, with Wi-Fi, reception and parking included.</p>
        <div class="row"><a class="gbtn" href="rooms-to-let/"><i class="gbtn__rim"></i><span>See the rooms</span></a><a href="tel:+441656856120">Call 01656 856120</a></div>`;
      return;
    }
    const b = DATA[id]; card.className = "lobby__card swap";
    card.style.backgroundImage = `url(${b.img})`;
    const [label, href, ext, act] = b.cta;
    // Built with DOM calls, not an HTML template: crawlers were following the template's
    // raw href placeholders (the dollar-brace ones) and logging 404s. 1 Dec 2026.
    const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    card.textContent = "";
    if (b.logo) { const im = mk("img", b.logo.wide ? "logo wide" : "logo"); im.src = b.logo.src; im.alt = b.name + " logo"; card.append(im); }
    card.append(mk("small", null, b.cat), mk("h3", null, b.name), mk("p", "tag", b.tag), mk("p", null, b.body));
    if (id === "portway-financial") card.append(mk("p", "reg", "Portway Financial Ltd (company 14917868) is an Appointed Representative of Connect IFA Ltd (FRN 441505); FCA reference 1011427."));
    const row = mk("div", "row"), go = mk("a", "gbtn");
    go.setAttribute("href", href);
    if (ext) { go.target = "_blank"; go.rel = "noopener"; }
    go.dataset.t = id; go.dataset.a = act;
    go.append(mk("i", "gbtn__rim"), mk("span", null, label));
    const more = mk("a", null, "More about " + b.name + " \u2192");
    more.setAttribute("href", b.page ? "businesses/" + id + "/" : "businesses/#" + id);
    row.append(go, more); card.append(row);
    if (focus) strip.focus({ preventScroll: true });
  }
  // phones: the card sits under the board, so bring it into view after a tap
  const narrow = matchMedia("(max-width:900px)");
  const reveal = () => { if (narrow.matches) card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" }); };
  strips.forEach((s, i) => {
    s.addEventListener("click", () => { picked = true; s.classList.add("lit"); show(s); reveal(); });
    s.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " "){ e.preventDefault(); picked = true; show(s); }
      if (e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); show(strips[(i + (e.key === "ArrowDown" ? 1 : -1) + strips.length) % strips.length], true); }
    });
  });
  // preload the card photos so a tap never shows an empty card
  Object.values(DATA).forEach(b => { const im = new Image(); im.src = b.img; });
  /* The empty slots keep suggesting who could move in. Only practices that
     sit alongside the current tenants — nothing that competes with them. */
  // Only practices that don't compete with a tenant (Lee, 7 Oct 2026).
  const IDEAS = ["Counsellor?", "Tattooist?", "Psychotherapist?", "Acupuncturist?", "Nutritionist?", "Reflexologist?", "Hypnotherapist?",
                 "Dietitian?", "Psychologist?", "Life coach?", "Speech therapist?", "Occupational therapist?", "Reiki practitioner?",
                 "Family therapist?", "Holistic therapist?", "Your practice?"];
  const free = strips.filter(s => s.dataset.id === "free");
  let ideaAt = 0, boardSeen = false, cycler = 0;
  function flip(s, text){
    const b = s.querySelector("b");
    b.classList.add("out");
    setTimeout(() => { b.textContent = text; b.classList.remove("out"); b.classList.add("in"); setTimeout(() => b.classList.remove("in"), 380); }, 260);
  }
  function cycle(){
    // one slot at a time, never the one someone is reading
    const pool = free.filter(s => s.getAttribute("aria-selected") !== "true");
    const s = pool[Math.floor(Math.random() * pool.length)]; if (!s) return;
    // next idea that isn't already on the board
    const onBoard = new Set(free.map(x => x.querySelector("b").textContent));
    let next, guard = 0;
    do { next = IDEAS[ideaAt++ % IDEAS.length]; } while (onBoard.has(next) && guard++ < IDEAS.length);
    flip(s, next);
  }
  if (!reduce) new IntersectionObserver(es => es.forEach(e => {
    boardSeen = e.isIntersecting;
    clearInterval(cycler);
    if (boardSeen) cycler = setInterval(cycle, 1700);
  }), { threshold: .2 }).observe(lobby);

  let done = false;
  const lightUp = () => {
    if (done) return; done = true;
    strips.forEach((s, i) => setTimeout(() => s.classList.add("lit"), reduce ? 0 : 140 + i * 110));
    // once lit, every empty slot takes a suggestion, one after another
    if (!reduce) free.forEach((s, k) => setTimeout(() => flip(s, IDEAS[ideaAt++ % IDEAS.length]), 140 + strips.length * 110 + 600 + k * 260));
    setTimeout(() => { if (!picked) show(strips[0]); }, reduce ? 0 : 140 + strips.length * 110 + 250);
  };
  new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting){ lightUp(); io.disconnect(); } }), { threshold: .3 }).observe(lobby);
})();

/* ---------- open now? (UK time) ---------- */
(() => {
  const el = document.getElementById("openNow"); if (!el) return;
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/London" }));
  const d = (now.getDay() + 6) % 7, mins = now.getHours() * 60 + now.getMinutes();
  const H = [[480,1200],[480,1200],[480,1200],[480,1200],[480,1200],[540,1080],[600,960]];
  const [o, c] = H[d], open = mins >= o && mins < c;
  const t = m => { const h = Math.floor(m / 60); return `${h % 12 || 12}${h < 12 ? "am" : "pm"}`; };
  el.classList.toggle("is-open", open);
  el.querySelector("span").textContent = open ? `Open now · until ${t(c)}` : `Closed now · opens ${mins < o ? "today" : "tomorrow"} at ${t(mins < o ? o : H[(d + 1) % 7][0])}`;
})();
