
(() => {
  const $ = id => document.getElementById(id);
  const log = $("chatLog"), quick = $("chatQuick"), input = $("chatIn"), panel = $("chat"), open = $("chatOpen");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let flow = null;               // the lead-capture steps, when running
  const lead = {}; const asked = [];

  const r14 = RATES[14], r18 = RATES[18];
  const esc = t => t.replace(/[&<>]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;" }[c]));
  function add(text, who = "bot", html = false){
    const m = document.createElement("div");
    m.className = "msg msg--" + who;
    if (html) m.innerHTML = text; else m.textContent = text;
    log.appendChild(m); log.scrollTop = log.scrollHeight;
  }
  // Everything the bot says and every turn the visitor takes goes through one
  // queue, so typing while the bot is mid-reply can't interleave the answers.
  let q = Promise.resolve();
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  function bot(lines, chips){
    lines = [].concat(lines);
    q = q.then(async () => {
      quick.innerHTML = "";
      for (const l of lines){
        const text = l.html || l;
        const t = document.createElement("div"); t.className = "typing"; t.innerHTML = "<i></i><i></i><i></i>";
        log.appendChild(t); log.scrollTop = log.scrollHeight;
        await wait(450 + Math.min(String(text).length * 8, 700));
        t.remove(); add(text, "bot", !!l.html);
      }
      setChips(chips);
    });
  }
  function turn(text, fromChip){ add(text, "me"); q = q.then(() => handle(text, fromChip)); }
  function setChips(chips = MENU){
    quick.innerHTML = "";
    chips.forEach(c => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = c;
      b.onclick = () => turn(c, true);
      quick.appendChild(b);
    });
  }

  const MENU = ["What does it cost?", "Which room suits me?", "Can I see a room?", "What's included?", "Parking & access", "Talk to Curtis"];
  const A = {
    cost: () => bot([
      `Rooms are ${gbp(r14.week)} a week (about ${gbp(r14.month)} a month), with Wi-Fi, reception and the waiting area included.`,
      "Only need a day or two a week? It's £25 a day, so you can start small and grow into it."],
      ["Which room suits me?", "Can I see a room?", "Talk to Curtis"]),
    suits: () => bot("What's your practice?", PRACTICES.map(p => p.label)),
    view: () => { startLead("viewing"); },
    incl: () => bot([
      "Every room comes with:\n• a private, soundproofed, lockable room\n• natural daylight and adjustable lighting\n• a desk, examination table or treatment bed, set up for your practice\n• high-speed Wi-Fi\n• a shared reception and waiting area\n• an accessible building with parking"],
      ["What does it cost?", "Can I see a room?"]),
    park: () => bot("Yes, there's parking at the building and it's accessible. We're at 1 The Portway, Porthcawl CF36 3XB, the old surgery.", ["Opening hours", "Can I see a room?"]),
    hours: () => bot("The centre is open Mon–Fri 8am–8pm, Sat 10am–4pm and Sun 10am–6pm.", ["Can I see a room?", "What does it cost?"]),
    terms: () => bot("Daily, weekly or monthly. Plenty of people start with a day or two a week and grow into it.", ["What does it cost?", "Can I see a room?"]),
    avail: () => bot("All five rooms are available right now: three at 14 m², one at 16 m² and one at 18 m².", ["Which room suits me?", "Can I see a room?"]),
    sizes: () => bot("Suites 01, 02 and 04 are 14 m², Suite 03 is 16 m² and Suite 05 is 18 m², the biggest.", ["Which room suits me?", "What does it cost?"]),
    setup: () => bot("We set the room up the way you work: a treatment bed, an examination table or couch, or a consulting desk. Bring your own kit as well, of course.", ["Can I see a room?", "Talk to Curtis"]),
    human: () => bot({ html: `Curtis is the man to talk to. You can <a data-wa href="#">WhatsApp him</a> or ring <a href="tel:+441656856120" data-t="rooms" data-a="call">01656 856120</a>, or leave your details here and he'll come back to you.` }, ["Leave my details", "What does it cost?"]),
  };
  const RULES = [
    [/£|\b(cost|price|how much|rent|rates?\b|per (day|week|month)|cheap|afford)/i, "cost"],
    [/\b(view|visit|see (a|the)?\s*room|look round|look around|come (in|down|and see)|show me)/i, "view"],
    [/\b(includ|wifi|wi-fi|internet|reception|waiting|bills|utilit)/i, "incl"],
    [/\b(park|access|wheelchair|disab|where are|address|locat|find you)/i, "park"],
    [/\b(hours|opening|open|close|evening|weekend|sunday|saturday|late|early)/i, "hours"],
    [/\b(terms?\b|contract|notice|commit|lease|how long|flexib)/i, "terms"],
    [/\b(availab|vacan|when can|move in|start)/i, "avail"],
    [/\b(size|m2|square met|how big|large|small)|m²/i, "sizes"],
    [/\b(bed|couch|table|desk|equipment|furnish|furniture|chair|sink)/i, "setup"],
    [/\b(suit|which room|best room|recommend|right room)/i, "suits"],
    [/\b(curtis|a person|human|call|phone|ring|whatsapp|speak|talk to)/i, "human"],
  ];

  function suggest(p){
    const fit = p.fit.map(no => SUITES.find(s => s.no === no));
    const names = fit.map(s => `Suite ${s.no} (${s.size} m²)`).join(" or ");
    bot([`For ${p.label.toLowerCase()}, ${names} would suit you best.`, `You'd have some good neighbours too: ${p.near} are already in the building.`],
      ["What does it cost?", "Can I see a room?"]);
    lead.practice = p.label;
    // move the page's room board to match, so what they scroll to agrees with the chat
    practice = p; selected = fit[0].no; render();
  }

  function startLead(why, question){
    flow = { step: "name", why };
    if (question) asked.push(question);
    bot(why === "viewing"
      ? ["Of course. Curtis will arrange a time that suits you.", "What's your name?"]
      : why === "question"
        ? ["Good question. I'll pass that straight to Curtis so you get a proper answer.", "What's your name?"]
        : ["No problem. What's your name?"], []);
  }
  async function leadStep(text){
    if (flow.step === "name"){
      if (text.trim().length < 2) return bot("Sorry, what name should Curtis ask for?", []);
      lead.name = text.trim(); flow.step = "contact";
      return bot(`Thanks ${lead.name.split(" ")[0]}. What's the best phone number or email to reach you on?`, []);
    }
    if (flow.step === "contact"){
      const email = (text.match(/[^\s@]+@[^\s@]+\.[^\s@]+/) || [])[0];
      const phone = text.replace(/[^\d+]/g, "");
      if (!email && phone.replace(/\D/g, "").length < 10) return bot("That doesn't look like a phone number or an email. Could you try again?", []);
      if (email) lead.email = email; else lead.phone = text.trim();
      flow.step = "practice";
      if (lead.practice){ flow.step = "consent"; return askConsent(); }
      return bot("And what's your practice?", PRACTICES.map(p => p.label).concat("Something else"));
    }
    if (flow.step === "practice"){ lead.practice = text.trim(); flow.step = "consent"; return askConsent(); }
    if (flow.step === "consent"){
      if (!/^(yes|ok|okay|yep|sure|y|go ahead)/i.test(text.trim()) && text !== "Yes, send it") { flow = null; return bot("No problem, I haven't sent anything. You can still WhatsApp or ring Curtis whenever suits.", MENU); }
      flow.step = "sending";
      try {
        const ref = await sendEnquiry({ name: lead.name, phone: lead.phone || "", email: lead.email || "", practice: lead.practice || "",
          suite: typeof selected !== "undefined" ? `Suite ${selected} (was looking at)` : "", source: "chat",
          note: [flow.why === "viewing" ? "Would like to view a room." : "", ...asked.map(q => `Asked: "${q}"`)].filter(Boolean).join("\n") || "Asked to be contacted from the chat box." });
        flow = null;
        bot([`Done. Curtis has your details and will be in touch, usually within 24 hours. Your reference is ${ref}.`, { html: `In a hurry? <a data-wa href="#">WhatsApp him</a> now.` }], ["What does it cost?", "What's included?"]);
      } catch (_) {
        flow = null;
        bot({ html: `Sorry, that didn't send. Please ring <a href="tel:+441656856120" data-t="rooms" data-a="call">01656 856120</a> or <a data-wa href="#">WhatsApp Curtis</a> and he'll sort it.` }, MENU);
      }
    }
  }
  function askConsent(){
    const how = lead.email ? lead.email : lead.phone;
    bot(`Is it OK for Portway Wellness Centre to contact you on ${how} about a room?`, ["Yes, send it", "No thanks"]);
  }

  function handle(text, fromChip){
    if (flow) return leadStep(text);
    const p = PRACTICES.find(x => x.label === text);
    if (p) return suggest(p);
    if (text === "Something else") return bot("Every room can be set up to suit, so tell Curtis what you do and he'll find the right one.", ["Leave my details", "Talk to Curtis"]);
    if (text === "Leave my details") return startLead("details");
    if (text === "Opening hours") return A.hours();
    if (text === "Talk to Curtis") return A.human();
    for (const [re, key] of RULES) if (re.test(text)) return A[key]();
    if (!fromChip) return startLead("question", text);
    bot("Ask me anything about the rooms.", MENU);
  }

  $("chatBar").onsubmit = e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ""; turn(t, false); };
  let started = false;
  function openChat(){
    panel.hidden = false; open.setAttribute("aria-expanded", "true");
    if (!started){ started = true; bot(["Hi 👋 Looking for a room for your practice?", "Ask me anything, or pick a question below."], MENU); }
    if (matchMedia("(min-width:561px)").matches) setTimeout(() => input.focus(), 50);
    track("ViewContent", { content_name: "chat" });
  }
  function closeChat(){ panel.hidden = true; open.setAttribute("aria-expanded", "false"); open.focus(); }
  open.onclick = openChat; $("chatClose").onclick = closeChat;
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) closeChat(); });
  // a nudge for ad visitors who've had a proper look but not enquired
  setTimeout(() => { if (!started && !document.hidden) open.animate([{ transform:"scale(1)" }, { transform:"scale(1.08)" }, { transform:"scale(1)" }], { duration: 600, iterations: 2 }); }, 25000);
})();
