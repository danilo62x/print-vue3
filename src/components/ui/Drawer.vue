<template>
  <Teleport to="body">
    <Transition name="drawer">
      <div v-if="open" class="fixed inset-0 z-[80] flex justify-end">
        <div class="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" @click="emit('close')" />
        <div
          class="surface-card relative flex h-full w-full flex-col border-l shadow-theme-xl"
          :class="WIDTH_MAP[width]"
        >
          <header class="flex items-start justify-between gap-3 border-b border-themed px-5 py-4">
            <div>
              <h3 v-if="title" class="text-base font-semibold text-heading">{{ title }}</h3>
              <p v-if="subtitle" class="mt-0.5 text-xs text-muted">{{ subtitle }}</p>
            </div>
            <button
              type="button"
              aria-label="Fechar"
              class="text-gray-400 transition hover:text-gray-600 dark:hover:text-gray-200"
              @click="emit('close')"
            >
              <IconBase name="x" :size="20" />
            </button>
          </header>
          <div class="flex-1 overflow-y-auto px-5 py-5">
            <slot />
          </div>
          <footer v-if="$slots.footer" class="border-t border-themed px-5 py-4">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { watch, onUnmounted } from 'vue'
import IconBase from './IconBase.vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    title?: string
    subtitle?: string
    width?: 'sm' | 'md' | 'lg'
  }>(),
  { width: 'md' }
)

const emit = defineEmits<{ (e: 'close'): void }>()

const WIDTH_MAP = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-xl' } as const

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) emit('close')
}

watch(
  () => props.open,
  (open) => {
    document.body.style.overflow = open ? 'hidden' : ''
    if (open) document.addEventListener('keydown', onKey)
    else document.removeEventListener('keydown', onKey)
  }
)

onUnmounted(() => {
  document.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
</script>

<style scoped>
.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.2s ease;
}
.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}
.drawer-enter-active > div:last-child,
.drawer-leave-active > div:last-child {
  transition: transform 0.25s ease;
}
.drawer-enter-from > div:last-child,
.drawer-leave-to > div:last-child {
  transform: translateX(100%);
}
</style>
