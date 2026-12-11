/**
 * Next.js settings.
 *
 * output: "export" builds a plain static website into the /out folder,
 * so it can be hosted anywhere (Netlify, SiteGround, GitHub Pages…).
 * There's no server: sign-in and saving go straight from the browser to Supabase.
 */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true }, // static hosting can't resize images on the fly
};

export default nextConfig;
