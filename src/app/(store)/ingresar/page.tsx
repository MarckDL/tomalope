import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar · Tómalo.pe" };

export default async function LoginPage({ searchParams }: PageProps<"/ingresar">) {
  const { verificado, error } = await searchParams;
  return (
    <div className="mx-auto grid max-w-sm gap-4">
      <h1>Ingresar</h1>
      {error ? <p className="text-destructive" role="alert">El enlace no es válido o venció. Ingresa con tu correo y contraseña para recibir otro.</p>
        : verificado && <p role="status">Correo verificado. Ya puedes ingresar.</p>}
      <LoginForm />
      <p>¿No tienes cuenta? <Link className="underline" href="/registro">Crear cuenta</Link></p>
    </div>
  );
}
