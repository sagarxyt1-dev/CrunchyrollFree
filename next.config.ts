/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Vercel compatibility - avoid features not supported on the platform
  images: {
    // Allow external images if needed
    domains: ['localhost'],
  },
  // Output settings for Vercel
  output: 'standalone',
};

export default nextConfig;