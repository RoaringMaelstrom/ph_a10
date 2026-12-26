import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    // Listing photos are uploaded to Cloudinary (signed direct upload).
    remotePatterns: [new URL("https://res.cloudinary.com/**")],
  },
}

export default nextConfig
