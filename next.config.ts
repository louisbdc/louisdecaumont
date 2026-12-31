import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Deux dispositions racines (français, autres langues) : la page 404 a la sienne.
  experimental: { globalNotFound: true },
  async redirects() {
    return [
      {
        source: "/equipe",
        destination: "/a-propos",
        permanent: true,
      },
      {
        source: "/developpeur-web-freelance-lyon",
        destination: "/creation-site-internet-lyon",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
