import Link from "next/link";
import { Check } from "lucide-react";

const STEPS = [{ label: "Bolsa", href: "/carrito" }, { label: "Entrega" }, { label: "Pago" }];

export function CheckoutSteps({ current }: { current: number }) {
  return (
    <nav aria-label="Pasos de la compra">
      <ol className="mx-auto flex max-w-3xl">
        {STEPS.map(({ label, href }, index) => {
          const done = index < current;
          const content = <>
            <span className={`relative grid size-8 place-items-center rounded-full border-2 text-sm font-bold ${done ? "border-foreground bg-foreground text-background" : index === current ? "border-foreground bg-card" : "border-border bg-muted text-muted-foreground"}`}>
              {done ? <Check aria-hidden="true" className="size-4" /> : index + 1}
            </span>
            <span className={index > current ? "text-muted-foreground" : "font-semibold"}>{label}</span>
          </>;
          return (
            <li key={label} aria-current={index === current ? "step" : undefined} className="relative flex flex-1 justify-center">
              {index > 0 && <span aria-hidden="true" className={`absolute top-4 right-1/2 h-0.5 w-full ${index <= current ? "bg-foreground" : "bg-border"}`} />}
              {done && href ? <Link href={href} className="grid min-w-11 justify-items-center gap-1.5 text-foreground no-underline">{content}</Link>
                : <span className="grid justify-items-center gap-1.5">{content}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
