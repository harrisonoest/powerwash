import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset URLs: the same build works at https://harrisonoest.github.io/powerwash/
  // and at the root of the local preview server (npm run preview).
  base: './',
});
