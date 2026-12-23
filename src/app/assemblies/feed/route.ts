import { getFeed } from "@/lib/assemblies-server";

export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(await getFeed(), {
    headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" },
  });
}
