/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
    experimental: {
    serverActions: {
      bodySizeLimit: '25mb',
    },
  },
};

export default nextConfig;
