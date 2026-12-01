<script setup lang="ts">
import { ru } from '@bxshefby/b24ui-nuxt/locale'
const route = useRoute()
const canonical = computed(() => new URL(route.path, 'https://editor.templates.bx-shef.by').href)
useHead(() => ({ link: [{ rel: 'canonical', href: canonical.value }] }))
useSeoMeta({ ogUrl: () => canonical.value })
useColorMode()
</script>

<template>
  <B24App :locale="ru">
    <header class="brandbar">
      <a href="/" class="brandname">Практика</a>
      <a href="https://www.bitrix24.ru/features/company/docs/">Документы онлайн в Битрикс24 ↗</a>
    </header>
    <NuxtPage />
    <footer class="sitefoot">
      <span>Юридическое бюро · Демонстрационный пример</span
      ><a href="https://starter-vue.templates.bx-shef.by/">Приём доверителя · Юридическое бюро →</a>
      <TemplateTools />
    </footer>
  </B24App>
</template>
