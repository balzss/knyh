import { normalizeIngredients } from '../shared/ingredients'
import { parseTotalTime } from '../shared/time'
import type { Recipe } from '../shared/types'

type Labels = { ingredients: string; instructions: string }
type PageRecipe = Pick<
  Recipe,
  'title' | 'ingredients' | 'instructions' | 'yield' | 'totalTime' | 'tags'
>

/**
 * The recipe as plain semantic HTML. The app is a single page app, so crawlers and AI agents that
 * don't run scripts would otherwise see an empty page. React replaces it as soon as it mounts.
 */
export function recipeToHtml(recipe: PageRecipe, labels: Labels, time: string): string {
  const details = [recipe.yield, time].filter(Boolean).join(' · ')
  const groups = normalizeIngredients(recipe.ingredients)
    .map(
      (group) =>
        (group.label ? `<h3>${escapeHtml(group.label)}</h3>` : '') +
        `<ul>${group.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
    )
    .join('')
  const steps = recipe.instructions.map((step) => `<li>${escapeHtml(step)}</li>`).join('')

  return (
    `<main><h1>${escapeHtml(recipe.title)}</h1>` +
    (details ? `<p>${escapeHtml(details)}</p>` : '') +
    (groups ? `<h2>${escapeHtml(labels.ingredients)}</h2>${groups}` : '') +
    (steps ? `<h2>${escapeHtml(labels.instructions)}</h2><ol>${steps}</ol>` : '') +
    `</main>`
  )
}

/** schema.org Recipe data, which search engines and AI agents know how to read. */
export function recipeToJsonLd(recipe: PageRecipe, url: string): string {
  const total = parseTotalTime(recipe.totalTime)
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: recipe.title,
    url,
    ...(recipe.yield && { recipeYield: recipe.yield }),
    ...(total && { totalTime: `PT${total.hours}H${total.minutes}M` }),
    ...(recipe.tags.length && { keywords: recipe.tags.map((tag) => tag.displayName).join(', ') }),
    recipeIngredient: normalizeIngredients(recipe.ingredients).flatMap((group) => group.items),
    recipeInstructions: recipe.instructions.map((text) => ({ '@type': 'HowToStep', text })),
  }
  // A "<" inside a script element could end it early, so it is written as a unicode escape.
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}
