<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full font-medium"
    :class="size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'"
    :style="{ backgroundColor: `${color}1f`, color }"
  >
    <span class="h-1.5 w-1.5 rounded-full" :style="{ backgroundColor: color }" />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { getStage, getQuoteStatus } from '@/data/stages'
import type { ProductionStage, QuoteStatus } from '@/data/types'

const props = withDefaults(
  defineProps<{
    stage?: ProductionStage
    status?: QuoteStatus
    size?: 'sm' | 'md'
  }>(),
  { size: 'md' }
)

const { t } = useI18n()

const color = computed(() =>
  props.stage ? getStage(props.stage).color : props.status ? getQuoteStatus(props.status).color : '#465fff'
)

const label = computed(() => {
  if (props.stage) return t(`stages.${getStage(props.stage).nameKey}`)
  if (props.status) return t(`quoteStatus.${getQuoteStatus(props.status).nameKey}`)
  return ''
})
</script>
