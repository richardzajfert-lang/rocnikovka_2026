import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const isLocalSupabase =
  supabaseUrl !== undefined && ["127.0.0.1", "localhost"].includes(new URL(supabaseUrl).hostname);

// `cacheComponents` stays off on purpose: every page reads the database on each request, and
// with it an unknown product would answer 200 instead of 404. See docs/adr/0003.
const nextConfig: NextConfig = {
  reactCompiler: true,
  transpilePackages: ["@marketplace/shared"],
  images: {
    // Photos come only from the public `media` bucket.
    remotePatterns: supabaseUrl ? [new URL("/storage/v1/object/public/media/**", supabaseUrl)] : [],
    // Next.js refuses local addresses by default; needed only with the local Supabase.
    dangerouslyAllowLocalIP: isLocalSupabase,
  },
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
