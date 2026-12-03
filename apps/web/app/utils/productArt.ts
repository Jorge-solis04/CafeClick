import type { Product } from '~/types/catalog'

export type ProductGlyph = 'coffee' | 'tea' | 'chocolate' | 'pastry' | 'bread' | 'bagel' | 'sandwich'

// Checked in order, so more specific words go first. Names are compared without accents and
// padded with spaces, so short words like ' te ' only match as whole words.
const glyphKeywords: { glyph: ProductGlyph, words: string[] }[] = [
  { glyph: 'sandwich', words: ['sandwich', 'torta', 'panini', 'baguette'] },
  { glyph: 'bagel', words: ['bagel', 'dona', 'donut', 'rosca'] },
  { glyph: 'chocolate', words: ['chocolate', 'cacao'] },
  { glyph: 'tea', words: [' te ', 'chai', 'matcha', 'infusion', 'tisana'] },
  { glyph: 'coffee', words: ['cafe', 'capuchino', 'cappuccino', 'latte', 'espresso', 'americano', 'moka', 'mocha', 'frappe'] },
  { glyph: 'pastry', words: ['croissant', 'cuerno', 'panque', 'muffin', 'galleta', 'pastel'] },
  { glyph: 'bread', words: ['concha', ' pan ', 'bolillo', 'dulce'] },
]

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
