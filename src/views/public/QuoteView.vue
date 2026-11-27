<template>
  <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-heading">{{ t('quote.title') }}</h1>
      <p class="mt-1 text-sm text-muted">{{ t('quote.subtitle') }}</p>
    </div>

    <div class="grid gap-8 lg:grid-cols-3">
      <!-- Left: estimator + items -->
      <div class="space-y-8 lg:col-span-2">
        <!-- Inline estimator -->
        <div class="surface-card rounded-2xl border p-5">
          <h2 class="text-base font-semibold text-heading">{{ t('quote.estimate') }}</h2>
          <div class="mt-4 space-y-4">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('quote.product') }}</label>
              <select
                :value="productId"
                class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
                @change="chooseProduct(($event.target as HTMLSelectElement).value ? Number(($event.target as HTMLSelectElement).value) : '')"
              >
                <option value="">{{ t('quote.selectProduct') }}</option>
                <option v-for="p in store.products" :key="p.id" :value="p.id">{{ p.name }}</option>
              </select>
            </div>

            <template v-if="estimator">
              <OptionPicker :product="estimator" :selected="selected" @change="onChange" />
              <div class="flex items-center justify-between rounded-xl border border-themed bg-brand-50/60 p-4 dark:bg-brand-500/10">
                <div>
                  <p class="text-xs text-muted">{{ t('product.estimatedTotal') }}</p>
                  <p class="text-2xl font-bold text-brand-600 dark:text-brand-400">
                    {{ formatCurrency(estimate, locale) }}
                  </p>
                </div>
                <button
                  type="button"
                  class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
                  @click="addEstimate"
                >
                  <IconBase name="plus" :size="16" /> {{ t('quote.addEstimate') }}
                </button>
              </div>
            </template>
          </div>
        </div>

        <!-- Items -->
        <div class="surface-card rounded-2xl border p-5">
          <h2 class="text-base font-semibold text-heading">{{ t('quote.cartTitle') }}</h2>
          <EmptyState
            v-if="cart.items.length === 0"
            icon="shopping-cart"
            :title="t('quote.cartEmpty')"
            :description="t('quote.cartEmptyDesc')"
          >
            <template #action>
              <RouterLink to="/produtos" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                {{ t('quote.browseProducts') }}
              </RouterLink>
            </template>
          </EmptyState>
          <ul v-else class="mt-4 space-y-3">
            <li v-for="it in cart.items" :key="it.id" class="flex gap-3 rounded-xl border border-themed p-3">
              <img :src="it.image" alt="" class="h-16 w-16 shrink-0 rounded-lg object-cover" />
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium text-heading">{{ it.name }}</p>
                <div class="mt-1 flex flex-wrap gap-1">
                  <span
                    v-for="type in SPEC_TYPES.filter((tp) => it.specs[tp])"
                    :key="type"
                    class="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-body dark:bg-gray-800"
                  >
                    {{ it.specs[type] }}
                  </span>
                </div>
                <p class="mt-1 text-xs text-muted">
                  {{ t(`categories.${getCategory(it.category).nameKey}`) }} · {{ it.qty.toLocaleString(locale) }} un
                </p>
              </div>
              <div class="flex flex-col items-end justify-between">
                <span class="text-sm font-bold text-heading">{{ formatCurrency(it.price, locale) }}</span>
                <button
                  type="button"
                  class="text-gray-400 transition hover:text-error-500"
                  :aria-label="t('quote.removeItem')"
                  @click="cart.remove(it.id)"
                >
                  <IconBase name="trash" :size="16" />
                </button>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <!-- Right: summary + contact -->
      <div class="space-y-6">
        <div class="surface-card rounded-2xl border p-5">
          <h2 class="text-base font-semibold text-heading">{{ t('quote.summary') }}</h2>
          <div class="mt-4 flex items-center justify-between border-t border-themed pt-4">
            <span class="text-sm text-muted">{{ t('quote.itemsTotal') }}</span>
            <span class="text-xl font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(cart.total, locale) }}</span>
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h2 class="text-base font-semibold text-heading">{{ t('quote.contactData') }}</h2>
          <form class="mt-4 space-y-4" @submit.prevent="onSubmit">
            <FormField name="name" :label="t('quote.name')" />
            <FormField name="email" :label="t('quote.email')" type="email" />
            <FormField name="phone" :label="t('quote.phone')" />
            <FormField name="message" as="textarea" :label="t('quote.message')" :rows="3" :placeholder="t('quote.messagePlaceholder')" />
            <button
              type="submit"
              class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              <IconBase name="file-text" :size="16" /> {{ t('quote.submit') }}
            </button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCartStore } from '@/stores/cart'
import { usePrintStore } from '@/stores/print'
import { useUiStore } from '@/stores/ui'
import { getCategory } from '@/data/stages'
import { computePrice, defaultSelection, selectedQty } from '@/data/query'
import { productImages } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import type { OptionType } from '@/data/types'
import FormField from '@/components/ui/FormField.vue'
import OptionPicker from '@/components/print/OptionPicker.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const SPEC_TYPES: OptionType[] = ['tamanho', 'papel', 'acabamento', 'quantidade']

const { t, locale } = useI18n()
usePageTitle(computed(() => t('quote.title')))
const cart = useCartStore()
const store = usePrintStore()
const ui = useUiStore()

const productId = ref<number | ''>('')
const selected = ref<Partial<Record<OptionType, string>>>({})

const estimator = computed(() => store.products.find((p) => p.id === productId.value))
const estimate = computed(() => (estimator.value ? computePrice(estimator.value, selected.value) : 0))

function chooseProduct(id: number | '') {
  productId.value = id
  const p = store.products.find((pr) => pr.id === id)
  selected.value = p ? defaultSelection(p) : {}
}

function onChange(type: OptionType, value: string) {
  selected.value = { ...selected.value, [type]: value }
}

function addEstimate() {
  const p = estimator.value
  if (!p) return
  cart.add({
    productId: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    image: productImages(p.imageSeed)[0],
    specs: selected.value,
    qty: selectedQty(p, selected.value),
    price: computePrice(p, selected.value),
  })
  ui.notifySuccess(t('quote.estimateAdded'))
}

const schema = toTypedSchema(
  yup.object({
    name: yup.string().required(t('quote.errors.name')),
    email: yup.string().email(t('quote.errors.email')).required(t('quote.errors.email')),
    phone: yup.string(),
    message: yup.string(),
  })
)

const { handleSubmit, resetForm } = useForm({ validationSchema: schema })

const onSubmit = handleSubmit(() => {
  ui.notifySuccess(t('quote.submitted'))
  resetForm()
})
</script>
