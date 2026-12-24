import "server-only";
/** Counts requests per visitor in memory. Returns false once they pass the limit. */
export function limiter(max: number, ms = 600_000) {
  const hits = new Map<string, number[]>();
  return (req: Request) => {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local", now = Date.now(), recent = (hits.get(ip) ?? []).filter((t) => now - t < ms);
    if (recent.length >= max) return false;
    if (hits.size > 5000) hits.clear(); hits.set(ip, [...recent, now]); return true;
  };
}
