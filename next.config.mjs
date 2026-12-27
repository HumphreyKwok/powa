// PGlite (the in-page Postgres) also supports Node, so it refers to a few
// Node built-ins. The browser never reaches that code, and webpack cannot
// bundle it, so it is left out of the browser build.
const withoutNodeBuiltins = (config, webpack) => ({
  ...config,
  plugins: [
    ...config.plugins,
    new webpack.IgnorePlugin({
      resourceRegExp: /^node:/,
      contextRegExp: /@electric-sql[\\/]pglite/,
    }),
  ],
  resolve: {
    ...config.resolve,
    fallback: {
      ...config.resolve.fallback,
      fs: false,
      module: false,
      path: false,
    },
  },
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Without this, every docs page fails in `next dev`: the package would use
  // its own copy of React instead of the one bundled with Next.js.
  transpilePackages: ["next-mdx-remote"],
  webpack: (config, { isServer, webpack }) =>
    isServer ? config : withoutNodeBuiltins(config, webpack),
}

export default nextConfig
