<script setup lang="ts">
import type { Order } from '~/types/order'

defineProps<{
  order: Order
  busy: boolean
  note: { message: string, toCart: boolean } | null
}>()

const emit = defineEmits<{
  reorder: []
}>()
</script>

<template>
  <article class="ticket-shadow" :aria-labelledby="`history-order-${order.id}`">
    <div class="ticket-edge bg-surface px-5 pt-4 pb-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h4 :id="`history-order-${order.id}`" class="font-display text-xl font-semibold tracking-tight tabular-nums">
            Folio #{{ order.id }}
          </h4>
          <p class="text-sm text-muted tabular-nums">
            <time :datetime="order.createdAt">{{ formatOrderTime(order.createdAt) }}</time>
          </p>
        </div>
        <span class="rounded-full bg-leaf-soft px-2.5 py-0.5 text-xs font-semibold text-leaf-strong">
          {{ orderStatusLabel(order.status) }}
        </span>
      </div>

      <ul class="mt-3 space-y-1 border-y-2 border-dashed border-ink/20 py-3">
        <li v-for="item in order.items" :key="item.productId" class="flex justify-between gap-4">
          <span><span class="font-semibold tabular-nums">{{ item.quantity }}×</span> {{ item.name }}</span>
          <span class="tabular-nums text-muted">{{ formatCents(priceToCents(item.unitPrice) * item.quantity) }}</span>
        </li>
      </ul>

      <div class="mt-3 flex items-center justify-between gap-4">
        <button
          type="button"
          :disabled="busy"
          :aria-busy="busy"
          class="h-9 rounded-md border border-leaf px-3 pointer-coarse:h-11 text-sm font-semibold text-leaf-strong hover:bg-leaf hover:text-white disabled:cursor-wait disabled:opacity-60"
          @click="emit('reorder')"
        >
          {{ busy ? 'Agregando…' : 'Volver a pedir' }}
        </button>
        <span class="font-display text-xl font-semibold tabular-nums">{{ formatPrice(order.total) }}</span>
      </div>

      <p v-if="note" role="status" class="mt-3 border-l-2 border-marigold pl-3 text-sm">
        {{ note.message }}
        <NuxtLink v-if="note.toCart" to="/" class="font-semibold text-leaf-strong underline underline-offset-2">
          Ir al carrito
        </NuxtLink>
      </p>
    </div>
  </article>
</template>
