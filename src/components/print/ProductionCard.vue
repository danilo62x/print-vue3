<template>
  <div class="surface-card rounded-xl border p-3 shadow-theme-xs transition hover:shadow-theme-md">
    <button type="button" class="block w-full text-left" @click="emit('open', order)">
      <div class="flex items-start justify-between gap-2">
        <span class="text-xs font-semibold text-brand-600 dark:text-brand-400">{{ order.code }}</span>
        <IconBase v-if="order.art" name="file-image" :size="14" class="text-success-500" />
        <IconBase v-else name="image" :size="14" class="text-gray-400" />
      </div>
      <p class="mt-1 line-clamp-1 text-sm font-medium text-heading">{{ item?.name }}</p>
      <p class="mt-0.5 text-xs text-muted">{{ clientName(order.clientId) }}</p>

      <div class="mt-2.5 flex items-center justify-between text-xs">
        <span class="font-semibold text-heading">{{ formatCurrency(order.total, locale) }}</span>
        <span class="inline-flex items-center gap-1" :class="overdue ? 'text-error-500' : 'text-muted'">
          <IconBase name="calendar" :size="12" />
          {{ overdue ? t('orders.overdue') : t('orders.dueIn', { count: Math.max(0, remaining) }, Math.max(0, remaining)) }}
        </span>
      </div>
      <p class="mt-1 text-[11px] text-muted">{{ formatDate(order.deadline, locale) }}</p>
    </button>

    <button
      v-if="next"
      type="button"
      class="mt-3 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-themed text-xs font-medium text-body transition hover:border-brand-300 hover:text-brand-600"
      @click="emit('advance', order.id)"
    >
      {{ t('production.advanceTo', { stage: t(`stages.${next}`) }) }}
      <IconBase name="arrow-right" :size="13" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Order } from '@/data/types'
import { clientName } from '@/data/mock'
import { nextStage } from '@/data/stages'
import { formatCurrency, formatDate, daysUntil } from '@/lib/format'
import { isOverdue } from '@/data/query'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{ order: Order }>()

const emit = defineEmits<{
  (e: 'advance', id: number): void
  (e: 'open', order: Order): void
}>()

const { t, locale } = useI18n()
const item = computed(() => props.order.items[0])
const overdue = computed(() => isOverdue(props.order))
const next = computed(() => nextStage(props.order.stage))
const remaining = computed(() => daysUntil(props.order.deadline))
</script>
