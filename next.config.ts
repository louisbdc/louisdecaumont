import type { NextConfig } from "next";
import { FOREIGN_LOCALES } from "./src/i18n/config";
import { getPaths, pathFor } from "./src/i18n/paths";

// Le proxy ne lit pas les fichiers du site : il reçoit ici la liste des pages traduites.
const translatedPaths = Object.fromEntries(
  [...getPaths("fr")].map(([key, french]) => [
    french,
    Object.fromEntries(FOREIGN_LOCALES.flatMap((locale) => {
      const path = pathFor(locale, key);
      return path ? [[locale, path]] : [];
    })),
  ]),
);

const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;

const nextConfig: NextConfig = {
  // Deux dispositions racines (français, autres langues) : la page 404 a la sienne.
  experimental: { globalNotFound: true },
  env: { TRANSLATED_PATHS: JSON.stringify(translatedPaths) },
  // Relais vers PostHog. L'ordre compte : les scripts viennent d'un autre serveur que les évènements.
  async rewrites() {
    if (!posthogHost) return [];
    const assets = posthogHost.replace(".i.", "-assets.i.");
    return [
      { source: "/relais/static/:path*", destination: `${assets}/static/:path*` },
      { source: "/relais/array/:path*", destination: `${assets}/array/:path*` },
      { source: "/relais/:path*", destination: `${posthogHost}/:path*` },
    ];
  },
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
