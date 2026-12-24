/* Pastelo – nume de joc unice. Numele e rezervat pe server (name_claim): contul sau, pentru invitați, dispozitivul.
   „Bogdan”, „bogdan” și „Bögdan” sunt același nume. Fără internet numele se salvează local și se verifică la următoarea deschidere;
   dacă între timp l-a luat altcineva, jucătorul primește varianta liberă propusă de server și un mesaj scurt. */
(function () {
  var TX = {
    ro: { taken: "Numele „{n}” e deja luat.", use: "Folosește „{s}”", wait: "Se verifică…", limit: "Prea multe încercări. Încearcă mai târziu.", ren: "Numele „{n}” era deja luat. Acum te numești „{s}”; îl poți schimba oricând." },
    en: { taken: "The name “{n}” is already taken.", use: "Use “{s}”", wait: "Checking…", limit: "Too many tries. Try again later.", ren: "The name “{n}” was already taken. You're now “{s}”; you can change it any time." },
    ru: { taken: "Имя «{n}» уже занято.", use: "Взять «{s}»", wait: "Проверяем…", limit: "Слишком много попыток. Попробуйте позже.", ren: "Имя «{n}» уже было занято. Теперь вы «{s}»; его можно изменить в любой момент." },
    es: { taken: "El nombre «{n}» ya está en uso.", use: "Usar «{s}»", wait: "Comprobando…", limit: "Demasiados intentos. Prueba más tarde.", ren: "El nombre «{n}» ya estaba en uso. Ahora te llamas «{s}»; puedes cambiarlo cuando quieras." },
    pt: { taken: "O nome “{n}” já está em uso.", use: "Usar “{s}”", wait: "Verificando…", limit: "Tentativas demais. Tente mais tarde.", ren: "O nome “{n}” já estava em uso. Agora você é “{s}”; pode mudar quando quiser." },
    fr: { taken: "Le nom « {n} » est déjà pris.", use: "Utiliser « {s} »", wait: "Vérification…", limit: "Trop d'essais. Réessaie plus tard.", ren: "Le nom « {n} » était déjà pris. Tu t'appelles maintenant « {s} » ; tu peux le changer à tout moment." },
    de: { taken: "Der Name „{n}“ ist schon vergeben.", use: "„{s}“ nehmen", wait: "Wird geprüft…", limit: "Zu viele Versuche. Versuch es später.", ren: "Der Name „{n}“ war schon vergeben. Du heißt jetzt „{s}“; du kannst ihn jederzeit ändern." },
    it: { taken: "Il nome «{n}» è già in uso.", use: "Usa «{s}»", wait: "Controllo…", limit: "Troppi tentativi. Riprova più tardi.", ren: "Il nome «{n}» era già in uso. Ora ti chiami «{s}»; puoi cambiarlo quando vuoi." }
  };
  var OK = "pastelo_name_ok", DAY = "pastelo_name_day";   // fără cont, numele se verifică o dată pe zi: după puține jocuri îl poate lua cineva cu cont
  function today() { return new Date().toISOString().slice(0, 10); }
  function x() { return TX[(window.PL && PL.code) || "ro"] || TX.en; }
  function f(s, o) { return s.replace(/\{(\w)\}/g, function (_, k) { return o[k]; }); }
  function name() { try { return String(JSON.parse(localStorage.getItem("pst_lbName") || '""') || "").trim(); } catch (e) { return ""; } }
  function signed() { try { return !!localStorage.getItem("pastelo_sb_auth"); } catch (e) { return false; } }
  function mark(n) { try { localStorage.setItem(OK, (signed() ? "a:" : "g:") + n); localStorage.setItem(DAY, today()); } catch (e) {} }
  function marked(n) { try { return localStorage.getItem(OK) === (signed() ? "a:" : "g:") + n && (signed() || localStorage.getItem(DAY) === today()); } catch (e) { return true; } }

  // → { r: "ok" | "taken" | "limit" | "err", s: nume liber propus }
  function claim(n) {
    if (!window.PACC || !PACC.gid) return Promise.resolve({ r: "err" });
    var body = { n: n, gd: PACC.gid() }, p;
    if (signed()) p = PACC.client().then(function (sb) { return sb.auth.getSession().then(function (g) { if (!g.data || !g.data.session) throw 0; return sb.rpc("name_claim", body); }); }).then(function (r) { if (r.error) throw r.error; return r.data; });
    else p = fetch(PACC.api.url + "/rest/v1/rpc/name_claim", { method: "POST", headers: { "Content-Type": "application/json", apikey: PACC.api.key }, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw r.status; return r.json(); });
    var to = new Promise(function (res) { setTimeout(function () { res({ r: "err" }); }, 6000); });
    return Promise.race([p, to]).then(function (d) { d = d || { r: "err" }; if (d.r === "ok") mark(n); return d; }, function () { return { r: "err" }; });
  }

  // Verificare la salvare: scrie mesajul sub câmp; cheamă done() doar dacă numele e liber (sau nu e internet)
  var busy = false;
  function check(input, box, n, done) {
    if (busy) return;
    if (n === name() && marked(n)) { box.textContent = ""; done(n); return; }
    busy = true; box.className = "nmMsg"; box.textContent = n ? x().wait : "";
    claim(n).then(function (d) {
      busy = false; box.textContent = "";
      if (d.r === "taken") {
        box.className = "nmMsg bad"; box.textContent = f(x().taken, { n: n }) + " ";
        if (d.s) {
          var b = document.createElement("button"); b.type = "button"; b.textContent = f(x().use, { s: d.s });
          b.onclick = function () { input.value = d.s; box.textContent = ""; };
          box.appendChild(b);
        }
        input.focus(); return;
      }
      if (d.r === "limit") { box.className = "nmMsg bad"; box.textContent = x().limit; return; }
      done(n);
    });
  }

  function toast(s) {
    var e = document.createElement("div"); e.className = "nmToast"; e.setAttribute("role", "status"); e.textContent = s; document.body.appendChild(e);
    setTimeout(function () { e.classList.add("on"); }, 30); setTimeout(function () { e.classList.remove("on"); setTimeout(function () { e.remove(); }, 400); }, 7000);
  }
  // la deschidere și după conectare: numele salvat fără internet sau pe alt dispozitiv se rezervă acum
  function sync(again) {
    var n = name(); if (!n || marked(n)) return;
    // sesiunea contului a expirat pe acest dispozitiv: numele e al contului lui, nu îl schimbăm
    try { if (!signed() && localStorage.getItem(OK) === "a:" + n) return; } catch (e) {}
    claim(n).then(function (d) {
      if (d.r !== "taken" || !d.s || name() !== n) return;
      try { localStorage.setItem("pst_lbName", JSON.stringify(d.s)); } catch (e) { return; }
      dispatchEvent(new Event("pastelo-name")); if (window.__presUpdate) __presUpdate();
      toast(f(x().ren, { n: n, s: d.s })); if (again !== false) sync(false);
    });
  }
  function start() {
    var st = document.createElement("style");
    st.textContent = ".nmMsg{margin:4px 0 6px;font-size:13px;font-weight:800;color:var(--mut);text-align:center}.nmMsg:empty{display:none}.nmMsg.bad{color:#d9566f}.nmMsg button{display:inline-block;margin:4px 0 0 2px;padding:5px 12px;border:0;border-radius:99px;background:var(--p1,#9de5c8);color:#3d3550;font:800 13px Nunito,sans-serif;cursor:pointer}" +
      ".nmToast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translate(-50%,16px);width:max-content;max-width:min(90vw,380px);background:var(--ink,#3d3550);color:var(--bg,#fff);padding:12px 16px;border-radius:18px;font:800 14px/1.35 Nunito,sans-serif;text-align:center;opacity:0;transition:opacity .3s,transform .3s;z-index:300;pointer-events:none}.nmToast.on{opacity:1;transform:translate(-50%,0)}";
    document.head.appendChild(st);
    setTimeout(sync, 3500);
    if (window.PACC && PACC.onChange) PACC.onChange(function () { setTimeout(sync, 4000); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.PNAMES = { check: check, sync: sync };
})();
