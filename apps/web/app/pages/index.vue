<script setup lang="ts">
import { useCatalog } from '~/composables/useCatalog'
import { useCartStore } from '~/stores/cart'

definePageMeta({ allowedRoles: ['customer'], allowGuests: true })

const { products, status, load } = useCatalog()
const cart = useCartStore()
const menuSections = computed(() => groupProductsByCategory(products.value))
const placeholderCards = 6

const cartSheet = useTemplateRef<{ open: () => void }>('cartSheet')
const categoryNav = useTemplateRef<HTMLElement>('categoryNav')
const activeSectionKey = ref<string | null>(null)

const reorderNotice = computed(() => cart.reorderNotice)

function dismissReorderNotice() {
  cart.reorderNotice = null
}

// Marks the category whose section sits right under the sticky bar, or the last one at the bottom of the page.
function updateActiveSection() {
  const sections = menuSections.value
  if (sections.length === 0) {
    activeSectionKey.value = null
    return
  }

  const navBottom = (categoryNav.value?.getBoundingClientRect().bottom ?? 0) + 16
  const atPageBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
  let current = sections[0]!.key

  for (const section of sections) {
    const element = document.getElementById(`menu-section-${section.key}`)
    if (element && (atPageBottom || element.getBoundingClientRect().top <= navBottom)) {
      current = section.key
    }
  }

  activeSectionKey.value = current
}

let scrollFrame = 0
function onScroll() {
  cancelAnimationFrame(scrollFrame)
  scrollFrame = requestAnimationFrame(updateActiveSection)
}

watch(menuSections, () => nextTick(updateActiveSection))
watch(() => cart.itemCount, (itemCount) => {
  if (itemCount === 0) {
    dismissReorderNotice()
  }
})

onMounted(() => {
  void load()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  cancelAnimationFrame(scrollFrame)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  // The notice belongs to the visit that came from "Volver a pedir"; don't show it again later.
  dismissReorderNotice()
})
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

      <div role="status" aria-live="polite">
        <div
          v-if="reorderNotice"
          class="mt-6 flex gap-3 rounded-xl border border-leaf bg-leaf-soft p-4"
        >
          <span class="grid size-8 shrink-0 place-items-center rounded-full bg-leaf text-white" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" class="size-4">
              <path d="M4 10.5l4 4 8-9" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-sm leading-relaxed">
              <span v-if="reorderNotice.itemCount > 0" class="font-semibold">
                Agregamos {{ formatItemCount(reorderNotice.itemCount) }} del pedido #{{ reorderNotice.orderId }}.
              </span>
              <span v-else class="font-semibold">
                Los productos del pedido #{{ reorderNotice.orderId }} ya estaban en tu carrito con la cantidad máxima.
              </span>
              <template v-if="reorderNotice.merged">
                Se sumaron a lo que ya tenías en el carrito.
              </template>
              Revisa tu pedido antes de confirmarlo.
            </p>
            <div class="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                class="h-9 rounded-md bg-leaf px-3 text-sm font-semibold text-white hover:bg-leaf-strong pointer-coarse:h-11 lg:hidden"
                @click="cartSheet?.open()"
              >
                Ver pedido
              </button>
              <button
                type="button"
                class="h-9 rounded-md px-3 text-sm font-semibold text-leaf-strong hover:bg-leaf/10 pointer-coarse:h-11"
                @click="dismissReorderNotice"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      </div>

      <nav
        v-if="status === 'ready' && menuSections.length > 1"
        ref="categoryNav"
        aria-label="Categorías del menú"
        class="sticky top-0 z-[5] -mx-5 mt-6 bg-paper/90 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8"
      >
        <ul class="flex gap-2 overflow-x-auto">
          <li v-for="section in menuSections" :key="section.key">
            <a
              :href="`#menu-section-${section.key}`"
              :aria-current="activeSectionKey === section.key ? 'true' : undefined"
              class="inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors pointer-coarse:h-11"
              :class="activeSectionKey === section.key
                ? 'border-ink bg-ink text-paper'
                : 'border-line bg-surface hover:border-leaf hover:text-leaf-strong'"
              @click="activeSectionKey = section.key"
            >
              <ProductIllustration
                :glyph="section.key === 'drinks' ? 'coffee' : 'pastry'"
                class="size-5"
                :class="activeSectionKey === section.key
                  ? 'text-marigold'
                  : section.key === 'drinks' ? 'text-roast' : 'text-leaf'"
              />
              {{ section.title ?? 'Productos' }}
              <span
                class="font-normal tabular-nums"
                :class="activeSectionKey === section.key ? 'text-paper/70' : 'text-muted'"
              >{{ section.products.length }}</span>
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
    <CartSheet ref="cartSheet" />
    <OrderConfirmation />
  </div>
</template>
