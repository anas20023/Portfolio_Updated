/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [{source:'/:path*',headers:[
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
      {key:'Content-Security-Policy',value:"frame-ancestors 'self'; base-uri 'self'; object-src 'none'"},
    ]}];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],

    // Cache optimized images for 30 days
    minimumCacheTTL: 60 * 60 * 24 * 30,
    unoptimized: true,

    // Reduce the number of generated image variants
    deviceSizes: [640, 768, 1024, 1280],
    imageSizes: [32, 64, 128, 256],

    // Optional: use WebP only (removes AVIF variants)
    formats: ["image/webp"],
  },
};

module.exports = nextConfig;
