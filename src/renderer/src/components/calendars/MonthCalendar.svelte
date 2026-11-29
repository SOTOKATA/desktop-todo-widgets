<script lang="ts">
  import dayjs from 'dayjs'
  import 'dayjs/locale/uk'
  import DOMPurify from 'dompurify'
  import type { Task } from '../../typescript/calendarTask'
  import { ArrowRight, ArrowLeft, RefreshCw } from '@lucide/svelte'

  const language = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'en'
  dayjs.locale(language.includes('uk') ? 'uk' : 'en')

  interface Props {
    tasks: Task[]
    size: string
    exclude?: number[]
  }

  let { tasks, exclude, size }: Props = $props()

  const today = dayjs()
  let currentMonth = $state(today.startOf('month'))

  let monthTitle = $derived(currentMonth.format('MMMM YYYY'))
  let weekdayIndexes = $derived(
    Array.from({ length: 7 }, (_, index) => index).filter((index) => !exclude?.includes(index))
  )

  let weekDays = $derived.by(() => {
    const firstDay = currentMonth.startOf('month')
    const offset = (firstDay.day() + 6) % 7
    const gridStart = firstDay.subtract(offset, 'day')

    return Array.from({ length: 7 }, (_, index) => ({
      index,
      name: gridStart.add(index, 'day').format('ddd')
    }))
  })

  let monthWeeks = $derived.by(() => {
    const firstDay = currentMonth.startOf('month')
    const offset = (firstDay.day() + 6) % 7
    const gridStart = firstDay.subtract(offset, 'day')
    const cellCount = Math.ceil((offset + currentMonth.daysInMonth()) / 7) * 7
    const cells = Array.from({ length: cellCount }, (_, index) => {
      const date = gridStart.add(index, 'day')
      return date.month() === currentMonth.month() ? date : undefined
    })

    return Array.from({ length: cellCount / 7 }, (_, weekIndex) => {
      const days = cells.slice(weekIndex * 7, weekIndex * 7 + 7)
      const hasTasks = days.some((date) =>
        date ? tasks.some((task) => task.date === date.format('DD.MM.YYYY')) : false
      )

      return { days, hasTasks }
    })
  })

  function getTasksForDate(date: string): Task[] {
    const occurrenceDate = parseCalendarDate(date)
    if (!occurrenceDate.isValid()) return []

    return tasks.filter((task) => {
      const startDate = parseCalendarDate(task.date)
      if (!startDate.isValid() || occurrenceDate.isBefore(startDate, 'day')) return false
      if (task.repeatUntil && occurrenceDate.isAfter(parseCalendarDate(task.repeatUntil), 'day')) return false

      switch (task.repeat) {
        case 'week':
          return occurrenceDate.diff(startDate, 'day') % 7 === 0
        case 'month':
          return occurrenceDate.date() === startDate.date()
        case 'year':
          return occurrenceDate.date() === startDate.date() && occurrenceDate.month() === startDate.month()
        default:
          return occurrenceDate.isSame(startDate, 'day')
      }
    })
  }

  function parseCalendarDate(date: string) {
    const [day, month, year] = date.split('.')
    return dayjs(`${year}-${month}-${day}`)
  }

  function formatTime(time: string): string {
    if (time.toLowerCase() === 'xx:xx') return 'Any time'

    const match = time.match(/^(\d{1,2}):(\d{2})$/)
    if (!match) return time

    const date = new Date()
    date.setHours(Number(match[1]), Number(match[2]), 0, 0)
    return new Intl.DateTimeFormat(language, { hour: 'numeric', minute: '2-digit' }).format(date)
  }

  function formatTaskTime(task: Task): string {
    const start = formatTime(task.startsAt)
    const end = formatTime(task.endsAt)
    return start === 'Any time' && end === 'Any time' ? start : `${start} \u2013 ${end}`
  }

  function nextMonth() {
    currentMonth = currentMonth.add(1, 'month')
  }

  function resetMonth() {
    currentMonth = dayjs().startOf('month')
  }

  function prevMonth() {
    currentMonth = currentMonth.subtract(1, 'month')
  }

  function portalTooltip(trigger: HTMLElement) {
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

  function getView(task: Task): string {
    if (task.type === 'warning') return 'bg-warning/30 hover:bg-warning/40'
    if (task.type === 'critical') return 'bg-error/50 hover:bg-error/60'
    if (task.type === 'accent') return 'bg-accent/30 hover:bg-accent/40'
    return 'bg-white/10 hover:bg-white/20'
  }

  function getSize(): string {
    if (size === 'sm') return 'min-h-15'
    if (size === 'xs') return 'min-h-10'
    if (size === 'lg') return 'min-h-30'

    return 'min-h-20'
  }
</script>

<section class="max-w-full">
  <div class="mb-2 flex items-center justify-between">
    <h2 class="text-lg font-semibold capitalize">{monthTitle}</h2>

    <div class="flex items-center gap-1">
      <button
        class="btn btn-circle btn-xs btn-ghost"
        type="button"
        aria-label="Previous month"
        onclick={prevMonth}
      >
        <ArrowLeft size={14} />
      </button>

      <button
        class="btn btn-circle btn-xs btn-ghost"
        type="button"
        aria-label="Current month"
        onclick={resetMonth}
      >
        <RefreshCw size={14} />
      </button>

      <button
        class="btn btn-circle btn-xs btn-ghost"
        type="button"
        aria-label="Next month"
        onclick={nextMonth}
      >
        <ArrowRight size={14} />
      </button>
    </div>
  </div>

  <div
    class="grid overflow-visible bg-transparent"
    style="grid-template-columns: repeat({weekdayIndexes.length}, minmax(0, 1fr))"
  >
    {#each weekDays.filter((day) => weekdayIndexes.includes(day.index)) as day (day.index)}
      <div class="px-1 py-1 text-center text-xs font-semibold capitalize opacity-60">
        {day.name}
      </div>
    {/each}

    {#each monthWeeks as week, weekIndex (weekIndex)}
      {#each week.days.filter( (_, dayIndex) => weekdayIndexes.includes(dayIndex) ) as date, dayIndex (`${weekIndex}-${dayIndex}`)}
        <div
          class="relative {getSize()} border rounded-sm {date
            ? 'border-white/10'
            : 'border-transparent'} bg-transparent p-1.5"
        >
          {#if date}
            <div class="mb-1 flex items-center justify-between">
              <span
                class="text-xs {date.isSame(today, 'day')
                  ? 'font-bold text-primary'
                  : ''}"
              >
                {date.format('D')}
              </span>
            </div>

            <div class="space-y-1">
              {#each getTasksForDate(date.format('DD.MM.YYYY')) as task (task.id)}
                {@const tooltipId = `task-tooltip-${task.id}-${date.format('DDMMYYYY')}`}
                <div class="relative min-w-0" use:portalTooltip>
                  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
                  <div
                    class="
                    truncate rounded px-1.5 py-0.5
                    text-xs font-medium {getView(task)}
                    transition-colors duration-250
"
                    tabindex="0"
                    aria-describedby={tooltipId}
                  >
                    {task.title}
                  </div>

                  <div
                    id={tooltipId}
                    role="tooltip"
                    class="fixed z-[9999] w-64 rounded-md border border-white/15 bg-black/90 p-3 text-sm text-white shadow-xl"
                    hidden
                  >
                    <div class="font-semibold">{task.title}</div>
                    {#if task.description}
                      <div class="mt-1 break-words opacity-80">
                        {@html DOMPurify.sanitize(task.description, { ADD_ATTR: ['target'] })}
                      </div>
                    {/if}
                    <div class="mt-2 text-xs opacity-60">
                      {date.format('D MMMM YYYY')} · {formatTaskTime(task)}
                    </div>
                  </div>
                </div>
              {/each}
            </div>
          {/if}
        </div>
      {/each}
    {/each}
  </div>
</section>
