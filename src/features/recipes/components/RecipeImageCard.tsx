import { useTranslations } from 'use-intl'
import { useFormatTotalTime } from '@/features/recipes/hooks/use-format-total-time'
import type { Recipe } from '@shared/types'

/** Width of the exported image in CSS pixels. The height follows the content. */
export const RECIPE_IMAGE_WIDTH = 720

const color = {
  background: '#ffffff',
  text: '#1c1917',
  muted: '#78716c',
}

type RecipeImageCardProps = {
  recipe: Recipe
  /** The element that gets rendered into the image */
  cardRef?: React.Ref<HTMLDivElement>
  /** Fills the width it is given with no padding, for the printed page, instead of the image width */
  fitPage?: boolean
}

/**
 * The recipe laid out for an image. It uses fixed light colors and inline styles, so the image
 * looks the same whatever theme or screen size the visitor has. The printed page uses it too.
 */
export function RecipeImageCard({ recipe, cardRef, fitPage }: RecipeImageCardProps) {
  const t = useTranslations('RecipeView')
  const formatTotalTime = useFormatTotalTime()
  const details = [recipe.yield, formatTotalTime(recipe.totalTime)].filter(Boolean).join('  ·  ')
  const ingredientGroups = recipe.ingredients.filter((group) => group.items.length > 0)

  const heading: React.CSSProperties = {
    margin: '32px 0 12px',
    fontSize: 14,
    fontWeight: 600,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: color.muted,
    breakAfter: 'avoid',
  }

  return (
    <div
      ref={cardRef}
      style={{
        width: fitPage ? '100%' : RECIPE_IMAGE_WIDTH,
        boxSizing: 'border-box',
        padding: fitPage ? 0 : 28,
        background: color.background,
        color: color.text,
        fontFamily:
          'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        fontSize: 18,
        lineHeight: 1.5,
      }}
    >
      <h1 style={{ margin: 0, fontSize: 40, lineHeight: 1.15, fontWeight: 700 }}>{recipe.title}</h1>
      {details && <div style={{ marginTop: 8, color: color.muted }}>{details}</div>}

      {ingredientGroups.length > 0 && (
        <>
          <h2 style={heading}>{t('ingredients')}</h2>
          {ingredientGroups.map((group, groupIndex) => (
            <div key={groupIndex} style={{ marginBottom: 16 }}>
              {group.label && <h3 style={{ margin: '0 0 4px', fontSize: 20 }}>{group.label}</h3>}
              <ul style={{ margin: 0, paddingLeft: 28, listStyle: 'disc' }}>
                {group.items.map((item, itemIndex) => (
                  <li key={itemIndex} style={{ padding: '2px 0 2px 4px', breakInside: 'avoid' }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </>
      )}

      {recipe.instructions.length > 0 && (
        <>
          <h2 style={heading}>{t('instructions')}</h2>
          <ol style={{ margin: 0, paddingLeft: 28, listStyle: 'decimal' }}>
            {recipe.instructions.map((step, index) => (
              <li key={index} style={{ marginBottom: 12, paddingLeft: 4, breakInside: 'avoid' }}>
                {step}
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  )
}
