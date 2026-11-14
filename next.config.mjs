/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: '/appointment',
        destination: '/checkout',
        permanent: true,
      },
    ];
  },
  experimental: {
    // Shared cPanel hosts limit concurrent processes. Build sequentially.
    cpus: 1,
    webpackBuildWorker: false,
  },
};

export default nextConfig;
