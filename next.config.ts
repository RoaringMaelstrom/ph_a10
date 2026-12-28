import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  redirects() {
    return [
      // The brief's URL. The page also serves pending sellers, so it lives
      // outside /dashboard/user, which only buyers can open.
      {
        source: "/dashboard/user/become-seller",
        destination: "/dashboard/become-seller",
        permanent: false,
      },
    ]
  },
  images: {
    // Listing photos are uploaded to Cloudinary (signed direct upload).
    remotePatterns: [new URL("https://res.cloudinary.com/**")],
  },
}

export default nextConfig
