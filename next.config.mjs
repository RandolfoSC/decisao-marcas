const repoName = "decisao-marcas";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "export",
  basePath: `/${repoName}`,
  images: { unoptimized: true },
};
export default nextConfig;
