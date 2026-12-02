import { computed } from 'vue'
import { analyticsEnabled, build, hasAnalytics, toggleAnalytics } from '../utils/templateRuntime'

export const templateResources = computed(() => [
  {
    label: 'Все шаблоны',
    to: 'https://b24-ui.bx-shef.by/templates/',
    onSelect: () =>
      document.dispatchEvent(new CustomEvent('template-action', { detail: { name: 'template_open' } }))
  },
  { label: 'Акция на монтаж кухни', to: 'https://landing.templates.bx-shef.by/offers' },
  { label: 'Библиотека UI', to: 'https://b24-ui.bx-shef.by/' },
  { label: 'JS SDK', to: 'https://b24-js-sdk.bx-shef.by/' },
  { label: 'Иконки', to: 'https://b24-icons.bx-shef.by/' },
  ...(build.runId
    ? [
        {
          label: 'Сборка #' + build.number + ' · ' + build.sha.slice(0, 8),
          to: 'https://github.com/' + build.repository + '/actions/runs/' + build.runId
        }
      ]
    : [{ label: 'Локальная сборка', disabled: true }]),
  ...(hasAnalytics
    ? [
        {
          label: analyticsEnabled.value
            ? 'Отключить анонимную статистику'
            : 'Разрешить статистику GA4 / Метрики',
          onSelect: toggleAnalytics
        }
      ]
    : [])
])
