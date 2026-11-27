<template>
  <div>
    <PageHeader :title="t('orders.title')" :subtitle="t('orders.subtitle')" />

    <FilterBar :query="query" @update:query="query = $event">
      <select :value="stage" :class="selectCls" :aria-label="t('orders.filterStage')" @change="stage = ($event.target as HTMLSelectElement).value as ProductionStage | ''">
        <option value="">{{ t('orders.filterStage') }}: {{ t('common.all') }}</option>
        <option v-for="s in PRODUCTION_STAGES" :key="s.id" :value="s.id">{{ t(`stages.${s.nameKey}`) }}</option>
      </select>
      <select :value="category" :class="selectCls" :aria-label="t('orders.filterCategory')" @change="category = ($event.target as HTMLSelectElement).value as CategoryId | ''">
        <option value="">{{ t('orders.filterCategory') }}: {{ t('common.all') }}</option>
        <option v-for="c in CATEGORIES" :key="c.id" :value="c.id">{{ t(`categories.${c.nameKey}`) }}</option>
      </select>
      <select :value="days" :class="selectCls" :aria-label="t('orders.filterPeriod')" @change="days = ($event.target as HTMLSelectElement).value">
        <option value="">{{ t('orders.periodAll') }}</option>
        <option value="30">{{ t('orders.period30') }}</option>
        <option value="90">{{ t('orders.period90') }}</option>
      </select>
    </FilterBar>

    <DataTable :columns="columns" :data="filtered" :searchable="false" :page-size="10" />

    <OrderDrawer :order="active" @close="active = null" />
  </div>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { filterOrders } from '@/data/query'
import { CATEGORIES, PRODUCTION_STAGES } from '@/data/stages'
import { clientName } from '@/data/mock'
import { formatCurrency, formatDate } from '@/lib/format'
import type { CategoryId, Order, ProductionStage } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import FilterBar from '@/components/print/FilterBar.vue'
import StatusPill from '@/components/print/StatusPill.vue'
import OrderDrawer from '@/components/print/OrderDrawer.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('orders.title')))
const store = usePrintStore()

const query = ref('')
const stage = ref<ProductionStage | ''>('')
const category = ref<CategoryId | ''>('')
const days = ref('')
const active = ref<Order | null>(null)

const selectCls = 'focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body'

const filtered = computed(() =>
  filterOrders(store.orders, {
    query: query.value,
    stage: stage.value,
    category: category.value,
    days: days.value ? Number(days.value) : null,
  })
)

const columns = computed<ColumnDef<Order, any>[]>(() => [
  {
    accessorKey: 'code',
    header: t('orders.code'),
    cell: ({ row }) => h('span', { class: 'font-medium text-brand-600 dark:text-brand-400' }, row.original.code),
  },
  {
    id: 'client',
    header: t('orders.client'),
    accessorFn: (o: Order) => clientName(o.clientId),
  },
  {
    id: 'product',
    header: t('orders.product'),
    accessorFn: (o: Order) => o.items[0]?.name ?? '',
    cell: ({ row }) => h('span', { class: 'line-clamp-1 text-body' }, row.original.items[0]?.name),
  },
  {
    accessorKey: 'stage',
    header: t('orders.stage'),
    cell: ({ row }) => h(StatusPill, { stage: row.original.stage, size: 'sm' }),
  },
  {
    accessorKey: 'deadline',
    header: t('orders.deadline'),
    cell: ({ row }) => h('span', { class: 'text-muted' }, formatDate(row.original.deadline, locale.value)),
  },
  {
    accessorKey: 'total',
    header: t('orders.total'),
    cell: ({ row }) => h('span', { class: 'font-semibold text-heading' }, formatCurrency(row.original.total, locale.value)),
  },
  {
    id: 'actions',
    header: '',
    enableSorting: false,
    cell: ({ row }) =>
      h(
        'button',
        {
          type: 'button',
          class:
            'inline-flex items-center gap-1 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:border-brand-300 hover:text-brand-600',
          onClick: () => (active.value = row.original),
        },
        [h(IconBase, { name: 'eye', size: 14 }), ' ' + t('orders.view')]
      ),
  },
])
</script>
