import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permitir acceso desde la red local durante desarrollo
  allowedDevOrigins: [
    'localhost',
    '127.0.0.1',
    '192.168.1.2',
  ],
};

export default nextConfig;
