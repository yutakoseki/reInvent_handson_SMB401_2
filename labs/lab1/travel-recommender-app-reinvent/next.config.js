/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  // TODO: set the port with an env variable
  basePath: '/3000',  // or whatever port you're using
  assetPrefix: '/3000',
  trailingSlash: true,
  allowedDevOrigins: ['*.cloudfront.net'],
  devIndicators: false,
  images: {
    domains: [
      'example.com', // Replace with your actual image domains
      'images.unsplash.com',
      'picsum.photos',
      'cloudfront.net',
      's3.amazonaws.com',
      'amazonaws.com',
      'scontent-sea1-1.cdninstagram.com'
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  transpilePackages: ['maplibre-gl', 'maplibre-gl-js-amplify'],
};

module.exports = nextConfig;