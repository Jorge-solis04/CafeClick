import type { Product } from '~/types/catalog'

export type ProductGlyph =
  | 'coffee'
  | 'clayPot'
  | 'cappuccino'
  | 'latte'
  | 'tea'
  | 'chocolate'
  | 'pastry'
  | 'bread'
  | 'bagel'
  | 'sandwich'
  | 'juice'
  | 'cookie'

// Checked in order, so more specific words go first. Names are compared without accents and
// padded with spaces, so short words like ' te ' only match as whole words.
const glyphKeywords: { glyph: ProductGlyph, words: string[] }[] = [
  { glyph: 'sandwich', words: ['sandwich', 'torta', 'panini', 'baguette'] },
  { glyph: 'bagel', words: ['bagel', 'dona', 'donut', 'rosca'] },
  { glyph: 'juice', words: ['jugo', 'smoothie', 'licuado', 'limonada', 'naranjada'] },
  { glyph: 'cookie', words: ['galleta', 'cookie'] },
  { glyph: 'chocolate', words: ['chocolate', 'cacao'] },
  { glyph: 'tea', words: [' te ', 'chai', 'matcha', 'infusion', 'tisana'] },
  { glyph: 'clayPot', words: [' olla ', 'canela', 'piloncillo'] },
  { glyph: 'cappuccino', words: ['capuchino', 'cappuccino', 'flat white'] },
  { glyph: 'latte', words: ['latte', 'frappe', 'moka', 'mocha', 'con leche'] },
  { glyph: 'coffee', words: ['cafe', 'espresso', 'americano'] },
  { glyph: 'pastry', words: ['croissant', 'cuerno', 'panque', 'muffin', 'pastel'] },
  { glyph: 'bread', words: ['concha', ' pan ', 'bolillo', 'dulce'] },
]

export type ProductArt = {
  label: string
  tone: 'roast' | 'leaf' | 'marigold'
}

const artByGlyph: Record<ProductGlyph, ProductArt> = {
  coffee: { label: 'Café', tone: 'roast' },
  clayPot: { label: 'Café tradicional', tone: 'marigold' },
  cappuccino: { label: 'Café con espuma', tone: 'roast' },
  latte: { label: 'Café con leche', tone: 'marigold' },
  tea: { label: 'Té e infusiones', tone: 'leaf' },
  chocolate: { label: 'Chocolate', tone: 'roast' },
  pastry: { label: 'Panadería', tone: 'marigold' },
  bread: { label: 'Pan dulce', tone: 'leaf' },
  bagel: { label: 'Panadería', tone: 'roast' },
  sandwich: { label: 'Para comer', tone: 'leaf' },
  juice: { label: 'Bebida fría', tone: 'marigold' },
  cookie: { label: 'Galletas', tone: 'roast' },
}

export const productToneClasses: Record<ProductArt['tone'], { art: string, pattern: string }> = {
  roast: { art: 'bg-crema text-roast', pattern: 'text-roast/10' },
  leaf: { art: 'bg-leaf-soft text-leaf', pattern: 'text-leaf/10' },
  marigold: { art: 'bg-marigold-soft text-roast', pattern: 'text-marigold/25' },
}

function normalize(text: string) {
  return ` ${text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()} `
}

export function productGlyph(product: Pick<Product, 'name' | 'category'>): ProductGlyph {
  const name = normalize(product.name)
  const match = glyphKeywords.find(({ words }) => words.some((word) => name.includes(word)))

  if (match) {
    return match.glyph
  }

  return product.category === 'drinks' ? 'coffee' : 'pastry'
}

export function productArt(glyph: ProductGlyph): ProductArt {
  return artByGlyph[glyph]
}
