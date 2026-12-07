import { createPortal } from 'react-dom'
import { RecipeImageCard } from './RecipeImageCard'
import type { Recipe } from '@shared/types'

/**
 * The recipe as the printed page, the same layout as the shared image. It sits outside the app
 * in the document body and shows only when printing (see the print rules in globals.css).
 */
export function PrintRecipe({ recipe }: { recipe: Recipe }) {
  return createPortal(
    <div id="print-recipe">
      <RecipeImageCard recipe={recipe} fitPage />
    </div>,
    document.body
  )
}
