<script setup lang="ts">
const route = useRoute()
const canonical = computed(() => new URL(route.path, 'https://editor.templates.bx-shef.by').href)
useHead(() => ({ link: [{ rel: 'canonical', href: canonical.value }] }))
useSeoMeta({ ogUrl: () => canonical.value })
useColorMode()
</script>

<template>
  <B24App>
    <header class="brandbar">
      <a href="/" class="brandname">Практика</a>
      <a href="https://www.bitrix24.ru/features/company/docs/">Документы онлайн в Битрикс24 ↗</a>
    </header>
    <NuxtPage />
    <footer class="sitefoot">
      <span>Юридическое бюро · Демонстрационный пример</span
      ><a href="https://starter.templates.bx-shef.by/">Другой пример: Классная комната →</a>
    </footer>
  </B24App>
</template>
