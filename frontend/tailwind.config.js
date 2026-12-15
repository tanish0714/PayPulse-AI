/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        carbon: {
          950: '#070709',
          900: '#0C0D10',
          850: '#111217',
          800: '#16181F',
          700: '#20232D',
        },
        signal: {
          teal: '#2DD4BF',
          emerald: '#34D399',
          amber: '#F59E0B',
          rose: '#FB7185',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Space Grotesk', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'panel': '0 1px 0 0 rgba(255, 255, 255, 0.04) inset, 0 12px 32px -12px rgba(0, 0, 0, 0.6)',
        'elevated': '0 24px 48px -12px rgba(0, 0, 0, 0.78)',
      }
    },
  },
  plugins: [],
}
