/* Pastelo – pictogramele site-ului (desenate pentru Pastelo, în locul emoji-urilor).
   REGULĂ: în interfață nu folosim emoji. Orice pictogramă nouă se adaugă aici și se folosește cu PIC("nume").
   Emoji rămân doar în textele simple trimise prietenilor (mesaje de partajare), unde nu se pot pune desene.
   PIC(nume, clasă) → '<svg …>' (1em × 1em implicit, se aliniază cu textul).
   PICD(nume) → imagine (data URL), pentru desenat pe canvas. */
(function () {
  var INK = "#4a4458";
  var I = {
    // serie de zile (flacără)
    fire: '<path d="M12 2.5c1 3.6 6 5.4 6 11a6 6 0 0 1-12 0c0-2.7 1.4-4.2 2.7-5.3.1 2 .9 3.1 2 3.5-.6-3.4.2-6.7 1.3-9.2z" fill="#ff9f8a"/>' +
          '<path d="M12 11.2c.8 2 3 3 3 5a3 3 0 0 1-6 0c0-1.4.7-2.3 1.7-3 0 1 .5 1.5 1 1.6-.3-1.4 0-2.6.3-3.6z" fill="#ffe28a"/>',
    // cuvântul zilei (soare)
    sun: '<g stroke="#ffc285" stroke-width="2.2" stroke-linecap="round"><path d="M12 1.8v2.6M12 19.6v2.6M1.8 12h2.6M19.6 12h2.6M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M4.8 19.2l1.8-1.8M17.4 6.6l1.8-1.8"/></g>' +
         '<circle cx="12" cy="12" r="5.6" fill="#ffd36b"/><circle cx="10.2" cy="10.4" r="1.4" fill="#fff" opacity=".6"/>',
    // niveluri (munte cu steag)
    summit: '<path d="M1.8 21 9.5 7.5l4 6.5 2.3-3.2L22.2 21z" fill="#a6a1e8"/><path d="M9.5 7.5l2.1 3.4-1.1.9-1-.9-1.1 1z" fill="#fff"/>' +
            '<path d="M15.8 10.8V2.6" stroke="' + INK + '" stroke-width="1.4" stroke-linecap="round"/><path d="M15.8 2.6h5l-1.4 1.8 1.4 1.8h-5z" fill="#f6a9bd"/>',
    // atenție
    warn: '<path d="M10.3 3.6a2 2 0 0 1 3.4 0l8.1 14.1a2 2 0 0 1-1.7 3H3.9a2 2 0 0 1-1.7-3z" fill="#ffd36b"/>' +
          '<path d="M12 8.6v5.2" stroke="' + INK + '" stroke-width="2.3" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1.3" fill="' + INK + '"/>',
    // învață jocul (tichie de absolvent)
    learn: '<path d="M12 4 1.8 9 12 14l10.2-5z" fill="#a6a1e8"/><path d="M6 11.3v4.4c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.4L12 14.3z" fill="#c9b1f2"/>' +
           '<path d="M20.2 9.8v5.4" stroke="#ffd36b" stroke-width="1.6" stroke-linecap="round"/><circle cx="20.2" cy="16.2" r="1.4" fill="#ffd36b"/>',
    // victorie
    trophy: '<path d="M6.5 4.2H3.4v2.4a4 4 0 0 0 4 4M17.5 4.2h3.1v2.4a4 4 0 0 1-4 4" stroke="#e8b04a" stroke-width="1.8" fill="none"/>' +
            '<path d="M6.3 3h11.4v5.5a5.7 5.7 0 0 1-11.4 0z" fill="#ffd36b"/><path d="M10.6 14h2.8v3.4h-2.8z" fill="#e8b04a"/>' +
            '<rect x="7.4" y="17.2" width="9.2" height="3.6" rx="1.4" fill="#f2c879"/><path d="M9 5.4v3" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>',
    // înfrângere (jeleu cu o picătură de transpirație)
    sweat: '<path d="M12 3.5c5.2 0 8.6 3.9 8.6 9.1S17.2 21 12 21s-8.6-3.2-8.6-8.4S6.8 3.5 12 3.5z" fill="#9de5c8"/>' +
           '<circle cx="9" cy="11.6" r="1.3" fill="' + INK + '"/><circle cx="15" cy="11.6" r="1.3" fill="' + INK + '"/>' +
           '<path d="M9.2 16.4q2.8-1.8 5.6 0" stroke="' + INK + '" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
           '<path d="M19.2 4.2c1 1.6 1.8 2.6 1.8 3.6a1.8 1.8 0 0 1-3.6 0c0-1 .8-2 1.8-3.6z" fill="#7ec8e3"/>',
    // egalitate (două blocuri egale)
    draw: '<rect x="2.4" y="7" width="8.6" height="10" rx="2.4" fill="#9de5c8"/><rect x="13" y="7" width="8.6" height="10" rx="2.4" fill="#f6a9bd"/>' +
          '<path d="M10.2 10.6h3.6M10.2 13.4h3.6" stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round"/>',
    // câștigătorul (coroană)
    crown: '<path d="M3 18.6 2.2 7.4l5.4 4.2L12 4.6l4.4 7 5.4-4.2-.8 11.2z" fill="#ffd36b" stroke="#e8b04a" stroke-width=".9" stroke-linejoin="round"/>' +
           '<circle cx="12" cy="13.2" r="1.5" fill="#f4a3a3"/><circle cx="7.2" cy="14.4" r="1.1" fill="#9cc9ef"/><circle cx="16.8" cy="14.4" r="1.1" fill="#a8dba8"/>',
    // strălucire (Pastelo Plus)
    sparkle: '<path d="M10 2.5l1.7 5 5 1.7-5 1.7-1.7 5-1.7-5-5-1.7 5-1.7z" fill="#ffd36b"/>' +
             '<path d="M18 13l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z" fill="#f6a9bd"/><circle cx="5" cy="18.5" r="1.3" fill="#c9b1f2"/>',
    // fără reclame
    noads: '<circle cx="12" cy="12" r="8.6" fill="#ffe1ea" stroke="#f4a3a3" stroke-width="2.2"/>' +
           '<text x="12" y="14.6" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="7.4" fill="#e58a8a">AD</text>' +
           '<path d="M6 18 18 6" stroke="#f4a3a3" stroke-width="2.2" stroke-linecap="round"/>',
    // teme (paletă)
    palette: '<path d="M12 2.8c5.4 0 9.6 3.8 9.6 8.4 0 2.8-2 4.3-4.3 4.3h-1.8c-1.2 0-1.8 1.4-1 2.3.9 1 .2 3.4-2.1 3.4C6.6 21.2 2.4 17.1 2.4 12S6.6 2.8 12 2.8z" fill="#f1ede8" stroke="#d9d2e0" stroke-width=".8"/>' +
             '<circle cx="7.4" cy="11.4" r="1.8" fill="#9de5c8"/><circle cx="10.4" cy="7" r="1.8" fill="#7ec8e3"/><circle cx="15.4" cy="7.2" r="1.8" fill="#f6a9bd"/><circle cx="18" cy="11.4" r="1.8" fill="#ffd36b"/>',
    // figurine (jeleu cu fundiță)
    jelly: '<path d="M12 5c4.6 0 7.6 3.5 7.6 8.2S16.6 21 12 21s-7.6-3.1-7.6-7.8S7.4 5 12 5z" fill="#7ec8e3"/>' +
           '<circle cx="9.3" cy="12.6" r="1.1" fill="' + INK + '"/><circle cx="14.7" cy="12.6" r="1.1" fill="' + INK + '"/>' +
           '<path d="M9.8 15.6q2.2 1.6 4.4 0" stroke="' + INK + '" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
           '<path d="M12 4.6 8.6 2.6v4zM12 4.6l3.4-2v4z" fill="#f6a9bd"/><circle cx="12" cy="4.6" r="1.2" fill="#e58aa5"/>',
    // rotiri
    rotate: '<path d="M19.4 12a7.4 7.4 0 1 1-2.2-5.3" stroke="#7ec8e3" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
            '<path d="M20.6 3.4v5.6H15z" fill="#7ec8e3"/>',
    // blocat
    lock: '<path d="M8 10.6V8a4 4 0 0 1 8 0v2.6" stroke="#a9a2b6" stroke-width="2.3" fill="none"/>' +
          '<rect x="5" y="10" width="14" height="10.6" rx="3" fill="#b9b2c6"/><circle cx="12" cy="14.6" r="1.5" fill="#f1edf3"/><path d="M12 15.4v2.2" stroke="#f1edf3" stroke-width="1.4" stroke-linecap="round"/>',
    // calendarul provocărilor: o provocare făcută (mugure)
    sprout: '<path d="M12 21v-8.5" stroke="#6fbf73" stroke-width="2.2" stroke-linecap="round"/>' +
            '<path d="M12 13.5C12 9.5 9 7 4.8 7.2 4.6 11.4 7.6 13.8 12 13.5z" fill="#9de5c8" stroke="#6fbf73" stroke-width="1.2" stroke-linejoin="round"/>' +
            '<path d="M12 11.5c0-3.6 2.8-6.1 6.9-6 .1 3.8-2.6 6.2-6.9 6z" fill="#b8e6a6" stroke="#6fbf73" stroke-width="1.2" stroke-linejoin="round"/>',
    // serie protejată (scut cu flacără)
    shield: '<path d="M12 2.6 20 5.4v6.2c0 5-3.4 8.300-8 9.800-4.600-1.500-8-4.800-8-9.800V5.400z" fill="#c3d9ff" stroke="#7fa3dd" stroke-width="1.500" stroke-linejoin="round"/>' +
            '<path d="M12 7c2.200 2 3.400 3.800 3.400 5.700a3.400 3.400 0 0 1-6.800 0c0-1.200.5-2.200 1.300-3.100.3.8.7 1.200 1.200 1.400.1-1.500.3-2.800.9-4z" fill="#ffb27a"/>',
    // mutarea înapoi (săgeată întoarsă)
    undo: '<path d="M8.500 4.500 4 9l4.500 4.500M4.500 9H14a5.500 5.500 0 0 1 0 11h-3.500" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>',
    // editează (creion)
    pencil: '<path d="M15.6 4.2l4.2 4.2L9 19.2l-5.2 1 1-5.2z" fill="#ffe28a" stroke="#3d3550" stroke-width="1.6" stroke-linejoin="round"/>' +
            '<path d="M13.6 6.2l4.2 4.2" stroke="#3d3550" stroke-width="1.6"/><path d="M15.6 4.2l1.6-1.6a1.4 1.4 0 0 1 2 0l2.2 2.2a1.4 1.4 0 0 1 0 2l-1.6 1.6z" fill="#ffb2c8" stroke="#3d3550" stroke-width="1.6" stroke-linejoin="round"/>' +
            '<path d="M4.8 15l4.2 4.2-5.2 1z" fill="#f6dcc0" stroke="#3d3550" stroke-width="1.6" stroke-linejoin="round"/>'
  };
  var CSS = ".pic{width:1.15em;height:1.15em;display:inline-block;vertical-align:-.22em;flex:0 0 auto}";
  function css() { if (document.getElementById("picCss")) return; var s = document.createElement("style"); s.id = "picCss"; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
  window.PIC = function (name, cls) {
    css();
    return '<svg class="pic pic-' + name + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (I[name] || "") + "</svg>";
  };
  window.PICD = function (name) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96">' + (I[name] || "") + "</svg>");
  };
  window.PIC.names = Object.keys(I);
})();
