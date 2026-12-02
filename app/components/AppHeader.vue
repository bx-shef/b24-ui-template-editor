<script setup lang="ts">
import DeveloperResourcesIcon from '@bitrix24/b24icons-vue/outline/DeveloperResourcesIcon'
const { data: provider } = useNuxtData<{ enabled: boolean }>('editor-provider')
const token = useState('editor-token', () => '')
</script>
<template>
  <B24Header
    :toggle="false"
    :b24ui="{
      container: 'sm:px-14!',
      right: 'justify-end-safe overflow-x-auto py-2'
    }"
  >
    <template #left>
      <NuxtLink
        to="/"
        class="focus-visible:outline-3 outline-primary/25 rounded-md p-1 -ms-1"
      >
        <strong class="whitespace-nowrap">Битрикс24 UI</strong>
      </NuxtLink>

      <TemplateMenu />
    </template>

    <template #right>
      <slot />
      <B24Popover v-if="provider?.enabled">
        <B24Button label="ИИ" aria-label="Настроить доступ к модели" size="sm" color="air-tertiary-no-accent" />
        <template #content>
          <B24FormField label="Код доступа к модели" class="p-3">
            <B24Input v-model="token" type="password" autocomplete="off" />
          </B24FormField>
        </template>
      </B24Popover>

      <B24Separator
        orientation="vertical"
        class="h-7"
      />

      <div
        role="group"
        class="flex items-center gap-0.5"
      >
        <B24ColorModeButton size="sm" />

        <B24Button
          aria-label="Исходный код на GitHub"
          :icon="DeveloperResourcesIcon"
          color="air-tertiary-no-accent"

          size="sm"
          to="https://github.com/bx-shef/b24-ui-template-editor"
          target="_blank"
        />
      </div>
    </template>
  </B24Header>
</template>
