/**
 * Next.js settings.
 *
 * output: "export" builds a plain static website into the /out folder,
 * so it can be hosted anywhere (SiteGround, Netlify…).
 * There's no server: sign-in and saving go straight from the browser to Supabase.
 *
 * BASE_PATH is the subfolder the site lives in, e.g. "/fix-it-lab" for
 * stephyhogan.com/fix-it-lab/. Leave it empty to run at the top of a domain
 * (that's what `npm run dev` does).
 */
const basePath = process.env.BASE_PATH ?? "";

const nextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true }, // static hosting can't resize images on the fly
  env: { NEXT_PUBLIC_BASE_PATH: basePath }, // lets lib/paths.js add the folder to image paths
};

export default nextConfig;
