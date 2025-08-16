import tailwindcss from '@tailwindcss/postcss'

const config = {
  // Use explicit imported plugin so PostCSS (via Vite/Vitest) gets a valid function object
  plugins: [tailwindcss()],
};

export default config;
