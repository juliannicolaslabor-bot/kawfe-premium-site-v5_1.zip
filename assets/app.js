const $ = (q) => document.querySelector(q);
const $$ = (q) => Array.from(document.querySelectorAll(q));
const DAYKEY = ["sun","mon","tue","wed","thu","fri","sat"];

function buildWaLink(numberE164, text){
  const digits = (numberE164 || "").replace(/[^\d]/g,'');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text || "")}`;
}

function formatEuro(v){
  if (v === null || v === undefined) return "Sur devis";
  try { return new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(v); }
  catch { return `${v}€`; }
}

function stars(n){
  const full = "★★★★★".slice(0, Math.max(0, Math.min(5, n||0)));
  return full.padEnd(5, "☆");
}

function initCarousel(images){
  const track = $("#carouselTrack");
  const dots = $("#carouselDots");
  track.innerHTML = "";
  dots.innerHTML = "";

  images.forEach((im, idx) => {
    const s = document.createElement("div");
    s.className = "slide";
    s.innerHTML = `<img src="${im.src}" alt="${im.alt || `Photo ${idx+1}`}" loading="${idx===0?'eager':'lazy'}">`;
    track.appendChild(s);

    const d = document.createElement("div");
    d.className = "dot" + (idx===0 ? " active" : "");
    d.addEventListener("click", () => go(idx));
    dots.appendChild(d);
  });

  let current = 0;
  let timer = null;
  const total = images.length;

  function setActive(i){
    current = (i + total) % total;
    track.style.transform = `translateX(${-current*100}%)`;
    $$("#carouselDots .dot").forEach((el, k) => el.classList.toggle("active", k===current));
  }

  function go(i){ setActive(i); restart(); }
  function next(){ setActive(current+1); restart(); }
  function prev(){ setActive(current-1); restart(); }

  $("#nextBtn").addEventListener("click", next);
  $("#prevBtn").addEventListener("click", prev);

  let startX = null;
  const frame = $("#carouselFrame");
  frame.addEventListener("touchstart", (e)=>{ startX = e.touches[0].clientX; }, {passive:true});
  frame.addEventListener("touchend", (e)=>{
    if(startX===null) return;
    const endX = (e.changedTouches[0]||{}).clientX;
    const dx = endX - startX;
    if (Math.abs(dx) > 40) (dx < 0 ? next() : prev());
    startX = null;
  }, {passive:true});

  function restart(){
    if(timer) clearInterval(timer);
    timer = setInterval(()=> setActive(current+1), 4500);
  }
  restart();
}

function computeExtraFee(distanceKm, freeRadius, stepKm, feeEur){
  if (!distanceKm || isNaN(distanceKm)) return 0;
  if (distanceKm <= freeRadius) return 0;
  const extra = distanceKm - freeRadius;
  const steps = Math.ceil(extra / stepKm);
  return steps * feeEur;
}

function parseTimeToMinutes(t){
  const [h,m] = (t||"").split(":").map(x=>parseInt(x,10));
  return (h*60 + m);
}
function minutesToTime(mins){
  const h = String(Math.floor(mins/60)).padStart(2,'0');
  const m = String(mins%60).padStart(2,'0');
  return `${h}:${m}`;
}

function getConfig(){ return window.SITE_CONFIG || null; }

function initReveal(){
  const els = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting) e.target.classList.add("show");
    });
  }, {threshold: 0.25});
  els.forEach(el=> io.observe(el));
}


/* Drawer nav */
function initDrawer(){
  const openBtn = $("#hamburgerBtn");
  const drawer = $("#drawer");
  const backdrop = $("#drawerBackdrop");
  const closeBtn = $("#drawerClose");
  function open(){ drawer.style.display="block"; backdrop.style.display="block"; }
  function close(){ drawer.style.display="none"; backdrop.style.display="none"; }
  openBtn.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", close);
  $$("#drawer a").forEach(a => a.addEventListener("click", close));
}


function initStepper(){
  const tabs = $$(".step-tab");
  const steps = $$(".stepper .step");
  function show(n){
    tabs.forEach(t=>t.setAttribute("aria-selected", t.getAttribute("data-step")===String(n) ? "true" : "false"));
    steps.forEach(s=>{
      const is = s.getAttribute("data-step")===String(n);
      s.hidden = !is;
    });
  }
  tabs.forEach(t=>t.addEventListener("click", ()=>show(t.getAttribute("data-step"))));

  const to2 = $("#toStep2");
  const to3 = $("#toStep3");
  const b1 = $("#backTo1");
  const b2 = $("#backTo2");

  if(to2) to2.addEventListener("click", ()=>show(2));
  if(to3) to3.addEventListener("click", ()=>show(3));
  if(b1) b1.addEventListener("click", ()=>show(1));
  if(b2) b2.addEventListener("click", ()=>show(2));
  show(1);
}

/* Booking availability */
function buildAvailableSlots(cfg, dateStr){
  const av = cfg.availability || {};
  const slotMins = av.slot_minutes || 30;
  const d = new Date(dateStr + "T00:00:00");
  const key = DAYKEY[d.getDay()];
  const wh = (av.work_hours || {})[key];
  if(!wh) return [];
  const start = parseTimeToMinutes(wh[0]);
  const end = parseTimeToMinutes(wh[1]);
  const blockedDate = (av.blocked_dates || []).includes(dateStr);
  if(blockedDate) return [];
  const blocked = new Set((av.blocked_slots || []).filter(x=>x.date===dateStr).map(x=>x.time));
  const slots = [];
  for(let t=start; t<=end-slotMins; t+=slotMins){
    const time = minutesToTime(t);
    slots.push({time, disabled: blocked.has(time)});
  }
  return slots;
}

function renderTimeChips(slots){
  const wrap = $("#timeChips");
  wrap.innerHTML = "";
  if(slots.length===0){
    wrap.innerHTML = `<div class="helper">Aucun créneau dispo ce jour-là.</div>`;
    $("#timeInput").value = "";
    return;
  }
  slots.forEach(s=>{
    const b = document.createElement("button");
    b.type="button";
    b.className="time-chip";
    b.textContent = s.time;
    b.setAttribute("aria-selected","false");
    if(s.disabled){
      b.setAttribute("aria-disabled","true");
      b.disabled = true;
    }
    b.addEventListener("click", ()=>{
      $$("#timeChips .time-chip").forEach(x=>x.setAttribute("aria-selected","false"));
      b.setAttribute("aria-selected","true");
      $("#timeInput").value = s.time;
    });
    wrap.appendChild(b);
  });
}

function setServiceInForm(serviceId){
  const sel = $("#serviceSelect");
  if(sel && serviceId) sel.value = serviceId;
  const firstTab = document.querySelector(".step-tab[data-step=\"1\"]");
  if(firstTab) firstTab.click();
  document.getElementById("reservation").scrollIntoView({behavior:"smooth", block:"start"});
}

async function init(){
  const cfg = getConfig() || await fetch("./config.json", {cache:"no-store"}).then(r=>r.json());

  initDrawer();

  initStepper();

  // Brand
  $$("[data-brand]").forEach(el => el.textContent = cfg.brand_name);
  $$("[data-tagline]").forEach(el => el.textContent = cfg.tagline);

  // Badges
  $("#heroBadges").innerHTML = `
    <div class="badge">Déplacement gratuit ${cfg.service_area.free_radius_km} km</div>
    <div class="badge">+${cfg.service_area.extra_fee_eur}€ / ${cfg.service_area.extra_step_km} km au-delà</div>
    <div class="badge">Réservation WhatsApp</div>
  `;

  // WhatsApp general
  const waGeneral = buildWaLink(cfg.whatsapp_number_e164, `Bonjour, je souhaite réserver une prestation Kawfe Premium à domicile.`);
  $$("[data-wa]").forEach(a => a.href = waGeneral);

  // Carousel
  $("#carouselTitle").textContent = cfg.carousel.title || "Réalisations";
  initCarousel(cfg.carousel.images || []);

  // Services (with reserve button)
  const grid = $("#servicesGrid");
  grid.innerHTML = "";
  (cfg.services || []).forEach(svc => {
    const grad = (svc.gradient || ["#7C5CFF","#3A1CFF"]);
    const topStyle = `background: linear-gradient(135deg, ${grad[0]}, ${grad[1]});`;
    const card = document.createElement("div");
    card.className = "card service";
    card.innerHTML = `
      <div class="service-top" style="${topStyle}">
        <div class="name">${svc.name}</div>
        <div class="meta">Durée ~ ${svc.duration_min} min</div>
      </div>
      <div class="service-desc">${svc.desc || ""}</div>
      <div class="price">${formatEuro(svc.price_eur)}</div>
      <div class="row">
        <button class="btn primary" type="button" data-reserve="${svc.id}">Réserver & payer</button>
        <a class="btn ghost" href="#reservation">Calendrier</a>
      </div>
      <div class="note">Déplacement gratuit ≤ ${cfg.service_area.free_radius_km} km, puis +${cfg.service_area.extra_fee_eur}€ / ${cfg.service_area.extra_step_km} km.</div>
    `;
    grid.appendChild(card);
  });
  $$("#servicesGrid [data-reserve]").forEach(btn => btn.addEventListener("click", ()=> setServiceInForm(btn.getAttribute("data-reserve"))));

  // Reviews
  const rg = $("#reviewsGrid");
  rg.innerHTML = "";
  (cfg.reviews || []).forEach(r => {
    const c = document.createElement("div");
    c.className = "card review";
    c.innerHTML = `
      <div class="stars">${stars(r.rating)}</div>
      <div style="font-weight:900; margin-bottom:6px;">${r.name}</div>
      <div class="small" style="font-size:13px; color: rgba(245,245,247,.78)">${r.text}</div>
    `;
    rg.appendChild(c);
  });

  // Booking form
  const select = $("#serviceSelect");
  select.innerHTML = (cfg.services || []).map(s => `<option value="${s.id}">${s.name}</option>`).join("");

  // Set date constraints
  const today = new Date();
  const minDate = today.toISOString().slice(0,10);
  const daysAhead = (cfg.availability?.days_ahead ?? 21);
  const maxD = new Date(today.getTime() + daysAhead*24*3600*1000);
  const maxDate = maxD.toISOString().slice(0,10);
  $("#dateInput").min = minDate;
  $("#dateInput").max = maxDate;
  $("#dateInput").value = minDate;

  const updateSlots = ()=>{
    const dateStr = $("#dateInput").value;
    const slots = buildAvailableSlots(cfg, dateStr);
    renderTimeChips(slots);
  };
  $("#dateInput").addEventListener("change", updateSlots);
  updateSlots();

  // Fee preview
  function updateFee(){
    const dist = parseFloat($("#distanceInput").value || "");
    const fee = computeExtraFee(dist, cfg.service_area.free_radius_km, cfg.service_area.extra_step_km, cfg.service_area.extra_fee_eur);
    $("#feePreview").textContent = (fee > 0) ? `Frais déplacement estimés : +${fee}€` : `Frais déplacement : inclus (≤ ${cfg.service_area.free_radius_km} km)`;
  }
  $("#distanceInput").addEventListener("input", updateFee);
  updateFee();

  // Submit -> WhatsApp
  $("#reserveBtn").addEventListener("click", () => {
    const svc = (cfg.services || []).find(s=>s.id===$("#serviceSelect").value) || {name:"Prestation"};
    const address = $("#addressInput").value.trim() || "[ADRESSE]";
    const date = $("#dateInput").value || "[DATE]";
    const time = $("#timeInput").value || "[HEURE]";
    const dist = $("#distanceInput").value || "?";
    const extra = computeExtraFee(parseFloat(dist), cfg.service_area.free_radius_km, cfg.service_area.extra_step_km, cfg.service_area.extra_fee_eur);

    const msg = cfg.whatsapp_prefill_template
      .replace("{service}", svc.name)
      .replace("{address}", address)
      .replace("{date}", date)
      .replace("{time}", time)
      .replace("{distance}", dist) + (extra>0 ? `\nFrais déplacement estimés : +${extra}€` : "");

    
    const basePrice = svc.price_eur || 0;
    const total = basePrice + (extra || 0);
    const totalLine = svc.price_eur ? `
Total estimé : ${total}€` : "";
    const msgFinal = msg + totalLine;
    window.open(buildWaLink(cfg.whatsapp_number_e164, msgFinal), "_blank", "noopener");

  });

  // Map with toggles
  if (window.L && $("#leafletMap")){
    const center = cfg.service_area.center;
    const m = L.map("leafletMap", {scrollWheelZoom:false}).setView([center.lat, center.lng], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:18, attribution:'&copy; OpenStreetMap'}).addTo(m);
    L.marker([center.lat, center.lng]).addTo(m).bindPopup(`${cfg.service_area.city}`).openPopup();

    const radii = cfg.service_area.radii_km || [10,15,20,25];
    const colors = ["#7C5CFF","#9B5CFF","#5C7CFF","#3A1CFF"];
    const circles = new Map();

    radii.forEach((r, idx)=>{
      const color = colors[idx % colors.length];
      const c = L.circle([center.lat, center.lng], {radius:r*1000, color, weight:2, fillColor:color, fillOpacity:0.08})
        .addTo(m).bindTooltip(`${r} km`, {sticky:true});
      circles.set(String(r), c);
    });

    // Build toggles UI
    const wrap = $("#radiusToggles");
    wrap.innerHTML = "";
    radii.forEach((r, idx)=>{
      const id = `r${r}`;
      const label = document.createElement("label");
      label.className="toggle";
      label.innerHTML = `<input id="${id}" type="checkbox" checked> <span>${r} km</span>`;
      wrap.appendChild(label);
      const cb = label.querySelector("input");
      cb.addEventListener("change", ()=>{
        const c = circles.get(String(r));
        if(!c) return;
        if(cb.checked){ c.addTo(m); } else { m.removeLayer(c); }
      });
    });
  }

  initReveal();

  $("#year").textContent = new Date().getFullYear();
}

document.addEventListener("DOMContentLoaded", init);