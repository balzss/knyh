import { useCallback, useRef, useEffect } from 'react'

interface UseLongPressOptions {
  delay?: number
  enabled?: boolean
}

interface UseLongPressReturn {
  bind: {
    onTouchStart: (e: React.TouchEvent) => void
    onTouchEnd: (e: React.TouchEvent) => void
    onTouchCancel: (e: React.TouchEvent) => void
    onPointerDown: (e: React.PointerEvent) => void
    onPointerUp: (e: React.PointerEvent) => void
    onPointerCancel: (e: React.PointerEvent) => void
    onContextMenu: (e: React.MouseEvent) => void
    style: React.CSSProperties
  }
  wasLongPress: () => boolean
  cancel: () => void
}

// A press that starts on a control, or inside a menu rendered through a portal, is not a long press on the
// container. Opening a menu also swallows the pointer-up, so the timer would otherwise fire and select the card.
// Only matches inside the container count: the container itself may live in a dialog, like the mobile sidebar.
const IGNORED_TARGETS = 'button, [role="menu"], [role="menuitem"], [role="dialog"]'

export function useLongPress(
  callback: () => void,
  { delay = 500, enabled = true }: UseLongPressOptions = {}
): UseLongPressReturn {
  const timeoutRef = useRef<number | null>(null)
  const forgetTimeoutRef = useRef<number | null>(null)
  const activatedRef = useRef(false)
  const startTimeRef = useRef<number>(0)
  const isTouchRef = useRef(false)

  const clear = useCallback(() => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
    timeoutRef.current = null
    startTimeRef.current = 0
  }, [])

  const clearForget = useCallback(() => {
    if (forgetTimeoutRef.current) window.clearTimeout(forgetTimeoutRef.current)
    forgetTimeoutRef.current = null
  }, [])

  // The click that follows a long press still has to see it, so a link can ignore that click. Forget it soon
  // after, or a later click from a mouse or the keyboard, which never starts a press here, would be swallowed too.
  const forgetSoon = useCallback(() => {
    clearForget()
    forgetTimeoutRef.current = window.setTimeout(() => {
      activatedRef.current = false
      forgetTimeoutRef.current = null
    }, 500)
  }, [clearForget])

  const start = useCallback(
    (e?: React.TouchEvent | React.PointerEvent) => {
      // Every press starts clean, mouse presses included
      activatedRef.current = false
      clearForget()
      if (!enabled) return
      if (e && 'pointerType' in e) isTouchRef.current = e.pointerType === 'touch'
      else if (e) isTouchRef.current = true
      if (e && !isTouchRef.current) return
      if (e?.target instanceof Element) {
        const container = e.currentTarget
        // Portaled content bubbles through React but sits outside the container in the DOM
        if (!container.contains(e.target)) return
        const ignored = e.target.closest(IGNORED_TARGETS)
        if (ignored && container.contains(ignored)) return
      }
      startTimeRef.current = Date.now()
      clear()
      timeoutRef.current = window.setTimeout(() => {
        activatedRef.current = true
        callback()
      }, delay)
    },
    [callback, delay, enabled, clear, clearForget]
  )

  const end = useCallback(
    (e: React.TouchEvent | React.PointerEvent) => {
      // Before the enabled check: a long press can disable itself, as a recipe card does by entering selection mode
      if (activatedRef.current) forgetSoon()
      if (!enabled) return
      const pressDuration = startTimeRef.current ? Date.now() - startTimeRef.current : 0
      clear()

      // If we had a long press or we're close to it, prevent default behavior
      if (activatedRef.current || pressDuration >= delay * 0.9) {
        e.preventDefault()
        e.stopPropagation()
      }
    },
    [enabled, clear, delay, forgetSoon]
  )

  const cancel = useCallback(
    (e?: React.TouchEvent | React.PointerEvent) => {
      if (activatedRef.current) forgetSoon()
      if (!enabled) return
      clear()
      if (e) {
        e.preventDefault()
        e.stopPropagation()
      }
    },
    [enabled, clear, forgetSoon]
  )

  // Touch long presses on links open the browser's own link menu (Android) or preview (iOS), which hides
  // ours. Mouse right-clicks keep the native menu.
  const onContextMenu = useCallback(
    (e: React.MouseEvent) => {
      if (enabled && isTouchRef.current) e.preventDefault()
    },
    [enabled]
  )

  const wasLongPress = useCallback(() => {
    return activatedRef.current
  }, [])

  // A recipe card turns its long press off in selection mode, and the press that got it there can end on an element
  // that selection mode removed, so `end` never sees it. Once the long press is back on, that press is long over.
  useEffect(() => {
    if (enabled) activatedRef.current = false
  }, [enabled])

  useEffect(
    () => () => {
      clear()
      clearForget()
    },
    [clear, clearForget]
  )

  return {
    bind: {
      onTouchStart: start,
      onTouchEnd: end,
      onTouchCancel: cancel,
      onPointerDown: start,
      onPointerUp: end,
      onPointerCancel: cancel,
      onContextMenu,
      style: enabled ? { WebkitTouchCallout: 'none' } : {},
    },
    wasLongPress,
    cancel: clear,
  }
}
