// Pastelo – trimite e-mailurile „a apărut ceva nou” (jocuri, aventuri) către cei care au bifat acordul.
// Pornit de news_run() (pg_cron, în fiecare oră). Cheia Resend stă doar în secretele Supabase: RESEND_API_KEY.
// POST {run:1} sau {test:"adresa", lang:"ro"} cu antetul x-cron; POST ?u=TOKEN = dezabonare cu un clic (cerută de Gmail / Yahoo).
import { createClient } from "npm:@supabase/supabase-js@2.120.1";

const SB = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const SITE = "https://playpastelo.com", FROM = "Pastelo <hello@playpastelo.com>", CAP = 60;
const FN = Deno.env.get("SUPABASE_URL") + "/functions/v1/news-send";
const N: Record<string, string[]> = {
  ro: ["Luna plină", "Inimioare", "Ghiocei", "Ploaia", "Grădina", "Marea", "Soarele", "Stelele", "Livada", "Frunzele", "Ceața", "Zăpada"],
  en: ["Full moon", "Hearts", "Snowdrops", "Rain", "Garden", "Sea", "Sun", "Stars", "Orchard", "Leaves", "Mist", "Snow"],
  ru: ["Полнолуние", "Сердечки", "Подснежники", "Дождь", "Сад", "Море", "Солнце", "Звёзды", "Урожай", "Листья", "Туман", "Снег"],
  es: ["Luna llena", "Corazones", "Campanillas", "Lluvia", "Jardín", "Mar", "Sol", "Estrellas", "Huerto", "Hojas", "Niebla", "Nieve"],
  pt: ["Lua cheia", "Corações", "Flores", "Chuva", "Jardim", "Mar", "Sol", "Estrelas", "Pomar", "Folhas", "Neblina", "Neve"],
  fr: ["Pleine lune", "Petits cœurs", "Perce-neige", "Pluie", "Jardin", "Mer", "Soleil", "Étoiles", "Verger", "Feuilles", "Brume", "Neige"],
  de: ["Vollmond", "Herzen", "Schneeglöckchen", "Regen", "Garten", "Meer", "Sonne", "Sterne", "Obstgarten", "Blätter", "Nebel", "Schnee"],
  it: ["Luna piena", "Cuoricini", "Bucaneve", "Pioggia", "Giardino", "Mare", "Sole", "Stelle", "Frutteto", "Foglie", "Nebbia", "Neve"],
};
// s = subiect, h = titlu, p = text, b = buton, w = de ce primești, u = dezabonare
const A: Record<string, Record<string, string>> = {
  ro: { s: "Aventură nouă în Blocuri: {n}", h: "A apărut „{n}”", p: "Te așteaptă 15 niveluri noi în Aventura din Blocuri. Dacă n-ai terminat-o pe cea dinainte, o găsești exact unde ai lăsat-o.", b: "Joacă acum", w: "Primești acest e-mail pentru că ai ales să afli când apare ceva nou pe Pastelo.", u: "Dezabonare" },
  en: { s: "New adventure in Blocks: {n}", h: "“{n}” is here", p: "15 new levels are waiting in the Blocks Adventure. If you haven't finished the previous one, it's right where you left it.", b: "Play now", w: "You're getting this email because you chose to hear when something new comes out on Pastelo.", u: "Unsubscribe" },
  ru: { s: "Новое приключение в Блоках: {n}", h: "Вышло приключение «{n}»", p: "В Приключении игры «Блоки» вас ждут 15 новых уровней. Если предыдущее ещё не пройдено, оно ждёт вас там же, где вы остановились.", b: "Играть", w: "Вы получили это письмо, потому что выбрали новости о Pastelo.", u: "Отписаться" },
  es: { s: "Nueva aventura en Bloques: {n}", h: "Ya está aquí «{n}»", p: "Te esperan 15 niveles nuevos en la Aventura de Bloques. Si no has terminado la anterior, sigue donde la dejaste.", b: "Jugar ahora", w: "Recibes este correo porque elegiste enterarte de las novedades de Pastelo.", u: "Darse de baja" },
  pt: { s: "Nova aventura em Blocos: {n}", h: "Chegou “{n}”", p: "15 níveis novos esperam por você na Aventura de Blocos. Se ainda não terminou a anterior, ela continua onde você parou.", b: "Jogar agora", w: "Você recebe este e-mail porque escolheu saber das novidades do Pastelo.", u: "Cancelar inscrição" },
  fr: { s: "Nouvelle aventure dans Blocs : {n}", h: "« {n} » est arrivée", p: "15 nouveaux niveaux t'attendent dans l'Aventure de Blocs. Si tu n'as pas fini la précédente, tu la retrouveras là où tu l'as laissée.", b: "Jouer", w: "Tu reçois cet e-mail parce que tu as choisi d'être prévenu des nouveautés de Pastelo.", u: "Se désinscrire" },
  de: { s: "Neues Abenteuer in Blöcke: {n}", h: "„{n}“ ist da", p: "Im Abenteuer von Blöcke warten 15 neue Level auf dich. Falls du das vorige noch nicht geschafft hast: Es geht genau dort weiter, wo du aufgehört hast.", b: "Jetzt spielen", w: "Du bekommst diese E-Mail, weil du über Neues auf Pastelo informiert werden möchtest.", u: "Abmelden" },
  it: { s: "Nuova avventura in Blocchi: {n}", h: "È arrivata «{n}»", p: "Ti aspettano 15 nuovi livelli nell'Avventura di Blocchi. Se non hai finito la precedente, la ritrovi dove l'avevi lasciata.", b: "Gioca ora", w: "Ricevi questa email perché hai scelto di sapere quando esce qualcosa di nuovo su Pastelo.", u: "Annulla iscrizione" },
};
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
// jocuri noi: data = { url, t: { ro: { s, h, p, b }, en: {…}, … } }; w și u se iau de la aventuri
function text(kind: string, data: any, l: string) {
  const w = A[l] || A.en; let t: any = w, url = SITE + "/blocuri/", n = "";
  if (kind === "adventure") { const m = 11 + (data.a - 2); n = (N[l] || N.en)[m % 12] + (data.a >= 14 ? " " + (2026 + Math.floor(m / 12)) : ""); }
  else { t = { ...w, ...(data.t?.[l] || data.t?.en || data.t?.ro) }; url = SITE + (String(data.url || "/").startsWith("/") ? data.url || "/" : "/"); }
  const f = (s: string) => s.replaceAll("{n}", n);
  return { s: f(t.s), h: f(t.h), p: f(t.p), b: t.b, w: w.w, u: w.u, url: url + "?lang=" + (A[l] ? l : "en") };
}
function mail(kind: string, data: any, l: string, token: string) {
  const t = text(kind, data, l), un = `${SITE}/dezabonare/?t=${token}&l=${l}`;
  const logo = [["P", "#f4a9b8"], ["a", "#ffc99a"], ["s", "#d9cd72"], ["t", "#8fd6b2"], ["e", "#8fc3ea"], ["l", "#b8a4e6"], ["o", "#f4a9b8"]].map(([c, k]) => `<span style="color:${k}">${c}</span>`).join("");
  const sq = (c: string) => `<td width="34" height="34" style="background:${c};border-radius:9px;font-size:0;line-height:0">&nbsp;</td>`;
  const grid = [["#7ec8e3", "#9de5c8", "#c3d9ff"], ["#ffc99a", "#a6a1e8", "#e0f0a8"]].map((r) => `<tr>${r.map(sq).join("")}</tr>`).join("");
  const html = `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;background:#fbf7f2"><div style="font-family:Arial,Helvetica,sans-serif;background:#fbf7f2;padding:32px 16px;color:#3d3550"><div style="max-width:440px;margin:0 auto;background:#ffffff;border-radius:22px;padding:28px 24px;text-align:center"><img src="https://playpastelo.com/logo/pastelo-icon-120.png" width="52" height="52" alt="" style="display:block;margin:0 auto 8px;border:0;border-radius:13px"><div style="font-size:26px;font-weight:800">${logo}</div><table role="presentation" cellspacing="6" cellpadding="0" align="center" style="margin:18px auto 10px">${grid}</table><h1 style="font-size:23px;margin:8px 0 10px;color:#3d3550">${esc(t.h)}</h1><p style="font-size:16px;line-height:1.5;margin:0 0 20px;color:#5d5672">${esc(t.p)}</p><a href="${t.url}" style="display:inline-block;background:#e0f0a8;color:#3d3550;text-decoration:none;font-weight:800;font-size:17px;padding:14px 34px;border-radius:18px">${esc(t.b)}</a><p style="font-size:12px;line-height:1.5;color:#8a8399;margin:26px 0 0">${esc(t.w)}<br><a href="${esc(un)}" style="color:#8a8399">${esc(t.u)}</a> · <a href="${SITE}/confidentialitate/" style="color:#8a8399">playpastelo.com</a></p></div></div></body></html>`;
  return { subject: t.s, html, text: `${t.h}\n\n${t.p}\n\n${t.b}: ${t.url}\n\n${t.w}\n${t.u}: ${un}`, un: `${FN}?u=${token}` };
}
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
async function alertAdmin(t: string, b: string) { try { await SB.rpc("srv_alert", { t, b }); } catch { /* nimic */ } }

Deno.serve(async (req) => {
  if (req.method !== "POST") return J({ error: "method" }, 405);
  const u = new URL(req.url).searchParams.get("u");
  if (u) { if (/^[0-9a-f-]{36}$/i.test(u)) await SB.rpc("newsletter_unsub", { t: u }); return J({ ok: true }); }
  const { data: cron } = await SB.rpc("news_cron");
  if (!cron || req.headers.get("x-cron") !== cron) return J({ error: "auth" }, 401);
  const key = Deno.env.get("RESEND_API_KEY"), body = await req.json().catch(() => ({}));
  if (!key) { if (!body.check) await alertAdmin("E-mailurile de noutăți", "Lipsește cheia Resend: e-mailul nu s-a trimis."); return J({ error: "no_key" }, 503); }
  if (body.check) return J({ ok: true });
  const H = { Authorization: "Bearer " + key, "Content-Type": "application/json" };
  if (body.test) {
    const l = A[body.lang] ? body.lang : "ro", d = new Date(), a = Math.max(3, 3 + (d.getUTCFullYear() - 2027) * 12 + d.getUTCMonth() + 1);
    const m = mail("adventure", { a }, l, "00000000-0000-0000-0000-000000000000");
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: H, body: JSON.stringify({ from: FROM, to: [body.test], subject: m.subject, html: m.html, text: m.text }) });
    if (!r.ok) await alertAdmin("Proba de e-mail", "Resend a răspuns cu eroarea " + r.status + ".");
    return J({ ok: r.ok, status: r.status });
  }
  let sent = 0, bad = 0;
  for (let k = 0; k < 3; k++) {
    const { data: it, error } = await SB.rpc("news_take", { cap: CAP }); if (error) { console.error("news_take", error.message); return J({ error: "server" }, 500); } if (!it) break;
    const list = it.to.map((p: any) => { const m = mail(it.kind, it.data, A[p.l] ? p.l : "en", p.t); return { from: FROM, to: [p.e], reply_to: "hello@playpastelo.com", subject: m.subject, html: m.html, text: m.text, headers: { "List-Unsubscribe": `<${m.un}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } }; });
    const r = await fetch("https://api.resend.com/emails/batch", { method: "POST", headers: { ...H, "Idempotency-Key": `${it.key}-${it.to[0].u}` }, body: JSON.stringify(list) });
    await SB.rpc("news_mark", { i: it.id, us: it.to.map((p: any) => p.u), good: r.ok });
    if (r.ok) sent += list.length; else { bad += list.length; await alertAdmin("E-mailurile de noutăți", `Resend a răspuns cu eroarea ${r.status}: ${list.length} e-mailuri netrimise.`); break; }
  }
  return J({ sent, bad });
});
