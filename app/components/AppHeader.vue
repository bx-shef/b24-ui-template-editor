<script setup lang="ts">
const { data: provider } = useNuxtData<{ enabled: boolean, requiresToken?: boolean }>('editor-provider')
const token = useState('editor-token', () => '')
</script>
<template>
  <B24Header
    role="region"
    aria-label="Панель редактора"
    :toggle="false"
    :b24ui="{
      root: 'max-sm:h-auto',
      container: 'max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-2 max-sm:gap-y-0 max-sm:py-1 sm:px-14!',
      left: 'min-w-0',
      center: 'flex min-w-0 items-center gap-2 max-sm:order-last max-sm:col-span-2 max-sm:flex-wrap max-sm:empty:hidden sm:ms-auto',
      right: 'lg:flex-none'
    }"
  >
    <template #left>
      <NuxtLink
        to="/"
        class="focus-visible:outline-3 outline-primary/25 rounded-md p-1 -ms-1"
      >
        <strong class="whitespace-nowrap"><span class="sm:hidden">Б24 UI</span><span class="hidden sm:inline">Битрикс24 UI</span></strong>
      </NuxtLink>

      <TemplateMenu />
    </template>

    <slot />

    <template #right>
      <B24Popover v-if="provider?.enabled && provider.requiresToken !== false">
        <B24Button label="ИИ" aria-label="Настроить доступ к модели" size="sm" color="air-tertiary-no-accent" />
        <template #content>
          <B24FormField label="Код доступа к модели" class="p-3">
            <B24Input v-model="token" type="password" autocomplete="off" />
          </B24FormField>
        </template>
      </B24Popover>

      <B24Separator
        orientation="vertical"
        class="hidden h-7 sm:block"
      />

      <div
        role="group"
        class="flex items-center gap-0.5"
      >
        <B24ColorModeButton size="sm" />

        <B24Button
          aria-label="Исходный код на GitHub"
          icon="i-bx24-social-github"
          color="air-tertiary-no-accent"

          size="sm"
          to="https://github.com/bx-shef/b24-ui-template-editor"
          target="_blank"
        />
      </div>
    </template>
  </B24Header>
</template>
