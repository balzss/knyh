import { useEffect, useRef, useState } from 'react'
import { RECIPE_IMAGE_WIDTH, RecipeImageCard } from './RecipeImageCard'
import type { Recipe } from '@shared/types'

type RecipeImagePreviewProps = {
  recipe: Recipe
  /** The card element the image is rendered from */
  cardRef: React.RefObject<HTMLDivElement | null>
  /** The rendered image. Once set it replaces the card, so it can be saved from the preview. */
  imageUrl?: string
}

/** The image card shrunk to the width of its container, scrolling when it is tall. */
export function RecipeImagePreview({ recipe, cardRef, imageUrl }: RecipeImagePreviewProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  const [cardHeight, setCardHeight] = useState(0)

  useEffect(() => {
    const frame = frameRef.current
    const card = cardRef.current
    if (!frame || !card) return
    const measure = () => {
      setScale(frame.clientWidth / RECIPE_IMAGE_WIDTH)
      setCardHeight(card.offsetHeight)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(frame)
    observer.observe(card)
    return () => observer.disconnect()
  }, [cardRef])

  // The full-size card is positioned absolutely, so its 720px width can't widen the dialog.
  // It stays mounted under the image, which has the same shape, so nothing shifts on the swap.
  return (
    <div
      ref={frameRef}
      className="max-h-80 w-full min-w-0 overflow-x-hidden overflow-y-auto rounded-md border"
      aria-hidden
    >
      <div
        className="relative"
        style={{ height: cardHeight * scale, visibility: scale ? 'visible' : 'hidden' }}
      >
        <div
          className="absolute top-0 left-0"
          style={{
            visibility: imageUrl ? 'hidden' : 'visible',
            width: RECIPE_IMAGE_WIDTH,
            transform: `scale(${scale})`,
            transformOrigin: '0 0',
          }}
        >
          <RecipeImageCard recipe={recipe} cardRef={cardRef} />
        </div>
        {imageUrl && <img src={imageUrl} alt="" className="absolute inset-0 size-full" />}
      </div>
    </div>
  )
}
