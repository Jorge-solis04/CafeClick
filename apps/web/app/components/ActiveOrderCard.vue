<script setup lang="ts">
import type { Order } from '~/types/order'

defineProps<{
  order: Order
}>()
</script>

<template>
  <article
    :aria-labelledby="`active-order-${order.id}`"
    class="overflow-hidden rounded-xl border bg-surface"
    :class="order.status === 'ready' ? 'border-leaf' : 'border-line'"
  >
    <div
      class="px-6 pt-6 pb-6"
      :class="order.status === 'ready' ? 'bg-leaf text-white' : 'bg-ink text-paper'"
      aria-live="polite"
    >
      <p class="text-sm opacity-80">
        Folio #{{ order.id }}
      </p>
      <h3
        :id="`active-order-${order.id}`"
        class="mt-1 font-display text-4xl leading-tight font-semibold tracking-tight font-stretch-semi-condensed sm:text-5xl"
      >
        {{ customerStatusTitle(order.status) }}
      </h3>
      <p class="mt-2 opacity-90">
        {{ customerStatusHint(order.status) }}
      </p>
    </div>

    <div class="px-6 pt-6 pb-6">
      <OrderProgress :status="order.status" />

      <ul class="mt-6 space-y-1 border-t border-line pt-4 text-sm">
        <li v-for="item in order.items" :key="item.productId" class="flex justify-between gap-4">
          <span>{{ item.quantity }} × {{ item.name }}</span>
          <span class="tabular-nums text-muted">{{ formatCents(priceToCents(item.unitPrice) * item.quantity) }}</span>
        </li>
      </ul>

      <div class="mt-4 flex items-baseline justify-between border-t border-line pt-4">
        <span class="text-sm text-muted">Total confirmado</span>
        <span class="font-display text-2xl font-semibold tabular-nums">{{ formatPrice(order.total) }}</span>
      </div>
    </div>
  </article>
</template>
