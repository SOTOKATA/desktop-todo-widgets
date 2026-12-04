<script lang="ts">
  import MonthCalendar from './MonthCalendar.svelte'
  import WeekCalendar from './WeekCalendar.svelte'
  import type { Task } from '../../typescript/calendarTask'
  import dayjs from 'dayjs'

  interface Props {
    tasks: Task[]
    exclude?: number[]
    hideEmptyDays?: boolean
    hidePassedDays?: boolean
    size?: string
    flexType?: 'h' | 'r' | 'v'
    reversed?: boolean
  }

  let { tasks, exclude = [], size, hideEmptyDays, flexType, reversed, hidePassedDays }: Props = $props()

  let monthTitle = $derived(dayjs().startOf('month').format('MMMM YYYY'))

  function getRelativeFlex(): string {
    switch (flexType) {
      case 'h': return 'flex-row'
      case 'v': return 'flex-col'
      case 'r': return 'flex-col @xl:flex-row'
      default: return 'flex-col'
    }
  }
</script>

<div class="flex flex-col gap-3 {flexType === 'r' ? '@container' : ''}">
  <div class="flex">
    <h2 class="text-lg font-semibold capitalize">{monthTitle}</h2>
  </div>

  <div class="flex-1 flex gap-3 {getRelativeFlex()}">
    {#if reversed}
      <MonthCalendar {tasks} {exclude} {size} removeTools />
      <WeekCalendar {tasks} {exclude} {size} removeTools {hideEmptyDays} {hidePassedDays} />
    {:else}
      <WeekCalendar {tasks} {exclude} {size} removeTools {hideEmptyDays} {hidePassedDays} />
      <MonthCalendar {tasks} {exclude} {size} removeTools />
    {/if}
  </div>
</div>
