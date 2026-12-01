const HOURS = [["Monday", "08:00", "20:00"], ["Tuesday", "08:00", "20:00"], ["Wednesday", "08:00", "20:00"], ["Thursday", "08:00", "20:00"], ["Friday", "08:00", "20:00"], ["Saturday", "10:00", "16:00"], ["Sunday", "10:00", "18:00"]];
/* today + open now (UK time) */
(() => {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/London" }));
  const d = (now.getDay() + 6) % 7, mins = now.getHours() * 60 + now.getMinutes();
  const m = t => { const [h, mm] = t.split(":").map(Number); return h * 60 + mm; };
  const fmt = x => { const h = Math.floor(x / 60); return `${h % 12 || 12}${h < 12 ? "am" : "pm"}`; };
  const [, o, c] = HOURS[d], open = mins >= m(o) && mins < m(c);
  const row = document.querySelector(`tr[data-day="${d}"]`); if (row) row.classList.add("today");
  const el = document.getElementById("openNow");
  el.classList.toggle("is-open", open);
  el.querySelector("span").textContent = open ? `Open now · until ${fmt(m(c))}` : `Closed now · opens ${mins < m(o) ? "today" : "tomorrow"} at ${fmt(m(mins < m(o) ? o : HOURS[(d + 1) % 7][1]))}`;
})();

/* contact form → the centre's inbox (portway-enquiries Worker; stores nothing) */
(() => {
  const ENDPOINT = "https://portway-enquiries.honest-misty-photo-reader.workers.dev/enquiry";
  const form = document.getElementById("contactForm"), note = document.getElementById("cNote"), send = document.getElementById("cSend"), done = document.getElementById("cDone");
  form.onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(form), v = k => (f.get(k) || "").toString().trim();
    const say = (t, el) => { note.textContent = t; note.style.color = "#B5650B"; if (el) el.focus(); };
    if (v("name").length < 2) return say("Please add your name.", form.name);
    const phoneOk = v("phone").replace(/\D/g, "").length >= 10, emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"));
    if (!phoneOk && !emailOk) return say("Please add a phone number or an email so we can reply.", form.phone);
    if (v("email") && !emailOk) return say("That email doesn't look right.", form.email);
    if (!form.consent.checked) return say("Please tick the box so we're allowed to contact you.", form.consent);
    send.disabled = true; send.querySelector("span").textContent = "Sending…";
    try {
      const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: v("reason") === "Room enquiry" ? "room" : "general", reason: v("reason"), name: v("name"), phone: v("phone"), email: v("email"),
          note: v("message"), source: "form", website: v("website"), page: location.pathname, consent: true }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw 0;
      try { if (window.fbq) fbq("track", "Lead", { content_name: "contact" }); } catch (_) {}
      [...form.children].forEach(c => { if (c !== done) c.hidden = true; });
      done.hidden = false; done.style.color = "var(--ink)";
      done.innerHTML = `<b>Thanks ${v("name").split(" ")[0]} — we've got your message.</b>We'll be in touch, usually within 24 hours. Your reference is ${j.ref}.`;
    } catch (_) {
      send.disabled = false; send.querySelector("span").textContent = "Send enquiry";
      done.hidden = false; done.className = "full form__done err"; done.style.color = "var(--ink)";
      done.innerHTML = `<b>Sorry — that didn't send.</b>Please ring <a href="tel:+441656856120">01656 856120</a> or email <a href="mailto:contact@portwaygroup.com">contact@portwaygroup.com</a>.`;
    }
  };
})();
