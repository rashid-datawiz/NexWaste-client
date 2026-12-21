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
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        canvas: {
          DEFAULT: '#050f20',
          hero: '#0b1728',
          header: '#06152c',
          band: '#061326',
          card: '#071429',
          cardSm: '#061225',
          shell: '#051123',
          topbar: '#0e1c31',
          input: '#081830',
          modal: '#08162b',
          footer: '#041126',
        },
        brand: {
          blue: '#0068c9',
          blueBright: '#2a8bf2',
          green: '#39d754',
          greenPrimary: '#10b932',
          greenDark: '#00851d',
          mint: '#8ced96',
          mintSoft: '#a0efa8',
          orange: '#f08a3c',
        },
        ink: {
          DEFAULT: '#f2f6fb',
          heading: '#dfe4e9',
          body: '#c6ccd4',
          muted: '#98aac3',
          subtle: '#76828f',
        },
        line: {
          DEFAULT: '#203c60',
          card: '#1c2e49',
          header: '#164273',
          footer: '#1c416d',
          bright: '#315c87',
          glass: '#365d84',
        },
      },
      borderRadius: {
        none: '0px',
        sm: '4px',
        md: '5px',
        lg: '6px',
        xl: '8px',
      },
      boxShadow: {
        'brand-hover': '0 5px 20px rgba(16, 185, 50, 0.18)',
        'glass-bar': '0 12px 45px rgba(0, 0, 0, 0.32)',
        'shell': '0 20px 80px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
