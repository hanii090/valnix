// Use CommonJS style export to avoid shape mismatch with Next.js PostCSS loader
// even though this file has .mjs extension; Next can handle default export object.

const config = {
  plugins: {
    '@tailwindcss/postcss': {},
<<<<<<< HEAD
=======
    autoprefixer: {},
>>>>>>> 31cc085d9eff7ea2f2c39fc9d5457332c16f8a70
  },
}

export default config
