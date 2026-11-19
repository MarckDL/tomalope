import { CatalogError, identifier } from "@/modules/catalog/application/input";
import { publicImage } from "@/modules/catalog/infrastructure/read";
import { getDatabase } from "@/server/db/runtime";

export async function GET(_request: Request, { params }: RouteContext<"/media/catalogo/[id]/[size]">) {
  const { id, size } = await params;
  if (size !== "small" && size !== "large") return new Response(null, { status: 404 });
  try {
    const image = await publicImage(getDatabase(), identifier(id), size);
    if (!image) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(image), {
      headers: { "Content-Type": "image/webp", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    });
  } catch (error) {
    if (error instanceof CatalogError) return new Response(null, { status: 404 });
    return new Response(null, { status: 503 });
  }
}
