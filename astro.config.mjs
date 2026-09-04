// @ts-check
import { defineConfig } from 'astro/config';

import tailwind from '@astrojs/tailwind';

// https://astro.build/config
export default defineConfig({
  site: 'https://itcon-pty-au.github.io',
  base: '/trackly',
  integrations: [tailwind()]
});
