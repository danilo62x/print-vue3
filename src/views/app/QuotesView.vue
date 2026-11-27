<template>
  <div>
    <PageHeader :title="t('quotes.title')" :subtitle="t('quotes.subtitle')" />

    <FilterBar :query="query" @update:query="query = $event">
      <select :value="status" :class="selectCls" :aria-label="t('quotes.filterStatus')" @change="status = ($event.target as HTMLSelectElement).value as QuoteStatus | ''">
        <option value="">{{ t('quotes.filterStatus') }}: {{ t('common.all') }}</option>
        <option v-for="s in QUOTE_STATUSES" :key="s.id" :value="s.id">{{ t(`quoteStatus.${s.nameKey}`) }}</option>
      </select>
    </FilterBar>

    <DataTable :columns="columns" :data="filtered" :searchable="false" :page-size="10" />
  </div>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { useUiStore } from '@/stores/ui'
import { filterQuotes } from '@/data/query'
import { QUOTE_STATUSES } from '@/data/stages'
import { clientName, productById } from '@/data/mock'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Quote, QuoteStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import FilterBar from '@/components/print/FilterBar.vue'
import StatusPill from '@/components/print/StatusPill.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('quotes.title')))
const store = usePrintStore()
const ui = useUiStore()

const query = ref('')
const status = ref<QuoteStatus | ''>('')

const selectCls = 'focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body'

const filtered = computed(() => filterQuotes(store.quotes, { query: query.value, status: status.value }))

function handleConvert(id: number) {
  const order = store.convertQuoteToOrder(id)
  if (order) ui.notifySuccess(t('quotes.converted', { code: order.code }))
}

const columns = computed<ColumnDef<Quote, any>[]>(() => [
  {
    accessorKey: 'code',
    header: t('quotes.code'),
    cell: ({ row }) => h('span', { class: 'font-medium text-brand-600 dark:text-brand-400' }, row.original.code),
  },
  { id: 'client', header: t('quotes.client'), accessorFn: (q: Quote) => clientName(q.clientId) },
  {
    id: 'product',
    header: t('quotes.product'),
    accessorFn: (q: Quote) => productById(q.productId)?.name ?? '',
    cell: ({ row }) => h('span', { class: 'line-clamp-1 text-body' }, productById(row.original.productId)?.name),
  },
  {
    accessorKey: 'qty',
    header: t('quotes.qty'),
    cell: ({ row }) => h('span', { class: 'text-muted' }, row.original.qty.toLocaleString(locale.value)),
  },
  {
    accessorKey: 'estimate',
    header: t('quotes.estimate'),
    cell: ({ row }) => h('span', { class: 'font-semibold text-heading' }, formatCurrency(row.original.estimate, locale.value)),
  },
  {
    accessorKey: 'status',
    header: t('quotes.status'),
    cell: ({ row }) => h(StatusPill, { status: row.original.status, size: 'sm' }),
  },
  {
    accessorKey: 'createdAt',
    header: t('quotes.created'),
    cell: ({ row }) => h('span', { class: 'text-muted' }, formatDate(row.original.createdAt, locale.value)),
  },
  {
    id: 'actions',
    header: '',
    enableSorting: false,
    cell: ({ row }) => {
      const q = row.original
      if (q.orderId) {
        return h('span', { class: 'text-xs text-muted' }, t('quotes.alreadyOrder'))
      }
      return h(
        'button',
        {
          type: 'button',
          class:
            'inline-flex items-center gap-1 rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-600',
          onClick: () => handleConvert(q.id),
        },
        [h(IconBase, { name: 'arrow-right', size: 14 }), ' ' + t('quotes.convert')]
      )
    },
  },
])
</script>
