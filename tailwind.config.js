/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        board: {
          bg: '#f7f6f1',
          surface: '#ffffff',
          subtle: '#efece3',
          grid: '#e3ded1',
          manila: '#f5e6c4',
          cream: '#fffdf5',
        },
        ink: {
          DEFAULT: '#1f2430',
          muted: '#525a6e',
          soft: '#858da1',
        },
        sticky: {
          yellow: '#ffe566',
          'yellow-soft': '#fffbe6',
          'yellow-deep': '#d99b00',
          sky: '#7dd3fc',
          'sky-deep': '#0284c7',
          mint: '#86efac',
          'mint-deep': '#16a34a',
          coral: '#ff9f7a',
          'coral-deep': '#ea580c',
          lavender: '#d8b4fe',
          'lavender-deep': '#7c3aed',
          rose: '#fda4af',
          'rose-deep': '#e11d48',
        },
        accent: {
          primary: '#2563eb',
          secondary: '#f59e0b',
          danger: '#e11d48',
          success: '#16a34a',
          warning: '#d97706',
        },
      },
      fontFamily: {
        sans: [
          '"M PLUS Rounded 1c"',
          '"Noto Sans JP"',
          '"Hiragino Kaku Gothic ProN"',
          '"Hiragino Sans"',
          'Meiryo',
          'sans-serif',
        ],
        display: [
          '"M PLUS Rounded 1c"',
          '"Noto Sans JP"',
          '"Hiragino Kaku Gothic ProN"',
          'sans-serif',
        ],
        mono: ['"JetBrains Mono"', '"M PLUS Rounded 1c"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'pop-sm': '2px 2px 0px var(--color-ink)',
        pop: '4px 4px 0px var(--color-ink)',
        card: '2px 2px 0px var(--color-ink)',
        'pop-lg': '6px 6px 0px var(--color-ink)',
        sticky: '2px 2px 0px rgba(31, 36, 48, 0.9)',
      },
      borderRadius: {
        file: '14px',
        card: '16px',
      },
      keyframes: {
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.9) rotate(-1.5deg)' },
          '70%': { opacity: '1', transform: 'scale(1.03) rotate(0.5deg)' },
          '100%': { opacity: '1', transform: 'scale(1) rotate(0deg)' },
        },
        'shake-hit': {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px) rotate(-0.5deg)' },
          '40%': { transform: 'translateX(6px) rotate(0.5deg)' },
          '60%': { transform: 'translateX(-4px)' },
          '80%': { transform: 'translateX(4px)' },
        },
        'fog-drift': {
          '0%, 100%': { transform: 'translate(0px, 0px)' },
          '50%': { transform: 'translate(4px, -3px)' },
        },
      },
      animation: {
        'pop-in': 'pop-in 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'shake-hit': 'shake-hit 0.32s ease-in-out',
        'fog-drift': 'fog-drift 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
