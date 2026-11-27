<template>
  <NotFoundView v-if="!product" />
  <div v-else class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <Breadcrumb
      :items="[
        { label: t('product.breadcrumbHome'), href: '/' },
        { label: t('product.breadcrumbProducts'), href: '/produtos' },
        { label: product.name },
      ]"
    />

    <div class="mt-6 grid gap-10 lg:grid-cols-2">
      <!-- Gallery -->
      <div>
        <div class="overflow-hidden rounded-2xl border border-themed bg-gray-100 dark:bg-gray-800">
          <img :src="images[activeImg]" :alt="product.name" class="aspect-[4/3] w-full object-cover" />
        </div>
        <div class="mt-3 grid grid-cols-4 gap-3">
          <button
            v-for="(img, i) in images"
            :key="img"
            type="button"
            class="overflow-hidden rounded-xl border-2 transition"
            :class="i === activeImg ? 'border-brand-500' : 'border-transparent'"
            @click="activeImg = i"
          >
            <img :src="img" alt="" class="aspect-square w-full object-cover" />
          </button>
        </div>
      </div>

      <!-- Config -->
      <div>
        <span
          class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-white"
          :style="{ backgroundColor: cat.color }"
        >
          <IconBase :name="cat.icon" :size="12" :stroke-width="2.2" />
          {{ t(`categories.${cat.nameKey}`) }}
        </span>
        <h1 class="mt-3 text-2xl font-bold text-heading">{{ product.name }}</h1>
        <div class="mt-2 flex items-center gap-3 text-sm text-muted">
          <span class="inline-flex items-center gap-1">
            <IconBase name="star" :size="15" class="text-warning-500" />
            {{ t('product.ratingReviews', { rating: product.rating.toFixed(1), count: product.reviews }) }}
          </span>
        </div>
        <p class="mt-4 text-sm text-muted">{{ product.description }}</p>

        <div class="mt-6">
          <h2 class="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">{{ t('product.configure') }}</h2>
          <OptionPicker :product="product" :selected="selected" @change="onChange" />
        </div>

        <div class="mt-6">
          <h2 class="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{{ t('product.uploadArt') }}</h2>
          <ArtUploadMock v-model="art" />
          <p class="mt-2 text-xs text-muted">{{ t('product.uploadArtHint') }}</p>
        </div>

        <div class="mt-6">
          <PriceCalculator :product="product" :selected="selected" />
        </div>

        <div class="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            class="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white shadow-theme-sm transition hover:bg-brand-600"
            @click="addToOrder"
          >
            <IconBase name="shopping-cart" :size="18" /> {{ t('product.addToOrder') }}
          </button>
          <RouterLink
            to="/orcamento"
            class="flex h-12 items-center justify-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            {{ t('product.buyNow') }}
          </RouterLink>
        </div>
      </div>
    </div>

    <section v-if="related.length > 0" class="mt-16">
      <h2 class="text-xl font-bold text-heading">{{ t('product.relatedTitle') }}</h2>
      <div class="mt-6 grid grid-cols-2 gap-5 md:grid-cols-4">
        <ProductCard v-for="p in related" :key="p.id" :product="p" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { useCartStore } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { findProduct, productImages } from '@/data/mock'
import { getCategory } from '@/data/stages'
import { computePrice, defaultSelection, selectedQty } from '@/data/query'
import type { OptionType } from '@/data/types'
import Breadcrumb from '@/components/ui/Breadcrumb.vue'
import OptionPicker from '@/components/print/OptionPicker.vue'
import PriceCalculator from '@/components/print/PriceCalculator.vue'
import ArtUploadMock, { type MockArt } from '@/components/print/ArtUploadMock.vue'
import ProductCard from '@/components/print/ProductCard.vue'
import IconBase from '@/components/ui/IconBase.vue'
import NotFoundView from '@/views/app/NotFoundView.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const store = usePrintStore()
const cart = useCartStore()
const ui = useUiStore()

const product = computed(() => findProduct((route.params.slug as string) ?? ''))
usePageTitle(computed(() => product.value?.name))

const selected = ref<Partial<Record<OptionType, string>>>(
  product.value ? defaultSelection(product.value) : {}
)
const activeImg = ref(0)
const art = ref<MockArt | null>(null)

watch(product, (p) => {
  selected.value = p ? defaultSelection(p) : {}
  activeImg.value = 0
  art.value = null
})

const images = computed(() => (product.value ? productImages(product.value.imageSeed, 4) : []))
const cat = computed(() => getCategory(product.value!.category))
const related = computed(() =>
  product.value
    ? store.products.filter((p) => p.category === product.value!.category && p.id !== product.value!.id).slice(0, 4)
    : []
)

function onChange(type: OptionType, value: string) {
  selected.value = { ...selected.value, [type]: value }
}

function addToOrder() {
  const p = product.value
  if (!p) return
  cart.add({
    productId: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    image: images.value[0],
    specs: selected.value,
    qty: selectedQty(p, selected.value),
    price: computePrice(p, selected.value),
  })
  ui.notifySuccess(t('product.added'))
  router.push('/orcamento')
}
</script>
