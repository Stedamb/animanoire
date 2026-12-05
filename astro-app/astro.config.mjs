// https://docs.astro.build/en/guides/configuring-astro/
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import react from '@astrojs/react';
import sanity from '@sanity/astro';
import tailwindcss from '@tailwindcss/vite';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

// The Studio and the site share one Sanity project; either variable name works.
const projectId = env.PUBLIC_SANITY_STUDIO_PROJECT_ID || env.PUBLIC_SANITY_PROJECT_ID;
const dataset = env.PUBLIC_SANITY_STUDIO_DATASET || env.PUBLIC_SANITY_DATASET;

export default defineConfig({
  output: 'static',
  integrations: [
    sanity({
      projectId,
      dataset,
      useCdn: true,
      apiVersion: '2024-12-08',
    }),
    react(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
