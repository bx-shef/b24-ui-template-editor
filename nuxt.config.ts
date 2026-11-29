export default defineNuxtConfig({
  modules: ['@bxshefby/b24ui-nuxt'],
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'Протокол встречи с доверителем · Практика',
      meta: [
        {
          name: 'description',
          content:
            'Рабочая заметка юридического бюро: зафиксируйте обстоятельства дела, документы и следующий шаг.'
        },
        { property: 'og:title', content: 'Протокол встречи с доверителем · Практика' },
        {
          property: 'og:description',
          content:
            'Рабочая заметка юридического бюро: зафиксируйте обстоятельства дела, документы и следующий шаг.'
        },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'ru_RU' },
        { property: 'og:site_name', content: 'Практика' },
        { property: 'og:image', content: 'https://editor.templates.bx-shef.by/og.png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Протокол встречи с доверителем — Юридическое бюро' },
        { name: 'twitter:card', content: 'summary_large_image' }
      ],
      script: [
        {
          type: 'application/ld+json',
          textContent:
            '{"@context": "https://schema.org", "@type": "WebSite", "name": "Протокол встречи с доверителем · Практика", "url": "https://editor.templates.bx-shef.by/", "description": "Рабочая заметка юридического бюро: зафиксируйте обстоятельства дела, документы и следующий шаг.", "inLanguage": "ru"}'
        }
      ]
    }
  },
  css: ['~/main.css']
})
