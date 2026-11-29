import { describe, expect, it } from 'vitest'
import {
  ingredientsToMarkdownLines,
  normalizeIngredients,
  parseStoredIngredients,
} from '../ingredients'

describe('normalizeIngredients', () => {
  it('trims text and drops empty items', () => {
    expect(normalizeIngredients([{ label: ' Dough ', items: [' flour ', '', '  '] }])).toEqual([
      { label: 'Dough', items: ['flour'] },
    ])
  })

  it('drops unlabelled groups without items but keeps labelled ones', () => {
    expect(
      normalizeIngredients([
        { label: '', items: [''] },
        { label: 'Sauce', items: [] },
      ])
    ).toEqual([{ label: 'Sauce', items: [] }])
  })

  it('turns a single blank group into no ingredients', () => {
    expect(normalizeIngredients([{ label: '', items: [] }])).toEqual([])
  })
})

describe('ingredientsToMarkdownLines', () => {
  it('writes headings only for labelled groups', () => {
    expect(
      ingredientsToMarkdownLines([
        { label: '', items: ['salt'] },
        { label: 'Sauce', items: ['tomato'] },
      ])
    ).toEqual(['- salt', '### Sauce', '- tomato'])
  })
})

describe('parseStoredIngredients', () => {
  it('wraps legacy string lists in one group', () => {
    expect(parseStoredIngredients(['a', 'b'])).toEqual([{ label: '', items: ['a', 'b'] }])
  })

  it('falls back to no ingredients for unusable values', () => {
    expect(parseStoredIngredients(null)).toEqual([])
    expect(parseStoredIngredients(['a', { label: 'x', items: [] }])).toEqual([])
    expect(parseStoredIngredients([{ label: 'x' }])).toEqual([])
  })
})
