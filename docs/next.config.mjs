import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  async redirects() {
    return [
      // removed pages
      { source: '/docs/api', destination: '/docs/quickstart', permanent: true },
      { source: '/docs/typescript-sdk', destination: '/docs/quickstart', permanent: true },
      { source: '/docs/concepts', destination: '/docs/core-concepts/how-hronika-works', permanent: true },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/docs/:path*.md',
        destination: '/llms.mdx/docs/:path*.md',
      },
      {
        source: '/docs/:path*.txt',
        destination: '/llms.mdx/docs/:path*.txt',
      },
    ];
  },
};

export default withMDX(config);
