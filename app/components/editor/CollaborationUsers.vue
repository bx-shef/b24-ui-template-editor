<script setup lang="ts">
import type { CollaborationUser } from '~/composables/useEditorCollaboration'

defineProps<{
  users: CollaborationUser[]
}>()
</script>

<template>
  <template v-if="users.length > 0">
    <B24AvatarGroup>
      <template
        v-for="user in users"
        :key="user.name"
      >
        <B24Tooltip :text="user.name">
          <B24Avatar
            :alt="user.name"
            size="sm"
            :style="{
              color: user.color
            }"
          />
        </B24Tooltip>
      </template>
    </B24AvatarGroup>

    <B24Separator
      orientation="vertical"
      class="h-7"
    />
  </template>
</template>
