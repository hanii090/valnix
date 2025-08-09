import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // Disable typedRoutes if causing manifest issues (optional)
    typedRoutes: false,
  },
  images: {
    domains: ['images.unsplash.com', 'assets.aceternity.com'],
  },
}

export default nextConfig
