import { useState } from 'react'
import { Clipboard, Share } from 'lucide-react'
import { useTranslations } from 'use-intl'
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
} from '@/components/layout/ResponsiveDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useFormatTotalTime } from '@/features/recipes/hooks/use-format-total-time'
import { recipeToText } from '@shared/recipe-text'
import type { Recipe } from '@shared/types'
import { myToast } from '@/components/feedback/toast'

type ShareDialogProps = {
  trigger: React.ReactNode
  recipe: Recipe
  /** The link to the recipe page. The other link formats are built from it. */
  recipeUrl: string
}

const FORMATS = [
  { id: 'page', suffix: '' },
  { id: 'text', suffix: null },
  { id: 'txt', suffix: '.txt' },
  { id: 'json', suffix: '.json' },
  { id: 'markdown', suffix: '.md' },
] as const

type FormatId = (typeof FORMATS)[number]['id']

// The share link is always the /r/<id> page; the other links add a suffix to its path.
function withSuffix(pageUrl: string, suffix: string) {
  const url = new URL(pageUrl)
  url.pathname += suffix
  return url.toString()
}

export function ShareDialog({ trigger, recipe, recipeUrl: pageUrl }: ShareDialogProps) {
  const t = useTranslations('ShareDialog')
  const tRecipe = useTranslations('RecipeView')
  const formatTotalTime = useFormatTotalTime()
  const [open, setOpen] = useState(false)
  const [format, setFormat] = useState<FormatId>('page')
  const { title } = recipe

  // The text format shares the recipe itself, the others share a link to it.
  const suffix = FORMATS.find((f) => f.id === format)!.suffix
  const value =
    suffix === null
      ? recipeToText(
          recipe,
          { ingredients: tRecipe('ingredients'), instructions: tRecipe('instructions') },
          formatTotalTime(recipe.totalTime)
        )
      : withSuffix(pageUrl, suffix)

  const handleCopy = () => {
    myToast({ message: t(format === 'text' ? 'textCopied' : 'urlCopied') })
    navigator.clipboard.writeText(value)
    setOpen(false)
  }

  const canShare = typeof navigator !== 'undefined' && !!navigator.share

  const handleShare = () => {
    navigator
      .share(format === 'text' ? { title, text: value } : { title, url: value })
      .then(() => setOpen(false))
      .catch((error) => {
        // Dismissing the share sheet rejects with AbortError, which isn't a failure.
        if (error?.name !== 'AbortError') console.error('Error sharing:', error)
      })
  }

  const content = (
    <>
      <Select value={format} onValueChange={(next) => setFormat(next as FormatId)}>
        <SelectTrigger aria-label={t('format')}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FORMATS.map((f) => (
            <SelectItem key={f.id} value={f.id}>
              {t(`format_${f.id}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {format === 'text' ? (
        <Textarea
          value={value}
          readOnly
          inputMode="none"
          rows={10}
          className="min-w-0 text-base sm:text-sm focus-visible:ring-0"
        />
      ) : (
        <Input
          key={value}
          defaultValue={value}
          readOnly
          inputMode="none"
          className="min-w-0 truncate text-base sm:text-sm selection:bg-primary selection:text-black focus-visible:ring-0"
        />
      )}
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end sm:gap-3">
        <Button variant="outline" onClick={handleCopy}>
          <Clipboard />
          {t(format === 'text' ? 'copyText' : 'copy')}
        </Button>
        {canShare && (
          <Button onClick={handleShare} variant="outline">
            <Share />
            {t('shareViaDevice')}
          </Button>
        )}
      </div>
    </>
  )

  return (
    <ResponsiveDialog open={open} onOpenChange={setOpen}>
      <ResponsiveDialogTrigger asChild>{trigger}</ResponsiveDialogTrigger>
      <ResponsiveDialogContent
        className="gap-4"
        // The title already names the recipe, so there is no description to point to.
        aria-describedby={undefined}
        // Autofocusing the input makes iOS zoom the page, which pushes the fixed dialog partly off screen.
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>{t('title', { title })}</ResponsiveDialogTitle>
        </ResponsiveDialogHeader>
        <ResponsiveDialogBody className="flex flex-col gap-4">{content}</ResponsiveDialogBody>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}
