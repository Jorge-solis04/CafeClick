import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { Product } from '~/types/catalog'
import { priceToCents } from '~/utils/money'
import { maximumReorderQuantity } from '~/utils/orderHistory'

// The API accepts up to 50 units per product, so the cart never goes past that.
export const maximumLineQuantity = maximumReorderQuantity
import { parseStoredCart, type StoredCartLine } from '~/utils/storedCart'

export type CartLine = StoredCartLine

export type ReorderNotice = {
  orderId: number
  itemCount: number
  merged: boolean
}

const cartStorageKey = 'cafeclick.cart'

function readStoredCart() {
  try {
    return parseStoredCart(localStorage.getItem(cartStorageKey))
  } catch {
    return []
  }
}

function writeStoredCart(lines: CartLine[]) {
  try {
    if (lines.length) {
      localStorage.setItem(cartStorageKey, JSON.stringify(lines))
    } else {
      localStorage.removeItem(cartStorageKey)
    }
  } catch {
    return
  }
}

export const useCartStore = defineStore('cart', () => {
  const lines = ref<CartLine[]>(readStoredCart())
  // Shown once on the menu after "Volver a pedir", so the customer knows what changed in the cart.
  const reorderNotice = ref<ReorderNotice | null>(null)

  watch(lines, writeStoredCart, { deep: true })

  const itemCount = computed(() => lines.value.reduce((total, line) => total + line.quantity, 0))
  const subtotalCents = computed(() => lines.value.reduce(
    (total, line) => total + priceToCents(line.product.price) * line.quantity,
    0,
  ))

  function findLine(productId: number) {
    return lines.value.find((line) => line.product.id === productId)
  }

  function quantityOf(productId: number) {
    return findLine(productId)?.quantity ?? 0
  }

  function add(product: Product) {
    const line = findLine(product.id)

    if (line) {
      line.product = product
      line.quantity = Math.min(line.quantity + 1, maximumLineQuantity)
      return
    }

    lines.value.push({ product, quantity: 1 })
  }

  function addQuantity(product: Product, quantity: number) {
    const line = findLine(product.id)

    if (line) {
      // Keep the menu's current price, not the one stored when the line was first added.
      line.product = product
      line.quantity = Math.min(line.quantity + quantity, maximumLineQuantity)
      return
    }

    lines.value.push({ product, quantity: Math.min(quantity, maximumLineQuantity) })
  }

  function canIncrement(productId: number) {
    return quantityOf(productId) < maximumLineQuantity
  }

  function decrement(productId: number) {
    const line = findLine(productId)

    if (!line) {
      return
    }

    if (line.quantity > 1) {
      line.quantity -= 1
      return
    }

    remove(productId)
  }

  function remove(productId: number) {
    lines.value = lines.value.filter((line) => line.product.id !== productId)
  }

  function clear() {
    lines.value = []
  }

  return { lines, reorderNotice, itemCount, subtotalCents, quantityOf, canIncrement, add, addQuantity, decrement, remove, clear }
})
