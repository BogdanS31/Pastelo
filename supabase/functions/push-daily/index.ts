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

Deno.serve(async (req) => {
  try {
    const row = (await rest("push_keys?id=eq.1&select=*"))[0];
    if (!row || req.headers.get("x-cron") !== row.cron) return new Response("no", { status: 401 });
    let vapid = row.pub ? { pub: row.pub, priv: row.priv } : null;
    if (!vapid) {
      vapid = await newVapid();
      await rest("push_keys?id=eq.1", { method: "PATCH", body: JSON.stringify({ pub: vapid.pub, priv: vapid.priv }) });
    }
    // provocare la duel de la un prieten: notificare imediată pe dispozitivele lui (dacă are memento-ul pornit)
    let body: { invite?: number } = {};
    try { body = await req.json(); } catch (_) { body = {}; }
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
    return Response.json({ error: String(e) }, { status: 500 });
  }
});
