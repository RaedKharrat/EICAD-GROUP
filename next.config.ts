import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Smooth, animated page navigations (React <ViewTransition>)
    viewTransition: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
    // Images are resized and served as AVIF/WebP. Backend uploads on a
    // private host opt out per image (see canOptimizeImage in projectsApi).
    formats: ["image/avif", "image/webp"],
    qualities: [70, 80],
  },
};

export default nextConfig;
