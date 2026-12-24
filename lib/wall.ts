import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/** Saved on this computer in data/wall.json. Swap load/save for a database before putting the site online. */
type Row = { id: string; name: string; seed: number; wpm: number | null; linkedin: string | null; email: string | null; at: string };
export type PublicPrint = { id: string; name: string; seed: number; wpm: number | null; via: "linkedin" | "email"; at: string };
const file = path.join(process.cwd(), "data", "wall.json");
async function load(): Promise<Row[]> { try { return JSON.parse(await fs.readFile(file, "utf8")); } catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return []; throw e; } }
let queue: Promise<unknown> = Promise.resolve();

/** The list says how to reach someone but not the address, so the whole wall's emails can't be copied in one request. */
const pub = (r: Row): PublicPrint => ({ id: r.id, name: r.name, seed: r.seed, wpm: r.wpm, via: r.linkedin ? "linkedin" : "email", at: r.at });
export const list = async () => (await load()).map(pub);
export async function contact(id: string) { const r = (await load()).find((x) => x.id === id); return r ? r.linkedin ?? r.email : null; }
export function add(r: Omit<Row, "id" | "at">): Promise<{ print: PublicPrint; repeat: boolean }> {
  const job = queue.then(async () => {
    const rows = await load(), old = rows.find((x) => (r.email && x.email === r.email) || (r.linkedin && x.linkedin === r.linkedin));
    if (old) return { print: pub(old), repeat: true };
    const row: Row = { ...r, id: crypto.randomUUID(), at: new Date().toISOString() }; rows.push(row);
    await fs.mkdir(path.dirname(file), { recursive: true }); await fs.writeFile(file + ".tmp", JSON.stringify(rows, null, 2)); await fs.rename(file + ".tmp", file);
    return { print: pub(row), repeat: false };
  });
  queue = job.catch(() => {}); return job;
}
