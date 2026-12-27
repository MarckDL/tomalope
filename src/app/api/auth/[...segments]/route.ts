import { getOwnerAuth } from "@/server/owner-auth";

const paths = new Set(["sign-up/email", "sign-in/email", "reset-password", "two-factor/verify-totp", "sign-out"]);

export async function POST(request: Request, { params }: RouteContext<"/api/auth/[...segments]">) {
  if (!paths.has((await params).segments.join("/"))) return new Response(null, { status: 404 });
  return getOwnerAuth().handler(request);
}
