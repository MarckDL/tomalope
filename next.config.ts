import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Referrer: el enlace de /crear-clave lleva el token. HSTS solo actúa sobre HTTPS.
  headers: async () => [{ source: "/:path*", headers: [
    { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "Strict-Transport-Security", value: "max-age=31536000" },
  ] }],
  // TypeScript 5 provides the compiler API that Next.js can use for build checks.
  experimental: { useTypeScriptCli: false, serverActions: { bodySizeLimit: "4mb" } },
};

export default nextConfig;
