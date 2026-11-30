import { useCallback } from 'react'
import { useTranslations } from 'use-intl'
import {
  Archive,
  ArchiveRestore,
  Share2,
  EllipsisVertical,
  Pencil,
  Copy,
  Hammer,
  CircleCheck,
  CircleCheckBig,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { IconButton } from '@/components/inputs/IconButton'
import { myToast } from '@/components/feedback/toast'
import { ShareDialog } from './ShareDialog'
import { useCreateRecipe, useUpdateRecipes } from '@/features/recipes/hooks/use-recipe-mutations'
import { getRecipeViewUrl, getRecipeEditUrl } from '@/lib/urls'
import { useEditMode } from '@/app/providers/EditModeProvider'
import { useIsMobile } from '@/hooks/use-mobile'
import { swallowNextClick } from '@/lib/swallow-next-click'
import { getErrorMessage } from '@/lib/utils'
import type { Recipe } from '@shared/types'

type RecipeCardActionsProps = {
  recipeData: Recipe
  archivedMode: boolean
  /** Lets the card keep its actions visible while the menu is open */
  onMenuOpenChange: (open: boolean) => void
  /** Puts the card into selection mode, selecting it */
  onSelect?: () => void
}

/** The buttons in the bottom corner of a recipe card. Which ones show depends on the mode. */
export function RecipeCardActions({
  recipeData,
  archivedMode,
  onMenuOpenChange,
  onSelect,
}: RecipeCardActionsProps) {
  const t = useTranslations('RecipeCard')
  const { editor } = useEditMode()
  const isMobile = useIsMobile()
  const createRecipe = useCreateRecipe()
  const updateRecipes = useUpdateRecipes()
  const { id, title, status } = recipeData
  const inDevelopment = status === 'development'

  const showError = useCallback(
    (error: unknown) => myToast({ message: `${t('actionFailed')} ${getErrorMessage(error)}` }),
    [t]
  )

  const handleDuplicateRecipe = useCallback(async () => {
    const { id: _id, ...recipeDataWithoutId } = recipeData
    const duplicatedRecipe = {
      ...recipeDataWithoutId,
      title: t('copyTitle', { title: recipeData.title }),
      // A copy is new work, so it starts out in development
      status: 'development' as const,
    }
    createRecipe.mutate(duplicatedRecipe, {
      onSuccess: () => {
        myToast({
          message: t('recipeDuplicated'),
        })
      },
      onError: showError,
    })
  }, [createRecipe, recipeData, t, showError])

  // Archiving and status changes send only the changed field. Sending the whole recipe would write back
  // the list's cached copy over newer edits, and would count a status change as an edit to the recipe.
  const handleArchiveRecipe = useCallback(
    (archived: boolean = true) => {
      updateRecipes.mutate(
        { ids: [id], data: { archived } },
        {
          onSuccess: () => {
            myToast({
              message: archived ? t('recipeArchived') : t('recipeRestored'),
              action: {
                label: t('undo'),
                onClick: () =>
                  updateRecipes.mutate(
                    { ids: [id], data: { archived: !archived } },
                    { onError: showError }
                  ),
              },
            })
          },
          onError: showError,
        }
      )
    },
    [updateRecipes, id, t, showError]
  )

  const handleToggleStatus = useCallback(() => {
    const previous = status
    const next = previous === 'development' ? 'ready' : 'development'
    updateRecipes.mutate(
      { ids: [id], data: { status: next } },
      {
        onSuccess: () => {
          myToast({
            message: t('statusChanged', { status: next }),
            action: {
              label: t('undo'),
              onClick: () =>
                updateRecipes.mutate(
                  { ids: [id], data: { status: previous } },
                  { onError: showError }
                ),
            },
          })
        },
        onError: showError,
      }
    )
  }, [updateRecipes, id, status, t, showError])
  const recipeUrl = `${window.location.origin}${getRecipeViewUrl(id)}`

  if (archivedMode) {
    return (
      editor && (
        <IconButton
          icon={<ArchiveRestore />}
          tooltip={t('restore')}
          iconSize="small"
          onClick={() => handleArchiveRecipe(false)}
        />
      )
    )
  }

  return (
    <>
      {editor && (
        <IconButton
          icon={<Pencil />}
          tooltip={t('edit')}
          iconSize="small"
          href={getRecipeEditUrl(id)}
        />
      )}
      <ShareDialog
        title={title}
        trigger={<IconButton icon={<Share2 />} tooltip={t('share')} iconSize="small" />}
        recipeUrl={recipeUrl}
      />
      {editor && (
        <DropdownMenu onOpenChange={onMenuOpenChange}>
          <DropdownMenuTrigger asChild>
            <IconButton icon={<EllipsisVertical />} tooltip={t('moreOptions')} iconSize="small" />
          </DropdownMenuTrigger>
          {/* The menu is portaled, but React clicks still bubble to the card, which would toggle the selection back off */}
          <DropdownMenuContent
            align="end"
            // The finger covers what's below the button on touch devices, so prefer opening upward
            side={isMobile ? 'top' : 'bottom'}
            onPointerDownOutside={swallowNextClick}
            onClick={(e) => e.stopPropagation()}
          >
            {onSelect && (
              <DropdownMenuItem onClick={onSelect}>
                <CircleCheckBig className="mr-2 h-4 w-4" />
                {t('select')}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={handleDuplicateRecipe}>
              <Copy className="mr-2 h-4 w-4" />
              {t('duplicate')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleToggleStatus}>
              {inDevelopment ? (
                <CircleCheck className="mr-2 h-4 w-4" />
              ) : (
                <Hammer className="mr-2 h-4 w-4" />
              )}
              {inDevelopment ? t('markReady') : t('markDevelopment')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleArchiveRecipe()}>
              <Archive className="mr-2 h-4 w-4" />
              {t('archive')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </>
  )
}
