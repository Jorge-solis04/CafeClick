<script setup lang="ts">
import { useCartStore } from '~/stores/cart'
import { useOrdersStore } from '~/stores/orders'
import type { Order } from '~/types/order'

definePageMeta({ allowedRoles: ['customer'] })

type ReorderNote = { message: string, toCart: boolean }

const ordersStore = useOrdersStore()
const cart = useCartStore()
const catalog = useCatalog()
const now = useNow(60000)

const reorderingId = ref<number | null>(null)
const reorderNotes = ref<Record<number, ReorderNote>>({})

const split = computed(() => splitCustomerOrders(ordersStore.orders))
const historyGroups = computed(() => groupOrdersByDay(split.value.history, new Date(now.value)))
const hasOrders = computed(() => ordersStore.orders.length > 0)

const showLoading = computed(() => (
  (ordersStore.listStatus === 'idle' || ordersStore.listStatus === 'loading') && !hasOrders.value
))
const showError = computed(() => ordersStore.listStatus === 'error' && !hasOrders.value)

function setNote(orderId: number, note: ReorderNote | null) {
  const next = { ...reorderNotes.value }
  if (note) {
    next[orderId] = note
  } else {
    delete next[orderId]
  }
  reorderNotes.value = next
}

function joinNames(names: string[]) {
  return new Intl.ListFormat('es-MX', { style: 'long', type: 'conjunction' }).format(names)
}

async function reorder(order: Order) {
  if (reorderingId.value !== null) {
    return
  }

  reorderingId.value = order.id
  setNote(order.id, null)

  try {
    if (catalog.status.value !== 'ready') {
      await catalog.load()
    }

    if (catalog.status.value !== 'ready') {
      setNote(order.id, { message: 'No se pudo cargar el menú. Revisa tu conexión e inténtalo de nuevo.', toCart: false })
      return
    }

    const plan = buildReorderPlan(order, catalog.products.value)

    if (plan.lines.length === 0) {
      setNote(order.id, { message: 'Los productos de este pedido ya no están en el menú.', toCart: false })
      return
    }

    const merged = cart.itemCount > 0
    const countBefore = cart.itemCount

    for (const line of plan.lines) {
      cart.addQuantity(line.product, line.quantity)
    }

    cart.reorderNotice = { orderId: order.id, itemCount: cart.itemCount - countBefore, merged }

    if (plan.missing.length > 0) {
      setNote(order.id, {
        message: `Agregamos el resto al carrito. Ya no está en el menú: ${joinNames(plan.missing)}.`,
        toCart: true,
      })
      return
    }

    await navigateTo('/')
  } finally {
    reorderingId.value = null
  }
}
</script>

<template>
  <div class="mx-auto max-w-2xl px-5 pt-10 pb-20 sm:px-8 lg:pt-14">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h1 class="font-display text-4xl font-semibold tracking-tight font-stretch-semi-condensed sm:text-5xl">
        Tus pedidos
      </h1>
      <StreamStatusBadge v-if="split.active.length" :state="ordersStore.connectionState" />
    </div>

    <div v-if="showLoading" aria-busy="true" class="mt-8 space-y-6">
      <span class="sr-only">Cargando tus pedidos…</span>
      <div aria-hidden="true" class="rounded-xl border border-line bg-surface p-6">
        <span class="block h-8 w-48 rounded-sm bg-ink/10" />
        <span class="mt-6 block h-1.5 rounded-full bg-ink/5" />
        <span class="mt-6 block h-4 w-40 rounded-sm bg-ink/5" />
      </div>
      <div aria-hidden="true" class="ticket-shadow">
        <div class="ticket-edge h-36 bg-surface p-5">
          <span class="block h-5 w-24 rounded-sm bg-ink/10" />
          <span class="mt-5 block h-4 w-44 rounded-sm bg-ink/5" />
        </div>
      </div>
    </div>

    <div v-else-if="showError" role="alert" class="mt-8 border-l-2 border-marigold py-1 pl-4">
      <p class="font-semibold">
        No se pudieron cargar tus pedidos.
      </p>
      <p class="mt-1 text-muted">
        Revisa tu conexión a internet y vuelve a intentarlo.
      </p>
      <button
        type="button"
        class="mt-3 h-8 rounded-md bg-leaf-soft px-4 text-sm font-semibold text-leaf-strong hover:bg-leaf hover:text-white"
        @click="ordersStore.fetchOrders('customer')"
      >
        Reintentar
      </button>
    </div>

    <div v-else-if="!hasOrders" class="mt-8">
      <p class="text-muted">
        Todavía no has hecho ningún pedido. Cuando confirmes uno, aquí verás cómo avanza y después quedará en tu historial.
      </p>
      <NuxtLink
        to="/"
        class="mt-4 inline-flex h-10 items-center rounded-md bg-leaf px-4 text-sm font-semibold text-white hover:bg-leaf-strong"
      >
        Ver el menú
      </NuxtLink>
    </div>

    <template v-else>
      <p v-if="ordersStore.errorMessage" role="alert" class="mt-6 border-l-2 border-marigold pl-3 text-sm">
        {{ ordersStore.errorMessage }} La información puede no estar al día.
      </p>

      <section v-if="split.active.length" aria-labelledby="active-heading" class="mt-8">
        <h2 id="active-heading" class="font-display text-2xl font-semibold tracking-tight">
          En curso
        </h2>
        <div class="mt-4 space-y-5">
          <ActiveOrderCard v-for="order in split.active" :key="order.id" :order="order" />
        </div>
      </section>

      <p v-else class="mt-8 text-muted">
        No tienes pedidos en curso.
        <NuxtLink to="/" class="font-semibold text-leaf-strong underline underline-offset-2">
          Pide algo del menú
        </NuxtLink>
      </p>

      <section v-if="historyGroups.length" aria-labelledby="history-heading" class="mt-12">
        <h2 id="history-heading" class="font-display text-2xl font-semibold tracking-tight">
          Pedidos anteriores
        </h2>

        <div v-for="group in historyGroups" :key="group.key" class="mt-6">
          <h3 class="border-b-2 border-ink/80 pb-1.5 text-sm font-semibold">
            {{ group.label }}
          </h3>
          <ul class="mt-4 space-y-5">
            <li v-for="order in group.orders" :key="order.id">
              <OrderHistoryTicket
                :order="order"
                :busy="reorderingId === order.id"
                :note="reorderNotes[order.id] ?? null"
                @reorder="reorder(order)"
              />
            </li>
          </ul>
        </div>
      </section>
    </template>
  </div>
</template>
