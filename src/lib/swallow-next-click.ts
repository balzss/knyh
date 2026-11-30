/** The tap that dismisses the menu still produces a click once the menu is gone. Swallow it so it can't hit the card or a link beneath. */
export function swallowNextClick() {
  const block = (e: Event) => {
    e.stopPropagation()
    e.preventDefault()
  }
  window.addEventListener('click', block, { capture: true, once: true })
  window.setTimeout(() => window.removeEventListener('click', block, true), 500)
}
