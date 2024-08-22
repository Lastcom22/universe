// @ts-check

/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation.
 * This is especially useful for Docker builds.
 */
!process.env.SKIP_ENV_VALIDATION && (await import("./src/env.mjs"));

/** @type {import("next").NextConfig} */
const config = {
  reactStrictMode: true,

  /**
   * If you have the "experimental: { appDir: true }" setting enabled, then you
   * must comment the below `i18n` config out.
   *
   * @see https://github.com/vercel/next.js/issues/41980
   */
  i18n: {
    locales: ["en"],
    defaultLocale: "en",
  },
  images: {
    domains: [
      "storage.googleapis.com",
      "lh3.googleusercontent.com",
      "imagenes.diariodenavarra.es",
      "www.google.com",
      "ideas4all-hackia.s3.eu-west-1.amazonaws.com",
      "ideas4all-hotusa.s3.eu-west-1.amazonaws.com",
      "ideas4all-santalucia.s3.eu-west-1.amazonaws.com",
      "ideas4all-repsol.s3.eu-west-1.amazonaws.com",
      "ideas4all-bpd.s3.eu-west-1.amazonaws.com",
      "ideas4all-rtve.s3.eu-west-1.amazonaws.com",
      "ideas4all-clusterenvase.s3.eu-west-1.amazonaws.com"
    ],
    minimumCacheTTL: 1500000
  }
};
export default config;
