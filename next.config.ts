import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // TypeScript 5 provides the compiler API that Next.js can use for build checks.
  experimental: { useTypeScriptCli: false, serverActions: { bodySizeLimit: "4mb" } },
};

export default nextConfig;
