<template>
  <div class="rounded-2xl border border-themed bg-brand-50/60 p-5 dark:bg-brand-500/10">
    <div class="flex items-center justify-between">
      <span class="text-sm text-muted">{{ t('product.estimatedTotal') }}</span>
      <span class="inline-flex items-center gap-1 text-xs text-muted">
        <IconBase name="clock" :size="13" />
        {{ t('product.leadDays', { count: product.leadDays }, product.leadDays) }}
      </span>
    </div>
    <p class="mt-1 text-3xl font-bold text-brand-600 dark:text-brand-400">
      {{ formatCurrency(total, locale) }}
    </p>
    <p class="mt-1 text-xs text-muted">
      {{ t('product.unitPrice', { qty: qty.toLocaleString(locale), price: formatCurrency(unit, locale) }) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { OptionType, Product } from '@/data/types'
import { computePrice, selectedQty } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{
  product: Product
  selected: Partial<Record<OptionType, string>>
}>()

const { t, locale } = useI18n()
const total = computed(() => computePrice(props.product, props.selected))
const qty = computed(() => selectedQty(props.product, props.selected))
const unit = computed(() => (qty.value > 0 ? total.value / qty.value : total.value))
</script>
