// @ts-check
import { defineConfig, fontProviders } from "astro/config";

import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import pdf from "astro-pdf";

// https://astro.build/config
export default defineConfig({
  site: "https://www.bradazevedo.com/",

  output: "static",

  image: {
    layout: "constrained",
  },

  fonts: [
    {
      name: "Fraunces",
      cssVariable: "--font-Fraunces",
      provider: fontProviders.google(),
      weights: [700],
      styles: ["normal", "italic"],
      subsets: ["latin"],
      fallbacks: ["Georgia", "serif"],
      options: {
        experimental: {
          variableAxis: {
            opsz: [["9", "144"]],
            SOFT: ["100"],
            WONK: ["0"],
          },
        },
      },
    },
    {
      name: "Recursive",
      cssVariable: "--font-Recursive",
      provider: fontProviders.google(),
      weights: ["400 700"], // range: covers 400, 500, 600, 700
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: [],
      optimizedFallbacks: false,
      options: {
        experimental: {
          variableAxis: {
            MONO: [["0", "1"]], // the two-voices switch, needs the full range
            CASL: ["0"], // fixed linear; widen to [["0","1"]] to experiment
            slnt: ["0"], // upright only
            CRSV: ["0"], // no cursive letter shapes
          },
        },
      },
    },
  ],

  integrations: [
    mdx(),
    sitemap({
      filter: (page) => page !== "https://www.bradazevedo.com/dev/hosting/",
    }),
    pdf({
      pages: {
        "/resume": {
          path: "brad-azevedo-resume.pdf",
          screen: false,

          callback: async (page) => {
            await page.$$eval("img[loading=lazy]", (imgs) => {
              imgs.forEach((img) => {
                img.loading = "eager";
              });
            });
            // wait for all images to load
            await page.waitForNetworkIdle();
          },

          pdf: {
            format: "Letter",
            printBackground: true,
          },
        },
      },
    }),
  ],
});
