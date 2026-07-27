/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
