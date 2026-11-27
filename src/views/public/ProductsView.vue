<template>
  <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-heading">{{ t('products.title') }}</h1>
      <p class="mt-1 text-sm text-muted">{{ t('products.subtitle') }}</p>
    </div>

    <FilterBar :query="query" @update:query="onQuery">
      <select
        :value="category"
        class="focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
        :aria-label="t('products.filtersCategory')"
        @change="onCategory(($event.target as HTMLSelectElement).value)"
      >
        <option value="">{{ t('products.filtersCategory') }}: {{ t('common.all') }}</option>
        <option v-for="c in CATEGORIES" :key="c.id" :value="c.id">{{ t(`categories.${c.nameKey}`) }}</option>
      </select>
      <select
        :value="lead"
        class="focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
        :aria-label="t('products.filtersLead')"
        @change="onLead(($event.target as HTMLSelectElement).value)"
      >
        <option value="">{{ t('products.leadAny') }}</option>
        <option value="2">{{ t('products.leadFast') }}</option>
        <option value="4">{{ t('products.leadMedium') }}</option>
      </select>
      <select
        :value="sort"
        class="focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
        :aria-label="t('products.filtersSort')"
        @change="sort = ($event.target as HTMLSelectElement).value as ProductFilters['sort']"
      >
        <option value="popular">{{ t('products.sortPopular') }}</option>
        <option value="price-asc">{{ t('products.sortPriceAsc') }}</option>
        <option value="price-desc">{{ t('products.sortPriceDesc') }}</option>
        <option value="rating">{{ t('products.sortRating') }}</option>
      </select>
    </FilterBar>

    <p class="mb-4 text-sm text-muted">{{ t('products.resultsCount', { count: filtered.length }, filtered.length) }}</p>

    <EmptyState
      v-if="paged.items.length === 0"
      icon="printer"
      :title="t('products.empty')"
      :description="t('products.emptyDesc')"
    />
    <template v-else>
      <div class="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
        <ProductCard v-for="p in paged.items" :key="p.id" :product="p" />
      </div>
      <div class="mt-10">
        <Pagination :page="page" :total-pages="paged.totalPages" @change="page = $event" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { CATEGORIES } from '@/data/stages'
import { filterProducts, paginate, type ProductFilters } from '@/data/query'
import type { CategoryId } from '@/data/types'
import ProductCard from '@/components/print/ProductCard.vue'
import FilterBar from '@/components/print/FilterBar.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Pagination from '@/components/ui/Pagination.vue'

const PAGE_SIZE = 8

const { t } = useI18n()
usePageTitle(computed(() => t('products.title')))
const store = usePrintStore()
const route = useRoute()
const router = useRouter()

const query = ref('')
const category = ref<CategoryId | ''>((route.query.cat as CategoryId) || '')
const lead = ref('')
const sort = ref<ProductFilters['sort']>('popular')
const page = ref(1)

watch(
  () => route.query.cat,
  (cat) => {
    category.value = (cat as CategoryId) || ''
    page.value = 1
  }
)

const filtered = computed(() =>
  filterProducts(store.products, {
    query: query.value,
    category: category.value,
    maxLead: lead.value ? Number(lead.value) : undefined,
    sort: sort.value,
  })
)

const paged = computed(() => paginate(filtered.value, page.value, PAGE_SIZE))

function onQuery(v: string) {
  query.value = v
  page.value = 1
}

function onLead(v: string) {
  lead.value = v
  page.value = 1
}

function onCategory(v: string) {
  const q = { ...route.query }
  if (v) q.cat = v
  else delete q.cat
  router.replace({ query: q })
  category.value = (v as CategoryId) || ''
  page.value = 1
}
</script>
