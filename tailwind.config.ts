import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-sans)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        sans: ['var(--font-sans)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        forest: {
          DEFAULT: '#064b2a',
          deep: '#043d23',
          darker: '#032b18',
          mid: '#25873d',
        },
        eco: {
          lime: '#65b741',
          limeHover: '#75c653',
          light: '#d9f2c7',
          mist: '#f3f8ef',
        },
        canvas: {
          DEFAULT: '#ffffff',
          hero: '#064b2a',
          header: '#043d23',
          band: '#f3f8ef',
          card: '#ffffff',
          cardSm: '#f8faf9',
          shell: '#051c14',
          topbar: '#082b1d',
          input: '#f8faf9',
          modal: '#ffffff',
          footer: '#043d23',
        },
        brand: {
          blue: '#0068c9',
          blueBright: '#2a8bf2',
          green: '#25873d',
          greenPrimary: '#65b741',
          greenDark: '#064b2a',
          mint: '#65b741',
          mintSoft: '#d9f2c7',
          orange: '#f08a3c',
        },
        ink: {
          DEFAULT: '#064b2a',
          heading: '#064b2a',
          body: '#374151',
          muted: '#64748b',
          subtle: '#94a3b8',
        },
        line: {
          DEFAULT: '#dbe4df',
          card: '#e2e8f0',
          header: '#e5ece8',
          footer: '#135235',
          bright: '#65b741',
          glass: '#dbe4df',
        },
      },
      borderRadius: {
        none: '0px',
        xs: '2.5px',
        sm: '3px',
        md: '4px',
        lg: '6px',
        xl: '8px',
      },
      boxShadow: {
        'brand-hover': '0 14px 30px rgba(101, 183, 65, 0.30)',
        'lime-btn': '0 10px 25px rgba(101, 183, 65, 0.22)',
        'card-rest': '0 12px 40px rgba(4, 61, 35, 0.06)',
        'card-lift': '0 25px 60px rgba(4, 61, 35, 0.14)',
        'nav-solid': '0 8px 30px rgba(4, 61, 35, 0.08)',
        'glass-bar': '0 18px 50px rgba(4, 61, 35, 0.14)',
        'shell': '0 22px 65px rgba(4, 61, 35, 0.16)',
      },
      keyframes: {
        'ken-burns': {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.07)' },
        },
        'truck-glide': {
          '0%': { left: '4%' },
          '50%': { left: '50%' },
          '100%': { left: '94%' },
        },
      },
      animation: {
        'ken-burns': 'ken-burns 7.5s ease-out forwards',
        'truck-glide': 'truck-glide 6s ease-in-out infinite',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
