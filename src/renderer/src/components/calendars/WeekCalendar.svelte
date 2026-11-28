<script lang="ts">
  import dayjs from 'dayjs'
  import 'dayjs/locale/uk'
  import type { Task } from '../../typescript/calendarTask'
  import DOMPurify from 'dompurify'
  import { ArrowLeft, ArrowRight, RefreshCw } from '@lucide/svelte'

  const userLang = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'en'
  if (userLang.includes('uk')) {
    dayjs.locale('uk')
  } else {
    dayjs.locale('en')
  }

  interface Props {
    tasks: Task[]
    exclude?: number[]
  }

  let { tasks, exclude }: Props = $props();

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

  let visibleWeekDays = $derived(weekDays.filter((day) => !exclude?.includes(day.index)))

  function getTasksForDate(date: string) {
    return tasks.filter((task) => task.date === date)
  }
</script>

<section class="max-w-full">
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

  <div class="flex flex-row flex-wrap gap-3 flex-1">
      {#each visibleWeekDays as day (day.dateKey)}
        <div class="flex flex-col max-w-[200px]">
          <div class="pb-3">
            <div class="flex flex-row gap-1 items-center">
              <div class="font-semibold capitalize text-sm">{day.name}</div>
              {#if day.isToday}
                <div aria-label="status" class="status status-primary"></div>
              {/if}
            </div>
            <div class="text-xs opacity-60">{day.dateFormatted}</div>
          </div>

          <div class="grow space-y-2 overflow-y-auto">
            {#each getTasksForDate(day.dateKey) as task (task.id)}
              <div class="text-sm">
                <div class="font-bold text-base-content">{task.title}</div>
                {#if task.description}
                  <div
                    class="opacity-70 mt-1">{@html DOMPurify.sanitize(task.description, { ADD_ATTR: ['target'] })}</div>
                {/if}
                {#if task.startsAt.toLowerCase() !== 'xx:xx' || task.endsAt.toLowerCase() !== 'xx:xx'}
                  <div class="text-[10px] opacity-50 mt-1 font-mono">{task.startsAt} - {task.endsAt}</div>
                {/if}
              </div>
            {:else}
              <div class="text-xs opacity-40 text-center py-8">Nothing</div>
            {/each}
          </div>
        </div>
      {/each}
  </div>
</section>
