<script setup lang="ts">
import type { Order, OrderStatus } from '~/types/order'

const props = defineProps<{
  order: Order
}>()

type StatusTheme = { card: string, header: string, icon: string }

const statusThemes: Record<OrderStatus, StatusTheme> = {
  pending: {
    card: 'border-marigold/60',
    header: 'bg-marigold-soft text-ink',
    icon: 'bg-marigold/30 text-roast',
  },
  preparing: {
    card: 'border-ink',
    header: 'bg-ink text-paper',
    icon: 'bg-paper/10 text-marigold',
  },
  ready: {
    card: 'border-leaf shadow-lg shadow-leaf/20',
    header: 'bg-leaf text-white',
    icon: 'bg-white/15 text-white',
  },
  delivered: {
    card: 'border-line',
    header: 'bg-paper text-ink',
    icon: 'bg-leaf-soft text-leaf',
  },
}

const theme = computed(() => statusThemes[props.order.status])
</script>

<template>
  <article
    :aria-labelledby="`active-order-${order.id}`"
    class="overflow-hidden rounded-2xl border bg-surface transition-[border-color,box-shadow] duration-700"
    :class="theme.card"
  >
    <div class="px-6 py-6 transition-colors duration-700 sm:px-8" :class="theme.header" aria-live="polite">
      <Transition name="status-swap" mode="out-in">
        <div :key="order.status" class="flex items-center gap-5">
          <OrderStatusIcon
            :status="order.status"
            class="size-16 shrink-0 rounded-full transition-colors duration-700 sm:size-20"
            :class="theme.icon"
          />
          <div class="min-w-0">
            <p class="text-sm opacity-75">
              Folio #{{ order.id }}
            </p>
            <h3
              :id="`active-order-${order.id}`"
              class="font-display text-3xl leading-tight font-semibold tracking-tight font-stretch-semi-condensed sm:text-4xl"
            >
              {{ customerStatusTitle(order.status) }}
            </h3>
            <p class="mt-1 opacity-85">
              {{ customerStatusHint(order.status) }}
            </p>
          </div>
        </div>
      </Transition>
    </div>

    <div class="px-6 py-6 sm:px-8">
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
