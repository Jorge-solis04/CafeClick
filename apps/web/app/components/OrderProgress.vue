<script setup lang="ts">
import type { OrderStatus } from '~/types/order'
import type { OrderProgressStep } from '~/utils/orderStatus'

const props = defineProps<{
  status: OrderStatus
}>()

const steps = computed(() => orderProgressSteps(props.status))

const fillClasses: Record<OrderProgressStep['state'], string> = {
  done: 'w-full bg-leaf',
  current: 'w-1/2 bg-leaf motion-safe:animate-pulse',
  upcoming: 'w-0 bg-leaf',
}
</script>

<template>
  <ol class="grid grid-cols-4 gap-2" aria-label="Avance del pedido">
    <li
      v-for="step in steps"
      :key="step.status"
      :aria-current="step.state === 'current' ? 'step' : undefined"
      class="min-w-0"
    >
      <span class="block h-1.5 overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
        <span
          class="block h-full rounded-full transition-[width] duration-700 ease-out"
          :class="fillClasses[step.state]"
        />
      </span>
      <span
        class="mt-2 block text-xs leading-tight transition-colors duration-500"
        :class="step.state === 'current' ? 'font-semibold text-ink' : 'text-muted'"
      >
        {{ step.label }}
        <span v-if="step.state === 'done'" class="sr-only">(completado)</span>
      </span>
    </li>
  </ol>
</template>
