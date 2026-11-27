import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CategoryId, OptionType } from '@/data/types'

/** A configured print item ready to be added to an order draft. */
export interface ConfiguredItem {
  /** unique line id (product + specs hash) */
  id: string
  productId: number
  slug: string
  name: string
  category: CategoryId
  image: string
  /** selected option labels keyed by type, e.g. { tamanho: '9x5 cm' } */
  specs: Partial<Record<OptionType, string>>
  /** unit count (from the quantidade option) */
  qty: number
  /** calculated total for this configured line */
  price: number
}

function lineKey(productId: number, specs: Partial<Record<OptionType, string>>): string {
  return [productId, specs.tamanho ?? '', specs.papel ?? '', specs.acabamento ?? '', specs.quantidade ?? ''].join('|')
}

export const useCartStore = defineStore(
  'pr-cart',
  () => {
    const items = ref<ConfiguredItem[]>([])

    function add(item: Omit<ConfiguredItem, 'id'>) {
      const id = lineKey(item.productId, item.specs)
      const existing = items.value.find((i) => i.id === id)
      if (existing) {
        // same configuration: keep one line (configured qty already encodes the run)
        items.value = items.value.map((i) => (i.id === id ? { ...item, id } : i))
      } else {
        items.value = [...items.value, { ...item, id }]
      }
    }

    function remove(id: string) {
      items.value = items.value.filter((i) => i.id !== id)
    }

    function clear() {
      items.value = []
    }

    const count = computed(() => items.value.length)

    const total = computed(
      () => Math.round(items.value.reduce((s, i) => s + i.price, 0) * 100) / 100
    )

    return { items, add, remove, clear, count, total }
  },
  {
    persist: {
      key: 'pr-cart',
      pick: ['items'],
    },
  }
)
