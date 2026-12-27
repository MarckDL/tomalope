import type { Metadata } from "next";
import { AuthShell } from "@/components/store/auth-shell";
import { signUpEnabled } from "@/server/owner-auth";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Crear cuenta · Tómalo.pe" };
export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return (
    <AuthShell active="/registro" title="Crear cuenta">
      {signUpEnabled() ? <RegisterForm /> : <p>El registro aún no está disponible.</p>}
    </AuthShell>
  );
}
