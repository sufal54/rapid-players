import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  assetPrefix: undefined,
  images: {
    unoptimized: true
  }
  // basePath: "",
  // trailingSlash: true,
};


export default nextConfig;
