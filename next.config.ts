import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export (out/), same as the wayfern recreation: host it anywhere.
  output: "export",
  devIndicators: false,
  // Web3Forms access key from .env (public by design): the quote form posts from the browser.
  env: {
    WEB3FORM_KEY: process.env.WEB3FORM_KEY ?? "",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
