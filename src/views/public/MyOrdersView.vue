<template>
  <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
    <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-heading">{{ t('myOrders.title') }}</h1>
        <p class="mt-1 text-sm text-muted">{{ t('myOrders.subtitle') }}</p>
      </div>
      <div>
        <label class="mb-1 block text-xs text-muted">{{ t('myOrders.selectClient') }}</label>
        <select
          :value="clientId"
          class="focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
          @change="clientId = Number(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="c in store.clients" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </div>
    </div>

    <EmptyState
      v-if="myOrders.length === 0"
      icon="package"
      :title="t('myOrders.empty')"
      :description="t('myOrders.emptyDesc')"
    >
      <template #action>
        <RouterLink to="/produtos" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
          {{ t('quote.browseProducts') }}
        </RouterLink>
      </template>
    </EmptyState>

    <div v-else class="space-y-5">
      <div v-for="order in myOrders" :key="order.id" class="surface-card rounded-2xl border p-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <span
              class="flex h-11 w-11 items-center justify-center rounded-xl text-white"
              :style="{ backgroundColor: getCategory(order.items[0].category).color }"
            >
              <IconBase :name="getCategory(order.items[0].category).icon" :size="20" />
            </span>
            <div>
              <p class="text-sm font-semibold text-heading">{{ t('myOrders.orderCode', { code: order.code }) }}</p>
              <p class="text-xs text-muted">{{ order.items[0].name }}</p>
            </div>
          </div>
          <div class="text-right">
            <StatusPill :stage="order.stage" />
            <p class="mt-1 text-sm font-bold text-heading">{{ formatCurrency(order.total, locale) }}</p>
          </div>
        </div>

        <div class="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted">
          <span>{{ t('myOrders.placedOn', { date: formatDate(order.createdAt, locale) }) }}</span>
          <span>{{ t('myOrders.deliveryBy', { date: formatDate(order.deadline, locale) }) }}</span>
        </div>

        <div class="mt-5 border-t border-themed pt-5">
          <p class="mb-4 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('myOrders.trackTitle') }}</p>
          <ProductionTimeline :current="order.stage" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { ordersForClient } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import { getCategory } from '@/data/stages'
import ProductionTimeline from '@/components/print/ProductionTimeline.vue'
import StatusPill from '@/components/print/StatusPill.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('myOrders.title')))
const store = usePrintStore()

const clientId = ref(store.clients[0]?.id ?? 1)
const myOrders = computed(() => ordersForClient(store.orders, clientId.value))
</script>
