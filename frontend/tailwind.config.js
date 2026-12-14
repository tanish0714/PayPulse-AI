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
        obsidian: {
          950: '#08090C',
          900: '#0B0D11',
          850: '#0F1217',
          800: '#13161D',
          750: '#181C25',
          700: '#1E232E',
          600: '#272D3B',
        },
        indigo: {
          accent: '#5E6AD2',
          hover: '#6C78E0',
        },
        fintech: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#5E6AD2',
          600: '#4F5BC4',
          700: '#434EB3',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'hairline': '0 0 0 1px rgba(255, 255, 255, 0.06)',
        'elevated': '0 16px 40px -12px rgba(0, 0, 0, 0.65)',
      }
    },
  },
  plugins: [],
}
