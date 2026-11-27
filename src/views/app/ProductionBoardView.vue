<template>
  <div>
    <PageHeader :title="t('production.title')" :subtitle="t('production.subtitle')" />

    <div class="flex gap-4 overflow-x-auto pb-4">
      <div
        v-for="stage in PRODUCTION_STAGES"
        :key="stage.id"
        class="flex w-72 shrink-0 flex-col rounded-2xl border border-themed bg-card-bg p-3 surface-card"
      >
        <div class="mb-3 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span
              class="flex h-7 w-7 items-center justify-center rounded-lg text-white"
              :style="{ backgroundColor: stage.color }"
            >
              <IconBase :name="stage.icon" :size="15" />
            </span>
            <span class="text-sm font-semibold text-heading">{{ t(`stages.${stage.nameKey}`) }}</span>
          </div>
          <span class="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">
            {{ (grouped[stage.id] ?? []).length }}
          </span>
        </div>

        <div class="flex flex-1 flex-col gap-2.5 overflow-y-auto no-scrollbar" style="min-height: 100px">
          <ProductionCard
            v-for="order in grouped[stage.id] ?? []"
            :key="order.id"
            :order="order"
            @advance="handleAdvance"
            @open="active = $event"
          />
          <div
            v-if="(grouped[stage.id] ?? []).length === 0"
            class="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-8 text-center text-xs text-muted"
          >
            {{ t('production.emptyColumn') }}
          </div>
        </div>
      </div>
    </div>

    <OrderDrawer :order="active" @close="active = null" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { useUiStore } from '@/stores/ui'
import { PRODUCTION_STAGES, nextStage } from '@/data/stages'
import { ordersByStage } from '@/data/query'
import type { Order } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import ProductionCard from '@/components/print/ProductionCard.vue'
import OrderDrawer from '@/components/print/OrderDrawer.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('production.title')))
const store = usePrintStore()
const ui = useUiStore()
const active = ref<Order | null>(null)

const grouped = computed(() => ordersByStage(store.orders))

function handleAdvance(id: number) {
  const order = store.orders.find((o) => o.id === id)
  const next = order ? nextStage(order.stage) : null
  store.advanceProductionStatus(id)
  if (next) ui.notifySuccess(t('production.advancedTo', { stage: t(`stages.${next}`) }))
}
</script>
