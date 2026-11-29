export default defineNuxtConfig({
  modules: ['@bxshefby/b24ui-nuxt'],
  app: {
    head: {
      title: 'Editor · Nuxt · Bitrix24 UI',
      meta: [
        { name: 'description', content: 'Форматирование заметки, ссылки и восстановление локального черновика.' },
        { property: 'og:title', content: 'Editor · Nuxt · Bitrix24 UI' },
        { property: 'og:description', content: 'Форматирование заметки, ссылки и восстановление локального черновика.' },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'ru_RU' }
      ],
      htmlAttrs: { lang: 'ru' }
    }
  },
  css: ['~/main.css']
})
