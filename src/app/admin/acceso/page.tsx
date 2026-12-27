import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Card } from "@/components/ui/card";
import { OwnerLogin } from "./owner-login";

export default function AccessPage() {
  return <>
    <SiteHeader><Link href="/catalogo">Volver al catálogo</Link></SiteHeader>
    <main id="contenido" tabIndex={-1} className="shell py-10">
      <Card className="mx-auto max-w-md gap-4 p-6"><h1 className="text-3xl">Acceso de propietarios</h1><OwnerLogin /></Card>
    </main>
  </>;
}
