import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

const basePath = process.env.PAGES_BASE_PATH ?? "";

// IPs atuais deste computador, para testar pelo celular na mesma rede.
const localAddresses = Object.values(networkInterfaces())
  .flatMap((addresses) => addresses ?? [])
  .filter((address) => address.family === "IPv4" && !address.internal)
  .map((address) => address.address);

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,

  basePath,
  assetPrefix: basePath,

  images: {
    unoptimized: true,
  },

  allowedDevOrigins: localAddresses,
};

export default nextConfig;