<template>
  <div class="surface-card mb-5 flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center">
    <div class="relative flex-1">
      <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
        <IconBase name="search" :size="16" />
      </span>
      <input
        :value="query"
        :placeholder="placeholder ?? t('common.search')"
        class="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
        @input="emit('update:query', ($event.target as HTMLInputElement).value)"
      />
    </div>
    <div v-if="$slots.default" class="flex flex-wrap items-center gap-2">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'

defineProps<{
  query: string
  placeholder?: string
}>()

const emit = defineEmits<{ (e: 'update:query', value: string): void }>()

const { t } = useI18n()
</script>
