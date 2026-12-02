<script setup lang="ts">
import type { DropdownMenuItem } from '@bxshefby/b24ui-nuxt'

const items: DropdownMenuItem[] = [
  ['starter','Старт'], ['starter-vue','Старт Vue'], ['landing','Лендинг'],
  ['docs','Документация'], ['saas','Сервис'], ['dashboard','Панель'],
  ['dashboard-vue','Панель Vue'], ['chat','Чат'], ['chat-vue','Чат Vue'],
  ['calendar','Календарь'], ['editor','Редактор']
].map(([slug, label]) => ({ label, to: 'https://' + slug + '.templates.bx-shef.by/' }))
</script>

<template>
  <B24DropdownMenu
    v-slot="{ open }"
    :modal="false"
    :items="[items, templateResources]"
    :content="{ align: 'start' }"
    :b24ui="{ content: 'min-w-fit' }"
    size="xs"
  >
    <B24Button
      label="Редактор"

      use-dropdown
      size="xs"
      class="-mb-[6px] font-semibold rounded-full truncate"
      :class="[open && 'bg-primary/15']"

    />
  </B24DropdownMenu>
</template>
