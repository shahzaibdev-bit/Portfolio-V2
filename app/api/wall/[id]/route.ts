import { contact } from "@/lib/wall";
import { limiter } from "@/lib/limit";

const ok = limiter(60);
/** One person's email or LinkedIn, fetched when someone opens their print. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!ok(req)) return Response.json({ error: "Too many requests. Please wait a few minutes." }, { status: 429 });
  const c = await contact((await params).id); return c ? Response.json({ contact: c }) : Response.json({ error: "That print is no longer here." }, { status: 404 });
}
