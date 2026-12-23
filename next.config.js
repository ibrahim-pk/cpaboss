/** @type {import('next').NextConfig} */
module.exports = {
  // Static HTML export for shared hosting (Namecheap cPanel): `npm run build` writes the site to out/
  output: "export",
  // /about -> out/about/index.html, so Apache serves every page as a plain folder
  trailingSlash: true,
  // No image server on static hosting
  images: { unoptimized: true },
};
