<template>
  <div class="space-y-5">
    <div v-for="group in product.optionGroups" :key="group.type">
      <div class="mb-2 flex items-center gap-2">
        <IconBase :name="TYPE_ICON[group.type]" :size="15" class="text-muted" />
        <span class="text-sm font-medium text-heading">{{ t(`optionTypes.${group.labelKey}`) }}</span>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="opt in group.options"
          :key="opt.value"
          type="button"
          class="focus-ring rounded-lg border px-3.5 py-2 text-sm font-medium transition"
          :class="
            opt.value === (selected[group.type] ?? group.defaultValue)
              ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
              : 'border-themed text-body hover:border-brand-300'
          "
          @click="emit('change', group.type, opt.value)"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { OptionType, Product } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

const TYPE_ICON: Record<OptionType, string> = {
  tamanho: 'ruler',
  papel: 'layers',
  acabamento: 'scissors',
  quantidade: 'package',
}

defineProps<{
  product: Product
  selected: Partial<Record<OptionType, string>>
}>()

const emit = defineEmits<{ (e: 'change', type: OptionType, value: string): void }>()

const { t } = useI18n()
</script>
