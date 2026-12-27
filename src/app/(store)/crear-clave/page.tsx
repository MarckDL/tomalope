import type { Metadata } from "next";
import { AuthShell } from "@/components/store/auth-shell";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "Crear contraseña · Tómalo.pe", referrer: "no-referrer" };

export default async function PasswordPage({ searchParams }: PageProps<"/crear-clave">) {
  const { token } = await searchParams;
  return (
    <AuthShell active="/registro" title="Crea tu contraseña">
      <PasswordForm token={typeof token === "string" ? token : ""} />
    </AuthShell>
  );
}
