/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        // Allow Playwright to run in API routes (not bundled by webpack)
        serverComponentsExternalPackages: ['playwright'],
    },
};

export default nextConfig;
