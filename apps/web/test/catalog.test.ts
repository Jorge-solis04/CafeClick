import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatOptionCount } from '../app/utils/money.ts'
import { productGlyph } from '../app/utils/productArt.ts'

test('menu cards pick an illustration from the product name, ignoring accents and case', () => {
  assert.equal(productGlyph({ name: 'Café americano', category: 'drinks' }), 'coffee')
  assert.equal(productGlyph({ name: 'Café de olla', category: 'drinks' }), 'clayPot')
  assert.equal(productGlyph({ name: 'Capuchino', category: 'drinks' }), 'cappuccino')
  assert.equal(productGlyph({ name: 'Latte', category: 'drinks' }), 'latte')
  assert.equal(productGlyph({ name: 'Té chai', category: 'drinks' }), 'tea')
  assert.equal(productGlyph({ name: 'Chocolate caliente', category: 'drinks' }), 'chocolate')
  assert.equal(productGlyph({ name: 'Croissant', category: 'food' }), 'pastry')
  assert.equal(productGlyph({ name: 'Galleta de chispas', category: 'food' }), 'cookie')
  assert.equal(productGlyph({ name: 'Smoothie de fresa', category: 'drinks' }), 'juice')
  assert.equal(productGlyph({ name: 'Matcha latte', category: 'drinks' }), 'tea')
  assert.equal(productGlyph({ name: 'Concha', category: 'food' }), 'bread')
  assert.equal(productGlyph({ name: 'Bagel con queso crema', category: 'food' }), 'bagel')
  assert.equal(productGlyph({ name: 'SÁNDWICH de jamón y queso', category: 'food' }), 'sandwich')
})

test('menu cards fall back to the category illustration for unknown products', () => {
  assert.equal(productGlyph({ name: 'Agua mineral', category: 'drinks' }), 'coffee')
  assert.equal(productGlyph({ name: 'Ensalada', category: 'food' }), 'pastry')
  // "te" only matches as a whole word, so "Tamal de elote" is not tea.
  assert.equal(productGlyph({ name: 'Tamal de elote', category: 'food' }), 'pastry')
})

test('menu sections count their options', () => {
  assert.equal(formatOptionCount(1), '1 opción')
  assert.equal(formatOptionCount(6), '6 opciones')
})
