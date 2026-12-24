import { siteBook } from "@/lib/latam2031/site";

// The book in parts, as Hunny's are served (app/(hunny)/kit/hunny/books/[part]/route.ts).
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return siteBook().files.map((f) => ({ part: f.name }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ part: string }> }) {
  const { part } = await params;
  const file = siteBook().files.find((f) => f.name === part);
  if (!file) return new Response("", { status: 404 });
  return new Response(file.body, { headers: { "Content-Type": "application/json; charset=utf-8" } });
}
