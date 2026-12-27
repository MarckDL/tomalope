import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return <section>
    <h1>No encontramos esta página</h1>
    <p className="my-3">El enlace cambió o el producto ya no está a la venta.</p>
    <Button asChild><Link href="/catalogo">Ver el catálogo</Link></Button>
  </section>;
}
