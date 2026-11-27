<template>
  <div>
    <PageHeader :title="t('productsAdmin.title')" :subtitle="t('productsAdmin.subtitle')">
      <template #action>
        <button
          type="button"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="openNew"
        >
          <IconBase name="plus" :size="16" /> {{ t('productsAdmin.new') }}
        </button>
      </template>
    </PageHeader>

    <DataTable :columns="columns" :data="store.products" :page-size="10" />

    <ModalBase
      :model-value="modalOpen"
      :title="editing ? t('productsAdmin.editModalTitle') : t('productsAdmin.newModalTitle')"
      size="md"
      @update:model-value="modalOpen = $event"
    >
      <form class="space-y-4" @submit.prevent="onSubmit">
        <FormField name="name" :label="t('productsAdmin.name')" />
        <div class="grid grid-cols-2 gap-4">
          <FormField name="category" as="select" :label="t('productsAdmin.category')">
            <option v-for="c in CATEGORIES" :key="c.id" :value="c.id">{{ t(`categories.${c.nameKey}`) }}</option>
          </FormField>
          <FormField name="leadDays" :label="t('productsAdmin.leadDays')" type="number" />
        </div>
        <FormField name="basePrice" :label="t('productsAdmin.basePrice')" type="number" />
        <FormField name="description" as="textarea" :label="t('quote.message')" :rows="3" />
        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="modalOpen = false"
          >
            {{ t('common.cancel') }}
          </button>
          <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
            {{ t('common.save') }}
          </button>
        </div>
      </form>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { computed, h, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { useUiStore } from '@/stores/ui'
import { CATEGORIES, getCategory } from '@/data/stages'
import { formatCurrency } from '@/lib/format'
import type { CategoryId, Product } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import FormField from '@/components/ui/FormField.vue'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('productsAdmin.title')))
const store = usePrintStore()
const ui = useUiStore()

const modalOpen = ref(false)
const editing = ref<Product | null>(null)

const schema = toTypedSchema(
  yup.object({
    name: yup.string().required(t('productsAdmin.errors.name')),
    category: yup.string().required(),
    basePrice: yup.number().min(0, t('productsAdmin.errors.price')).required(t('productsAdmin.errors.price')),
    leadDays: yup.number().min(1).required(),
    description: yup.string(),
  })
)

const { handleSubmit, resetForm } = useForm({
  validationSchema: schema,
  initialValues: { name: '', category: 'cartao-visita', basePrice: 0, leadDays: 3, description: '' },
})

watch(modalOpen, (open) => {
  if (!open) return
  const e = editing.value
  resetForm({
    values: {
      name: e?.name ?? '',
      category: e?.category ?? 'cartao-visita',
      basePrice: e?.basePrice ?? 0,
      leadDays: e?.leadDays ?? 3,
      description: e?.description ?? '',
    },
  })
})

function openNew() {
  editing.value = null
  modalOpen.value = true
}

function openEdit(p: Product) {
  editing.value = p
  modalOpen.value = true
}

const onSubmit = handleSubmit((values) => {
  if (editing.value) {
    store.updateProduct(editing.value.id, {
      name: values.name,
      category: values.category as CategoryId,
      basePrice: Number(values.basePrice),
      leadDays: Number(values.leadDays),
      description: values.description ?? '',
    })
    ui.notifySuccess(t('productsAdmin.updated'))
  } else {
    store.addProduct({
      slug: values.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      name: values.name,
      category: values.category as CategoryId,
      description: values.description ?? '',
      imageSeed: `new-${Date.now()}`,
      basePrice: Number(values.basePrice),
      leadDays: Number(values.leadDays),
      rating: 5,
      reviews: 0,
      popular: false,
      optionGroups: [],
    })
    ui.notifySuccess(t('productsAdmin.created'))
  }
  modalOpen.value = false
})

const columns = computed<ColumnDef<Product, any>[]>(() => [
  {
    accessorKey: 'name',
    header: t('productsAdmin.name'),
    cell: ({ row }) => h('span', { class: 'font-medium text-heading' }, row.original.name),
  },
  {
    accessorKey: 'category',
    header: t('productsAdmin.category'),
    cell: ({ row }) => {
      const cat = getCategory(row.original.category)
      return h(Badge, { color: 'gray', icon: cat.icon }, () => t(`categories.${cat.nameKey}`))
    },
  },
  {
    accessorKey: 'basePrice',
    header: t('productsAdmin.basePrice'),
    cell: ({ row }) => h('span', { class: 'font-semibold text-heading' }, formatCurrency(row.original.basePrice, locale.value)),
  },
  {
    accessorKey: 'leadDays',
    header: t('productsAdmin.leadDays'),
    cell: ({ row }) => h('span', { class: 'text-muted' }, String(row.original.leadDays)),
  },
  {
    id: 'options',
    header: t('productsAdmin.options'),
    enableSorting: false,
    accessorFn: (p: Product) => p.optionGroups.length,
    cell: ({ row }) => h('span', { class: 'text-muted' }, String(row.original.optionGroups.length)),
  },
  {
    id: 'actions',
    header: '',
    enableSorting: false,
    cell: ({ row }) =>
      h('div', { class: 'flex items-center gap-1' }, [
        h(
          'button',
          {
            type: 'button',
            class: 'flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600',
            'aria-label': t('common.edit'),
            onClick: () => openEdit(row.original),
          },
          [h(IconBase, { name: 'edit', size: 15 })]
        ),
        h(
          'button',
          {
            type: 'button',
            class: 'flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500',
            'aria-label': t('common.delete'),
            onClick: () => {
              store.removeProduct(row.original.id)
              ui.notifySuccess(t('productsAdmin.deleted'))
            },
          },
          [h(IconBase, { name: 'trash', size: 15 })]
        ),
      ]),
  },
])
</script>
