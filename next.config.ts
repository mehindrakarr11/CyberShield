import type { NextConfig } from "next";

// Cache Components is switched OFF on purpose (see PROJECT_PLAN.md, section 3.2):
// it asks every page that reads cookies or the database to be wrapped in <Suspense>,
// which is extra complexity for a student project. Pages that need the logged-in user
// are simply rendered on request, which is fine at our scale.
const nextConfig: NextConfig = {
  // Use this folder as the project root (a stray lockfile in the home folder confused Next.js).
  outputFileTracingRoot: process.cwd(),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
