<script setup lang="ts">
import { useCartStore } from '~/stores/cart'
import { useCheckoutStore } from '~/stores/checkout'
import { useSessionStore } from '~/stores/session'

const cart = useCartStore()
const checkout = useCheckoutStore()
const session = useSessionStore()
const route = useRoute()
const headingId = useId()
const confirmingClear = ref(false)

function clearCart() {
  cart.clear()
  confirmingClear.value = false
}

watch(() => cart.itemCount, (itemCount) => {
  if (itemCount === 0) {
    confirmingClear.value = false
  }
})
</script>

<template>
  <section :aria-labelledby="headingId">
    <div class="flex items-center justify-between gap-4">
      <div>
        <h2 :id="headingId" class="font-display text-xl leading-tight font-semibold">
          Tu pedido
        </h2>
        <p class="text-sm text-muted">
          {{ cart.itemCount ? formatItemCount(cart.itemCount) : 'Vacío por ahora' }}
        </p>
      </div>
      <UButton
        v-if="cart.itemCount && !confirmingClear"
        icon="i-lucide-trash-2"
        color="neutral"
        variant="ghost"
        size="sm"
        :disabled="checkout.isSubmitting"
        @click="confirmingClear = true"
      >
        Vaciar
      </UButton>
    </div>

    <div
      v-if="cart.itemCount && confirmingClear"
      role="group"
      aria-label="Confirmar vaciar el carrito"
      class="mt-4 rounded-lg border border-marigold bg-marigold-soft p-3"
    >
      <p class="text-sm font-semibold">
        {{ cart.itemCount === 1 ? '¿Quitar el producto del carrito?' : `¿Quitar los ${cart.itemCount} productos del carrito?` }}
      </p>
      <div class="mt-2 flex gap-2">
        <button
          type="button"
          class="h-9 rounded-md bg-ink px-3 text-sm font-semibold text-paper hover:bg-ink/85 pointer-coarse:h-11"
          :disabled="checkout.isSubmitting"
          @click="clearCart"
        >
          Sí, vaciar
        </button>
        <button
          type="button"
          class="h-9 rounded-md px-3 text-sm font-semibold text-ink hover:bg-marigold/25 pointer-coarse:h-11"
          @click="confirmingClear = false"
        >
          Cancelar
        </button>
      </div>
    </div>

    <div v-if="!cart.itemCount" class="mt-5 flex flex-col items-center rounded-xl border border-dashed border-line px-4 py-8 text-center">
      <span class="grid size-16 place-items-center rounded-full bg-crema text-roast">
        <ProductIllustration glyph="coffee" class="size-10" />
      </span>
      <p class="mt-3 font-semibold">
        Tu carrito está vacío
      </p>
      <p class="mt-1 text-sm leading-relaxed text-muted">
        Agrega productos del menú para armar tu pedido.
      </p>
    </div>

    <template v-else>
      <ul class="mt-4 divide-y divide-line border-y border-line">
        <li v-for="line in cart.lines" :key="line.product.id" class="flex gap-3 py-3">
          <span
            class="grid size-12 shrink-0 place-items-center rounded-lg"
            :class="productToneClasses[productArt(productGlyph(line.product)).tone].art"
          >
            <ProductIllustration :glyph="productGlyph(line.product)" class="size-8" />
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex items-baseline justify-between gap-3">
              <span class="leading-snug font-medium">{{ line.product.name }}</span>
              <span class="shrink-0 font-semibold tabular-nums">
                {{ formatCents(priceToCents(line.product.price) * line.quantity) }}
              </span>
            </div>
            <div class="mt-2 flex items-center justify-between gap-3">
              <span class="text-sm text-muted tabular-nums">
                {{ formatPrice(line.product.price) }} c/u
              </span>
              <QuantityStepper
                tone="neutral"
                :quantity="line.quantity"
                :label="line.product.name"
                :can-increment="cart.canIncrement(line.product.id)"
                @increment="cart.add(line.product)"
                @decrement="cart.decrement(line.product.id)"
              />
            </div>
          </div>
        </li>
      </ul>

      <div class="mt-4 rounded-xl bg-paper p-4">
        <div class="flex items-baseline justify-between gap-4">
          <span class="text-sm font-semibold">Subtotal</span>
          <span class="font-display text-2xl font-semibold tabular-nums">
            {{ formatCents(cart.subtotalCents) }}
          </span>
        </div>
        <p class="mt-1 text-xs leading-relaxed text-muted">
          Precio estimado. La cafetería confirma el total al recibir tu pedido.
        </p>
      </div>

      <p
        v-if="checkout.errorMessage"
        role="alert"
        class="mt-4 border-l-2 border-marigold py-1 pl-3 text-sm"
      >
        {{ checkout.errorMessage }}
      </p>

      <UButton
        v-if="session.isAuthenticated"
        block
        size="xl"
        class="mt-4"
        trailing-icon="i-lucide-arrow-right"
        :loading="checkout.isSubmitting"
        @click="checkout.confirm()"
      >
        {{ checkout.isSubmitting ? 'Confirmando…' : 'Confirmar pedido' }}
      </UButton>
      <template v-else>
        <UButton
          block
          size="xl"
          class="mt-4"
          icon="i-lucide-log-in"
          :to="{ path: '/login', query: { redirect: route.fullPath } }"
        >
          Inicia sesión para confirmar
        </UButton>
        <p class="mt-2 text-center text-xs text-muted">
          Tu carrito se conserva mientras inicias sesión.
        </p>
      </template>
    </template>
  </section>
</template>
