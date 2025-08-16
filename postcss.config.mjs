// Use CommonJS style export to avoid shape mismatch with Next.js PostCSS loader
// even though this file has .mjs extension; Next can handle default export object.

const config = {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
}

export default config
