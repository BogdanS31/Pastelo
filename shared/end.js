/* Pastelo – ferestrele de final, la fel în toate jocurile (v284). Stilul: shared/end.css.
   Mută „Trimite” în rândul de jos, lângă reia și acasă, și, unde nu există un pas următor (Blocuri, provocarea zilei), pune „Joacă din nou” ca buton principal.
   PEND.grid(el, coloane, latură, [culoare | null | [culoare, text], …]) – desenul mic al tablei de la sfârșit. */
(function () {
  var m = document.getElementById("winMod") || document.getElementById("endMod") || document.getElementById("over"); if (!m) return;
  var card = m.querySelector(".card"), row = card.querySelector(".eaR"), share = card.querySelector(".eaS"), re = m.id === "over" && document.getElementById("oR"), again = null;
  card.classList.add("eC"); row.insertBefore(share, row.firstChild);
  if (re) { again = document.createElement("button"); again.type = "button"; again.className = "big sm eaP eaN"; again.id = "oAg"; again.hidden = true; again.onclick = function () { re.click(); }; row.parentNode.insertBefore(again, row); }
  // clasamentul și butoanele stau împreună în .eR: pe înalt nu se vede nicio diferență (display: contents), pe lat .eR e coloana din dreapta
  var R = document.createElement("div"); R.className = "eR"; row.parentNode.insertBefore(R, row); [].slice.call(card.querySelectorAll("#pdRes, .eaP, #oDuel")).concat(row).forEach(function (e) { R.appendChild(e); });
  function vis(e) { return e.style.display !== "none" && !e.hidden; }
  function fit() {
    if (!m.classList.contains("on")) return;
    var p = [].some.call(card.querySelectorAll(".eaP"), function (e) { return e !== again && vis(e); });
    if (again) { again.textContent = re.getAttribute("aria-label") || ""; again.hidden = p; re.hidden = !p; p = true; }
    card.classList.toggle("noP", !p);
  }
  new MutationObserver(fit).observe(m, { attributes: true, attributeFilter: ["class"] });
  window.PEND = {
    fit: fit,
    grid: function (el, w, s, L) { el.className = "eArt eGrid"; el.setAttribute("aria-hidden", "true"); el.style.gridTemplateColumns = "repeat(" + w + "," + s + "px)"; el.style.gridAutoRows = s + "px"; el.textContent = ""; L.forEach(function (q) { var i = document.createElement("i"); if (!q) i.className = "o"; else if (typeof q === "string") i.style.background = q; else { i.style.background = q[0]; i.style.fontSize = Math.round(s * .56) + "px"; i.textContent = q[1]; } el.appendChild(i); }); }
  };
})();
