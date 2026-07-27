import type { Config } from 'tailwindcss';

// primary/surface resolve through CSS vars (defaulted in globals.css, overridden
// per-role on the dashboard layout wrapper — see lib/roles.ts::roleAccentCssVars)
// so the logged-in user's role becomes the interface's whole palette without
// touching every component that already references bg-primary-*/bg-surface-*.
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: 'rgb(var(--color-primary-50) / <alpha-value>)',
          100: 'rgb(var(--color-primary-100) / <alpha-value>)',
          200: 'rgb(var(--color-primary-200) / <alpha-value>)',
          300: 'rgb(var(--color-primary-300) / <alpha-value>)',
          400: 'rgb(var(--color-primary-400) / <alpha-value>)',
          500: 'rgb(var(--color-primary-500) / <alpha-value>)',
          600: 'rgb(var(--color-primary-600) / <alpha-value>)',
          700: 'rgb(var(--color-primary-700) / <alpha-value>)',
          800: 'rgb(var(--color-primary-800) / <alpha-value>)',
          900: 'rgb(var(--color-primary-900) / <alpha-value>)',
        },
        // Shared surface tokens so pages, cards, and the sidebar reference one
        // palette instead of ad-hoc grays — keeps light/dark surfaces consistent
        // across every screen instead of "everything is white or gray-50".
        surface: {
          page: 'rgb(var(--color-surface-page) / <alpha-value>)',
          card: '#ffffff',
          sidebar: 'rgb(var(--color-surface-sidebar) / <alpha-value>)',
          'sidebar-hover': 'rgb(var(--color-surface-sidebar-hover) / <alpha-value>)',
          'sidebar-active': 'rgb(var(--color-surface-sidebar-active) / <alpha-value>)',
          'sidebar-border': 'rgb(var(--color-surface-sidebar-border) / <alpha-value>)',
        },
      },
    },
  },
  plugins: [],
};

export default config;
