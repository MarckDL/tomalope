import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { SignOutButton } from "@/components/sign-out-button";
import { getOwnerAuth } from "@/server/owner-auth";

export const metadata: Metadata = { title: "Mi cuenta · Tómalo.pe" };

export default async function AccountPage() {
  const session = await getOwnerAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/ingresar");
  return (
    <div className="mx-auto grid max-w-sm gap-4">
      <h1>Mi cuenta</h1>
      <Card className="gap-4 p-5">
      <dl className="grid gap-2">
        <div><dt className="text-muted-foreground">Nombre</dt><dd>{session.user.name}</dd></div>
        <div><dt className="text-muted-foreground">Correo</dt><dd className="break-all">{session.user.email}</dd></div>
      </dl>
      <SignOutButton to="/ingresar" variant="outline" />
      </Card>
    </div>
  );
}
