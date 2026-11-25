/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  compiler: {
    // Enables SSR/SSG support and stable class names for styled-components.
    styledComponents: true,
  },
};

export default nextConfig;
