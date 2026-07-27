const path = require("path");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // node_modules lives at the repo root while this app is in backend/
  outputFileTracingRoot: path.join(__dirname, ".."),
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
