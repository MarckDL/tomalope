import type { Metadata } from "next";
import Link from "next/link";
import { signUpEnabled } from "@/server/owner-auth";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Crear cuenta · Tómalo.pe" };
export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return (
    <div className="mx-auto grid max-w-sm gap-4">
      <h1>Crear cuenta</h1>
      {signUpEnabled() ? <RegisterForm /> : <p>El registro aún no está disponible.</p>}
      <p>¿Ya tienes cuenta? <Link className="underline" href="/ingresar">Ingresar</Link></p>
    </div>
  );
}
