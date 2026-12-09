/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'] },
      colors: {
        bg: '#09090d',
        panel: '#111117',
        panel2: '#18181f',
        line: '#26262f',
        brand: { DEFAULT: '#ec4899', soft: '#f472b6' },
      },
    },
  },
  plugins: [],
};
