import { connection } from "next/server";
import { add, list } from "@/lib/wall";
import { limiter } from "@/lib/limit";

const ok = limiter(8), bad = (error: string, status = 400) => Response.json({ error }, { status });
const down = (e: unknown) => { console.error(e); return bad("The wall can't be reached right now. Please try again in a minute.", 503); };
export async function GET() { await connection(); try { return Response.json({ prints: await list() }); } catch (e) { return down(e); } }

export async function POST(req: Request) {
  if (!ok(req)) return bad("Too many tries. Please wait a few minutes.", 429);
  let b: Record<string, unknown>; try { b = await req.json(); } catch { return bad("That didn't come through. Please try again."); }
  if (!b || typeof b !== "object" || b.website) return bad("That didn't come through. Please try again."); // website is a hidden field only bots fill in
  const contact = String(b.contact ?? "").trim(); let linkedin: string | null = null, email: string | null = null;
  const m = contact.match(/^(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\/([\p{L}\p{N}_%-]{3,100})\/?(?:[?#].*)?$/iu);
  if (m) linkedin = "https://www.linkedin.com/in/" + m[1].toLowerCase();
  else if (contact.length <= 120 && /^[^\s@<>"'?&/\\:]+@[^\s@<>"'?&/\\:]+\.[^\s@<>"'?&/\\:]{2,}$/.test(contact)) email = contact.toLowerCase();
  else return bad("Enter an email, or a LinkedIn link like linkedin.com/in/your-name.");
  const name = String(b.name ?? "").replace(/[\p{C}<>]/gu, "").replace(/\s+/g, " ").trim().slice(0, 40) || "Guest";
  const seed = Number(b.seed), wpm = Number(b.wpm);
  if (!Number.isInteger(seed) || seed < 1 || seed > 0xffffffff) return bad("That didn't come through. Please try again.");
  try {
    const r = await add({ name, linkedin, email, seed, wpm: Number.isInteger(wpm) && wpm > 0 && wpm <= 250 ? wpm : null });
    return Response.json(r, { status: r.repeat ? 200 : 201 });
  } catch (e) { return String(e).includes("wall_busy") ? bad("The wall is busy. Please try again in a few minutes.", 429) : down(e); }
}
