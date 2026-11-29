import type { GroupData } from './types'

export const MAX_INGREDIENT_GROUPS = 50
export const MAX_GROUP_LABEL_LENGTH = 100
export const MAX_INGREDIENT_LENGTH = 300

export function isGroupData(value: unknown): value is GroupData {
  if (typeof value !== 'object' || value === null) return false
  const { label, items } = value as Record<string, unknown>
  return (
    typeof label === 'string' &&
    Array.isArray(items) &&
    items.every((item) => typeof item === 'string')
  )
}

/**
 * Read ingredients from storage of unknown shape. Legacy `string[]` becomes one unlabelled group
 * and anything unusable becomes `[]`, so one bad value can't take a whole list down.
 */
export function parseStoredIngredients(value: unknown): GroupData[] {
  if (!Array.isArray(value)) return []
  if (value.every((entry) => typeof entry === 'string')) {
    return normalizeIngredients(value.length ? [{ label: '', items: value }] : [])
  }
  return value.every(isGroupData) ? value : []
}

/**
 * Bring ingredients into their canonical shape: text is trimmed, empty items are dropped and so
 * are unlabelled groups left without items. "No ingredients" is always `[]`.
 */
export function normalizeIngredients(groups: GroupData[]): GroupData[] {
  return groups
    .map((group) => ({
      label: group.label.trim(),
      items: group.items.map((item) => item.trim()).filter((item) => item !== ''),
    }))
    .filter((group) => group.label !== '' || group.items.length > 0)
}

/** Markdown lines for the ingredients. Labelled groups become `### Label` headings. */
export function ingredientsToMarkdownLines(groups: GroupData[]): string[] {
  return normalizeIngredients(groups).flatMap((group) => [
    ...(group.label ? [`### ${group.label}`] : []),
    ...group.items.map((item) => `- ${item}`),
  ])
}
