<script lang="ts">
  import { onDestroy, onMount } from 'svelte'

  interface Props {
    timezone: string
    showTimezone?: boolean
    showSeconds?: boolean
    showMinutes?: boolean
    showHours?: boolean
    showDay?: boolean
    showYear?: boolean
    showMonth?: boolean
    showDate?: boolean
    note?: string
  }

  let {
    timezone,
    showTimezone,
    showSeconds = false,
    showMinutes = true,
    showHours = true,
    showDate = false,
    showDay = false,
    showMonth = false,
    showYear = false,
    note
  }: Props = $props()

  // Clock logic
  let currentTime: string = $state('')
  let currentDate: string = $state('')

  let timeFormatter = $derived(
    new Intl.DateTimeFormat(undefined, {
      timeZone: timezone,
      hour: showHours ? '2-digit' : undefined,
      minute: showMinutes ? '2-digit' : undefined,
      second: showSeconds ? '2-digit' : undefined
    })
  )

  let dateFormatter = $derived(
    new Intl.DateTimeFormat(undefined, {
      timeZone: timezone,
      day: showDay ? '2-digit' : undefined,
      month: showMonth ? '2-digit' : undefined,
      year: showYear ? '2-digit' : undefined
    })
  )

  function updateCurrentInfo(): void {
    const time = new Date()

    currentTime = timeFormatter.format(time)

    if (showDate) currentDate = dateFormatter.format(time)
  }

  // Interval
  let timerId: number = 0
  onMount(() => {
    updateCurrentInfo()
    timerId = setInterval(() => updateCurrentInfo(), 1000)
  })

  onDestroy(() => {
    clearInterval(timerId)
  })
</script>

<section class="flex flex-col items-center justify-center p-1">
  <!-- clock -->
  {#if currentTime}
    <span class="font-medium">{currentTime}</span>
  {/if}
  {#if showDate}
    <span class="opacity-70 text-xs">{currentDate}</span>
  {/if}
  {#if showTimezone}
    <span class="opacity-70 text-xs">{timezone}</span>
  {/if}
  {#if note}
    <span class="opacity-70 text-xs">{note}</span>
  {/if}
</section>
