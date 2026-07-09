import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0F1115',
          900: '#161923',
          800: '#1E2230',
          700: '#2A2F42',
          600: '#3A4159',
          500: '#565F7E',
          400: '#7C84A0',
          300: '#A8AEC4',
          200: '#D3D6E2',
          100: '#EAEBF2',
          50: '#F5F6FA',
        },
        stamp: {
          600: '#C4551C',
          500: '#E06B2C',
          400: '#F0894C',
          300: '#F7AC7E',
          100: '#FCE6D6',
        },
        ok: '#2F9E5B',
        warn: '#D89A1E',
        danger: '#D14343',
      },
      fontFamily: {
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,17,21,0.06), 0 8px 24px -12px rgba(15,17,21,0.18)',
      },
      borderRadius: {
        xl2: '1.1rem',
      },
    },
  },
  plugins: [],
};

export default config;
