/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: true
  },
  eslint: {
    ignoreDuringBuilds: true
  },
  async rewrites() {
    return {
      fallback: [
        {
          source: "/:path*",
          destination: "/index.html"
        }
      ]
    };
  }
};

module.exports = nextConfig;
