"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function CategoryMenu({ categories }: { categories: { slug: string; name: string }[] }) {
  const [open, setOpen] = useState(false);
  const item = (href: string, label: string) => (
    <li key={href}><Link href={href} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-lg px-3 text-foreground no-underline hover:bg-muted">{label}</Link></li>
  );
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md font-bold hover:text-primary">
        <Menu aria-hidden="true" className="size-6" /><span className="max-md:sr-only">Todo</span>
      </DialogTrigger>
      <DialogContent className="top-0 left-0 flex h-dvh max-w-72 translate-x-0 translate-y-0 flex-col overflow-y-auto rounded-none data-[state=closed]:slide-out-to-left data-[state=closed]:zoom-out-100 data-[state=open]:slide-in-from-left data-[state=open]:zoom-in-100 sm:max-w-80">
        <DialogTitle>Categorías</DialogTitle>
        <DialogDescription className="sr-only">Elige una categoría de la tienda.</DialogDescription>
        <nav aria-label="Categorías">
          <ul>
            {item("/catalogo", "Todos los productos")}
            {categories.map(({ slug, name }) => item(`/catalogo?categoria=${slug}`, name))}
          </ul>
        </nav>
      </DialogContent>
    </Dialog>
  );
}
