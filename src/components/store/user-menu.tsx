"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import { ChevronDown, LogOut, Package, User } from "lucide-react";
import { signOut } from "@/components/sign-out-button";

export function UserMenu({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const short = name.trim().split(/\s+/)[0] || email.split("@")[0];
  const item = "flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 text-sm font-medium text-popover-foreground no-underline outline-none data-highlighted:bg-muted";
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger aria-label={`Mi cuenta: ${short}`} className="group flex min-h-11 min-w-11 items-center justify-center gap-2.5 rounded-full transition-colors md:border md:border-white/20 md:py-1 md:pr-3 md:pl-1 md:hover:border-primary md:data-[state=open]:border-primary">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground uppercase">{short.slice(0, 2)}</span>
        <span aria-hidden="true" className="grid gap-0.5 text-left leading-none max-md:hidden">
          <span className="text-xs text-muted-foreground">Hola,</span>
          <span className="max-w-32 truncate text-sm leading-tight font-semibold">{short}</span>
        </span>
        <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180 max-md:hidden" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={8} className="z-50 w-60 rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-xl data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95">
          <DropdownMenu.Label className="mb-1 border-b px-3 py-2">
            <span className="block truncate text-sm font-bold">{name}</span>
            <span className="block truncate text-xs font-normal text-muted-foreground">{email}</span>
          </DropdownMenu.Label>
          <DropdownMenu.Item asChild><Link href="/cuenta" className={item}><User aria-hidden="true" className="size-4" />Mi cuenta</Link></DropdownMenu.Item>
          <DropdownMenu.Item asChild><Link href="/pedidos" className={item}><Package aria-hidden="true" className="size-4" />Mis pedidos</Link></DropdownMenu.Item>
          <DropdownMenu.Item className={`${item} text-destructive`} onSelect={async () => {
            // Si falla, la página de la cuenta tiene su propio botón con el aviso de error.
            router.replace(await signOut() ? "/ingresar" : "/cuenta");
            router.refresh();
          }}><LogOut aria-hidden="true" className="size-4" />Cerrar sesión</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
