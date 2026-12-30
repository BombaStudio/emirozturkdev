import type { Config } from 'tailwindcss'

export default {
  // Strictly Light Mode only — dark mode is intentionally disabled
  content: [
    './app/**/*.{vue,js,ts}',
    './content/**/*.md',
    './nuxt.config.ts',
  ],
  theme: {
    extend: {
      colors: {
        // Monochromatic Slate-Blue tonal family (50–900)
        canvas: '#FFFFFF',
        subtle: '#F8FAFC',
        surface: '#F1F5F9',
        'surface-hover': '#E2E8F0',
        border: '#E2E8F0',
        'border-strong': '#CBD5E1',
        muted: '#64748B',
        secondary: '#475569',
        ink: '#0F172A',
        action: '#1E293B',
        'action-hover': '#334155',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      maxWidth: {
        editorial: '1120px',
      },
      borderRadius: {
        card: '1rem',
        control: '0.625rem',
      },
      boxShadow: {
        subtle: '0 1px 2px rgb(15 23 42 / 0.04), 0 4px 16px rgb(15 23 42 / 0.03)',
        lifted: '0 2px 6px rgb(15 23 42 / 0.05), 0 12px 28px rgb(15 23 42 / 0.07)',
      },
      transitionTimingFunction: {
        apple: 'cubic-bezier(0.32, 0.72, 0, 1)',
        'apple-out': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
} satisfies Config
