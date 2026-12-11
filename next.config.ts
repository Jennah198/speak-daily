import type { NextConfig } from "next";

// Everything runs in the browser, so the site builds to plain static files
// (`out/`) that any static host can serve. There is no server to talk to.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
