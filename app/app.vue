<script setup lang="ts">
import { ru } from '@bxshefby/b24ui-nuxt/locale'
await useFetch('/api/provider', { key: 'editor-provider' })
const route = useRoute()
const mounted = ref(false)
onMounted(() => { mounted.value = true })
const canonical = computed(() => new URL(route.path, 'https://editor.templates.bx-shef.by').href)
useHead(() => ({ link: [{ rel: 'canonical', href: canonical.value }] }))
useSeoMeta({ ogUrl: () => canonical.value })
useColorMode()
</script>

<template>
  <B24App :locale="ru">
    <h1 v-if="!mounted && !route.query.room" class="sr-only">Редактор документов</h1>
    <NuxtPage :page-key="route.fullPath" />
  </B24App>
</template>
