export default defineNuxtConfig({
  modules: ['@bxshefby/b24ui-nuxt', 'nuxt-csurf'],
  runtimeConfig: { public: { partykitHost: '' } },
  nitro: { externals: { inline: ['@ai-sdk/vue', 'swrv'] } },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'Редактор документов · Битрикс24 UI',
      link: [
        { rel: 'icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' }
      ],
      meta: [
        { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#262626', media: '(prefers-color-scheme: dark)' },
        {
          name: 'description',
          content:
            'Редактируйте документы в браузере. Форматирование, таблицы, изображения, упоминания и совместная работа на Битрикс24 UI.'
        },
        { property: 'og:title', content: 'Редактор документов · Битрикс24 UI' },
        {
          property: 'og:description',
          content:
            'Редактируйте документы в браузере. Форматирование, таблицы, изображения, упоминания и совместная работа на Битрикс24 UI.'
        },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'ru_RU' },
        { property: 'og:site_name', content: 'Редактор Битрикс24 UI' },
        { property: 'og:image', content: 'https://editor.templates.bx-shef.by/og.png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Редактор документов на Битрикс24 UI' },
        { name: 'twitter:card', content: 'summary_large_image' }
      ],
      script: [
        {
          type: 'application/ld+json',
          textContent:
            '{"@context": "https://schema.org", "@type": "WebSite", "name": "Редактор документов · Битрикс24 UI", "url": "https://editor.templates.bx-shef.by/", "description": "Редактируйте документы в браузере. Форматирование, таблицы, изображения, упоминания и совместная работа на Битрикс24 UI.", "inLanguage": "ru"}'
        }
      ]
    }
  },
  css: ['~/main.css']
})
