// Next.js settings.
// "export" turns the whole site into plain HTML, CSS and JS files in the "out" folder.
// Any free static host can serve that folder.

// For GitHub Pages project sites the site lives under "/<repo-name>".
// Set NEXT_PUBLIC_BASE_PATH="/<repo-name>" when building for that case. Leave it empty otherwise.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
