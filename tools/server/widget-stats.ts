// Pastelo – cifrele pentru widgetul de pe telefon: câți oameni au intrat azi și câți sunt online acum.
// GET, fără cheie: întoarce doar numere (niciun nume, nicio amprentă). Răspunsul se ține 20 de secunde, ca apelurile dese să nu ajungă la bază.
// „Online” se numără ca în admin (canalul pastelo-online, oameni diferiți, fără roboți); funcția doar ascultă, deci nu se numără pe ea.
import { createClient } from "npm:@supabase/supabase-js@2.120.1";

const SB = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const PG = new Set(["hub", "blocuri", "cuvinte", "nuante", "suma10", "puzzle", "picaturi", "trio", "noua", "schite", "parking", "biliard", "fotbal", "golf", "pefir", "steaguri", "mozaic", "xo"]);

// null = canalul nu a răspuns la timp
function online(): Promise<{ n: number; conturi: number; roboti: number; pagini: Record<string, number> } | null> {
  return new Promise((gata) => {
    const ch = SB.channel("pastelo-online", { config: { presence: { key: "widget-" + crypto.randomUUID().slice(0, 8) } } });
    let inchis = false;
    // deno-lint-ignore no-explicit-any
    const fin = (r: any) => { if (inchis) return; inchis = true; clearTimeout(t); gata(r); SB.removeChannel(ch).catch(() => {}); };
    const t = setTimeout(() => fin(null), 6000);
    ch.on("presence", { event: "sync" }, () => {
      const om = new Map<string, string>(), st = ch.presenceState() as Record<string, { id?: unknown; k?: unknown; p?: unknown; b?: unknown }[]>;
      let roboti = 0;
      for (const k in st) for (const m of st[k]) if (m.b === 1) roboti++; else if (m.id) om.set((m.k === "acc" ? "acc" : "gst") + String(m.id).slice(0, 40), PG.has(String(m.p)) ? String(m.p) : "alta");
      const pagini: Record<string, number> = {}; let conturi = 0;
      for (const [k, p] of om) { pagini[p] = (pagini[p] || 0) + 1; if (k.startsWith("acc")) conturi++; }
      fin({ n: om.size, conturi, roboti, pagini });
    }).subscribe((s) => { if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") fin(null); });
  });
}

async function citeste() {
  const [z, on] = await Promise.all([SB.rpc("widget_stats"), online()]);
  if (z.error) throw new Error(z.error.message);
  return JSON.stringify({ at: Date.now(), ...z.data, online: on });
}
let tinut = "", pana = 0, acum: Promise<string> | null = null;

Deno.serve(async (req) => {
  if (req.method !== "GET") return new Response(null, { status: 405 });
  try {
    if (!tinut || Date.now() > pana) {
      acum ??= citeste().finally(() => { acum = null; });
      tinut = await acum; pana = Date.now() + 20000;
    }
    return new Response(tinut, { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("widget-stats", e instanceof Error ? e.message : e);
    return new Response('{"error":"indisponibil"}', { status: 503, headers: { "Content-Type": "application/json" } });
  }
});
