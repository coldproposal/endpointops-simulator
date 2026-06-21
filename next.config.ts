import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Pin the workspace root to this project so Next doesn't get confused by
  // other lockfiles higher up in the home directory.
  turbopack: {
    root: path.join(__dirname),
  },
  // Allow the dev server to be reached via the LAN address as well as
  // localhost. Without this, Next.js 16 blocks cross-origin access to
  // /_next/* dev resources (the client JS chunks), so the page ships the
  // SSR "Loading…" HTML but never hydrates. Add any other hosts you open
  // the dev server from here.
  allowedDevOrigins: ["192.168.50.47"],
};

export default nextConfig;
