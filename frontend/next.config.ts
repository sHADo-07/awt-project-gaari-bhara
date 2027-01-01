import type { NextConfig } from "next";

const apiUrl = process.env.API_URL ?? "http://localhost:5000";

const SECURITY_HEADERS = [
  // Another site cannot show our pages inside a frame.
  { key: "X-Frame-Options", value: "DENY" },
  // The browser must trust the file type that we send.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Another site sees only our address, not the page or the search text.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  // Photos are saved by the API. This makes them look like files of this site.
  async rewrites() {
    return [{ source: "/uploads/:path*", destination: `${apiUrl}/uploads/:path*` }];
  },
  experimental: {
    // One photo can be 5 MB, and it is sent with a server action.
    serverActions: { bodySizeLimit: "6mb" },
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
