/* Pastelo Parking – adaptorul pentru Duel 1v1 (logica comună e în shared/live.js).
   Cursă: amândoi primesc aceleași trei parcări, alese din sămânța camerei; câștigă cine le termină primul. O atingere te trimite la pornirea parcării.
   Adversarul se vede transparent, cu vehiculul lui, pe aceeași parcare; cine termină primul îl privește pe celălalt. Vederea trimisă: x,y,unghi (în sutimi de radian, 0–628),parcarea. */
(function () {
  function api() { return window.__pkApi; }
  var TX = {
    ro: { p: "Aceleași trei parcări pentru amândoi, în același timp. O atingere te întoarce la pornire. Câștigă cine le termină primul.", shTxt: "Hai la un duel live pe Pastelo Parking! Codul camerei: {c}" },
    en: { p: "The same three car parks for both of you, at the same time. One bump sends you back to the start. First to finish all three wins.", shTxt: "Join me for a live duel on Pastelo Parking! Room code: {c}" },
    ru: { p: "Одни и те же три парковки для обоих, одновременно. Одно касание – и вы снова на старте. Побеждает тот, кто закончит первым.", shTxt: "Давай сыграем живую дуэль в Pastelo Парковка! Код комнаты: {c}" },
    es: { p: "Los mismos tres aparcamientos para los dos, a la vez. Un golpe te devuelve a la salida. Gana quien termine primero.", shTxt: "¡Juguemos un duelo en vivo en Pastelo Parking! Código: {c}" },
    pt: { p: "As mesmas três vagas para os dois, ao mesmo tempo. Uma batida leva você de volta à largada. Vence quem terminar primeiro.", shTxt: "Vamos jogar um duelo ao vivo no Pastelo Parking! Código: {c}" },
    fr: { p: "Les trois mêmes parkings pour vous deux, en même temps. Un choc te renvoie au départ. Le premier qui finit gagne.", shTxt: "Viens faire un duel en direct sur Pastelo Parking ! Code : {c}" },
    de: { p: "Dieselben drei Parkplätze für beide, gleichzeitig. Ein Rempler bringt dich zurück an den Start. Wer zuerst fertig ist, gewinnt.", shTxt: "Lass uns ein Live-Duell in Pastelo Parking spielen! Code: {c}" },
    it: { p: "Gli stessi tre parcheggi per tutti e due, nello stesso momento. Un urto ti riporta alla partenza. Vince chi finisce per primo.", shTxt: "Facciamo un duello dal vivo su Pastelo Parking! Codice: {c}" }
  };
  function vedere(q, i) { var u = Math.round(((q.a % 6.2832) + 6.2832) % 6.2832 * 100); return [Math.max(0, Math.round(q.x)), Math.max(0, Math.round(q.y)), u, i].join(","); }
  function citeste(s) { var v = String(s || "").split(",").map(Number); return v.length === 4 && v.every(isFinite) && v[0] <= 400 && v[1] <= 560 && v[2] <= 630 && v[3] <= 2 ? { x: v[0], y: v[1], a: v[2] / 100, i: v[3] } : null; }
  window.__liveGame = {
    game: "parking", lobby: "pastelo-pkduel-lobby", room: "pastelo-pkduel-", rsKey: "pastelo_live_rs_pk", race: true, tx: TX,
    ready: function () { return !!(window.__pkApi && window.PDUELUI); },
    skill: function () { var n = 0, g = 0; try { n = Object.keys(JSON.parse(localStorage.getItem("pst_pk_lv") || "{}") || {}).length; g = +JSON.parse(localStorage.getItem("pst_pk_games") || "0") || 0; } catch (e) {} return Math.min(700, n * 9) + Math.min(300, g * 2); },
    get ui() { return window.PDUELUI; },
    addButton: function (b) { var f = document.getElementById("cF"); if (f) f.parentNode.insertBefore(b, f); },
    // pe card: două mașinuțe, una lângă alta
    thumb: function (k) { var c = [["#d9697f", "#f58ea0", "#ffc3cd"], ["#5f9fd0", "#8fc6f0", "#c6e4fa"]][k]; return '<svg viewBox="0 0 34 60" width="36" height="64" style="transform:rotate(' + (k ? 6 : -6) + 'deg)"><rect x="3" y="4" width="28" height="54" rx="9" fill="' + c[0] + '"/><rect x="3" y="1" width="28" height="54" rx="9" fill="' + c[1] + '"/><path d="M7 19q10-5 20 0l-2 7H9z" fill="#6d6a90"/><rect x="9" y="28" width="16" height="13" rx="4" fill="' + c[2] + '"/><rect x="10" y="44" width="14" height="4" rx="2" fill="#6d6a90"/><circle cx="8.5" cy="6" r="2.5" fill="#fff3bd"/><circle cx="25.5" cy="6" r="2.5" fill="#fff3bd"/></svg>'; },
    start: function (sd) { api().start(sd); },
    lock: function (on) { api().lock(on); },
    state: function () { var d = api().stare(); return d ? { score: d.i, solved: d.i >= 3, view: vedere(d.A, d.l) } : null; },
    skin: function () { return api().vehicul(); }, oppSkin: function (k) { api().vehiculLui(k); },   // vehiculul din garaj al fiecăruia
    trail: function () { return api().drumMeu(); }, oppTrail: function (l) { api().drumLui(l); }, oppHide: function (on) { api().ascunde(on); },
    watch: function () { api().priveste(); },
    stopGame: function () { api().stop(); },
    onGameScreen: function () { return !api().inMenu(); },
    resume: function (sd) { api().start(sd, true); api().lock(false); },
    onEnd: function (cb) { window.__pkDuelEnd = function () { cb(3, null); }; },
    home: function () { api().meniu(); },
    fmtScore: function (n) { return Math.min(3, +n || 0) + "/3"; },
    // jos-sus în mic: parcarea adversarului; tot de aici ajunge și mașina lui transparentă pe tabla ta
    miniInit: function (mb) { mb.innerHTML = '<svg viewBox="0 0 38 54" width="30" height="43"><rect width="38" height="54" rx="6" fill="#d8d2e4"/><rect class="t" width="10" height="5.5" x="-5" y="-2.75" rx="1.5" fill="#b9a9f5"/><rect class="m" width="9" height="4.6" x="-4.5" y="-2.3" rx="1.5" fill="#4d97d3"/></svg>'; mb.style.cssText = "display:block;padding:0;background:none;line-height:0"; },
    drawMini: function (mb, v) { var o = citeste(v), n = o && api().parcare(o.i); api().adversar(o); function pune(e, q) { e.style.display = q ? "" : "none"; if (q) e.setAttribute("transform", "translate(" + q.x / 10 + " " + q.y / 10 + ") rotate(" + q.a * 57.2958 + ")"); } pune(mb.querySelector(".t"), n && n.t); pune(mb.querySelector(".m"), o); },
    comeback: function () { return 2; },
    // Botul Pastelo: merge pe drumul bun al fiecărei parcări, cu pauze; termină toate trei în 55–100 s
    botInit: function (S) { S.btarget = 55 + Math.random() * 45; S.bt0 = 0; },
    bot: function (S, DUR, now) {
      S.bnext = now + 220; if (!S.bt0) S.bt0 = now; var fr = Math.min(1, (now - S.bt0) / 1000 / S.btarget) * 3, i = Math.min(2, Math.floor(fr)), u = Math.min(1, Math.max(0, (fr - i - .12) / .8)); if (fr >= 3) S.botDone = true;
      S.oppS = fr >= 3 ? 3 : i; var n = api().parcare(i); if (!n) return; var p = PKM.drum(n), q = p[Math.min(p.length - 1, Math.round(u * (p.length - 1)))]; S.oppG = vedere(q, i);
    }
  };
})();
