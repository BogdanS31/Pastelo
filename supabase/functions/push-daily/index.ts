// Pastelo – memento zilnic. Pornită o dată pe oră de programarea din baza de date (pg_cron).
// Trimite notificarea celor la care e ora de vârf în fusul lor orar și care n-au terminat provocările de azi.
// Cheile VAPID se generează aici la prima rulare și rămân doar în baza de date (tabelul push_keys, fără acces public).
import { newVapid, sendPush } from "./webpush.js";

const URL_ = Deno.env.get("SUPABASE_URL")!;
function svcKey(): string {
  const k = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"); if (k) return k;
  try { const o = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); return o.default || Object.values(o)[0] as string; } catch (_) { return ""; }
}
const KEY = svcKey();
const H: Record<string, string> = { apikey: KEY, "Content-Type": "application/json" };
if (!KEY.startsWith("sb_")) H.Authorization = "Bearer " + KEY;
async function rest(path: string, init: RequestInit = {}) {
  const r = await fetch(URL_ + "/rest/v1/" + path, { ...init, headers: { ...H, ...(init.headers || {}) } });
  const t = await r.text(); if (!r.ok) throw new Error(path + " " + r.status + " " + t.slice(0, 200));
  return t ? JSON.parse(t) : null;
}

const MSG: Record<string, { s: string; sb: string; t: string; b: string }> = {
  ro: { s: "Nu-ți pierde seria de {n} zile", sb: "Provocările de azi te așteaptă.", t: "Provocările de azi te așteaptă", b: "Un cuvânt nou, o tablă nouă, culori noi." },
  en: { s: "Keep your {n}-day streak going", sb: "Today's challenges are waiting.", t: "Today's challenges are waiting", b: "A new word, a new board, new colours." },
  ru: { s: "Не прерывайте серию: {n} дн.", sb: "Задания на сегодня ждут вас.", t: "Задания на сегодня ждут вас", b: "Новое слово, новое поле, новые цвета." },
  es: { s: "No pierdas tu racha de {n} días", sb: "Los retos de hoy te esperan.", t: "Los retos de hoy te esperan", b: "Una palabra nueva, un tablero nuevo, colores nuevos." },
  pt: { s: "Não perca sua sequência de {n} dias", sb: "Os desafios de hoje esperam por você.", t: "Os desafios de hoje esperam por você", b: "Uma palavra nova, um tabuleiro novo, cores novas." },
  fr: { s: "Ne perds pas ta série de {n} jours", sb: "Les défis du jour t'attendent.", t: "Les défis du jour t'attendent", b: "Un nouveau mot, une nouvelle grille, de nouvelles couleurs." },
  de: { s: "Halte deine Serie von {n} Tagen", sb: "Die Aufgaben von heute warten.", t: "Die Aufgaben von heute warten", b: "Ein neues Wort, ein neues Brett, neue Farben." },
  it: { s: "Non perdere la serie di {n} giorni", sb: "Le sfide di oggi ti aspettano.", t: "Le sfide di oggi ti aspettano", b: "Una parola nuova, un tabellone nuovo, colori nuovi." },
};

const INV: Record<string, { t: string; b: string; g: Record<string, string> }> = {
  ro: { t: "{n} te provoacă la un duel!", b: "Duel live la {g}. Intră în 10 minute.", g: { blocuri: "Blocuri", nuante: "Nuanțe" } },
  en: { t: "{n} challenges you to a duel!", b: "Live duel in {g}. Join within 10 minutes.", g: { blocuri: "Blocks", nuante: "Shades" } },
  ru: { t: "{n} вызывает вас на дуэль!", b: "Живая дуэль в {g}. Войдите в течение 10 минут.", g: { blocuri: "Блоки", nuante: "Оттенки" } },
  es: { t: "¡{n} te reta a un duelo!", b: "Duelo en vivo en {g}. Entra en 10 minutos.", g: { blocuri: "Bloques", nuante: "Tonos" } },
  pt: { t: "{n} desafia você para um duelo!", b: "Duelo ao vivo em {g}. Entre em até 10 minutos.", g: { blocuri: "Blocos", nuante: "Tons" } },
  fr: { t: "{n} te défie en duel !", b: "Duel en direct à {g}. Rejoins-le dans les 10 minutes.", g: { blocuri: "Blocs", nuante: "Nuances" } },
  de: { t: "{n} fordert dich zum Duell heraus!", b: "Live-Duell in {g}. Tritt innerhalb von 10 Minuten bei.", g: { blocuri: "Blöcke", nuante: "Farbtöne" } },
  it: { t: "{n} ti sfida a duello!", b: "Duello dal vivo a {g}. Entra entro 10 minuti.", g: { blocuri: "Blocchi", nuante: "Tonalità" } },
};

const FBD: Record<string, { t: string; bug: string; idea: string; other: string }> = {
  ro: { t: "Mulțumim pentru mesaj!", bug: "Problema pe care ne-ai trimis-o a fost rezolvată.", idea: "Am citit ideea ta. Vezi răspunsul în joc.", other: "Ți-am răspuns la mesaj. Vezi în joc." },
  en: { t: "Thanks for your message!", bug: "The problem you reported has been fixed.", idea: "We read your idea. See our reply in the game.", other: "We replied to your message. See it in the game." },
  ru: { t: "Спасибо за сообщение!", bug: "Проблема, о которой вы писали, исправлена.", idea: "Мы прочитали вашу идею. Ответ — в игре.", other: "Мы ответили на ваше сообщение. Смотрите в игре." },
  es: { t: "¡Gracias por tu mensaje!", bug: "El problema que nos enviaste está resuelto.", idea: "Leímos tu idea. Mira la respuesta en el juego.", other: "Respondimos a tu mensaje. Míralo en el juego." },
  pt: { t: "Obrigado pela mensagem!", bug: "O problema que você enviou foi resolvido.", idea: "Lemos sua ideia. Veja a resposta no jogo.", other: "Respondemos à sua mensagem. Veja no jogo." },
  fr: { t: "Merci pour ton message !", bug: "Le problème que tu nous as signalé est réglé.", idea: "Nous avons lu ton idée. Vois la réponse dans le jeu.", other: "Nous avons répondu à ton message. Vois-le dans le jeu." },
  de: { t: "Danke für deine Nachricht!", bug: "Das gemeldete Problem ist behoben.", idea: "Wir haben deine Idee gelesen. Die Antwort steht im Spiel.", other: "Wir haben dir geantwortet. Sieh im Spiel nach." },
  it: { t: "Grazie per il messaggio!", bug: "Il problema che ci hai segnalato è stato risolto.", idea: "Abbiamo letto la tua idea. Vedi la risposta nel gioco.", other: "Abbiamo risposto al tuo messaggio. Guardalo nel gioco." },
};

// comparare în timp constant: durata răspunsului nu spune câte caractere din cheie sunt bune
const te = new TextEncoder();
function same(a: string, b: string) { const x = te.encode(a), y = te.encode(b); let d = x.length ^ y.length; for (let i = 0; i < y.length; i++) d |= (x[i] ?? 0) ^ y[i]; return d === 0; }

Deno.serve(async (req) => {
  // fără cheia internă nu se citește nimic din baza de date
  const key = req.headers.get("x-cron") || "";
  if (!key) return new Response("no", { status: 401 });
  try {
    const row = (await rest("push_keys?id=eq.1&select=*"))[0];
    if (!row || !row.cron || !same(key, row.cron)) return new Response("no", { status: 401 });
    let vapid = row.pub ? { pub: row.pub, priv: row.priv } : null;
    if (!vapid) {
      vapid = await newVapid();
      await rest("push_keys?id=eq.1", { method: "PATCH", body: JSON.stringify({ pub: vapid.pub, priv: vapid.priv }) });
    }
    // provocare la duel de la un prieten: notificare imediată pe dispozitivele lui (dacă are memento-ul pornit)
    let body: { invite?: number; fbdone?: number; alert?: { t: string; b: string } } = {};
    try { body = await req.json(); } catch (_) { body = {}; }
    // alertă despre server (server_tick): doar pe dispozitivele administratorului
    if (body.alert) {
      const adm: { user_id: string }[] = await rest("admins?select=user_id");
      if (!adm.length) return Response.json({ alert: 0 });
      const subs: { endpoint: string; p256dh: string; auth: string }[] = await rest("push_subs?user_id=in.(" + adm.map((a) => a.user_id).join(",") + ")&fails=lt.5&select=endpoint,p256dh,auth");
      let sentN = 0;
      for (const s of subs) {
        let st = 0; try { st = await sendPush(s, JSON.stringify({ t: String(body.alert.t).slice(0, 80), b: String(body.alert.b).slice(0, 200), u: "/admin/?tab=srv" }), vapid!, "mailto:hello@playpastelo.com", 3600); } catch (_) { st = 0; }
        if (st >= 200 && st < 300) sentN++;
      }
      return Response.json({ alert: subs.length, sent: sentN });
    }
    if (body.fbdone) {
      const f = (await rest("feedback?id=eq." + Number(body.fbdone) + "&select=id,kind,user_id,gid,lang,status"))[0];
      if (!f || f.status !== "done") return Response.json({ fbdone: 0 });
      const ors: string[] = [];
      if (f.user_id) ors.push("user_id.eq." + f.user_id);
      if (f.gid && /^[0-9a-f-]{36}$/.test(f.gid)) ors.push("gid.eq." + f.gid);
      if (!ors.length) return Response.json({ fbdone: 0 });
      const subs: { endpoint: string; p256dh: string; auth: string; lang: string }[] = await rest("push_subs?or=(" + ors.join(",") + ")&fails=lt.5&select=endpoint,p256dh,auth,lang");
      let sentN = 0;
      for (const s of subs) {
        const m = FBD[(s.lang || f.lang || "en").slice(0, 2)] || FBD.en;
        const payload = { t: m.t, b: (m as Record<string, string>)[f.kind] || m.other, u: "/?fb=1" };
        let st = 0; try { st = await sendPush(s, JSON.stringify(payload), vapid!, "mailto:hello@playpastelo.com", 24 * 3600); } catch (_) { st = 0; }
        if (st === 404 || st === 410) await rest("rpc/push_mark", { method: "POST", body: JSON.stringify({ ep: s.endpoint, st }) }).catch(() => {});
        if (st >= 200 && st < 300) sentN++;
      }
      return Response.json({ fbdone: subs.length, sent: sentN });
    }
    if (body.invite) {
      const inv = (await rest("duel_invites?id=eq." + Number(body.invite) + "&select=*"))[0];
      if (!inv || inv.status !== "pending") return Response.json({ invite: 0 });
      const from = await rest("rpc/pst_pub", { method: "POST", body: JSON.stringify({ u: inv.from_id }) });
      const subs: { endpoint: string; p256dh: string; auth: string; lang: string }[] = await rest("push_subs?user_id=eq." + inv.to_id + "&fails=lt.5&select=endpoint,p256dh,auth,lang");
      let sentN = 0;
      for (const s of subs) {
        const m = INV[(s.lang || "en").slice(0, 2)] || INV.en, gname = (m.g as Record<string, string>)[inv.game] || inv.game;
        const payload = { t: m.t.replace("{n}", (from && from.n) || "Pastelo"), b: m.b.replace("{g}", gname), u: "/" + inv.game + "/index.html?live=" + inv.code };
        let st = 0; try { st = await sendPush(s, JSON.stringify(payload), vapid!, "mailto:hello@playpastelo.com", 600); } catch (_) { st = 0; }
        if (st === 404 || st === 410) await rest("rpc/push_mark", { method: "POST", body: JSON.stringify({ ep: s.endpoint, st }) }).catch(() => {});
        if (st >= 200 && st < 300) sentN++;
      }
      return Response.json({ invite: subs.length, sent: sentN });
    }
    const due: { endpoint: string; p256dh: string; auth: string; lang: string; streak: number }[] = await rest("rpc/push_due", { method: "POST", body: "{}" });
    let ok = 0, gone = 0, bad = 0;
    for (let i = 0; i < due.length; i += 20) {
      await Promise.all(due.slice(i, i + 20).map(async (s) => {
        const m = MSG[(s.lang || "en").slice(0, 2)] || MSG.en;
        const payload = s.streak >= 2
          ? { t: m.s.replace("{n}", String(s.streak)), b: m.sb, u: "/?src=push" }
          : { t: m.t, b: m.b, u: "/?src=push" };
        let st = 0;
        try { st = await sendPush(s, JSON.stringify(payload), vapid!, "mailto:hello@playpastelo.com"); } catch (_) { st = 0; }
        if (st >= 200 && st < 300) ok++; else if (st === 404 || st === 410) gone++; else bad++;
        await rest("rpc/push_mark", { method: "POST", body: JSON.stringify({ ep: s.endpoint, st }) }).catch(() => {});
      }));
    }
    return Response.json({ due: due.length, ok, gone, bad });
  } catch (e) {
    console.error("push-daily", String(e));   // detaliile rămân în jurnalul nostru, nu ajung la cel care întreabă
    return Response.json({ error: "server" }, { status: 500 });
  }
});
