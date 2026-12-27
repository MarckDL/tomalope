import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Mail, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SignOutButton } from "@/components/sign-out-button";
import { getOwnerAuth } from "@/server/owner-auth";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Mi cuenta · Tómalo.pe" };

export default async function AccountPage() {
  const session = await getOwnerAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/ingresar");
  const { name, email } = session.user;
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <div>
        <h1>Mi cuenta</h1>
        <p className="mt-1 text-muted-foreground">Administra tu información personal.</p>
      </div>
      <Card className="gap-0 overflow-hidden py-0">
        <h2 className="flex items-center gap-2 border-b bg-muted px-5 py-4 text-lg font-bold"><User aria-hidden="true" className="size-5 text-link" />Datos personales</h2>
        <div className="grid gap-4 p-5">
          <div className="grid gap-1.5">
            <p className="text-sm font-medium">Correo electrónico</p>
            <p className="flex flex-wrap items-center gap-2 rounded-md border bg-muted px-3 py-2 text-muted-foreground">
              <Mail aria-hidden="true" className="size-4 shrink-0" /><span className="min-w-0 break-all">{email}</span>
              <span className="ml-auto rounded bg-card px-2 py-0.5 text-xs">No editable</span>
            </p>
          </div>
          <ProfileForm name={name} />
        </div>
      </Card>
      <div className="justify-self-start"><SignOutButton to="/ingresar" variant="outline" /></div>
    </div>
  );
}
