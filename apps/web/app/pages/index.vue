<script setup lang="ts">
import { useCatalog } from '~/composables/useCatalog'

definePageMeta({ allowedRoles: ['customer'], allowGuests: true })

const { products, status, load } = useCatalog()
const menuSections = computed(() => groupProductsByCategory(products.value))
const placeholderCards = 6

onMounted(load)
</script>

<template>
  <div class="mx-auto grid max-w-6xl gap-x-12 px-5 pt-8 pb-56 sm:px-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:pt-12 lg:pb-36">
    <section aria-labelledby="menu-heading" class="min-w-0">
      <div class="relative overflow-hidden rounded-2xl bg-ink px-6 py-7 text-paper sm:px-8 sm:py-9">
        <ProductIllustration
          glyph="coffee"
          class="pointer-events-none absolute -right-6 -bottom-8 hidden size-52 text-marigold opacity-25 sm:block"
        />
        <p class="text-sm font-semibold tracking-wide text-marigold uppercase">
          Cafetería universitaria
        </p>
        <h1 id="menu-heading" class="mt-1 font-display text-4xl font-semibold tracking-tight font-stretch-semi-condensed sm:text-5xl">
          Menú
        </h1>
        <p class="relative mt-2 max-w-md text-paper/80">
          Elige lo que quieras, revisa tu pedido y confírmalo. Te avisamos cuando esté listo para recoger.
        </p>
      </div>

      <nav
        v-if="status === 'ready' && menuSections.length > 1"
        aria-label="Categorías del menú"
        class="sticky top-0 z-[5] -mx-5 mt-6 bg-paper/90 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8"
      >
        <ul class="flex gap-2 overflow-x-auto">
          <li v-for="section in menuSections" :key="section.key">
            <a
              :href="`#menu-section-${section.key}`"
              class="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold whitespace-nowrap hover:border-leaf hover:text-leaf-strong"
            >
              <ProductIllustration
                :glyph="section.key === 'drinks' ? 'coffee' : 'pastry'"
                class="size-5"
                :class="section.key === 'drinks' ? 'text-roast' : 'text-leaf'"
              />
              {{ section.title ?? 'Productos' }}
              <span class="font-normal text-muted tabular-nums">{{ section.products.length }}</span>
            </a>
          </li>
        </ul>
      </nav>

      <div class="mt-6">
        <ul
          v-if="status === 'loading'"
          aria-busy="true"
          class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
        >
          <li class="sr-only">Cargando el menú…</li>
          <li
            v-for="index in placeholderCards"
            :key="index"
            aria-hidden="true"
            class="overflow-hidden rounded-xl border border-line bg-surface"
          >
            <span class="block h-24 animate-pulse bg-ink/5 sm:h-32" />
            <span class="m-3 block h-4 w-3/4 rounded-sm bg-ink/10 sm:m-4" />
            <span class="mx-3 block h-4 w-1/3 rounded-sm bg-ink/5 sm:mx-4" />
            <span class="m-3 block h-9 rounded-md bg-ink/5 sm:m-4" />
          </li>
        </ul>

        <div v-else-if="status === 'error'" role="alert" class="border-l-2 border-marigold py-1 pl-4">
          <p class="font-semibold">
            No se pudo cargar el menú.
          </p>
          <p class="mt-1 text-muted">
            Revisa tu conexión a internet y vuelve a intentarlo.
          </p>
          <button
            type="button"
            class="mt-3 h-8 rounded-md bg-leaf-soft px-4 text-sm font-semibold text-leaf-strong hover:bg-leaf hover:text-white"
            @click="load"
          >
            Reintentar
          </button>
        </div>

        <p v-else-if="products.length === 0" class="text-muted">
          Todavía no hay productos en el menú. Vuelve a revisar más tarde.
        </p>

        <div v-else class="space-y-10">
          <section
            v-for="section in menuSections"
            :id="`menu-section-${section.key}`"
            :key="section.key"
            class="scroll-mt-20"
            :aria-labelledby="section.title ? `menu-section-title-${section.key}` : undefined"
          >
            <div v-if="section.title" class="mb-4 flex items-baseline justify-between gap-4 border-b border-ink/80 pb-2">
              <h2
                :id="`menu-section-title-${section.key}`"
                class="font-display text-2xl font-semibold tracking-tight font-stretch-semi-condensed"
              >
                {{ section.title }}
              </h2>
              <span class="text-sm text-muted">{{ formatOptionCount(section.products.length) }}</span>
            </div>
            <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              <MenuItemCard v-for="product in section.products" :key="product.id" :product="product" />
            </ul>
          </section>
        </div>
      </div>
    </section>

    <aside class="hidden lg:block">
      <div class="sticky top-6 rounded-xl border border-line bg-surface p-5 shadow-sm">
        <CartSummary />
      </div>
    </aside>

    <OrderTrackerBar />
    <CartSheet />
    <OrderConfirmation />
  </div>
</template>
