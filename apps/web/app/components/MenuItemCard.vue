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
const artClasses = computed(() => props.product.category === 'drinks'
  ? 'bg-crema text-roast'
  : 'bg-leaf-soft text-leaf')
</script>

<template>
  <li
    class="group relative flex flex-col overflow-hidden rounded-xl border bg-surface transition-[border-color,box-shadow,translate] duration-200 motion-safe:hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/8"
    :class="inCart ? 'border-marigold shadow-md shadow-marigold/15' : 'border-line'"
  >
    <div class="relative grid h-24 place-items-center sm:h-32" :class="artClasses">
      <ProductIllustration
        :glyph="glyph"
        class="size-14 transition-transform duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-3 sm:size-18"
      />
      <span
        v-if="inCart"
        class="absolute top-2.5 right-2.5 grid h-6 min-w-6 place-items-center rounded-full bg-marigold px-1.5 text-xs font-bold text-ink tabular-nums"
        aria-hidden="true"
      >
        {{ quantity }}
      </span>
    </div>

    <div class="flex flex-1 flex-col p-3 sm:p-4">
      <h3 class="font-display text-base leading-snug font-semibold text-balance sm:text-lg">
        {{ product.name }}
      </h3>
      <p class="mt-1 font-semibold text-leaf-strong tabular-nums">
        {{ formatPrice(product.price) }}
      </p>

      <div class="mt-auto pt-3">
        <button
          v-if="!inCart"
          type="button"
          class="flex h-9 w-full items-center pointer-coarse:h-11 justify-center gap-1.5 rounded-md bg-leaf-soft text-sm font-semibold text-leaf-strong hover:bg-leaf hover:text-white"
          :aria-label="`Agregar ${product.name}`"
          @click="cart.add(product)"
        >
          <span aria-hidden="true" class="text-base leading-none">+</span>
          Agregar
        </button>
        <QuantityStepper
          v-else
          class="h-9! w-full! pointer-coarse:h-11!"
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
