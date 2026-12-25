import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Saved in Supabase. The table and its three functions are in supabase/wall.sql. */
export type PublicPrint = { id: string; name: string; seed: number; wpm: number | null; via: "linkedin" | "email"; at: string };
type NewPrint = { name: string; seed: number; wpm: number | null; linkedin: string | null; email: string | null };

const db = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local. See the README.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
};
async function call<T>(name: string, args?: Record<string, unknown>) { const { data, error } = await db().rpc(name, args); if (error) throw new Error(`${name}: ${error.message}`); return data as T; }

/** The list says how to reach someone but not the address, so the whole wall's emails can't be copied in one request. */
export const list = () => call<PublicPrint[]>("wall_list");
export const contact = async (id: string) => (/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id) ? call<string | null>("wall_contact", { p_id: id }) : null);
export const add = (r: NewPrint) => call<{ print: PublicPrint; repeat: boolean }>("wall_sign", { p_name: r.name, p_seed: r.seed, p_wpm: r.wpm, p_linkedin: r.linkedin, p_email: r.email });
