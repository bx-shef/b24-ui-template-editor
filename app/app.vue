<script setup lang="ts">
import { ru } from '@bxshefby/b24ui-nuxt/locale'
await useFetch('/api/provider', { key: 'editor-provider' })
const route = useRoute()
const canonical = computed(() => new URL(route.path, 'https://editor.templates.bx-shef.by').href)
useHead(() => ({ link: [{ rel: 'canonical', href: canonical.value }] }))
useSeoMeta({ ogUrl: () => canonical.value })
useColorMode()
</script>

<template>
  <B24App :locale="ru">
    <main class="editor-page">
      <h1 v-if="route.path === '/' && !route.query.room" class="editor-fallback-title sr-only">Редактор документов</h1>
      <NuxtPage :page-key="route.fullPath" />
    </main>
  </B24App>
</template>
