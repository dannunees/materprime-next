import type { NextConfig } from "next";

const WP_URL = (process.env.WP_URL || "").replace(/\/$/, "");

const nextConfig: NextConfig = {
  // As URLs do WordPress terminam com "/" — mantém exatamente os mesmos endereços (SEO).
  trailingSlash: true,
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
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
      {
        // Mídias do WordPress (repassadas ao CMS): cache longo no navegador e na CDN
        source: "/wp-content/uploads/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, s-maxage=31536000, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;
