/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // UCC Group (uccgroup.com.bd) Inspired Academic Navy & Signature Crimson Red Theme:
        brand: {
          50: '#F5EFF8',
          100: '#EADBF2',
          200: '#D4B6E5',
          300: '#BA8BD4',
          400: '#9B5CBE',
          500: 'var(--sn-primary, #772B91)',
          600: 'var(--sn-secondary, #5e2173)',
          700: 'var(--sn-primary, #772B91)',
          800: 'var(--sn-secondary, #5e2173)',
          900: '#3D144B',
          950: '#240A2D',
        },
        nova: {
          50: '#F8F2FB',
          100: '#EFE1F6',
          200: '#DEC2EC',
          300: '#C597DD',
          400: '#A563C8',
          500: 'var(--sn-accent, #772B91)',
          600: 'var(--sn-highlight, #772B91)',
          700: 'var(--sn-secondary, #5e2173)',
          800: '#4B195C',
          900: '#371045',
          950: '#200629',
        },
        slogan: {
          50: '#F8F2FB',
          100: '#EFE1F6',
          500: 'var(--sn-accent, #772B91)',
          600: 'var(--sn-highlight, #772B91)',
          700: 'var(--sn-secondary, #5e2173)',
          800: '#4B195C',
          900: '#371045',
          950: '#200629',
        },
        bkash: '#E2136E',
        nagad: '#F7941D',
      },
      fontFamily: {
        sans: [
          'var(--sn-font-bn, ClearBanglaOne)',
          'var(--font-hind-siliguri)',
          'var(--sn-font-en, var(--font-exo2))',
          'system-ui',
          'sans-serif',
        ],
        hindSiliguri: [
          'ClearBanglaOne',
          'var(--font-hind-siliguri)',
          'sans-serif',
        ],
        bn: [
          'ClearBanglaOne',
          'var(--font-hind-siliguri)',
          'sans-serif',
        ],
        en: [
          'var(--font-exo2)',
          'sans-serif',
        ],
        mono: [
          'ClearBanglaOne',
          'var(--font-exo2)',
          'var(--font-hind-siliguri)',
          'monospace',
        ],
      },
      boxShadow: {
        'brand': '0 10px 28px -6px rgba(15, 44, 89, 0.25)',
        'nova': '0 10px 28px -6px rgba(200, 16, 46, 0.28)',
        'premium': '0 18px 38px -12px rgba(10, 30, 60, 0.12), 0 0 1px 1px rgba(10, 30, 60, 0.06)',
      },
      borderRadius: {
        '4xl': '2rem',
      }
    },
  },
  plugins: [],
};
