/** @type {import('next').NextConfig} */
const nextConfig = {
  // One setting, COOKIE_DOMAIN (".href.institute" in production, empty locally), shared with the browser code.
  env: {
    NEXT_PUBLIC_COOKIE_DOMAIN: process.env.COOKIE_DOMAIN || '',
  },
  // Counseling moved out from under the dashboard; old bookmarks still land on the right page.
  async redirects() {
    return [
      { source: '/admin/dashboard/counseling', destination: '/admin/counseling', permanent: false },
      { source: '/admin/dashboard/counseling/logs', destination: '/admin/counseling/history', permanent: false },
      { source: '/admin/dashboard/counseling/new-session', destination: '/admin/counseling/new', permanent: false },
    ]
  },
};

export default nextConfig;
