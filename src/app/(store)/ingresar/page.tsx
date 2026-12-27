import type { Metadata } from "next";
import { AuthShell } from "@/components/store/auth-shell";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar · Tómalo.pe" };

export default async function LoginPage({ searchParams }: PageProps<"/ingresar">) {
  const { verificado, error } = await searchParams;
  return (
    <AuthShell active="/ingresar" title="Ingresar">
      {error ? <p className="rounded-xl bg-destructive/10 p-3 text-destructive" role="alert">El enlace no es válido o venció. Ingresa con tu correo y contraseña para recibir otro.</p>
        : verificado && <p role="status" className="rounded-xl bg-muted p-3">Correo verificado. Ya puedes ingresar.</p>}
      <LoginForm />
    </AuthShell>
  );
}
