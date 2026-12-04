<script lang="ts">
  import { onDestroy, onMount } from 'svelte'

  interface Props {
    timezone: string
    showTimezone?: boolean
    showSeconds?: boolean
    showMinutes?: boolean
    showHours?: boolean
  }

  let {
    timezone,
    showTimezone,
    showSeconds = false,
    showMinutes = true,
    showHours = true
  }: Props = $props()

  // Clock logic
  let currentTime: string = $state('')

  let dateFormatter = $derived(
    new Intl.DateTimeFormat(undefined, {
      timeZone: timezone,
      hour: showHours ? '2-digit' : undefined,
      minute: showMinutes ? '2-digit' : undefined,
      second: showSeconds ? '2-digit' : undefined
    })
  )

  function updateCurrentTime(): void {
    currentTime = dateFormatter.format(new Date())
  }

  // Interval
  let timerId: number = 0
  onMount(() => {
    updateCurrentTime()
    timerId = setInterval(() => updateCurrentTime(), 1000)
  })

  onDestroy(() => {
    clearInterval(timerId)
  })
</script>

<section
  class="flex flex-col items-center justify-center p-1">
  <!-- clock -->
  {#if currentTime}
    <span class="font-medium">{currentTime}</span>
  {/if}
  {#if showTimezone}
    <span class="opacity-70 text-xs">{timezone}</span>
  {/if}
</section>
