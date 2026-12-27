/** @type {import('next').NextConfig} */
const nextConfig = {
  // Without this, every docs page fails in `next dev`: the package would use
  // its own copy of React instead of the one bundled with Next.js.
  transpilePackages: ["next-mdx-remote"],
}

export default nextConfig
