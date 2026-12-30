export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxt/content',
    'nuxt-studio',
    '@nuxtjs/tailwindcss',
    '@nuxt/fonts',
    '@nuxt/icon',
  ],

  css: ['~/assets/css/main.css'],

  fonts: {
    defaults: {
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
    },
    families: [
      { name: 'Inter', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500, 600] },
    ],
  },

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    configPath: 'tailwind.config.ts',
    viewer: false,
  },

  studio: {
    route: '/_studio',
    repository: {
      provider: 'github',
      owner: 'BombaStudio',
      repo: 'emirozturkdev',
      branch: 'main',
    },
  },

  nitro: {
    preset: 'vercel',
    prerender: {
      failOnError: false,
    },
  },

  routeRules: {
    '/_studio/**': { ssr: false, headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } },
    '/__nuxt_studio/**': { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } },
    '/api/**': { headers: { 'Cache-Control': 'no-store' } },
  },

  runtimeConfig: {
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
    telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
    githubWebhookSecret: process.env.GITHUB_WEBHOOK_SECRET || '',
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://emirozturkdev.vercel.app',
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'tr' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      title: 'Emir Öztürk — Full-Stack Web, Mobil & Oyun Geliştirici · Fizik Araştırmacısı',
      meta: [
        {
          name: 'description',
          content:
            'Ege Üniversitesi Fizik Bölümü altyapısını full-stack web, mobil, yapay zekâ ve oyun geliştirme pratikleriyle birleştiren Emir Öztürk\'ün kişisel portfolyosu.',
        },
        { name: 'theme-color', content: '#ffffff' },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'tr_TR' },
        { property: 'og:site_name', content: 'Emir Öztürk' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
    },
  },

  content: {
    experimental: {
      nativeSqlite: true,
    },
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },
})
