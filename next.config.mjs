/** @type {import('next').NextConfig} */
const nextConfig = {
  // One setting, COOKIE_DOMAIN (".href.institute" in production, empty locally), shared with the browser code.
  env: {
    NEXT_PUBLIC_COOKIE_DOMAIN: process.env.COOKIE_DOMAIN || '',
  },
};

export default nextConfig;
