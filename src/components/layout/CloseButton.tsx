import { useTranslations } from 'use-intl'
import { X } from 'lucide-react'
import { IconButton } from '@/components/inputs/IconButton'

/** The close X a page for a task you can abandon, like editing, shows at the start of its top bar. */
export function CloseButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations('TopBar')
  return <IconButton icon={<X />} tooltip={t('close')} onClick={onClick} className="mr-2" />
}
