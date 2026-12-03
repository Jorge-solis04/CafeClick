<script setup lang="ts">
import type { OrderStatus } from '~/types/order'

defineProps<{
  status: OrderStatus
}>()
</script>

<template>
  <span class="relative grid place-items-center" aria-hidden="true">
    <span
      v-if="status === 'pending' || status === 'ready'"
      class="absolute inset-0 rounded-full bg-current opacity-25 motion-safe:animate-ping"
      :class="status === 'pending' ? '[animation-duration:2s]' : ''"
    />

    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      stroke-width="2.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="relative size-3/5"
    >
      <g v-if="status === 'pending'" class="origin-center motion-safe:animate-float">
        <rect x="11" y="8" width="26" height="34" rx="3" fill="currentColor" fill-opacity=".15" />
        <path d="M18 8V6h12v2" />
        <path d="M17 19h14M17 26h14M17 33h8" />
      </g>

      <g v-else-if="status === 'preparing'">
        <path d="M18 6c-2 3 2 5 0 8" class="[transform-box:fill-box] motion-safe:animate-steam" />
        <path d="M24 4c-2 3 2 5 0 8" class="[transform-box:fill-box] motion-safe:animate-steam [animation-delay:0.8s]" />
        <path d="M30 6c-2 3 2 5 0 8" class="[transform-box:fill-box] motion-safe:animate-steam [animation-delay:1.6s]" />
        <path d="M8 20h30v8a12 12 0 0 1-12 12h-6A12 12 0 0 1 8 28z" fill="currentColor" fill-opacity=".15" />
        <path d="M38 23h2a5 5 0 0 1 0 10h-3" />
        <path d="M6 44h34" />
      </g>

      <g v-else-if="status === 'ready'" class="origin-[24px_8px] motion-safe:animate-bell-swing">
        <path d="M24 6v3" />
        <path d="M13 33V22a11 11 0 0 1 22 0v11l3 4H10z" fill="currentColor" fill-opacity=".15" />
        <path d="M20 41a4 4 0 0 0 8 0" />
      </g>

      <g v-else>
        <circle cx="24" cy="24" r="17" fill="currentColor" fill-opacity=".15" />
        <path d="M16 24.5l5.5 5.5L33 18.5" stroke-dasharray="40" class="motion-safe:animate-draw-check" />
      </g>
    </svg>
  </span>
</template>
