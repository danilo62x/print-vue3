<template>
  <RouterLink
    :to="`/produtos/${product.slug}`"
    class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md"
  >
    <div class="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
      <img
        :src="image"
        :alt="product.name"
        loading="lazy"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <span
        class="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-white"
        :style="{ backgroundColor: cat.color }"
      >
        <IconBase :name="cat.icon" :size="12" :stroke-width="2.2" />
        {{ t(`categories.${cat.nameKey}`) }}
      </span>
      <span
        v-if="product.popular"
        class="absolute right-3 top-3 rounded-full bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white"
      >
        {{ t('product.popular') }}
      </span>
    </div>
    <div class="flex flex-1 flex-col p-4">
      <h3 class="line-clamp-1 text-sm font-semibold text-heading group-hover:text-brand-600">{{ product.name }}</h3>
      <p class="mt-1 line-clamp-2 text-xs text-muted">{{ product.description }}</p>

      <div class="mt-3 flex items-center gap-3 text-xs text-muted">
        <span class="inline-flex items-center gap-1">
          <IconBase name="star" :size="13" class="text-warning-500" />
          {{ product.rating.toFixed(1) }}
        </span>
        <span class="inline-flex items-center gap-1">
          <IconBase name="clock" :size="13" />
          {{ t('product.leadDays', { count: product.leadDays }, product.leadDays) }}
        </span>
      </div>

      <div class="mt-4 flex items-end justify-between border-t border-themed pt-3">
        <div>
          <span class="block text-[11px] text-muted">{{ t('product.from') }}</span>
          <span class="text-base font-bold text-brand-600 dark:text-brand-400">
            {{ formatCurrency(product.basePrice, locale) }}
          </span>
        </div>
        <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 transition group-hover:bg-brand-500 group-hover:text-white dark:bg-brand-500/15">
          <IconBase name="arrow-right" :size="16" />
        </span>
      </div>
    </div>
  </RouterLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Product } from '@/data/types'
import { productImages } from '@/data/mock'
import { getCategory } from '@/data/stages'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{ product: Product }>()

const { t, locale } = useI18n()
const image = computed(() => productImages(props.product.imageSeed, 1)[0])
const cat = computed(() => getCategory(props.product.category))
</script>
