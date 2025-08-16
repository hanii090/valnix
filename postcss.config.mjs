import tailwindcss from '@tailwindcss/postcss'
import autoprefixer from 'autoprefixer'

// Next.js expects plugins either as an object map or array of functions. Some versions
// mis-detect when provided an array containing instantiated plugin objects. Use object map.
const config = {
  plugins: {
    tailwindcss,
    autoprefixer,
  },
}

export default config
