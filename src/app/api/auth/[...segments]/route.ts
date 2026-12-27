import { getOwnerAuth } from "@/server/owner-auth";

const paths = {
  GET: new Set(["callback/google"]),
  POST: new Set(["sign-up/email", "sign-in/email", "sign-in/social", "reset-password", "two-factor/verify-totp", "sign-out"]),
};

async function handle(request: Request, { params }: RouteContext<"/api/auth/[...segments]">) {
  if (!paths[request.method as keyof typeof paths]?.has((await params).segments.join("/"))) return new Response(null, { status: 404 });
  return getOwnerAuth().handler(request);
}

export { handle as GET, handle as POST };
