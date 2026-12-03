<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import { useSessionStore } from '~/stores/session'

const session = useSessionStore()
const route = useRoute()
// The menu and the kitchen board are wider than the other pages; the header follows so they line up.
const headerWidthClasses: Record<string, string> = {
  '/': 'max-w-7xl 2xl:max-w-[96rem]',
  '/cocina': 'max-w-7xl',
}
const headerWidthClass = computed(() => headerWidthClasses[route.path] ?? 'max-w-6xl')

const roleLabels = { customer: 'Cliente', kitchen: 'Cocina' } as const

const accountItems = computed<DropdownMenuItem[][]>(() => {
  const user = session.user
  if (!user) {
    return []
  }

  const navigation: DropdownMenuItem[] = user.role === 'customer'
    ? [{ label: 'Menú', icon: 'i-lucide-utensils', to: '/' }, { label: 'Tus pedidos', icon: 'i-lucide-receipt-text', to: '/pedido' }]
    : [{ label: 'Tablero de cocina', icon: 'i-lucide-chef-hat', to: '/cocina' }, { label: 'Historial', icon: 'i-lucide-history', to: '/cocina/historial' }]

  return [
    [{ type: 'label', label: user.email, avatar: { alt: user.email } }],
    navigation,
    [{ label: 'Cerrar sesión', icon: 'i-lucide-log-out', color: 'error', onSelect: logout }],
  ]
})

useOrderStream()

async function logout() {
  await session.logout()
  await navigateTo('/login')
}
</script>

<template>
  <UApp>
    <div class="min-h-dvh">
      <header class="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur">
        <div class="mx-auto flex h-16 items-center justify-between gap-4 px-5 sm:px-8" :class="headerWidthClass">
          <NuxtLink
            :to="session.user ? homePathFor(session.user.role) : '/'"
            class="font-display text-2xl font-bold tracking-tight font-stretch-semi-condensed"
          >
            CaféClick
          </NuxtLink>

          <div v-if="session.user" class="flex min-w-0 items-center gap-3 text-sm">
            <OrderTrackingLink v-if="session.user.role === 'customer'" />
            <UDropdownMenu :items="accountItems" :content="{ align: 'end' }" :ui="{ content: 'w-60' }">
              <UButton
                color="neutral"
                variant="ghost"
                class="gap-2 rounded-full p-1 sm:pr-3"
                :aria-label="`Cuenta de ${session.user.email}`"
              >
                <UAvatar :alt="session.user.email" size="sm" :ui="{ root: 'bg-leaf', fallback: 'font-semibold text-white' }" />
                <span class="hidden text-left leading-tight sm:block">
                  <span class="block font-semibold text-ink">{{ session.user.email.split('@')[0] }}</span>
                  <span class="block text-xs text-muted">{{ roleLabels[session.user.role] }}</span>
                </span>
                <UIcon name="i-lucide-chevron-down" class="hidden size-4 text-muted sm:block" />
              </UButton>
            </UDropdownMenu>
          </div>
          <UButton
            v-else-if="route.path !== '/login'"
            :to="{ path: '/login', query: { redirect: route.fullPath } }"
            icon="i-lucide-log-in"
            variant="soft"
          >
            Iniciar sesión
          </UButton>
        </div>
      </header>

      <main>
        <NuxtPage />
      </main>
    </div>
  </UApp>
</template>
