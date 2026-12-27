import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/store/auth-shell";
import { GoogleButton } from "@/components/store/google-button";
import { returnPath } from "@/modules/identity/return-path";
import { googleConfig } from "@/server/owner-auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar · Tómalo.pe" };

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: PageProps<"/ingresar">) {
  const { verificado, error, google, volver } = await searchParams;
  const back = returnPath(volver);
  return (
    <AuthShell active="/ingresar" title="Ingresar">
      {google && error === "account_not_linked" ? <p className="rounded-xl bg-destructive/10 p-3 text-destructive" role="alert">Ese correo todavía no está activado. <Link href="/registro" className="underline">Pide el enlace de activación</Link> y luego podrás entrar con Google.</p>
        : google && error ? <p className="rounded-xl bg-destructive/10 p-3 text-destructive" role="alert">No se pudo ingresar con Google. Usa tu correo y contraseña.</p>
        : error ? <p className="rounded-xl bg-destructive/10 p-3 text-destructive" role="alert">El enlace no es válido o venció. Ingresa con tu correo y contraseña para recibir otro.</p>
        : verificado && <p role="status" className="rounded-xl bg-muted p-3">Correo verificado. Ya puedes ingresar.</p>}
      <LoginForm back={back} />
      {googleConfig() && <GoogleButton back={back} />}
    </AuthShell>
  );
}
