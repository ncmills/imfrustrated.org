import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.imfrustrated.org" }],
        destination: "https://imfrustrated.org/:path*",
        permanent: true,
      },
      // Historical typo URLs (e.g. `/what-we-do1`) got indexed from
      // external link mangling. Collapse the family onto the real page.
      { source: "/what-we-do", destination: "/how-it-works", permanent: true },
      { source: "/what-we-do1", destination: "/how-it-works", permanent: true },
      { source: "/what-we-do/:rest*", destination: "/how-it-works", permanent: true },
      // 2026-05-08 GSC orphan-404 cleanup. Google found these URLs via
      // backlinks/social but they were never built — redirect to closest
      // relevant page so the GSC 404 backlog clears. /privacy + /terms
      // remain 404 intentionally (todo: ship real pages — E-E-A-T baseline).
      // /blog and /blog/* redirects removed 2026-09-25: /blog now serves the
      // content/blog MDX posts (src/app/blog).
      { source: "/contact", destination: "/how-it-works", permanent: true },
      { source: "/services", destination: "/how-it-works", permanent: true },
      { source: "/help", destination: "/faq", permanent: true },
      { source: "/state-resources", destination: "/free-tools", permanent: true },
      // /letters already renders the full all-letters list. The intuitive
      // "all" sub-path used to 404; collapse it onto the canonical hub.
      { source: "/letters/all", destination: "/letters", permanent: true },
      // Job 43: /free-tools is the old tools index; /parking was never a route. Both 301 to the live pages.
      { source: "/free-tools", destination: "/letters", statusCode: 301 },
      { source: "/parking", destination: "/letters/parking", statusCode: 301 },
      // NICK-ANSWERS-1218-F: US spelling for the blog slug, old address 301s to the new one.
      { source: "/blog/neighbour-noise-complaint-letter-example", destination: "/blog/neighbor-noise-complaint-letter-example", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://us.i.posthog.com https://us-assets.i.posthog.com https://va.vercel-scripts.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob:",
              "font-src 'self'",
              "connect-src 'self' https://us.i.posthog.com https://us-assets.i.posthog.com https://va.vercel-scripts.com https://vitals.vercel-insights.com",
              "frame-ancestors 'none'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
