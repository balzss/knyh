import { useTranslations } from 'use-intl'
import { ArrowLeft } from 'lucide-react'
import { IconButton } from '@/components/inputs/IconButton'

/** The back arrow a page you navigated into shows at the start of its top bar. */
export function BackButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations('TopBar')
  return <IconButton icon={<ArrowLeft />} tooltip={t('back')} onClick={onClick} className="mr-2" />
}
