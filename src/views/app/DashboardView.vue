<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.welcome', { name: user?.name ?? '' })" />

    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatsCard :title="t('dashboard.kpis.orders')" :value="m.totalOrders" icon="package" accent="brand" trend="up" trend-value="9%" />
      <StatsCard :title="t('dashboard.kpis.revenue')" :value="formatCurrency(m.revenue, locale)" icon="dollar" accent="success" trend="up" trend-value="14%" />
      <StatsCard :title="t('dashboard.kpis.inProduction')" :value="m.inProduction" icon="printer" accent="warning" />
      <StatsCard :title="t('dashboard.kpis.leadTime')" :value="t('dashboard.leadDays', { count: m.avgLeadDays })" icon="clock" accent="info" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.ordersChartTitle') }}</h3>
        <div class="mt-4">
          <ApexChart
            type="area"
            :height="320"
            :series="[
              { name: t('dashboard.ordersLegend'), data: series.orders },
              { name: t('dashboard.revenueLegend'), data: series.revenue },
            ]"
            :options="ordersOptions"
          />
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.categoryChartTitle') }}</h3>
        <div class="mt-4">
          <ApexChart type="donut" :height="320" :series="donutSeries" :options="donutOptions" />
        </div>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentOrders') }}</h3>
          <RouterLink to="/app/pedidos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</RouterLink>
        </div>
        <div class="mt-4 overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-themed text-muted">
                <th class="pb-2 pr-4 font-medium">{{ t('orders.code') }}</th>
                <th class="pb-2 pr-4 font-medium">{{ t('orders.client') }}</th>
                <th class="pb-2 pr-4 font-medium">{{ t('orders.stage') }}</th>
                <th class="pb-2 text-right font-medium">{{ t('orders.total') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="o in recentOrders" :key="o.id" class="border-b border-themed last:border-0">
                <td class="py-3 pr-4 font-medium text-brand-600 dark:text-brand-400">{{ o.code }}</td>
                <td class="py-3 pr-4 text-muted">{{ clientName(o.clientId) }}</td>
                <td class="py-3 pr-4"><StatusPill :stage="o.stage" size="sm" /></td>
                <td class="py-3 text-right font-semibold text-heading">{{ formatCurrency(o.total, locale) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.bestSellersTitle') }}</h3>
        <ul class="mt-4 space-y-4">
          <li v-for="(b, i) in BEST_SELLERS" :key="b.productId" class="flex items-center gap-3">
            <span class="text-sm font-bold text-muted">{{ i + 1 }}</span>
            <div class="flex-1">
              <p class="line-clamp-1 text-sm font-medium text-heading">{{ productById(b.productId)?.name }}</p>
              <p class="text-xs text-muted">{{ t('dashboard.soldCount', { count: b.sold }) }}</p>
            </div>
            <span class="text-sm font-semibold text-brand-600 dark:text-brand-400">{{ formatCompact(b.revenue, locale) }}</span>
          </li>
        </ul>
      </div>
    </div>

    <div class="mt-5 surface-card rounded-2xl border p-5">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.inProductionTitle') }}</h3>
        <RouterLink to="/app/producao" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('dashboard.viewBoard') }}</RouterLink>
      </div>
      <p v-if="inProduction.length === 0" class="mt-6 text-center text-sm text-muted">{{ t('dashboard.noInProduction') }}</p>
      <div v-else class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="o in inProduction" :key="o.id" class="rounded-xl border border-themed p-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-brand-600 dark:text-brand-400">{{ o.code }}</span>
            <StatusPill :stage="o.stage" size="sm" />
          </div>
          <p class="mt-1.5 line-clamp-1 text-sm font-medium text-heading">{{ o.items[0]?.name }}</p>
          <div class="mt-1 flex items-center justify-between text-xs text-muted">
            <span>{{ clientName(o.clientId) }}</span>
            <span class="inline-flex items-center gap-1">
              <IconBase name="calendar" :size="12" /> {{ formatDate(o.deadline, locale) }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { usePrintStore } from '@/stores/print'
import { computeMetrics, ordersByCategory, ordersSeries } from '@/data/query'
import { CATEGORIES, ACTIVE_STAGES } from '@/data/stages'
import { BEST_SELLERS, productById, clientName } from '@/data/mock'
import { formatCurrency, formatCompact, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import StatsCard from '@/components/ui/StatsCard.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import StatusPill from '@/components/print/StatusPill.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('dashboard.title')))
const auth = useAuthStore()
const store = usePrintStore()

const user = computed(() => auth.user)
const m = computed(() => computeMetrics(store.orders))
const series = ordersSeries()
const catCounts = computed(() => ordersByCategory(store.orders))

const recentOrders = computed(() =>
  [...store.orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6)
)
const inProduction = computed(() => store.orders.filter((o) => ACTIVE_STAGES.includes(o.stage)).slice(0, 6))

const ordersOptions: ApexOptions = {
  chart: { stacked: false },
  xaxis: { categories: series.categories },
  yaxis: [
    { labels: { formatter: (v: number) => String(Math.round(v)) } },
    { opposite: true, labels: { formatter: (v: number) => formatCompact(v, locale.value) } },
  ],
  fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
  legend: { show: true, position: 'top' },
  colors: ['#465fff', '#12b76a'],
}

const donutCats = computed(() => CATEGORIES.filter((c) => (catCounts.value[c.id] ?? 0) > 0))
const donutSeries = computed(() => donutCats.value.map((c) => catCounts.value[c.id] ?? 0))
const donutOptions = computed<ApexOptions>(() => ({
  chart: { type: 'donut' },
  labels: donutCats.value.map((c) => t(`categories.${c.nameKey}`)),
  colors: donutCats.value.map((c) => c.color),
  legend: { position: 'bottom' },
  plotOptions: { pie: { donut: { size: '65%' } } },
  dataLabels: { enabled: true, formatter: (v: number) => `${Math.round(v)}%` },
}))
</script>
