/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Expose environment variables to the browser
  env: {
    NEXT_PUBLIC_DEFAULT_NETWORK: process.env.NEXT_PUBLIC_DEFAULT_NETWORK,
    NEXT_PUBLIC_PET_NFT_MOONBASE: process.env.NEXT_PUBLIC_PET_NFT_MOONBASE,
    NEXT_PUBLIC_CO_PARENT_GAME_MOONBASE: process.env.NEXT_PUBLIC_CO_PARENT_GAME_MOONBASE,
    NEXT_PUBLIC_PET_NFT_MOONBEAM: process.env.NEXT_PUBLIC_PET_NFT_MOONBEAM,
    NEXT_PUBLIC_CO_PARENT_GAME_MOONBEAM: process.env.NEXT_PUBLIC_CO_PARENT_GAME_MOONBEAM,
  },
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
    };
    return config;
  },
};

module.exports = nextConfig;
