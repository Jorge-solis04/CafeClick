<script setup lang="ts">
import { useCartStore } from '~/stores/cart'

const cart = useCartStore()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')

function open() {
  dialog.value?.showModal()
}

defineExpose({ open })

function close() {
  dialog.value?.close()
}

function closeOnBackdropClick(event: MouseEvent) {
  if (event.target === dialog.value) {
    close()
  }
}

watch(() => cart.itemCount, (itemCount) => {
  if (itemCount === 0) {
    close()
  }
})
</script>

<template>
  <div
    v-if="cart.itemCount"
    class="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface/95 px-5 shadow-[0_-8px_24px_rgb(29_39_33/0.08)] backdrop-blur pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
  >
    <div class="mx-auto flex max-w-xl items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <span class="relative grid size-11 place-items-center rounded-xl bg-ink text-marigold">
          <UIcon name="i-lucide-shopping-bag" class="size-5" />
          <span class="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-marigold px-1 text-xs font-bold text-ink tabular-nums" aria-hidden="true">
            {{ cart.itemCount }}
          </span>
        </span>
        <div>
          <p class="text-sm text-muted">
            {{ formatItemCount(cart.itemCount) }}
          </p>
          <p class="font-display text-xl font-semibold tabular-nums">
            {{ formatCents(cart.subtotalCents) }}
          </p>
        </div>
      </div>
      <UButton
        size="xl"
        trailing-icon="i-lucide-arrow-right"
        aria-haspopup="dialog"
        @click="open"
      >
        Ver pedido
      </UButton>
    </div>
  </div>

  <dialog
    ref="dialog"
    class="m-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-lg bg-surface p-0 text-ink"
    aria-label="Tu pedido"
    @click="closeOnBackdropClick"
  >
    <div class="mx-auto max-w-xl px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div class="flex justify-end">
        <button
          type="button"
          class="-mr-2 rounded-md px-3 py-2 text-sm font-medium text-muted hover:text-ink pointer-coarse:py-3"
          @click="close"
        >
          Cerrar
        </button>
      </div>
      <CartSummary />
    </div>
  </dialog>
</template>
