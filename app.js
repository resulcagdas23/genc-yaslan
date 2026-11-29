/* =========================================================
   GEnC YAŞLAN – UYGULAMA KODU (çok dilli)
   ========================================================= */
(function(){
"use strict";

const $  = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const EMBEDDED = (() => { try{ return window.self !== window.top; }catch(e){ return true; } })();
const strip = s => String(s).replace(/<[^>]+>/g, "");
const escAttr = s => String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");

const store = {
  get(k, d){ try{ const v = localStorage.getItem("ki_"+k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem("ki_"+k, JSON.stringify(v)); }catch(e){} },
  clear(){ try{ Object.keys(localStorage).filter(k=>k.startsWith("ki_")).forEach(k=>localStorage.removeItem(k)); }catch(e){} }
};

/* ---------- Dil ---------- */
function detectLang(){
  const q = new URLSearchParams(location.search).get("lang");
  if(q && LANGS[q]) return q;
  const saved = store.get("lang", null);
  if(saved && LANGS[saved]) return saved;
  const nav = (navigator.language || "tr").slice(0,2).toLowerCase();
  return LANGS[nav] ? nav : "tr";
}
let lang = detectLang();
let L = LANGS[lang];
const TR = LANGS.tr;

function t(key, vars){
  let s = (L.ui[key] !== undefined ? L.ui[key] : TR.ui[key]);
  if(s === undefined) s = key;
  if(vars) for(const k in vars) s = s.split("{"+k+"}").join(vars[k]);
  return s;
}
const lower = s => String(s).toLocaleLowerCase(L.locale);

/* Kurum verisi + seçili dildeki metin */
function item(base, kindKey){
  const tx = L.items[base.id] || TR.items[base.id] || {t:base.id, d:"", s:[]};
  return {...base, ...tx, kind:t(kindKey)};
}
let ALL = [];
function buildAll(){
  ALL = [
    ...SAGLIK.map(x => item(x, "kindSaglik")),
    ...DEVLET.map(x => item(x, "kindDevlet")),
    ...BANKA_ISLER.map(x => item(x, "kindBanka")),
  ];
}
const byId = id => ALL.find(x => x.id === id);

/* ---------- Kart çizimi ---------- */
function card(x){
  const fav = store.get("favs", []).includes(x.id);
  return `<div class="svc" data-id="${x.id}" data-k="${escAttr(lower(x.t+" "+x.d+" "+x.kind))}">
    <div class="svc-head">
      <span class="ic" aria-hidden="true">${x.ic}</span>
      <div class="tx"><b>${x.t}</b><small>${x.d}</small></div>
      <button class="icon-btn" data-act="fav" aria-pressed="${fav}" aria-label="${escAttr(t("favAria"))}">${fav?"★":"☆"}</button>
      <button class="icon-btn" data-act="speak" aria-label="${escAttr(t("speakAria"))}">🔊</button>
    </div>
    <div class="btns">
      <button class="btn ghost" data-act="steps">${t("howTo")}</button>
      ${x.url ? `<button class="btn" data-act="start">${t("start")}</button>` : ""}
    </div>
  </div>`;
}
function renderFavs(){
  const favs = store.get("favs", []).map(byId).filter(Boolean);
  $("#favWrap").classList.toggle("hidden", !favs.length);
  $("#favList").innerHTML = favs.map(card).join("");
}

/* ---------- Statik metinler ---------- */
function applyUI(){
  document.documentElement.lang = lang;
  document.title = t("title");
  $$("[data-i18n]").forEach(el => el.innerHTML = t(el.dataset.i18n));
  $$("[data-i18n-ph]").forEach(el => el.placeholder = t(el.dataset.i18nPh));
  $$("[data-i18n-aria]").forEach(el => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
  $$("[data-i18n-alt]").forEach(el => el.alt = t(el.dataset.i18nAlt));
  $("#langCode").textContent = L.code;
  $("#countryNote").classList.toggle("hidden", !t("countryNote"));
  const h = new Date().getHours();
  $("#greet").textContent = t(h < 6 ? "greetNight" : h < 12 ? "greetMorning" : h < 18 ? "greetDay" : "greetEvening") + t("greetTail");
}

/* ---------- Her şeyi çiz ---------- */
function renderAll(){
  buildAll();
  applyUI();
  $("#saglikList").innerHTML = SAGLIK.map(x => card(byId(x.id))).join("");
  $("#devletList").innerHTML = DEVLET.map(x => card(byId(x.id))).join("");
  $("#bankaIsler").innerHTML = BANKA_ISLER.map(x => card(byId(x.id))).join("");
  $("#bankaList").innerHTML = BANKALAR.map(([n,u]) => `
    <button class="big small" data-act="bank" data-url="${u}" data-name="${escAttr(n)}">
      <span class="ic" aria-hidden="true">🏦</span><span><b>${n}</b><small>${u.replace("https://","")}</small></span>
    </button>`).join("");
  $("#rules").innerHTML = L.rules.map(r => `<li>${r}</li>`).join("");
  $("#phones").innerHTML = NUMARALAR.map(n => {
    const [ti, de] = (L.phones[n] || TR.phones[n]);
    return `<a class="phone" href="tel:${n}"><span class="num">${n}</span><span><b>${ti}</b><small>${de}</small></span></a>`;
  }).join("");
  $("#sssList").innerHTML = L.faq.map(([q,a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("");
  $$("[data-filter]").forEach(inp => inp.value = "");
  $("#homeSearch").value = "";
  showHomeResults("");
  renderFavs();
  updRel();
}

function setLang(code){
  if(!LANGS[code]) return;
  lang = code; L = LANGS[code];
  store.set("lang", code);
  stopSpeak();
  renderAll();
}

/* ---------- Sayfa geçişi ---------- */
const PAGES = [...$$(".page")].map(p => p.id);
function go(p, push = true){
  if(!PAGES.includes(p)) p = "home";
  $$(".page").forEach(s => s.classList.toggle("active", s.id === p));
  $$("nav.bottom button").forEach(b => b.classList.toggle("on", b.dataset.go === p));
  if(push && location.hash !== "#"+p) history.pushState(null, "", location.search + "#" + p);
  window.scrollTo({top:0, behavior:"smooth"});
  stopSpeak();
}
window.addEventListener("popstate", () => { closeModal(); go(location.hash.slice(1), false); });

/* ---------- Arama ---------- */
$$("[data-filter]").forEach(inp => inp.addEventListener("input", () => {
  const q = lower(inp.value.trim());
  $$("#"+inp.dataset.filter+" .svc").forEach(c => c.classList.toggle("hidden", !c.dataset.k.includes(q)));
}));

function showHomeResults(raw){
  const q = lower(raw.trim());
  $("#homeResults").classList.toggle("hidden", !q);
  $("#homeMain").classList.toggle("hidden", !!q);
  if(!q) return;
  const words = q.split(/\s+/);
  const hits = ALL.filter(x => {
    const k = lower(x.t+" "+x.d+" "+x.kind+" "+strip(x.s.join(" "))+" "+strip((TR.items[x.id]||{}).t||""));
    return words.every(w => k.includes(w));
  });
  $("#homeResultList").innerHTML = hits.map(card).join("");
  $("#homeEmpty").classList.toggle("hidden", hits.length > 0);
}
$("#homeSearch").addEventListener("input", e => showHomeResults(e.target.value));

/* ---------- Pencere ---------- */
let lastFocus = null;
function openModal(html, label){
  lastFocus = document.activeElement;
  $("#sheet").innerHTML = html;
  $("#modal").setAttribute("aria-label", label || "");
  $("#modal").classList.add("open");
  document.body.style.overflow = "hidden";
  const f = $("#sheet").querySelector("button, a, input"); if(f) f.focus();
}
function closeModal(){
  if(!$("#modal").classList.contains("open")) return;
  $("#modal").classList.remove("open");
  document.body.style.overflow = "";
  stopSpeak();
  if(lastFocus && lastFocus.focus) lastFocus.focus();
}
$("#modal").addEventListener("click", e => { if(e.target.id === "modal") closeModal(); });
document.addEventListener("keydown", e => { if(e.key === "Escape") closeModal(); });

/* ---------- Dil seçimi ---------- */
function langModal(){
  const opts = Object.keys(LANGS).map(c => {
    const x = LANGS[c];
    return `<button class="big small lang-opt${c===lang?" current":""}" data-act="setLang" data-lang="${c}" lang="${c}">
      <span class="ic" aria-hidden="true">${x.flag}</span><span><b>${x.name}</b><small>${c===lang?"✓":""}</small></span></button>`;
  }).join("");
  openModal(`<h3>🌐 ${t("langTitle")}</h3><div class="grid" style="grid-template-columns:1fr">${opts}</div>
    <div class="btns" style="margin-top:14px"><button class="btn ghost" data-act="close">${t("close")}</button></div>`, t("langTitle"));
}

/* ---------- Adım adım rehber ---------- */
let cur = null;
function showSteps(x, i){
  i = i || 0;
  cur = {x, i};
  const n = x.s.length, last = i === n - 1;
  openModal(`<h3><span aria-hidden="true">${x.ic}</span> ${x.t}</h3>
    ${i === 0 && x.n ? `<div class="note">💡 ${x.n}</div>` : ""}
    <div class="progress" aria-hidden="true"><div style="width:${((i+1)/n)*100}%"></div></div>
    <p class="stepno">${t("stepOf", {i:i+1, n})}</p>
    <p class="steptext" aria-live="polite">${x.s[i]}</p>
    <div class="btns">
      <button class="btn ghost" data-act="prev" ${i===0?"disabled":""}>${t("prev")}</button>
      ${last
        ? (x.url ? `<button class="btn green" data-act="start">${t("start")}</button>` : `<button class="btn green" data-act="close">${t("understood")}</button>`)
        : `<button class="btn" data-act="next">${t("next")}</button>`}
    </div>
    <div class="btns" style="margin-top:10px">
      <button class="btn ghost" data-act="speakStep">${t("speakStep")}</button>
      <button class="btn ghost" data-act="allSteps">${t("allSteps")}</button>
      <button class="btn ghost" data-act="close">${t("close")}</button>
    </div>`, x.t);
}
function showAllSteps(x){
  cur = {x, i:0};
  openModal(`<h3><span aria-hidden="true">${x.ic}</span> ${x.t}</h3>
    ${x.n ? `<div class="note">💡 ${x.n}</div>` : ""}
    <ol class="steps">${x.s.map(s => `<li><span>${s}</span></li>`).join("")}</ol>
    <div class="btns">
      <button class="btn ghost" data-act="speakAll">${t("speakAll")}</button>
      ${EMBEDDED ? "" : `<button class="btn ghost" data-act="print">${t("print")}</button>`}
      ${x.url ? `<button class="btn" data-act="start">${t("start")}</button>` : ""}
      <button class="btn ghost" data-act="close">${t("close")}</button>
    </div>`, x.t);
}

/* ---------- Resmi siteye çıkış ---------- */
function leave(url, name){
  const host = url.split("/").slice(0,3).join("/");
  const sl = t("leaveSiteLang");
  openModal(`<h3>${t("leaveTitle")}</h3>
    <p>${t("leaveText", {name: escAttr(name)})}</p>
    <p style="font-size:1.15rem;word-break:break-all"><b>${host}</b></p>
    <div class="note">${t("leaveNote")}${sl ? "<br>"+sl : ""}</div>
    <div class="btns">
      <a class="btn green" href="${url}" target="_blank" rel="noopener noreferrer" data-act="close">${t("leaveGo")}</a>
      <button class="btn ghost" data-act="close">${t("cancel")}</button>
    </div>`, t("leaveTitle"));
}

/* ---------- Dolandırıcılık testi ---------- */
let quiz = null;
function startQuiz(){ quiz = {i:0, ok:0, answered:false}; renderQuiz(); }
function renderQuiz(){
  const n = L.test.length;
  if(quiz.i >= n){
    const r = quiz.ok;
    const msg = r === n ? t("resultPerfect") : r >= n - 2 ? t("resultGood") : t("resultTry");
    openModal(`<h3>${t("resultTitle")}</h3><div class="score">${r} / ${n}</div><p style="text-align:center;font-size:1.15rem">${msg}</p>
      <div class="btns"><button class="btn" data-act="quiz">${t("retry")}</button><button class="btn ghost" data-act="close">${t("close")}</button></div>`, t("resultTitle"));
    say(t("resultSpeak", {r, n}) + " " + msg);
    return;
  }
  const q = L.test[quiz.i];
  openModal(`<h3>${t("quizQ", {i:quiz.i+1, n})}</h3>
    <div class="progress" aria-hidden="true"><div style="width:${(quiz.i/n)*100}%"></div></div>
    <p class="quiz-q">${q.q}</p>
    <p style="font-weight:700">${t("quizAsk")}</p>
    <div class="btns" id="qBtns">
      <button class="btn red" data-act="answer" data-v="1">${t("ansScam")}</button>
      <button class="btn green" data-act="answer" data-v="0">${t("ansSafe")}</button>
    </div>
    <div id="qFeed" aria-live="polite"></div>
    <div class="btns" style="margin-top:10px"><button class="btn ghost" data-act="speakQ">${t("speakQ")}</button><button class="btn ghost" data-act="close">${t("close")}</button></div>`, t("quizBtn"));
  quiz.answered = false;
}
function answer(v){
  if(quiz.answered) return;
  quiz.answered = true;
  const q = L.test[quiz.i], right = (v === "1") === TEST_CEVAP[quiz.i];
  if(right) quiz.ok++;
  $("#qBtns").innerHTML = "";
  $("#qFeed").innerHTML = `<div class="${right ? "okbox" : "alert"}"><b>${right ? t("correct") : t("wrong")}</b><br>${q.e}</div>
    <div class="btns"><button class="btn" data-act="nextQ">${quiz.i+1 < L.test.length ? t("nextQ") : t("seeResult")}</button></div>`;
  say((right ? t("correctSpeak") : t("wrongSpeak")) + " " + q.e);
  $("#qFeed button").focus();
}

/* ---------- Yakınımı ara ---------- */
function updRel(){
  const r = store.get("rel", null);
  $("#relInfo").textContent = r ? `${r.name || t("relDefault")} – ${r.num}` : t("relNone");
}
function editRel(){
  const r = store.get("rel", {name:"", num:""});
  openModal(`<h3>${t("relModalTitle")}</h3>
    <label>${t("relNameLbl")}<input class="tel" id="rn" value="${escAttr(r.name)}" autocomplete="off"></label>
    <label>${t("relNumLbl")}<input class="tel" id="rp" type="tel" inputmode="tel" placeholder="${escAttr(t("relPh"))}" value="${escAttr(r.num)}"></label>
    <p class="empty hidden" id="relErr" style="color:var(--warn)">${t("relErr")}</p>
    <div class="btns"><button class="btn green" data-act="saveRel">${t("save")}</button><button class="btn ghost" data-act="close">${t("cancel")}</button></div>
    <p style="font-size:.85rem;color:var(--muted)">${t("relLocal")}</p>`, t("relModalTitle"));
}
function saveRel(){
  const num = $("#rp").value.replace(/[^\d+]/g, "");
  if(num.replace(/\D/g,"").length < 8){ $("#relErr").classList.remove("hidden"); $("#rp").focus(); return; }
  store.set("rel", {name: $("#rn").value.trim(), num});
  updRel(); closeModal();
}
function callRel(){
  const r = store.get("rel", null);
  if(r) location.href = "tel:" + r.num; else editRel();
}

/* ---------- Sesli okuma ---------- */
const canSpeak = "speechSynthesis" in window;
function say(text){
  if(!canSpeak) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(strip(text));
  u.lang = L.speech; u.rate = .85;
  const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith(lang));
  if(v) u.voice = v;
  speechSynthesis.speak(u);
}
function stopSpeak(){ if(canSpeak) speechSynthesis.cancel(); }
if(canSpeak) speechSynthesis.getVoices();

/* ---------- Görünüm ayarları ---------- */
let fs = store.get("fs", null);
const applyFs = () => { if(fs) document.documentElement.style.setProperty("--fs", fs+"px"); };
applyFs();
function fontSize(d){
  const base = fs || parseFloat(getComputedStyle(document.documentElement).fontSize);
  fs = Math.min(30, Math.max(16, base + d)); store.set("fs", fs); applyFs();
}
$("#fsUp").onclick = () => fontSize(2);
$("#fsDown").onclick = () => fontSize(-2);
if(store.get("hc", false)) document.body.classList.add("contrast");
$("#hcBtn").onclick = () => store.set("hc", document.body.classList.toggle("contrast"));

/* ---------- Tıklama yönetimi ---------- */
document.addEventListener("click", e => {
  const g = e.target.closest("[data-go]");
  if(g){ closeModal(); go(g.dataset.go); return; }

  const b = e.target.closest("[data-act]");
  if(!b) return;
  const holder = b.closest("[data-id]");
  const x = holder ? byId(holder.dataset.id) : (cur && cur.x);

  switch(b.dataset.act){
    case "lang":      langModal(); break;
    case "setLang":   closeModal(); setLang(b.dataset.lang); break;
    case "steps":     showSteps(x, 0); break;
    case "next":      showSteps(cur.x, cur.i + 1); break;
    case "prev":      showSteps(cur.x, cur.i - 1); break;
    case "allSteps":  showAllSteps(cur.x); break;
    case "start":     leave(x.url, x.t); break;
    case "bank":      leave(b.dataset.url, b.dataset.name); break;
    case "speak":     say(`${x.t}. ${x.d}`); break;
    case "speakStep": say(`${t("stepWord")} ${cur.i+1}. ${cur.x.s[cur.i]}`); break;
    case "speakAll":  say(cur.x.s.map((s,i) => `${t("stepWord")} ${i+1}. ${s}`).join(" ")); break;
    case "speakRules":say(L.rules.map((r,i) => `${i+1}. ${r}`).join(" ")); break;
    case "speakQ":    say(L.test[quiz.i].q); break;
    case "print":     try{ window.print(); }catch(e){} break;
    case "fav": {
      let f = store.get("favs", []);
      f = f.includes(x.id) ? f.filter(i => i !== x.id) : [...f, x.id];
      store.set("favs", f);
      $$(`[data-id="${x.id}"] [data-act="fav"]`).forEach(btn => { const on = f.includes(x.id); btn.textContent = on ? "★" : "☆"; btn.setAttribute("aria-pressed", on); });
      renderFavs();
      break;
    }
    case "quiz":      startQuiz(); break;
    case "answer":    answer(b.dataset.v); break;
    case "nextQ":     quiz.i++; renderQuiz(); break;
    case "callRel":   callRel(); break;
    case "editRel":   editRel(); break;
    case "saveRel":   saveRel(); break;
    case "reset":
      openModal(`<h3>🗑️</h3><p style="font-size:1.1rem">${t("resetConfirm")}</p>
        <div class="btns"><button class="btn red" data-act="resetYes">${t("resetBtn")}</button><button class="btn ghost" data-act="close">${t("cancel")}</button></div>`, t("resetBtn"));
      break;
    case "resetYes":  store.clear(); location.hash = "home"; location.reload(); break;
    case "close":     closeModal(); break;
  }
});

/* ---------- Telefona ekleme (PWA) ---------- */
let deferred = null;
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault(); deferred = e;
  $("#installBtn").classList.remove("hidden");
});
$("#installBtn").addEventListener("click", async () => {
  if(!deferred) return;
  deferred.prompt();
  await deferred.userChoice;
  deferred = null; $("#installBtn").classList.add("hidden");
});
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

/* ---------- Başlat ---------- */
renderAll();
go(location.hash.slice(1), false);
})();
