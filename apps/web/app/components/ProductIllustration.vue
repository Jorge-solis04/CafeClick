<script setup lang="ts">
import type { ProductGlyph } from '~/utils/productArt'

defineProps<{
  glyph: ProductGlyph
}>()
</script>

<template>
  <svg
    viewBox="0 0 64 64"
    fill="none"
    stroke="currentColor"
    stroke-width="2.25"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="glyph === 'coffee'">
      <path d="M26 10c-2 3 2 5 0 8M34 8c-2 3 2 5 0 8" />
      <path d="M14 24h34v12a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14z" fill="currentColor" fill-opacity=".12" />
      <path d="M48 28h3a6 6 0 0 1 0 12h-4" />
      <path d="M10 56h44" />
    </template>

    <template v-else-if="glyph === 'clayPot'">
      <path d="M38 5l-7 17M42 6l-7 17" />
      <path d="M20 22h24" />
      <path d="M22 22l1 5c-7 3-11 9-11 15a11 11 0 0 0 11 11h18a11 11 0 0 0 11-11c0-6-4-12-11-15l1-5" fill="currentColor" fill-opacity=".12" />
      <path d="M52 33c6 0 7 9 0 11" />
      <path d="M16 40h32" />
      <path d="M22 46h2M31 46h2M40 46h2" />
      <path d="M10 58h44" />
    </template>

    <template v-else-if="glyph === 'cappuccino'">
      <path d="M24 8c-2 3 2 5 0 8M33 8c-2 3 2 5 0 8" />
      <path d="M11 26h38v6a16 16 0 0 1-16 16h-6a16 16 0 0 1-16-16z" fill="currentColor" fill-opacity=".12" />
      <ellipse cx="30" cy="26" rx="19" ry="4.5" fill="currentColor" fill-opacity=".25" />
      <path d="M30 29.5c-3-2.5-5.5-.5-3.5 1.2M30 29.5c3-2.5 5.5-.5 3.5 1.2" />
      <path d="M49 30h2a5 5 0 0 1 0 10h-4" />
      <path d="M8 54c6 4 38 4 44 0" />
    </template>

    <template v-else-if="glyph === 'latte'">
      <path d="M20 10h24l-3.5 43a4 4 0 0 1-4 3.5h-9a4 4 0 0 1-4-3.5z" fill="currentColor" fill-opacity=".12" />
      <path d="M21 18h22" />
      <path d="M22.5 30h19" />
      <path d="M23.5 42h17" fill="none" />
      <path d="M38 4l-4 22" />
      <path d="M27 23h.01M33 36h.01M29 48h.01" stroke-width="3" />
    </template>

    <template v-else-if="glyph === 'tea'">
      <path d="M30 8v12" />
      <rect x="26" y="20" width="8" height="8" rx="1" fill="currentColor" fill-opacity=".25" />
      <path d="M14 28h34l-3 18a6 6 0 0 1-6 5H23a6 6 0 0 1-6-5z" fill="currentColor" fill-opacity=".12" />
      <path d="M47 32h3a5 5 0 0 1 0 10h-3" />
      <path d="M12 56h40" />
    </template>

    <template v-else-if="glyph === 'chocolate'">
      <path d="M22 18c2-4 7-4 9 0 2-4 7-4 9 0" />
      <path d="M16 22h30v16a13 13 0 0 1-13 13h-4a13 13 0 0 1-13-13z" fill="currentColor" fill-opacity=".12" />
      <path d="M16 27c5 3 9-3 15 0s10 3 15 0" />
      <path d="M46 27h3a6 6 0 0 1 0 12h-3" />
      <path d="M12 56h40" />
    </template>

    <template v-else-if="glyph === 'bread'">
      <path d="M10 42c0-14 10-24 22-24s22 10 22 24z" fill="currentColor" fill-opacity=".12" />
      <path d="M10 42c0 4 4 6 8 6h28c4 0 8-2 8-6" />
      <path d="M22 26l6 15M32 22v19M42 26l-6 15M15 34l9 7M49 34l-9 7" />
    </template>

    <template v-else-if="glyph === 'bagel'">
      <ellipse cx="32" cy="34" rx="22" ry="16" fill="currentColor" fill-opacity=".12" />
      <ellipse cx="32" cy="34" rx="7" ry="4.5" />
      <path d="M17 28l2 1M24 22l1 2M40 22l-1 2M47 28l-2 1M20 41l2-1M44 41l-2-1" />
    </template>

    <template v-else-if="glyph === 'sandwich'">
      <path d="M8 30L32 16l24 14z" fill="currentColor" fill-opacity=".12" />
      <path d="M10 34c4 3 8-3 12 0s8 3 12 0 8-3 12 0 6 2 8 0" />
      <path d="M10 40h44" />
      <path d="M8 46L32 54l24-8z" fill="currentColor" fill-opacity=".12" />
    </template>

    <template v-else-if="glyph === 'juice'">
      <path d="M40 4l-6 14" />
      <path d="M18 18h28l-4 36a4 4 0 0 1-4 3.5H26a4 4 0 0 1-4-3.5z" fill="currentColor" fill-opacity=".12" />
      <path d="M19.5 30h25" />
      <circle cx="46" cy="18" r="7" fill="currentColor" fill-opacity=".25" />
      <path d="M46 11v14M39 18h14" />
      <path d="M28 40h.01M36 46h.01M30 50h.01" stroke-width="3" />
    </template>

    <template v-else-if="glyph === 'cookie'">
      <path d="M32 10a22 22 0 1 0 22 22 7 7 0 0 1-8-8 7 7 0 0 1-8-8 7 7 0 0 1-6-6z" fill="currentColor" fill-opacity=".12" />
      <path d="M22 26h.01M30 38h.01M40 34h.01M24 42h.01M36 46h.01" stroke-width="4.5" />
    </template>

    <template v-else>
      <path d="M32 18c-6 0-10 8-10 18s4 14 10 14 10-4 10-14-4-18-10-18z" fill="currentColor" fill-opacity=".12" />
      <path d="M22 30c-6-2-12 2-14 10 4 4 10 6 15 4M42 30c6-2 12 2 14 10-4 4-10 6-15 4" />
      <path d="M27 24c2 2 8 2 10 0M24 36c4 2 12 2 16 0" />
    </template>
  </svg>
</template>
