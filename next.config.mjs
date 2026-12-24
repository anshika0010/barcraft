/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  compress: true,
   output: 'standalone',

  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },

  // The browser talks to the store backend through /backend/... on this site,
  // so there are no CORS or mixed-content (https page -> http API) problems.
  async rewrites() {
    const store = (process.env.STORE_API_BASE || "http://66.116.242.51:3034/api").replace(/\/+$/, "");
    return [{ source: "/backend/:path*", destination: `${store}/:path*` }];
  },

  // Wedding page moved to /booking; keep old links and search rankings working
  async redirects() {
    return [
      { source: "/wedding", destination: "/booking", permanent: true },
      // Screwdriver's URL changed when mixers moved to the product API
      { source: "/mixers/screw-driver", destination: "/mixers/screwdriver", permanent: true },
    ];
  },

  async headers() {
    return [
      {
        // Fonts and static images in /public rarely change — let browsers cache them
        source: "/:all*(otf|ttf|woff|woff2|png|jpg|jpeg|webp|avif|svg|ico)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
