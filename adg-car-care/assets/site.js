(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // top bar shadow + phone dock
  var bar=document.getElementById('bar'), dock=document.getElementById('dock');
  function onScroll(){ var y=scrollY; bar.classList.toggle('solid',y>20); dock.classList.toggle('up',y>innerHeight*.6); }
  addEventListener('scroll',onScroll,{passive:true}); onScroll();

  // open / closed, on UK time
  function ukNow(){
    var p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',weekday:'short',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date());
    var o={}; p.forEach(function(x){o[x.type]=x.value});
    var days={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
    return {d:days[o.weekday], m:(+o.hour%24)*60+(+o.minute)};
  }
  var n=ukNow(), st=document.getElementById('status'), weekday=n.d>=1&&n.d<=5, open=weekday&&n.m>=480&&n.m<1020;
  if(st){
  st.classList.add(open?'open':'shut');
  st.querySelector('span').textContent = open ? 'Open now · until 5pm' : (weekday&&n.m<480 ? 'Opens 8am today' : (n.d===5||n.d===6||n.d===0 ? 'Closed · opens Monday 8am' : 'Closed · opens 8am tomorrow'));
  }
  var li=document.querySelector('#hours [data-d="'+n.d+'"]'); if(li) li.classList.add('today');

  // scroll reveals
  var els=[].slice.call(document.querySelectorAll('.rv'));
  if(reduce||!('IntersectionObserver' in window)){ els.forEach(function(e){e.classList.add('in')}); }
  else{ var io=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);} })},{rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(e){io.observe(e)}); }

  // MOT plate
  var reg=document.getElementById('reg'), out=document.getElementById('plateOut'), chk=document.getElementById('checkBtn'), book=document.getElementById('bookBtn');
  function clean(v){ return v.toUpperCase().replace(/[^A-Z0-9]/g,''); }
  if(reg){
  reg.addEventListener('input',function(){
    var c=clean(reg.value);
    reg.value = /^[A-Z]{2}[0-9]{2}[A-Z]{1,3}$/.test(c) ? c.slice(0,4)+' '+c.slice(4) : reg.value.toUpperCase();
    chk.href = c.length>=2 ? 'https://www.check-mot.service.gov.uk/results?registration='+encodeURIComponent(c)+'&checkRecalls=true' : 'https://www.check-mot.service.gov.uk/';
    book.href = 'https://wa.me/441656729300?text='+encodeURIComponent("Hi ADG, I'd like to book an MOT"+(c.length>=2?' for '+reg.value.trim():'')+'.');
    out.textContent = c.length>=2 ? 'Tap Check my MOT to see '+reg.value.trim()+' on GOV.UK.' : "Your registration stays on your phone. We don't store it.";
  });
  document.getElementById('plateForm').addEventListener('submit',function(e){ e.preventDefault(); chk.click(); });
  }

  // dashboard lights
  var L={
    engine:['Engine management light','soon','The engine computer has logged a fault. Steady amber: get it read this week. Flashing: ease off and ring us, because it can damage the catalytic converter.','We plug in, read the code and find the actual cause, not just clear the light.','Diagnostic check, guide £45'],
    oil:['Oil pressure warning','stop','Pull over safely and switch off. Low oil pressure can wreck an engine in minutes.','Check the level once it has cooled. If it is low or the light stays on, do not drive it. Ring us and we will tell you what to do next.','Call first, then quoted'],
    battery:['Battery / charging light','soon','The battery is not being charged, often an alternator or drive belt. You have limited time before the car cuts out.','Come straight in with as little switched on as possible. We test the battery, alternator and belt.','Battery test, free'],
    brake:['Brake warning','stop','Check the handbrake is fully off. If it is, it can mean low brake fluid, and that is not safe to drive on.','Do not carry on if the pedal feels soft. We check fluid, pads and lines and show you what we find.','Brake check, guide £25'],
    abs:['ABS warning','soon','Your normal brakes still work, but anti-lock will not step in during a skid. Usually a wheel speed sensor.','We read the ABS module, test the sensors and replace only what has failed.','Diagnostic check, guide £45'],
    temp:['Engine overheating','stop','Stop as soon as it is safe and let it cool. Never open the coolant cap hot.','Low coolant, a leak, the thermostat or a fan. We pressure-test the system to find it.','Cooling system test, guide £45'],
    tyre:['Tyre pressure (TPMS)','soon','One or more tyres has lost pressure. Check them all at the next garage forecourt.','If it keeps coming back we find the slow puncture or swap the faulty sensor.','Puncture repair, guide £20'],
    airbag:['Airbag / SRS light','soon','The airbags may not go off in a crash. It is also an MOT failure.','Often a seat connector or clock spring. We read the SRS fault and fix the cause.','Diagnostic check, guide £45'],
    dpf:['Diesel particulate filter','soon','The filter is clogging with soot, common on short-run diesels. A 20-minute run at a steady 50+ often clears it.','If it will not clear, we can force a regeneration before it needs an expensive replacement.','Forced regen, guide £90'],
    glow:['Glow plug light (flashing)','soon','On a diesel a flashing coil light usually means a glow plug or engine fault, not just a cold start.','We test each plug and the relay, and read any stored codes.','Diagnostic check, guide £45']
  };
  var ans=document.getElementById('answer'), btns=[].slice.call(document.querySelectorAll('.lt'));
  btns.forEach(function(b){ b.addEventListener('click',function(){
    btns.forEach(function(x){x.classList.toggle('on',x===b); x.setAttribute('aria-pressed',x===b)});
    var a=L[b.dataset.k];
    ans.innerHTML='<h3>'+a[0]+'</h3><span class="verdict '+(a[1]==='stop'?'v-stop">Stop soon':'v-soon">Get it checked')+'</span><p>'+a[2]+'</p><p>'+a[3]+'</p><p class="from">'+a[4]+'</p><div class="ctas" style="margin-top:18px"><a class="gbtn gbtn--wa" target="_blank" rel="noopener" href="https://wa.me/441656729300?text='+encodeURIComponent('Hi ADG, my '+a[0].toLowerCase()+' is on.')+'"><i class="gbtn__rim"></i><span>WhatsApp ADG about it</span></a></div>';
  }); });

  // pricer
  var P={interim:[119,139,159,169],full:[189,219,249,269],major:[269,309,349,379]}, MOT=45, MOT_WITH=30, AC=59, AC_WITH=49;
  var s={size:0,svc:'full',mot:true,ac:false}, shown=0, raf=0;
  [].forEach.call(document.querySelectorAll('.opts[data-g]'),function(g){
    [].forEach.call(g.querySelectorAll('.opt'),function(b){ b.addEventListener('click',function(){
      [].forEach.call(g.querySelectorAll('.opt'),function(x){x.setAttribute('aria-pressed',x===b)});
      s[g.dataset.g]= g.dataset.g==='size' ? +b.dataset.v : b.dataset.v; render();
    }); });
  });
  [].forEach.call(document.querySelectorAll('.opt[data-t]'),function(b){ b.addEventListener('click',function(){
    s[b.dataset.t]=!s[b.dataset.t]; b.setAttribute('aria-pressed',s[b.dataset.t]); render();
  }); });
  function money(v){ return '£'+Math.round(v); }
  function render(){
    var rows=[], tot=0, saved=0, svc=s.svc!=='none';
    if(svc){ var v=P[s.svc][s.size]; tot+=v; rows.push([s.svc.charAt(0).toUpperCase()+s.svc.slice(1)+' service',v]); }
    if(s.mot){ var m=svc?MOT_WITH:MOT; tot+=m; if(svc) saved+=MOT-MOT_WITH; rows.push(['MOT',m,svc?MOT:0]); }
    if(s.ac){ var a=svc?AC_WITH:AC; tot+=a; if(svc) saved+=AC-AC_WITH; rows.push(['Air con regas',a,svc?AC:0]); }
    if(!rows.length) rows.push(['Pick something to price',0]);
    document.getElementById('lines').innerHTML=rows.map(function(r){ return '<div class="row"><span>'+r[0]+'</span><span>'+(r[2]?'<s>'+money(r[2])+'</s>':'')+money(r[1])+'</span></div>'; }).join('');
    document.getElementById('save').innerHTML= saved ? '<span class="save">You save '+money(saved)+' booking together</span>' : '';
    var nudge='';
    if(!svc && s.mot) nudge='Add any service and the MOT drops to £'+MOT_WITH+'.';
    else if(svc && !s.mot) nudge='Add your MOT for just £'+MOT_WITH+' while it is on the ramp.';
    else if(s.svc==='interim') nudge='A full service is £'+(P.full[s.size]-P.interim[s.size])+' more and covers a whole year.';
    document.getElementById('nudge').textContent=nudge;
    count(tot);
  }
  function count(to){
    var el=document.getElementById('total');
    if(reduce){ shown=to; el.textContent=money(to); return; }
    cancelAnimationFrame(raf);
    var from=shown, t0=performance.now();
    (function step(t){ var k=Math.min(1,(t-t0)/450), e=1-Math.pow(1-k,3); shown=from+(to-from)*e; el.textContent=money(shown); if(k<1) raf=requestAnimationFrame(step); else shown=to; })(t0);
  }
  if(document.getElementById('lines')) render();
})();
// menu (phones) and the garage door hero (home page only)
(function(){
  var btn=document.getElementById('menuBtn'), menu=document.getElementById('menu');
  if(btn&&menu){ btn.addEventListener('click',function(){
    var open=menu.hasAttribute('hidden'); if(open) menu.removeAttribute('hidden'); else menu.setAttribute('hidden','');
    btn.setAttribute('aria-expanded',open); btn.textContent=open?'Close':'Menu'; document.body.style.overflow=open?'hidden':'';
  }); }

  var hero=document.getElementById('doorHero'); if(!hero) return;
  var stage=document.getElementById('stage'), zt=document.getElementById('zoomto'), car=document.getElementById('carbox');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, timers=[];

  // walk in through the doorway: fill the screen with the opening, but keep the
  // whole car in view above the buttons, and never show past the photo's edges
  function rel(el){ // centre and size in unscaled stage px, relative to the stage centre
    var sw=stage.offsetWidth, sh=stage.offsetHeight;
    return {x:(el.offsetLeft+el.offsetWidth/2)-sw/2, y:(el.offsetTop+el.offsetHeight/2)-sh/2, w:el.offsetWidth, h:el.offsetHeight, sw:sw, sh:sh};
  }
  function zoom(){
    var W=innerWidth, narrow=W<700, H=narrow?Math.round(hero.clientHeight*.54):hero.clientHeight, z=rel(zt), c=rel(car);
    var s=Math.max(W/z.w,H/z.h);
    s=Math.min(s, (narrow?.9:.6)*W/c.w, (narrow?.75:.52)*H/c.h);
    s=Math.max(s,1);
    var ty=(narrow?.56:.36)*H;               // where the car's centre lands
    var tx=-s*c.x, tY=(ty-H/2)-s*c.y;
    var mx=(s*z.sw-W)/2, my=(s*z.sh-H)/2;    // keep the photo covering the screen
    tx=Math.max(-mx,Math.min(mx,tx)); tY=Math.max(-my,Math.min(my,tY));
    hero.style.setProperty('--zoom','translate(-50%,-50%) translate('+tx+'px,'+tY+'px) scale('+s+')');
  }
  function play(){
    timers.forEach(clearTimeout); timers=[];
    hero.classList.remove('up','in','ready'); void hero.offsetWidth; zoom();
    if(reduce){ hero.classList.add('up','in','ready'); return; }
    timers.push(setTimeout(function(){hero.classList.add('up')},700));
    timers.push(setTimeout(function(){hero.classList.add('in')},3300));
    timers.push(setTimeout(function(){hero.classList.add('ready')},4700));
  }
  var imgs=[].slice.call(hero.querySelectorAll('img')), left=imgs.length, started=false;
  function go(){ if(!started){ started=true; play(); } }
  imgs.forEach(function(i){ if(i.complete) left--; else i.addEventListener('load',function(){ if(--left<=0) go(); }); });
  if(left<=0) go(); setTimeout(go,3000);
  addEventListener('resize',zoom);
  document.getElementById('replay').addEventListener('click',play);
})();

// floating 0% finance card: slides in, expands to a spread-the-cost calculator
(function(){
  var fin=document.getElementById('fin'); if(!fin) return;
  try{ if(sessionStorage.getItem('adg-fin-x')) return; }catch(e){}
  var head=fin.querySelector('.fin__head'), x=fin.querySelector('.fin__x'), amt=document.getElementById('finAmt'),
      amtOut=document.getElementById('finAmtOut'), pay=document.getElementById('finPay'), wa=document.getElementById('finWa'),
      mb=[].slice.call(fin.querySelectorAll('.fin__months button')), months=6;
  function money(v){ return '£'+(Math.round(v*100)/100).toFixed(v%1?2:0); }
  function calc(){
    var a=+amt.value, m=a/months;
    amtOut.textContent='£'+a; pay.innerHTML=money(Math.ceil(m*100)/100)+' <small>× '+months+'</small>';
    wa.href='https://wa.me/441656729300?text='+encodeURIComponent("Hi ADG, I'm interested in the 0% finance: about £"+a+" over "+months+" months.");
  }
  mb.forEach(function(b){ b.addEventListener('click',function(){ months=+b.dataset.m; mb.forEach(function(o){o.setAttribute('aria-pressed',o===b)}); calc(); }); });
  amt.addEventListener('input',calc); calc();
  head.addEventListener('click',function(){ var o=fin.classList.toggle('open'); head.setAttribute('aria-expanded',o); });
  x.addEventListener('click',function(e){ e.stopPropagation(); fin.classList.remove('show'); try{sessionStorage.setItem('adg-fin-x','1')}catch(e){} });
  function show(){ fin.hidden=false; requestAnimationFrame(function(){ fin.classList.add('show'); }); }
  var hero=document.getElementById('doorHero');
  if(hero){ // home: the door's own buttons come first, so wait until they scroll past it
    var onS=function(){ if(scrollY>hero.offsetHeight*.45){ removeEventListener('scroll',onS); show(); } };
    addEventListener('scroll',onS,{passive:true}); onS();
  } else setTimeout(show,2500);
})();
