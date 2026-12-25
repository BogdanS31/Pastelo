/* Pastelo – trimiterea rezultatului (comună pentru toate jocurile, inclusiv cele viitoare).
   REGULĂ: butonul „Trimite rezultatul / scorul” al oricărui joc trimite o IMAGINE cu rezultatul + un MESAJ de provocare cu linkul.
   Folosire:
     PSHARE.send({ blob: Blob sau Promise<Blob>, text: "mesaj + link", name: "pastelo-joc.png" })
     PSHARE.card({ game, sub, draw(g, x, y, w) → înălțimea desenată, big, unit, stars, q }) → Promise<Blob>  (imaginea standard Pastelo)
   Telefon: meniul de trimitere cu imaginea și mesajul. Calculator: imaginea și mesajul se copiază împreună (se lipesc în conversație);
   dacă browserul nu poate, mesajul se copiază și imaginea se descarcă.
   Pentru iPhone / Safari e bine ca imaginea să fie pregătită dinainte (de ex. la finalul partidei) și să dai aici Promise-ul ei. */
(function () {
  // adresa site-ului (pagina principală), din locul acestui fișier: …/shared/share.js → …/
  var me = document.currentScript, ROOT = me ? new URL(me.getAttribute("src").replace(/shared\/share\.js.*$/, ""), location.href).href : new URL(".", location.href).href;
  var TX = {
    ro: { main: "Imaginea și linkul au fost copiate. Lipește-le în conversație!", linkOk: "Linkul a fost copiat. Lipește-l în conversație!", auto: "Linkul a fost copiat. Lipește-l în conversație!", both: "Imaginea, mesajul și linkul au fost copiate.", linkBtn: "Copiază linkul", copied: "Imaginea și mesajul cu linkul au fost copiate. Lipește-le în conversație!", saved: "Mesajul a fost copiat, iar imaginea s-a descărcat.", fail: "Nu s-a putut trimite aici" },
    en: { main: "Image and link copied. Paste them into your chat!", linkOk: "Link copied. Paste it into your chat!", auto: "Link copied. Paste it into your chat!", both: "Image, message and link copied.", linkBtn: "Copy the link", copied: "Image and message with the link copied. Paste them into your chat!", saved: "Message copied and the image was downloaded.", fail: "Sharing isn't available here" },
    ru: { main: "Картинка и ссылка скопированы. Вставьте их в чат!", linkOk: "Ссылка скопирована. Вставьте её в чат!", auto: "Ссылка скопирована. Вставьте её в чат!", both: "Картинка, сообщение и ссылка скопированы.", linkBtn: "Скопировать ссылку", copied: "Картинка и сообщение со ссылкой скопированы. Вставьте их в чат!", saved: "Сообщение скопировано, картинка скачана.", fail: "Здесь нельзя поделиться" },
    es: { main: "Imagen y enlace copiados. ¡Pégalos en el chat!", linkOk: "Enlace copiado. ¡Pégalo en el chat!", auto: "Enlace copiado. ¡Pégalo en el chat!", both: "Imagen, mensaje y enlace copiados.", linkBtn: "Copiar el enlace", copied: "Imagen y mensaje con el enlace copiados. ¡Pégalos en el chat!", saved: "Mensaje copiado; la imagen se descargó.", fail: "Aquí no se puede compartir" },
    pt: { main: "Imagem e link copiados. Cole-os na conversa!", linkOk: "Link copiado. Cole-o na conversa!", auto: "Link copiado. Cole-o na conversa!", both: "Imagem, mensagem e link copiados.", linkBtn: "Copiar o link", copied: "Imagem e mensagem com o link copiadas. Cole-as na conversa!", saved: "Mensagem copiada; a imagem foi baixada.", fail: "Não é possível compartilhar aqui" },
    fr: { main: "Image et lien copiés. Colle-les dans la discussion !", linkOk: "Lien copié. Colle-le dans la discussion !", auto: "Lien copié. Colle-le dans la discussion !", both: "Image, message et lien copiés.", linkBtn: "Copier le lien", copied: "Image et message avec le lien copiés. Colle-les dans la discussion !", saved: "Message copié ; l'image a été téléchargée.", fail: "Partage impossible ici" },
    de: { main: "Bild und Link kopiert. Füge sie im Chat ein!", linkOk: "Link kopiert. Füge ihn im Chat ein!", auto: "Link kopiert. Füge ihn im Chat ein!", both: "Bild, Nachricht und Link kopiert.", linkBtn: "Link kopieren", copied: "Bild und Nachricht mit Link kopiert. Füge sie im Chat ein!", saved: "Nachricht kopiert, das Bild wurde heruntergeladen.", fail: "Teilen ist hier nicht möglich" },
    it: { main: "Immagine e link copiati. Incollali nella chat!", linkOk: "Link copiato. Incollalo nella chat!", auto: "Link copiato. Incollalo nella chat!", both: "Immagine, messaggio e link copiati.", linkBtn: "Copia il link", copied: "Immagine e messaggio con il link copiati. Incollali nella chat!", saved: "Messaggio copiato; l'immagine è stata scaricata.", fail: "Qui non si può condividere" }
  };
  function tx() { var c = window.PL ? PL.code : "ro"; return TX[c] || (window.PL && PL.base === "ro" ? TX.ro : TX.en); }
  // mesaj jos pe ecran; opțional cu un buton (de ex. „Copiază și linkul”)
  function toast(msg, btn, onBtn, ms) {
    var t = document.getElementById("pshToast");
    if (!t) {
      t = document.createElement("div"); t.id = "pshToast";
      t.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translate(-50%,16px);max-width:min(92vw,440px);background:#4a4458;color:#fff;padding:12px 16px;border-radius:18px;font:800 14px Nunito,system-ui,sans-serif;text-align:center;opacity:0;transition:.3s;z-index:99999;pointer-events:none;box-shadow:0 6px 24px rgba(0,0,0,.25)";
      document.body.appendChild(t);
    }
    t.innerHTML = ""; var p = document.createElement("div"); p.textContent = msg; t.appendChild(p);
    if (btn) {
      var b = document.createElement("button"); b.textContent = btn; b.type = "button";
      b.style.cssText = "margin-top:9px;background:#fff;color:#4a4458;border:0;border-radius:12px;padding:8px 14px;font:900 14px Nunito,system-ui,sans-serif;cursor:pointer";
      b.onclick = onBtn; t.appendChild(b);
    }
    t.style.pointerEvents = btn ? "auto" : "none";
    t.style.opacity = "1"; t.style.transform = "translate(-50%,0)";
    clearTimeout(toast.h); toast.h = setTimeout(function () { t.style.opacity = "0"; t.style.transform = "translate(-50%,16px)"; t.style.pointerEvents = "none"; }, ms || 2800);
  }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function b64(blob) { return new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = function () { res(""); }; r.readAsDataURL(blob); }); }
  var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && "ontouchend" in document);

  var sentAt = 0;
  function send(o) {
    if (Date.now() - sentAt < 1500) return; sentAt = Date.now();   // apăsare dublă: pe telefon a doua dădea eroare și descărca poza degeaba
    var t = tx(), name = o.name || "pastelo.png", text = o.text || "";
    var blobP = Promise.resolve(o.blob);
    if (mobile && navigator.share) {
      try { navigator.clipboard && navigator.clipboard.writeText(text).catch(function () {}); } catch (e) {}
      var go = function (blob) {
        var file = blob ? new File([blob], name, { type: "image/png" }) : null;
        var d = file && navigator.canShare && navigator.canShare({ files: [file] }) ? { files: [file], text: text } : { text: text };
        return navigator.share(d).catch(function (e) { if (!e || e.name !== "AbortError") fallback(blob); });
      };
      if (o.blob instanceof Blob) go(o.blob); else blobP.then(go, function () { toast(t.fail); });
      return;
    }
    function fallback(blob) {
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).catch(function () {}).then(function () {
        if (blob) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
        toast(t.saved);
      });
    }
    try {
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
        var html = blobP.then(b64).then(function (src) {
          var body = esc(text).replace(/(https?:\/\/\S+)/g, '<a href="$1">$1</a>').replace(/\n/g, "<br>");
          return new Blob([(src ? '<img src="' + src + '" alt="Pastelo"><br>' : "") + "<p>" + body + "</p>"], { type: "text/html" });
        });
        var parts = { "image/png": blobP, "text/plain": Promise.resolve(new Blob([text], { type: "text/plain" })) };
        if (!window.ClipboardItem.supports || ClipboardItem.supports("text/html")) parts["text/html"] = html;
        var item = new ClipboardItem(parts);
        navigator.clipboard.write([item]).then(function () {
          toast(t.main, t.linkBtn, function () { navigator.clipboard.writeText(text).then(function () { toast(t.linkOk, null, null, 4000); }); }, 9000);
          // unele aplicații (WhatsApp, Telegram, Discord) lipesc doar imaginea. Când revii în pagină după ce ai lipit-o,
          // mesajul cu linkul trece singur în clipboard, ca să-l lipești imediat sub imagine.
          var armed = Date.now();
          var onBack = function () {
            if (document.visibilityState === "hidden" || Date.now() - armed > 180000) return;
            window.removeEventListener("focus", onBack); document.removeEventListener("visibilitychange", onBack);
            setTimeout(function () { navigator.clipboard.writeText(text).then(function () { toast(t.auto, null, null, 5000); }, function () {}); }, 150);
          };
          setTimeout(function () { window.addEventListener("focus", onBack); document.addEventListener("visibilitychange", onBack); }, 400);
        }, function () { blobP.then(fallback, function () { fallback(null); }); });
        return;
      }
    } catch (e) {}
    blobP.then(fallback, function () { fallback(null); });
  }

  // imaginea standard Pastelo: titlu, subtitlu, desenul jocului, un număr mare, stele (opțional), întrebarea de provocare, adresa
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function starPath(g, cx, cy, R) { g.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .45 : R; g[i ? "lineTo" : "moveTo"](cx + r * Math.cos(a), cy + r * Math.sin(a)); } g.closePath(); }
  function card(o) {
    var F = '"Nunito",ui-rounded,"Segoe UI",system-ui,sans-serif';
    var fontP = document.fonts && document.fonts.load ? document.fonts.load("900 64px Nunito").catch(function () {}) : Promise.resolve();
    return fontP.then(function () {
      var W = 720, bodyH = o.bodyH || 500, H = 196 + bodyH + (o.big != null ? 150 : 0) + (o.stars != null && o.stars >= 0 ? 80 : 0) + (o.q ? 70 : 0) + 60;
      var cv = document.createElement("canvas"); cv.width = W; cv.height = H; var g = cv.getContext("2d");
      var bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "#fbf7f2"); bg.addColorStop(1, "#f1e9ff"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.textAlign = "center"; g.fillStyle = "#4a4458"; g.font = "900 54px " + F; g.fillText("Pastelo", W / 2, 84);
      g.fillStyle = "#8f88a3"; g.font = "800 28px " + F; g.fillText(o.sub || o.game || "", W / 2, 130);
      var y = 170;
      g.save(); o.draw(g, 60, y, W - 120, bodyH, { rr: rr, F: F }); g.restore();
      y += bodyH;
      g.textAlign = "center";
      if (o.big != null) { y += 100; g.fillStyle = "#4a4458"; g.font = "900 88px " + F; g.fillText(String(o.big), W / 2, y); if (o.unit) { g.fillStyle = "#8f88a3"; g.font = "800 28px " + F; g.fillText(o.unit, W / 2, y + 38); } y += 50; }
      if (o.stars != null && o.stars >= 0) { y += 50; for (var k = 0; k < 3; k++) { starPath(g, W / 2 + (k - 1) * 62, y, 24); g.fillStyle = k < o.stars ? "#ffc94d" : "#e3dcd4"; g.fill(); if (k < o.stars) { g.strokeStyle = "#e8a92a"; g.lineWidth = 3; g.lineJoin = "round"; g.stroke(); } } y += 30; }
      if (o.q) { y += 56; g.fillStyle = "#4a4458"; g.font = "900 34px " + F; g.fillText(o.q, W / 2, y); }
      var root = o.link || ROOT;
      g.fillStyle = "#a09aae"; g.font = "700 22px " + F; g.fillText(root.replace(/^https?:\/\//, "").replace(/\/$/, ""), W / 2, H - 26);
      return new Promise(function (res) { cv.toBlob(res, "image/png"); });
    });
  }
  window.PSHARE = { send: send, card: card, toast: toast, rr: rr, root: ROOT };
})();
