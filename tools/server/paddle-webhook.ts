// Pastelo – primește mesajele Paddle despre plăți și rambursări.
// Secretele stau doar în Supabase: PADDLE_WEBHOOK_SECRET (plăți reale), PADDLE_WEBHOOK_SECRET_TEST (modul de probă).
// Fără semnătură corectă nu se scrie nimic. Repetarea aceluiași mesaj nu are efect (pay_events.id).
import { createClient } from "npm:@supabase/supabase-js@2.120.1";

const SB = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const KEYS: [string, string | undefined][] = [["live", Deno.env.get("PADDLE_WEBHOOK_SECRET")], ["test", Deno.env.get("PADDLE_WEBHOOK_SECRET_TEST")]];
const say = (s: string, code: number) => new Response(JSON.stringify({ r: s }), { status: code, headers: { "Content-Type": "application/json" } });
const enc = new TextEncoder();

function unhex(h: string): Uint8Array | null {
  if (!/^[0-9a-f]{64}$/i.test(h)) return null;
  return new Uint8Array(h.match(/../g)!.map((x) => parseInt(x, 16)));
}
async function signedBy(head: string, raw: string): Promise<string | null> {
  const parts = head.split(";").map((p) => p.split("="));
  const ts = parts.find((p) => p[0] === "ts")?.[1] ?? "";
  const sigs = parts.filter((p) => p[0] === "h1").slice(0, 4).map((p) => unhex(p[1] ?? "")).filter((x) => x) as Uint8Array[];
  // 5 minute: destul pentru ceasuri nepotrivite; repetările sunt oprite oricum de pay_events
  if (!/^\d{9,11}$/.test(ts) || Math.abs(Date.now() / 1000 - +ts) > 300 || !sigs.length) return null;
  for (const [env, key] of KEYS) {
    if (!key) continue;
    const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    for (const s of sigs) if (await crypto.subtle.verify("HMAC", k, s, enc.encode(ts + ":" + raw))) return env;
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return say("method", 405);
  if (!KEYS.some((k) => k[1])) return say("not_configured", 503);
  const raw = await req.text();
  if (raw.length > 500000) return say("too_big", 413);
  const env = await signedBy(req.headers.get("paddle-signature") ?? "", raw);
  if (!env) return say("bad_signature", 401);
  let ev: unknown;
  try { ev = JSON.parse(raw); } catch { return say("bad_json", 400); }
  const { data, error } = await SB.rpc("pay_apply", { ev, e: env });
  if (error) { console.error("pay_apply", error.message); return say("retry", 500); }   // Paddle trimite din nou
  return say(String(data), 200);
});
