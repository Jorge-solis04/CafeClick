<script setup lang="ts">
import type { Order } from '~/types/order'

definePageMeta({ allowedRoles: ['kitchen'] })

useHead({ title: 'Historial · Cocina · CaféClick' })

const historyLimit = 100

const orders = ref<Order[]>([])
const status = ref<'loading' | 'ready' | 'error'>('loading')
const search = ref('')
const now = useNow(60000)

const filteredOrders = computed(() => {
  const query = search.value.trim().replace(/^#/, '').toLowerCase()
  if (!query) {
    return orders.value
  }

  return orders.value.filter((order) => (
    String(order.id) === query
    || order.items.some((item) => item.name.toLowerCase().includes(query))
  ))
})

const dayGroups = computed(() => groupOrdersByDay(filteredOrders.value, new Date(now.value))
  .map((group) => ({ ...group, summary: summarizeOrders(group.orders) })))

const todaySummary = computed(() => summarizeOrders(
  orders.value.filter((order) => orderDayLabel(new Date(order.createdAt), new Date(now.value)) === 'Hoy'),
))

function itemCount(order: Order) {
  return order.items.reduce((sum, item) => sum + item.quantity, 0)
}

async function load() {
  status.value = 'loading'

  try {
    const response = await apiFetch<{ orders: Order[] }>('/api/orders/history')
    orders.value = response.orders
    status.value = 'ready'
  } catch {
    status.value = 'error'
  }
}

onMounted(load)
</script>

<template>
  <div class="mx-auto max-w-5xl px-5 pt-10 pb-20 sm:px-8 lg:pt-14">
    <UButton to="/cocina" icon="i-lucide-arrow-left" color="neutral" variant="link" class="-ml-2.5 px-2.5">
      Tablero de cocina
    </UButton>

    <div class="mt-2 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="font-display text-4xl font-semibold tracking-tight font-stretch-semi-condensed sm:text-5xl">
          Historial
        </h1>
        <p class="mt-2 max-w-prose text-muted">
          Los últimos {{ historyLimit }} pedidos entregados, del más reciente al más antiguo.
        </p>
      </div>
      <UButton
        icon="i-lucide-refresh-cw"
        color="neutral"
        variant="outline"
        :loading="status === 'loading'"
        @click="load"
      >
        Actualizar
      </UButton>
    </div>

    <div v-if="status === 'loading' && orders.length === 0" aria-busy="true" class="mt-8 space-y-3">
      <span class="sr-only">Cargando el historial…</span>
      <span v-for="row in 4" :key="row" aria-hidden="true" class="block h-16 animate-pulse rounded-xl bg-ink/5" />
    </div>

    <div v-else-if="status === 'error'" role="alert" class="mt-8 border-l-2 border-marigold py-1 pl-4">
      <p class="font-semibold">
        No se pudo cargar el historial.
      </p>
      <p class="mt-1 text-muted">
        Revisa tu conexión a internet y vuelve a intentarlo.
      </p>
      <UButton class="mt-3" variant="soft" @click="load">
        Reintentar
      </UButton>
    </div>

    <div v-else-if="orders.length === 0" class="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <UIcon name="i-lucide-history" class="size-10 text-muted" />
      <p class="mt-3 font-semibold">
        Todavía no hay pedidos entregados
      </p>
      <p class="mt-1 text-sm text-muted">
        Cuando marques un pedido como entregado, aparecerá aquí.
      </p>
    </div>

    <template v-else>
      <dl class="mt-8 grid grid-cols-2 gap-3 sm:max-w-md">
        <div class="rounded-xl border border-line bg-surface p-4">
          <dt class="text-sm text-muted">
            Entregados hoy
          </dt>
          <dd class="mt-1 font-display text-3xl font-semibold tabular-nums">
            {{ todaySummary.count }}
          </dd>
        </div>
        <div class="rounded-xl border border-line bg-surface p-4">
          <dt class="text-sm text-muted">
            Vendido hoy
          </dt>
          <dd class="mt-1 font-display text-3xl font-semibold tabular-nums">
            {{ formatCents(todaySummary.totalCents) }}
          </dd>
        </div>
      </dl>

      <UInput
        v-model="search"
        icon="i-lucide-search"
        placeholder="Buscar por folio o producto"
        size="lg"
        class="mt-8 w-full sm:max-w-sm"
        aria-label="Buscar en el historial por folio o producto"
      />

      <p v-if="dayGroups.length === 0" class="mt-8 text-muted">
        Ningún pedido coincide con “{{ search }}”.
      </p>

      <section
        v-for="group in dayGroups"
        :key="group.key"
        :aria-labelledby="`history-day-${group.key}`"
        class="mt-8"
      >
        <div class="flex items-baseline justify-between gap-4 border-b-2 border-ink/80 pb-2">
          <h2 :id="`history-day-${group.key}`" class="font-display text-xl font-semibold tracking-tight">
            {{ group.label }}
          </h2>
          <p class="text-sm text-muted tabular-nums">
            {{ group.summary.count === 1 ? '1 pedido' : `${group.summary.count} pedidos` }} · {{ formatCents(group.summary.totalCents) }}
          </p>
        </div>

        <ul class="divide-y divide-line">
          <li
            v-for="order in group.orders"
            :key="order.id"
            class="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1 py-4 sm:grid-cols-[4.5rem_5rem_minmax(0,1fr)_auto]"
          >
            <span class="font-display text-lg font-semibold tabular-nums">#{{ order.id }}</span>
            <time :datetime="order.createdAt" class="hidden pt-0.5 text-sm text-muted tabular-nums sm:block">
              {{ formatOrderTime(order.createdAt) }}
            </time>
            <div class="min-w-0 pt-0.5">
              <p class="text-sm leading-relaxed">
                <template v-for="(item, index) in order.items" :key="item.productId">
                  <span class="font-semibold tabular-nums">{{ item.quantity }}×</span> {{ item.name }}<span v-if="index < order.items.length - 1">, </span>
                </template>
              </p>
              <p class="mt-0.5 text-xs text-muted sm:hidden">
                {{ formatOrderTime(order.createdAt) }} · {{ formatItemCount(itemCount(order)) }}
              </p>
              <p class="mt-0.5 hidden text-xs text-muted sm:block">
                {{ formatItemCount(itemCount(order)) }}
              </p>
            </div>
            <span class="pt-0.5 font-semibold tabular-nums">{{ formatPrice(order.total) }}</span>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>
