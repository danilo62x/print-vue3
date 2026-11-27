<template>
  <div>
    <PageHeader :title="t('clients.title')" :subtitle="t('clients.subtitle')" />

    <DataTable :columns="columns" :data="store.clients" :page-size="10" />

    <ModalBase
      :model-value="!!active"
      :title="active?.name"
      :subtitle="active?.email"
      size="lg"
      @update:model-value="!$event && (active = null)"
    >
      <div v-if="active" class="space-y-5">
        <div class="flex flex-wrap items-center gap-4">
          <Avatar :src="active.avatar" :name="active.name" size="lg" />
          <div class="flex-1">
            <div class="flex flex-wrap gap-2">
              <Badge :color="active.type === 'empresa' ? 'brand' : 'gray'">
                {{ active.type === 'empresa' ? t('clients.typeCompany') : t('clients.typePerson') }}
              </Badge>
              <Badge color="gray" icon="map-pin">{{ active.city }}</Badge>
            </div>
            <p class="mt-2 text-sm text-muted">{{ active.phone }} · {{ active.company }}</p>
          </div>
          <div class="rounded-xl border border-themed px-4 py-2 text-right">
            <p class="text-xs text-muted">{{ t('clients.totalSpent') }}</p>
            <p class="text-lg font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(totalSpent, locale) }}</p>
          </div>
        </div>

        <div>
          <p class="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('clients.clientOrders') }}</p>
          <p
            v-if="clientOrders.length === 0"
            class="rounded-xl border border-dashed border-themed py-6 text-center text-sm text-muted"
          >
            {{ t('clients.noOrders') }}
          </p>
          <ul v-else class="space-y-2">
            <li v-for="o in clientOrders" :key="o.id" class="flex items-center justify-between rounded-xl border border-themed p-3">
              <div>
                <p class="text-sm font-medium text-heading">{{ o.code }}</p>
                <p class="text-xs text-muted">{{ o.items[0]?.name }} · {{ formatDate(o.createdAt, locale) }}</p>
              </div>
              <div class="flex items-center gap-3">
                <StatusPill :stage="o.stage" size="sm" />
                <span class="text-sm font-semibold text-heading">{{ formatCurrency(o.total, locale) }}</span>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { ordersForClient } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Client } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import StatusPill from '@/components/print/StatusPill.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('clients.title')))
const store = usePrintStore()
const active = ref<Client | null>(null)

const clientOrders = computed(() => (active.value ? ordersForClient(store.orders, active.value.id) : []))
const totalSpent = computed(() => clientOrders.value.reduce((s, o) => s + o.total, 0))

const orderCount = computed(() => {
  const map: Record<number, number> = {}
  for (const o of store.orders) map[o.clientId] = (map[o.clientId] ?? 0) + 1
  return map
})

const columns = computed<ColumnDef<Client, any>[]>(() => [
  {
    accessorKey: 'name',
    header: t('clients.name'),
    cell: ({ row }) =>
      h('div', { class: 'flex items-center gap-3' }, [
        h(Avatar, { src: row.original.avatar, name: row.original.name, size: 'sm' }),
        h('span', { class: 'font-medium text-heading' }, row.original.name),
      ]),
  },
  {
    id: 'contact',
    header: t('clients.contact'),
    accessorFn: (c: Client) => c.email,
    cell: ({ row }) =>
      h('div', {}, [
        h('p', { class: 'text-body' }, row.original.email),
        h('p', { class: 'text-xs text-muted' }, row.original.phone),
      ]),
  },
  {
    accessorKey: 'type',
    header: t('clients.type'),
    cell: ({ row }) =>
      h(Badge, { color: row.original.type === 'empresa' ? 'brand' : 'gray' }, () =>
        row.original.type === 'empresa' ? t('clients.typeCompany') : t('clients.typePerson')
      ),
  },
  {
    accessorKey: 'city',
    header: t('clients.city'),
    cell: ({ row }) => h('span', { class: 'text-muted' }, row.original.city),
  },
  {
    id: 'orders',
    header: t('clients.orders'),
    accessorFn: (c: Client) => orderCount.value[c.id] ?? 0,
    cell: ({ row }) => h('span', { class: 'text-muted' }, String(orderCount.value[row.original.id] ?? 0)),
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
        [h(IconBase, { name: 'eye', size: 14 }), ' ' + t('clients.view')]
      ),
  },
])
</script>
