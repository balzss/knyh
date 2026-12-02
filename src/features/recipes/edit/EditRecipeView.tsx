import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslations } from 'use-intl'
import { Ellipsis, Save, TextCursorInput, FileText } from 'lucide-react'
import { PageShell } from '@/app/layout/PageShell'
import { CloseButton } from '@/components/layout/CloseButton'
import { IconButton } from '@/components/inputs/IconButton'
import { myToast } from '@/components/feedback/toast'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { FormView } from './FormView'
import { RawView } from './RawView'
import type { DraftGetter, SaveAction } from './use-save-action'
import { useRecipes } from '@/features/recipes/hooks/use-recipes'
import { useConfirmDialog } from '@/hooks/use-confirm-dialog'
import { useNavigationGuard } from '@/app/providers/NavigationGuardProvider'
import { useGoBack } from '@/hooks/use-go-back'
import { getRecipeViewUrl } from '@/lib/urls'
import { useIdeaMutations } from '@/features/ideas/use-ideas'
import { ApiError } from '@/lib/api'
import type { FromIdeaState, RecipeDraft } from '@shared/types'
import { usePageTitle } from '@/hooks/use-page-title'
import {
  clearRecipeDraft,
  loadRecipeDraft,
  saveRecipeDraft,
} from '@/features/recipes/lib/recipe-draft-cache'

/**
 * Reads what the user has entered in the current view. `null` means nothing to carry over,
 * `undefined` means the content can't be converted to the other mode.
 */

const MODES = [
  { value: 'form', icon: TextCursorInput, labelKey: 'formMode' },
  { value: 'raw', icon: FileText, labelKey: 'markdownMode' },
] as const

type NewRecipeViewProps = {
  recipeId?: string
  resetTrigger?: number
}

export default function EditRecipeView({ recipeId }: NewRecipeViewProps) {
  const [formResetTrigger, setFormResetTrigger] = useState<number>(0)
  // What the user entered, handed from one mode to the other when switching
  // A new recipe starts from the draft left on this device, if there is one
  const [draft, setDraft] = useState<RecipeDraft | null>(() =>
    recipeId ? null : loadRecipeDraft()
  )
  const draftGetter = useRef<DraftGetter | null>(null)
  const [saveAction, setSaveAction] = useState<SaveAction | null>(null)
  const { confirm } = useConfirmDialog()
  const { setNavigationGuard } = useNavigationGuard()

  const t = useTranslations('EditRecipeView')
  const tIdeas = useTranslations('IdeasPage')
  const [mode, setMode] = useState<'form' | 'raw'>('form')

  const navigate = useNavigate()
  const location = useLocation()
  const { restoreIdea } = useIdeaMutations()
  // Set when this recipe was just made from an idea
  const fromIdea = (location.state as FromIdeaState | null)?.fromIdea
  const { recipes } = useRecipes({
    ids: recipeId ? [recipeId] : [],
  })

  const recipeToEdit = recipeId ? recipes[0] : undefined
  usePageTitle(recipeToEdit ? `${t('editRecipe')}: ${recipeToEdit.title}` : t('newRecipe'))
  const inNewRecipeMode = !recipeId // if there is no recipe id, this is a new recipe

  // Tell the user when the page opened with a draft kept on this device
  useEffect(() => {
    if (inNewRecipeMode && draft) myToast({ message: t('draftRestored') })
    // The restore notice only matters for the draft the page opened with
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inNewRecipeMode])

  // Leaving a new recipe with content asks whether to keep it as a draft to continue later.
  // Markdown that isn't a single recipe yet (undefined) can't be kept.
  useEffect(() => {
    if (!inNewRecipeMode) return
    setNavigationGuard({
      shouldBlock: () => draftGetter.current?.() !== null,
      onLeave: () => {
        const current = draftGetter.current?.()
        if (current) saveRecipeDraft(current)
      },
      message: {
        title: t('saveDraftTitle'),
        description: t('saveDraftDescription'),
        confirmText: t('saveDraft'),
        cancelText: t('keepEditing'),
      },
    })
    return () => setNavigationGuard(null)
  }, [inNewRecipeMode, mode, setNavigationGuard, t])

  const handleSwitchMode = async (target: 'form' | 'raw') => {
    if (target === mode) return
    const current = draftGetter.current?.()

    // Only ask when the markdown can't be read as a single recipe, because then it can't be carried over
    if (current === undefined) {
      const discard = await confirm({
        title: t('cannotConvertTitle'),
        description: t('cannotConvertDescription'),
        confirmText: t('discard'),
        destructive: true,
      })
      if (!discard) return
    }

    setDraft(current ?? null)
    setMode(target)
  }

  const goBack = useGoBack()
  // An existing recipe closes to its view page, wherever the editor was opened from. When the view
  // page opened the editor, that page is still the previous entry, so go back to it and the
  // system back gesture and Close agree.
  const openedFromView = (location.state as { fromView?: boolean } | null)?.fromView
  const leavePage = () => {
    if (!recipeId) return goBack()
    if (openedFromView) return navigate(-1)
    navigate(getRecipeViewUrl(recipeId), { replace: true })
  }

  // A recipe made from an idea goes back to being an idea when closed. The server refuses once
  // the recipe has been saved with changes. Then it stays, and Close just leaves.
  const handleClosePage = () => {
    if (!fromIdea || !recipeId) return leavePage()
    if (restoreIdea.isPending) return
    restoreIdea.mutate(
      { recipeId, idea: fromIdea.idea, index: fromIdea.index },
      {
        onSuccess: () => {
          navigate('/ideas', { replace: true })
          myToast({ message: tIdeas('undone') })
        },
        onError: (error) => {
          if (!(error instanceof ApiError && error.status === 409)) {
            myToast({ message: tIdeas('undoFailed') })
          }
          leavePage()
        },
      }
    )
  }

  return (
    <PageShell
      hideSidebarToggleMobile
      topBarContent={
        <div className="flex items-center gap-2">
          <CloseButton onClick={handleClosePage} />
          <span className="mr-auto font-bold">
            {t(recipes[0]?.id ? 'editRecipe' : 'newRecipe')}
          </span>
          {saveAction && (
            <Button
              type="button"
              size="sm"
              className="animate-in fade-in-0 duration-150 motion-reduce:animate-none"
              variant={saveAction.disabled ? 'ghost' : 'default'}
              aria-label={saveAction.label}
              disabled={saveAction.disabled}
              onClick={saveAction.onSave}
            >
              <Save className="h-4 w-4" />
              <span className="hidden sm:inline">{saveAction.label}</span>
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton
                iconSize="normal"
                variant="ghost"
                icon={<Ellipsis />}
                tooltip={t('moreOptions')}
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuLabel>{t('editorMode')}</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={mode}
                onValueChange={(value) => handleSwitchMode(value as typeof mode)}
              >
                {MODES.map(({ value, icon: Icon, labelKey }) => (
                  <DropdownMenuRadioItem key={value} value={value} className="gap-2">
                    <Icon className="h-4 w-4" />
                    {t(labelKey)}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  if (inNewRecipeMode) clearRecipeDraft()
                  setFormResetTrigger((n) => n + 1)
                }}
              >
                {t(inNewRecipeMode ? 'clearRecipe' : 'resetChanges')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      }
    >
      {(inNewRecipeMode || recipeToEdit) && (
        <>
          {mode === 'raw' ? (
            <RawView
              initialRecipe={recipeToEdit}
              draft={draft}
              draftGetter={draftGetter}
              onSaveActionChange={setSaveAction}
            />
          ) : (
            <FormView
              initialRecipe={recipeToEdit}
              resetTrigger={formResetTrigger}
              draft={draft}
              draftGetter={draftGetter}
              onSaveActionChange={setSaveAction}
            />
          )}
        </>
      )}
    </PageShell>
  )
}
