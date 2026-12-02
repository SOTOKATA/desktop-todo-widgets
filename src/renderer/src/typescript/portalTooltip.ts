export function portalTooltip(trigger: HTMLElement) {
  const tooltip = trigger.querySelector<HTMLElement>('[role="tooltip"]')
  if (!tooltip) return

  const originalParent = tooltip.parentElement
  const originalNextSibling = tooltip.nextSibling
  document.body.append(tooltip)
  tooltip.hidden = true
  tooltip.style.position = 'fixed'
  tooltip.style.zIndex = '9999'
  tooltip.style.maxWidth = 'calc(100vw - 16px)'

  let hideTimeout: ReturnType<typeof setTimeout> | undefined

  const positionTooltip = () => {
    const rect = trigger.getBoundingClientRect()
    const tooltipRect = tooltip.getBoundingClientRect()
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - tooltipRect.width - 8))
    const top =
      rect.bottom + tooltipRect.height + 8 <= window.innerHeight
        ? rect.bottom + 4
        : Math.max(8, rect.top - tooltipRect.height - 4)

    tooltip.style.left = `${left}px`
    tooltip.style.top = `${top}px`
  }

  const show = () => {
    if (hideTimeout) clearTimeout(hideTimeout)
    tooltip.hidden = false
    positionTooltip()
  }

  const hide = () => {
    hideTimeout = setTimeout(() => {
      tooltip.hidden = true
    }, 100)
  }

  trigger.addEventListener('mouseenter', show)
  trigger.addEventListener('mouseleave', hide)
  trigger.addEventListener('focusin', show)
  trigger.addEventListener('focusout', hide)
  tooltip.addEventListener('mouseenter', show)
  tooltip.addEventListener('mouseleave', hide)
  window.addEventListener('scroll', positionTooltip, true)
  window.addEventListener('resize', positionTooltip)

  return {
    destroy() {
      if (hideTimeout) clearTimeout(hideTimeout)
      trigger.removeEventListener('mouseenter', show)
      trigger.removeEventListener('mouseleave', hide)
      trigger.removeEventListener('focusin', show)
      trigger.removeEventListener('focusout', hide)
      tooltip.removeEventListener('mouseenter', show)
      tooltip.removeEventListener('mouseleave', hide)
      window.removeEventListener('scroll', positionTooltip, true)
      window.removeEventListener('resize', positionTooltip)
      if (originalParent) originalParent.insertBefore(tooltip, originalNextSibling)
      else tooltip.remove()
    }
  }
}
