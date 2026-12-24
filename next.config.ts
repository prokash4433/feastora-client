import type { NextConfig } from "next";

/**
 * Guard against the "build inlines localhost" trap.
 *
 * Every `NEXT_PUBLIC_*` value is inlined into the client bundle at BUILD time.
 * A production build made from a checkout whose `.env.local` still says
 * `http://localhost:5000/api/v1` therefore ships a live site that calls the
 * developer's own machine — every API request fails with a network error that
 * only reproduces after deploy.
 *
 * On a deployment platform (detected below) this is a hard build failure; in a
 * local `npm run build` it is a loud warning, because building with localhost
 * on purpose is a legitimate way to smoke-test the production bundle locally.
 */
const DEPLOYMENT_MARKERS = [
  "VERCEL",
  "NETLIFY",
  "RAILWAY",
  "RENDER",
  "HEROKU",
  "FLY_APP_NAME",
  "CLOUDRUN",
  "AWS_EXECUTION_ENV",
];

function assertProductionEnv(): void {
  const isDeployed = DEPLOYMENT_MARKERS.some((name) => process.env[name]);
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const offenders = [
    ["NEXT_PUBLIC_API_BASE_URL", apiBase],
    ["NEXT_PUBLIC_APP_URL", appUrl],
  ].filter(([, value]) => /localhost|127\.0\.0\.1|\[::1\]/.test(String(value)));

  if (offenders.length === 0) return;

  const detail = offenders
    .map(([name, value]) => `    ${name}=${value}`)
    .join("\n");
  const message =
    "[next.config] This build points at a localhost URL:\n" +
    `${detail}\n` +
    "    NEXT_PUBLIC_* values are inlined at build time, so the deployed site\n" +
    "    would call the developer's machine instead of the real API.\n" +
    "    Set the production values in the build environment before building.";

  if (isDeployed) {
    throw new Error(message);
  }
  console.warn(`\n⚠️  ${message}\n`);
}

// Only evaluated during `next build` / `next start`; `next dev` is unaffected.
if (process.env.NODE_ENV === "production") {
  assertProductionEnv();
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Remote hosts allowed in next/image (package catalogue photos from the
  // Unsplash CDN; profile pictures uploaded through the ImgBB proxy).
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "i.ibb.co" },
    ],
  },
  turbopack: {
    // Pin the workspace root so Next does not pick up stray lockfiles from
    // parent directories outside this repository.
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
