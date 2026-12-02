<script lang="ts">
  import dayjs from 'dayjs'
  import 'dayjs/locale/uk'
  import type { Task } from '../../typescript/calendarTask'
  import DOMPurify from 'dompurify'
  import { ArrowLeft, ArrowRight, RefreshCw } from '@lucide/svelte'
  import { portalTooltip } from '../../typescript/portalTooltip'

  const userLang = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'en'
  if (userLang.includes('uk')) {
    dayjs.locale('uk')
  } else {
    dayjs.locale('en')
  }

  interface Props {
    tasks: Task[]
    exclude?: number[]
    size?: string
    removeTools: boolean
    hideEmptyDays?: boolean
  }

  let { tasks, exclude, size, removeTools, hideEmptyDays }: Props = $props()

  const today = dayjs()
  let currentWeekStart = $state(today.subtract((today.day() + 6) % 7, 'day').startOf('day'))
  let weekTitle = $derived(
    `${currentWeekStart.format('D MMM')} \u2013 ${currentWeekStart.add(6, 'day').format('D MMM YYYY')}`
  )

  function previousWeek(): void {
    currentWeekStart = currentWeekStart.subtract(1, 'week')
  }

  function resetWeek(): void {
    const now = dayjs()
    currentWeekStart = now.subtract((now.day() + 6) % 7, 'day').startOf('day')
  }

  function nextWeek(): void {
    currentWeekStart = currentWeekStart.add(1, 'week')
  }

  let weekDays = $derived.by(() => {
    return Array.from({ length: 7 }).map((_, index) => {
      const date = currentWeekStart.add(index, 'day')
      return {
        index,
        dateKey: date.format('DD.MM.YYYY'),
        name: date.format('dddd'),
        dateFormatted: date.format('D MMM'),
        isToday: date.isSame(today, 'day')
      }
    })
  })

  let visibleWeekDays = $derived(
    weekDays.filter(
      (day) =>
        !exclude?.includes(day.index) &&
        (!hideEmptyDays || getTasksForDate(day.dateKey).length > 0)
    )
  )

  function getTasksForDate(date: string): Task[] {
    const occurrenceDate = parseCalendarDate(date)
    if (!occurrenceDate.isValid()) return []

    return tasks.filter((task) => {
      const startDate = parseCalendarDate(task.date)
      if (!startDate.isValid() || occurrenceDate.isBefore(startDate, 'day')) return false
      if (task.repeatUntil && occurrenceDate.isAfter(parseCalendarDate(task.repeatUntil), 'day'))
        return false

      switch (task.repeat) {
        case 'week':
          return occurrenceDate.diff(startDate, 'day') % 7 === 0
        case 'month':
          return occurrenceDate.date() === startDate.date()
        case 'year':
          return (
            occurrenceDate.date() === startDate.date() &&
            occurrenceDate.month() === startDate.month()
          )
        default:
          return occurrenceDate.isSame(startDate, 'day')
      }
    })
  }

  function parseCalendarDate(date: string) {
    const [day, month, year] = date.split('.')
    return dayjs(`${year}-${month}-${day}`)
  }

  function getRelativeTaskSize(): string {
    switch (size) {
      case 'md': return 'text-sm'
      case 'lg': return ''
      case 'sm': return 'text-xs'
      case 'xs': return 'text-[10px]'
      default: return 'text-sm'
    }
  }

  function getRelativeDayTitleSize(): string {
    switch (size) {
      case 'md': return 'text-sm'
      case 'lg': return 'text-xl'
      case 'sm': return 'text-sm'
      case 'xs': return 'text-xs'
      default: return 'text-sm'
    }
  }

  function getRelativeDateSize(): string {
    switch (size) {
      case 'md': return 'text-[10px]'
      case 'lg': return 'text-[12px]'
      case 'sm': return 'text-[9px]'
      case 'xs': return 'text-[9px]'
      default: return 'text-[10px]'
    }
  }

  function getView(task: Task): string {
    if (task.type === 'warning') return 'bg-warning/30 hover:bg-warning/40'
    if (task.type === 'critical') return 'bg-error/50 hover:bg-error/60'
    if (task.type === 'accent') return 'bg-accent/30 hover:bg-accent/40'
    return 'bg-white/10 hover:bg-white/20'
  }

  function defaultOrMax(def: number): number {
    return def < visibleWeekDays.length ? def : visibleWeekDays.length
  }

  function getRelativeGrid(): string {
      return `
      grid
      grid-cols-1
      @sm:grid-cols-${defaultOrMax(2)}
      @md:grid-cols-${defaultOrMax(3)}
      @lg:grid-cols-${defaultOrMax(4)}
      @xl:grid-cols-${defaultOrMax(7)}
      `
  }
</script>

<section class="max-w-full w-full @container">
  {#if !removeTools}
    <div class="mb-2 flex items-center justify-between">
      <h2 class="text-lg font-semibold capitalize">{weekTitle}</h2>
      <div class="flex items-center gap-1">
        <button
          class="btn btn-circle btn-xs btn-ghost"
          type="button"
          aria-label="Previous week"
          onclick={previousWeek}
        >
          <ArrowLeft size={14} />
        </button>
        <button
          class="btn btn-circle btn-xs btn-ghost"
          type="button"
          aria-label="Current week"
          onclick={resetWeek}
        >
          <RefreshCw size={14} />
        </button>
        <button
          class="btn btn-circle btn-xs btn-ghost"
          type="button"
          aria-label="Next week"
          onclick={nextWeek}
        >
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  {/if}

  <div class="{getRelativeGrid()} gap-2 flex-1">
    {#each visibleWeekDays as day (day.dateKey)}
      <div class="flex flex-col {day.isToday ? 'bg-white/10 p-1 rounded-sm' : ''}">
        <div class="pb-3">
          <div class="flex flex-row gap-1 items-center">
            <div class="font-semibold capitalize {getRelativeDayTitleSize()}">{day.name}</div>
            {#if day.isToday}
              <div aria-label="status" class="status status-primary"></div>
            {/if}
          </div>
          <div class="text-xs opacity-60">{day.dateFormatted}</div>
        </div>

        <div class="grow space-y-2 overflow-y-auto">
          <!-- Tasks -->
          {#each getTasksForDate(day.dateKey) as task (task.id)}
            {@render renderTask(task, day)}
          {:else}
            <div class="text-xs opacity-40 text-center py-8">Nothing</div>
          {/each}
        </div>
      </div>
    {/each}
  </div>
</section>

{#snippet renderTask(task, date)}
  {@const tooltipId = `task-tooltip-${task.id}-${date.dateFormatted}`}
  <div class="relative min-w-0" use:portalTooltip>
    <div
      class="
        truncate rounded px-1.5 py-0.5
        text-xs font-medium {getView(task)}
        transition-colors duration-250 {getRelativeTaskSize()}
      "
    >
      <div class="font-bold text-base-content">{task.title}</div>
      {#if task.startsAt.toLowerCase() !== 'xx:xx' || task.endsAt.toLowerCase() !== 'xx:xx'}
        <div class="{getRelativeDateSize()} opacity-50 mt-1 font-mono">
          {task.startsAt} - {task.endsAt}
        </div>
      {/if}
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
        {date.dateFormatted}
      </div>
    </div>
  </div>
{/snippet}
