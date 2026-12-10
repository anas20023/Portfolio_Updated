/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,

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

export default nextConfig;
