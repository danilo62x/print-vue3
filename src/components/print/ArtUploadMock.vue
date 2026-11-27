<template>
  <div
    v-if="modelValue"
    class="flex items-center gap-3 rounded-xl border border-themed bg-card-bg p-4 surface-card"
  >
    <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-success-50 text-success-600 dark:bg-success-500/15">
      <IconBase :name="modelValue.kind === 'pdf' ? 'file-text' : 'file-image'" :size="20" />
    </span>
    <div class="min-w-0 flex-1">
      <p class="truncate text-sm font-medium text-heading">{{ modelValue.name }}</p>
      <p class="text-xs text-muted">{{ modelValue.sizeKb.toLocaleString() }} KB · {{ t('art.received') }}</p>
    </div>
    <button
      type="button"
      class="text-gray-400 transition hover:text-error-500"
      :aria-label="t('art.remove')"
      @click="emit('update:modelValue', null)"
    >
      <IconBase name="trash" :size="18" />
    </button>
  </div>

  <div
    v-else
    role="button"
    tabindex="0"
    class="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition"
    :class="dragging ? 'border-brand-400 bg-brand-50/60 dark:bg-brand-500/10' : 'border-themed hover:border-brand-300'"
    @dragover.prevent="dragging = true"
    @dragleave="dragging = false"
    @drop="onDrop"
    @click="inputRef?.click()"
    @keydown.enter="inputRef?.click()"
    @keydown.space.prevent="inputRef?.click()"
  >
    <span class="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
      <IconBase name="upload-cloud" :size="24" />
    </span>
    <p class="mt-4 text-sm font-medium text-heading">{{ t('art.dropTitle') }}</p>
    <p class="mt-1 text-xs text-muted">{{ t('art.dropHint') }}</p>
    <input
      ref="inputRef"
      type="file"
      accept="image/*,application/pdf"
      class="hidden"
      @change="onInput"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'

export interface MockArt {
  name: string
  sizeKb: number
  kind: 'image' | 'pdf'
}

defineProps<{ modelValue?: MockArt | null }>()
const emit = defineEmits<{ (e: 'update:modelValue', art: MockArt | null): void }>()

const { t } = useI18n()
const inputRef = ref<HTMLInputElement | null>(null)
const dragging = ref(false)

function accept(file: File) {
  const kind: MockArt['kind'] =
    file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image'
  emit('update:modelValue', { name: file.name, sizeKb: Math.max(1, Math.round(file.size / 1024)), kind })
}

function onDrop(e: DragEvent) {
  e.preventDefault()
  dragging.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file) accept(file)
}

function onInput(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) accept(file)
}
</script>
