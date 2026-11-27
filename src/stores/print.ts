import { defineStore } from 'pinia'
import { ref } from 'vue'
import { CLIENTS, ORDERS, PRODUCTS, QUOTES, productById } from '@/data/mock'
import { nextStage } from '@/data/stages'
import { computePrice, selectedQty } from '@/data/query'
import type {
  Client,
  Order,
  OrderItem,
  OptionType,
  Product,
  ProductionStage,
  Quote,
} from '@/data/types'

let seq = 9000
const nextId = () => ++seq

const today = () => new Date().toISOString().slice(0, 10)
const addDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10)

export const usePrintStore = defineStore(
  'pr-print',
  () => {
    const products = ref<Product[]>([...PRODUCTS])
    const orders = ref<Order[]>([...ORDERS])
    const quotes = ref<Quote[]>([...QUOTES])
    const clients = ref<Client[]>([...CLIENTS])

    // ---- Quotes ----
    /** Create a quote from a product + selected specs; estimate is computed. */
    function addQuote(input: {
      clientId: number
      productId: number
      specs: Partial<Record<OptionType, string>>
    }): Quote {
      const product = products.value.find((p) => p.id === input.productId)
      const estimate = product ? computePrice(product, input.specs) : 0
      const qty = product ? selectedQty(product, input.specs) : 1
      const id = nextId()
      const quote: Quote = {
        id,
        code: `ORC-${id}`,
        clientId: input.clientId,
        productId: input.productId,
        specs: input.specs,
        qty,
        estimate,
        status: 'novo',
        createdAt: today(),
      }
      quotes.value = [quote, ...quotes.value]
      return quote
    }

    function updateQuoteStatus(id: number, status: Quote['status']) {
      quotes.value = quotes.value.map((q) => (q.id === id ? { ...q, status } : q))
    }

    /** Turn an approved quote into a production order (starts at 'arte'). */
    function convertQuoteToOrder(quoteId: number): Order | null {
      const quote = quotes.value.find((q) => q.id === quoteId)
      if (!quote || quote.orderId) return null
      const product = products.value.find((p) => p.id === quote.productId)
      if (!product) return null
      const id = nextId()
      const order: Order = {
        id,
        code: `PED-${id}`,
        clientId: quote.clientId,
        items: [
          {
            productId: product.id,
            name: product.name,
            category: product.category,
            specs: quote.specs,
            qty: quote.qty,
            unitPrice: Math.round((quote.estimate / Math.max(1, quote.qty)) * 100) / 100,
          },
        ],
        total: quote.estimate,
        stage: 'arte',
        createdAt: today(),
        deadline: addDays(product.leadDays),
        art: null,
      }
      orders.value = [order, ...orders.value]
      quotes.value = quotes.value.map((q) =>
        q.id === quoteId ? { ...q, status: 'aprovado', orderId: id } : q
      )
      return order
    }

    // ---- Orders ----
    function addOrder(input: {
      clientId: number
      items: OrderItem[]
      deadlineDays?: number
      notes?: string
    }): Order {
      const id = nextId()
      const total = input.items.reduce((s, it) => s + it.unitPrice * it.qty, 0)
      const lead =
        input.deadlineDays ?? Math.max(...input.items.map((it) => productById(it.productId)?.leadDays ?? 3))
      const order: Order = {
        id,
        code: `PED-${id}`,
        clientId: input.clientId,
        items: input.items,
        total: Math.round(total * 100) / 100,
        stage: 'arte',
        createdAt: today(),
        deadline: addDays(lead),
        art: null,
        notes: input.notes,
      }
      orders.value = [order, ...orders.value]
      return order
    }

    /** Move an order to the next production stage. */
    function advanceProductionStatus(id: number) {
      orders.value = orders.value.map((o) => {
        if (o.id !== id) return o
        const next = nextStage(o.stage)
        return next ? { ...o, stage: next } : o
      })
    }

    function setOrderStage(id: number, stage: ProductionStage) {
      orders.value = orders.value.map((o) => (o.id === id ? { ...o, stage } : o))
    }

    function attachArt(id: number, fileName: string, kind: 'image' | 'pdf', sizeKb: number) {
      orders.value = orders.value.map((o) =>
        o.id === id ? { ...o, art: { name: fileName, kind, sizeKb, uploadedAt: today() } } : o
      )
    }

    // ---- Products ----
    function addProduct(p: Omit<Product, 'id'>): Product {
      const id = nextId()
      const product: Product = { ...p, id }
      products.value = [product, ...products.value]
      return product
    }

    function updateProduct(id: number, patch: Partial<Product>) {
      products.value = products.value.map((p) => (p.id === id ? { ...p, ...patch } : p))
    }

    function removeProduct(id: number) {
      products.value = products.value.filter((p) => p.id !== id)
    }

    function reset() {
      products.value = [...PRODUCTS]
      orders.value = [...ORDERS]
      quotes.value = [...QUOTES]
      clients.value = [...CLIENTS]
    }

    return {
      products,
      orders,
      quotes,
      clients,
      addQuote,
      updateQuoteStatus,
      convertQuoteToOrder,
      addOrder,
      advanceProductionStatus,
      setOrderStage,
      attachArt,
      addProduct,
      updateProduct,
      removeProduct,
      reset,
    }
  },
  {
    persist: { key: 'pr-print' },
  }
)
