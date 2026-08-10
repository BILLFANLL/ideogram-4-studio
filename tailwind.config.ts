import type { Config } from 'tailwindcss'

export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        panel: 'hsl(var(--panel))',
        border: 'hsl(var(--border))',
        primary: 'hsl(var(--primary))',
        muted: 'hsl(var(--muted))',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 18px 50px rgba(0, 0, 0, 0.35)',
        glow: '0 0 0 1px rgba(124, 92, 255, 0.28), 0 12px 40px rgba(86, 63, 190, 0.18)',
      },
    },
  },
  plugins: [],
} satisfies Config
