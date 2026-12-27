"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Toast } from "radix-ui";
import { Check, TriangleAlert, X } from "lucide-react";
import type { Photo } from "@/modules/catalog/application/product-view";

export type CartNotice = { title: string; detail: string; photo?: Photo; error?: boolean };

const Notify = createContext<(notice: CartNotice) => void>(() => {});
export const useCartToast = () => useContext(Notify);

// Un solo aviso a la vez: el nuevo reemplaza al anterior y reinicia el tiempo.
export function CartToastProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<CartNotice & { key: number; open: boolean }>();
  const show = (next: CartNotice) => setNotice((last) => ({ ...next, key: (last?.key ?? 0) + 1, open: true }));
  return (
    <Notify.Provider value={show}>
      <Toast.Provider swipeDirection="right" duration={6000} label="Aviso">
        {children}
        {notice && (
          <Toast.Root key={notice.key} open={notice.open} onOpenChange={(open) => setNotice((current) => current && { ...current, open })}
            type={notice.error ? "foreground" : "background"}
            className="flex gap-3 rounded-xl border bg-card p-3 text-card-foreground shadow-xl shadow-black/15 data-[state=open]:animate-in data-[state=open]:duration-300 data-[state=open]:ease-out data-[state=open]:fade-in data-[state=open]:slide-in-from-right-full data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:slide-out-to-right-full data-[swipe=end]:animate-out data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x)">
            {notice.photo && <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
              <Image src={notice.photo.smallSrc ?? notice.photo.src} alt="" fill sizes="64px" className="object-cover" unoptimized />
            </div>}
            <div className="grid min-w-0 flex-1 content-start gap-1">
              <Toast.Title className="flex items-start gap-2 text-sm leading-snug font-bold">
                <span aria-hidden="true" className={`grid size-5 shrink-0 place-items-center rounded-full ${notice.error ? "text-destructive" : "bg-primary text-primary-foreground"}`}>
                  {notice.error ? <TriangleAlert className="size-4" /> : <Check className="size-3.5" strokeWidth={3} />}
                </span>
                {notice.title}
              </Toast.Title>
              <Toast.Description className="text-sm text-muted-foreground wrap-anywhere">{notice.detail}</Toast.Description>
              {!notice.error && <Toast.Action asChild altText="Ver el carrito">
                <Link href="/carrito" className="inline-flex min-h-11 items-center justify-self-start text-sm font-bold underline">Ver carrito</Link>
              </Toast.Action>}
            </div>
            <Toast.Close aria-label="Cerrar aviso" className="-mt-1.5 -mr-1.5 grid size-11 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><X aria-hidden="true" className="size-4" /></Toast.Close>
          </Toast.Root>
        )}
        {/* Debajo de la cabecera, para no tapar el contador del carrito. */}
        <Toast.Viewport label="Avisos ({hotkey})" className="fixed top-30 right-3 z-60 w-[min(23rem,calc(100vw-1.5rem))] outline-none lg:top-21 lg:right-6" />
      </Toast.Provider>
    </Notify.Provider>
  );
}
