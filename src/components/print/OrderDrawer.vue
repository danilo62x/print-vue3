<template>
  <Drawer :open="!!order" :title="live?.code" :subtitle="client?.name" width="lg" @close="emit('close')">
    <div v-if="live" class="space-y-6">
      <div class="flex items-center justify-between">
        <StatusPill :stage="live.stage" />
        <span class="text-sm text-muted">
          {{ t('orders.placedOn', { date: formatDate(live.createdAt, locale) }) }}
        </span>
      </div>

      <div class="rounded-xl border border-themed p-4">
        <p class="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('orders.progress') }}</p>
        <ProductionTimeline :current="live.stage" orientation="vertical" />
      </div>

      <div>
        <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('orders.items') }}</p>
        <ul class="space-y-3">
          <li v-for="(it, idx) in live.items" :key="idx" class="rounded-xl border border-themed p-4">
            <div class="flex items-start justify-between gap-3">
              <p class="text-sm font-medium text-heading">{{ it.name }}</p>
              <p class="text-sm font-semibold text-heading">{{ formatCurrency(it.unitPrice * it.qty, locale) }}</p>
            </div>
            <div class="mt-2 flex flex-wrap gap-1.5">
              <span
                v-for="type in SPEC_ORDER.filter((tp) => it.specs[tp])"
                :key="type"
                class="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-body dark:bg-gray-800"
              >
                {{ t(`optionTypes.${type}`) }}: {{ it.specs[type] }}
              </span>
              <span class="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-body dark:bg-gray-800">
                {{ t('orders.qty') }}: {{ it.qty.toLocaleString(locale) }}
              </span>
            </div>
          </li>
        </ul>
      </div>

      <div>
        <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('orders.art') }}</p>
        <ArtUploadMock
          :model-value="live.art ? { name: live.art.name, sizeKb: live.art.sizeKb, kind: live.art.kind } : null"
          @update:model-value="onArt"
        />
      </div>

      <div
        v-if="live.notes"
        class="rounded-xl border border-warning-200 bg-warning-50 p-4 text-sm text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/10 dark:text-warning-500"
      >
        <p class="font-medium">{{ t('orders.notes') }}</p>
        <p class="mt-1">{{ live.notes }}</p>
      </div>

      <div class="flex items-center justify-between border-t border-themed pt-4">
        <span class="text-sm text-muted">{{ t('orders.total') }}</span>
        <span class="text-xl font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(live.total, locale) }}</span>
      </div>
    </div>

    <template v-if="live && next" #footer>
      <button
        type="button"
        class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="advance"
      >
        <IconBase name="arrow-right" :size="16" />
        {{ t('production.advanceTo', { stage: t(`stages.${next}`) }) }}
      </button>
    </template>
  </Drawer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Order, OptionType } from '@/data/types'
import { clientById } from '@/data/mock'
import { nextStage } from '@/data/stages'
import { usePrintStore } from '@/stores/print'
import { useUiStore } from '@/stores/ui'
import { formatCurrency, formatDate } from '@/lib/format'
import Drawer from '@/components/ui/Drawer.vue'
import ProductionTimeline from './ProductionTimeline.vue'
import StatusPill from './StatusPill.vue'
import ArtUploadMock, { type MockArt } from './ArtUploadMock.vue'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{ order: Order | null }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const SPEC_ORDER: OptionType[] = ['tamanho', 'papel', 'acabamento', 'quantidade']

const { t, locale } = useI18n()
const store = usePrintStore()
const ui = useUiStore()

// Always read the live order from the store so stage advances re-render.
const live = computed(() =>
  props.order ? store.orders.find((o) => o.id === props.order!.id) ?? props.order : null
)
const client = computed(() => (live.value ? clientById(live.value.clientId) : undefined))
const next = computed(() => (live.value ? nextStage(live.value.stage) : null))

function advance() {
  if (!live.value || !next.value) return
  store.advanceProductionStatus(live.value.id)
  ui.notifySuccess(t('production.advancedTo', { stage: t(`stages.${next.value}`) }))
}

function onArt(art: MockArt | null) {
  if (art && live.value) {
    store.attachArt(live.value.id, art.name, art.kind, art.sizeKb)
    ui.notifySuccess(t('art.attached'))
  }
}
</script>
