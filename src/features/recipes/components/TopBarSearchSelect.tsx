import { useState } from 'react'
import { useTranslations } from 'use-intl'
import { AnimatePresence, motion } from 'motion/react'
import { SlidersHorizontal, Search, X, MoreVertical } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Label } from '@/components/ui/label'
import { TextInput } from '@/components/inputs/TextInput'
import { IconButton } from '@/components/inputs/IconButton'
import { useViewPreferences } from '@/hooks/use-view-preferences'
import { useEditMode } from '@/app/providers/EditModeProvider'
import { DEFAULT_VIEW_PREFERENCES, GRID_COLS_RANGE } from '@/lib/view-preferences'
import { type RecipeStatus, type SortOption } from '@shared/types'

const STATUS_FILTER_ORDER: RecipeStatus[] = ['ready', 'development']

const STATUS_ITEM_CLASS =
  'flex-1 rounded-none text-muted-foreground first:rounded-l-md last:rounded-r-md [&:not(:first-child)]:border-l hover:bg-transparent hover:text-foreground data-[state=on]:bg-accent/50 data-[state=on]:text-foreground data-[state=on]:hover:bg-accent/50'

function DisplayOptionsMenu() {
  const t = useTranslations('TopBar')
  const { sort, layout, gridCols, status, update } = useViewPreferences()
  const { editor } = useEditMode()
  const statusFilterActive = editor && status !== DEFAULT_VIEW_PREFERENCES.status
  const [open, setOpen] = useState<boolean>(false)

  return (
    <Popover modal open={open} onOpenChange={(newValue) => setOpen(newValue)}>
      <PopoverTrigger asChild>
        <span>
          <IconButton
            iconSize="normal"
            variant="ghost"
            icon={<SlidersHorizontal />}
            tooltip={t('filterAndViewOptions')}
            isActive={open}
            showDot={statusFilterActive}
            aria-label={
              statusFilterActive ? t('filterAndViewOptionsActive') : t('filterAndViewOptions')
            }
          />
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-80 mx-2 flex flex-col gap-4">
        {editor && (
          <div className="flex flex-col gap-2">
            <Label id="statusLabel">{t('showRecipes')}</Label>
            <ToggleGroup
              type="single"
              size="sm"
              aria-labelledby="statusLabel"
              className="w-full gap-0 rounded-md border"
              value={status}
              onValueChange={(newStatus: RecipeStatus | 'all' | '') => {
                if (!newStatus) return
                update({ status: newStatus })
                setOpen(false)
              }}
            >
              <ToggleGroupItem value="all" className={STATUS_ITEM_CLASS}>
                {t('statusAll')}
              </ToggleGroupItem>
              {STATUS_FILTER_ORDER.map((value) => (
                <ToggleGroupItem key={value} value={value} className={STATUS_ITEM_CLASS}>
                  {t(`status_${value}`)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        )}
        <div className="flex items-center justify-between">
          <Label htmlFor="sortSelect">{t('sortBy')}</Label>
          <Select
            onValueChange={(newSort: SortOption) => {
              update({ sort: newSort })
              setOpen(false)
            }}
            value={sort}
          >
            <SelectTrigger className="w-[180px]" id="sortSelect">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="random">{t('random')}</SelectItem>
              <SelectItem value="title-asc">{t('titleAsc')}</SelectItem>
              <SelectItem value="title-desc">{t('titleDesc')}</SelectItem>
              <SelectItem value="updated-asc">{t('updatedAsc')}</SelectItem>
              <SelectItem value="updated-desc">{t('updatedDesc')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="layoutSelect">{t('layout')}</Label>
          <Select
            onValueChange={(newLayout: 'list' | 'grid') => update({ layout: newLayout })}
            value={layout}
          >
            <SelectTrigger className="w-[180px]" id="layoutSelect">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="list">{t('list')}</SelectItem>
              <SelectItem value="grid">{t('grid')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <AnimatePresence initial={false}>
          {layout === 'grid' && (
            <motion.div
              key="grid-cols"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <div className="flex items-center justify-between h-10">
                <Label htmlFor="layoutSelect">{t('maxCols', { cols: gridCols })}</Label>
                <Slider
                  value={[gridCols - GRID_COLS_RANGE.min]}
                  max={GRID_COLS_RANGE.max - GRID_COLS_RANGE.min}
                  step={1}
                  className="w-[180px]"
                  onValueChange={(value) => update({ gridCols: value[0] + GRID_COLS_RANGE.min })}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </PopoverContent>
    </Popover>
  )
}

type TopBarSearchProps = {
  searchQuery: string
  onSearchQueryChange: (newValue: string) => void
}

function TopBarSearch({ searchQuery, onSearchQueryChange }: TopBarSearchProps) {
  const t = useTranslations('TopBar')
  return (
    <motion.div
      className="flex gap-2"
      initial={{ y: 16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.15 }}
      layout
    >
      <div className="flex-1 relative flex items-center max-w-2xl ml-1">
        <TextInput
          placeholder={t('searchRecipes')}
          clearable
          icon={Search}
          value={searchQuery}
          onValueChange={(_e, value) => onSearchQueryChange(value)}
          type="search"
        />
      </div>
      <DisplayOptionsMenu />
    </motion.div>
  )
}

type SelectAction = {
  icon: React.ReactNode
  tooltip: string
  onClick: () => void
  disabled?: boolean
}

type MoreAction = {
  icon: React.ReactNode
  label: string
  onClick: () => void
}

type TopBarSelectProps = {
  selectionLength: number
  onClearSelection: () => void
  selectActions: SelectAction[]
  moreActions?: MoreAction[]
}

function TopBarSelect({
  selectionLength,
  onClearSelection,
  selectActions,
  moreActions = [],
}: TopBarSelectProps) {
  const t = useTranslations('TopBar')
  return (
    <motion.div
      className="flex items-center gap-2 w-full max-w-2xl"
      initial={{ y: 16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.15 }}
      layout
    >
      <IconButton
        iconSize="normal"
        variant="ghost"
        icon={<X />}
        tooltip={t('clearSelection')}
        onClick={onClearSelection}
      />
      <span className="mr-auto sm:mr-4 font-bold">
        {selectionLength} {t('selectedItems')}
      </span>
      {selectActions.map(({ icon, tooltip, onClick, disabled = false }, index) => (
        <IconButton
          key={index}
          iconSize="normal"
          variant="ghost"
          icon={icon}
          tooltip={tooltip}
          onClick={onClick}
          disabled={disabled}
        />
      ))}
      {moreActions.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <span>
              <IconButton
                iconSize="normal"
                variant="ghost"
                icon={<MoreVertical />}
                tooltip={t('moreActions')}
              />
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {moreActions.map(({ icon, label, onClick }, index) => (
              <DropdownMenuItem key={index} className="gap-2" onClick={onClick}>
                {icon}
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </motion.div>
  )
}

type TopBarSearchSelectProps = {
  mode: 'search' | 'select'
} & TopBarSearchProps &
  TopBarSelectProps

export function TopBarSearchSelect({
  mode = 'search',
  searchQuery,
  onSearchQueryChange,
  onClearSelection,
  selectionLength,
  selectActions,
  moreActions,
}: TopBarSearchSelectProps) {
  return (
    <AnimatePresence initial={false}>
      {mode === 'select' ? (
        <TopBarSelect
          onClearSelection={onClearSelection}
          selectionLength={selectionLength}
          selectActions={selectActions}
          moreActions={moreActions}
        />
      ) : (
        <TopBarSearch searchQuery={searchQuery} onSearchQueryChange={onSearchQueryChange} />
      )}
    </AnimatePresence>
  )
}
