import { useTranslations } from 'use-intl'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import React from 'react'

interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  onConfirm: () => void
  onCancel?: () => void
  confirmText?: string
  cancelText?: string
  destructive?: boolean
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  const t = useTranslations('ConfirmDialog')

  const {
    open,
    onOpenChange,
    title,
    description,
    onConfirm,
    onCancel,
    confirmText,
    cancelText = t('cancelButton'),
    destructive = false,
  } = props

  const handleConfirm = () => {
    onConfirm()
    onOpenChange(false)
  }

  const handleCancel = () => {
    if (onCancel) {
      onCancel()
    }
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="w-11/12 sm:max-w-lg rounded-lg">
        <AlertDialogHeader>
          <AlertDialogTitle className="break-words text-left">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-left">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={handleCancel}>
              {cancelText}
            </Button>
            <Button onClick={handleConfirm} variant={destructive ? 'destructive' : 'default'}>
              {confirmText}
            </Button>
          </div>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
