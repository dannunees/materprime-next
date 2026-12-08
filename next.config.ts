import type { NextConfig } from "next";

const WP_URL = (process.env.WP_URL || "").replace(/\/$/, "");

const nextConfig: NextConfig = {
  // As URLs do WordPress terminam com "/" — mantém exatamente os mesmos endereços (SEO).
  trailingSlash: true,
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  // Otimizador de imagens da Vercel: usado só nas imagens principais (LCP) de cada página (lib/lcp-images.ts)
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [384, 480, 640, 750, 828, 1080, 1200, 1440, 1920, 2560],
    imageSizes: [64, 128, 256],
    qualities: [75],
    minimumCacheTTL: 2678400, // 31 dias
    remotePatterns: WP_URL ? [{ protocol: new URL(WP_URL).protocol.replace(":", "") as "https" | "http", hostname: new URL(WP_URL).hostname, pathname: "/wp-content/uploads/**" }] : [],
  },
  async redirects() {
    if (!WP_URL) return [];
    return [
      // Painel e login continuam no WordPress (subdomínio do CMS)
      // admin-ajax.php é repassado (proxy.ts) para os formulários e plugins funcionarem via POST
      { source: "/wp-admin/:path((?!admin-ajax\\.php).*)", destination: `${WP_URL}/wp-admin/:path`, permanent: false },
      { source: "/wp-login.php", destination: `${WP_URL}/wp-login.php`, permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // Mídias do WordPress (/wp-content/uploads): sem cabeçalho de cache próprio. Usa o do CMS, para que
      // uma resposta de erro do CMS (ex.: bloqueio momentâneo do Cloudflare) nunca fique guardada no navegador.
    ];
  },
};

export default nextConfig;
