import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Mail, MapPin, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SignOutButton } from "@/components/sign-out-button";
import { AddressForm } from "@/components/store/address-form";
import { readAddress } from "@/modules/shipping/address";
import { getDatabase } from "@/server/db/runtime";
import { getOwnerAuth } from "@/server/owner-auth";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Mi cuenta · Tómalo.pe" };

export default async function AccountPage() {
  const session = await getOwnerAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/ingresar");
  const { name, email } = session.user;
  const address = await readAddress(getDatabase(), session.user.id);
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
      <Card className="gap-0 overflow-hidden py-0">
        <h2 className="flex items-center gap-2 border-b bg-muted px-5 py-4 text-lg font-bold"><MapPin aria-hidden="true" className="size-5 text-link" />Dirección de entrega</h2>
        <div className="p-5"><AddressForm address={address} name={name} /></div>
      </Card>
      <div className="justify-self-start"><SignOutButton to="/ingresar" variant="outline" /></div>
    </div>
  );
}
