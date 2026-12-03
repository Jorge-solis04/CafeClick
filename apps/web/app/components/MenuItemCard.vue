<script setup lang="ts">
import { useCartStore } from '~/stores/cart'
import type { Product } from '~/types/catalog'

const props = defineProps<{
  product: Product
}>()

const cart = useCartStore()
const quantity = computed(() => cart.quantityOf(props.product.id))
const inCart = computed(() => quantity.value > 0)
const glyph = computed(() => productGlyph(props.product))
const art = computed(() => productArt(glyph.value))
</script>

<template>
  <li
    class="group relative flex flex-col overflow-hidden rounded-2xl border bg-surface transition-[border-color,box-shadow,translate] duration-200 motion-safe:hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/8"
    :class="inCart ? 'border-marigold shadow-md shadow-marigold/15' : 'border-line'"
  >
    <div class="relative grid h-32 place-items-center overflow-hidden sm:h-40 xl:h-44" :class="productToneClasses[art.tone].art">
      <svg class="absolute inset-0 size-full" :class="productToneClasses[art.tone].pattern" aria-hidden="true">
        <defs>
          <pattern :id="`dots-${product.id}`" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.5" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" :fill="`url(#dots-${product.id})`" />
      </svg>
      <span class="absolute size-24 rounded-full bg-white/50 sm:size-32" aria-hidden="true" />
      <ProductIllustration
        :glyph="glyph"
        class="relative size-16 transition-transform duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-3 sm:size-22"
      />
      <span
        v-if="inCart"
        class="absolute top-3 right-3 grid h-7 min-w-7 place-items-center rounded-full bg-marigold px-2 text-xs font-bold text-ink tabular-nums shadow-sm"
        aria-hidden="true"
      >
        {{ quantity }}
      </span>
    </div>

    <div class="flex flex-1 flex-col p-4 sm:p-5">
      <p class="text-xs font-semibold tracking-wide text-muted uppercase">
        {{ art.label }}
      </p>
      <h3 class="mt-1 font-display text-lg leading-snug font-semibold text-balance sm:text-xl">
        {{ product.name }}
      </h3>

      <div class="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
        <p class="font-display text-xl font-semibold text-leaf-strong tabular-nums">
          {{ formatPrice(product.price) }}
        </p>
        <UButton
          v-if="!inCart"
          icon="i-lucide-plus"
          variant="soft"
          class="h-9 pointer-coarse:h-11"
          :aria-label="`Agregar ${product.name}`"
          @click="cart.add(product)"
        >
          Agregar
        </UButton>
        <QuantityStepper
          v-else
          class="h-9! pointer-coarse:h-11!"
          :quantity="quantity"
          :label="product.name"
          :can-increment="cart.canIncrement(product.id)"
          @increment="cart.add(product)"
          @decrement="cart.decrement(product.id)"
        />
      </div>
    </div>
  </li>
</template>
