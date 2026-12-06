/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          light: '#728868',
          DEFAULT: '#5F7456', // Primary Brand Green
          dark: '#46583E',    // Deep Forest Sage
          darker: '#34422E',
        },
        ivory: {
          canvas: '#F7F3E8',  // Background Canvas
          porcelain: '#FFFDF9', // Elevated Containers
          surface: '#EFE9D8', // Secondary Surface
          border: '#E2DBC9',
        },
        jasmine: {
          gold: '#C89D5C',   // Accent Gold
          goldLight: '#E3BE82',
          goldDark: '#A67B38',
        },
        charcoal: {
          olive: '#2C3528',  // Primary Text/Headings
          muted: '#646E5F',  // Secondary Descriptions
          light: '#8E9989',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'botanical': '0 4px 20px -2px rgba(44, 53, 40, 0.08), 0 2px 6px -1px rgba(44, 53, 40, 0.04)',
        'botanical-lg': '0 10px 30px -4px rgba(44, 53, 40, 0.12), 0 4px 10px -2px rgba(44, 53, 40, 0.06)',
        'gold-glow': '0 0 25px -3px rgba(200, 157, 92, 0.25)',
      },
    },
  },
  plugins: [],
}
