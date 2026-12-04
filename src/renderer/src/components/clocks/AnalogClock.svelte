<script lang="ts">
  import { onMount } from 'svelte'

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
    analogShowTime?: boolean
    size?: number
  }

  let {
    timezone,
    showTimezone = false,
    showSeconds = false,
    analogShowTime = false,
    showMinutes = true,
    showHours = true,
    showDate = false,
    showDay = false,
    showMonth = false,
    showYear = false,
    note,
    size = 100
  }: Props = $props()

  let now = $state(new Date())

  const ticks = Array.from({ length: 60 }, (_, i) => i)

  let timeFormatter = $derived(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23'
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

  let time = $derived.by(() => {
    const parts = timeFormatter.formatToParts(now)

    return {
      hours: Number(parts.find((p) => p.type === 'hour')?.value ?? 0),
      minutes: Number(parts.find((p) => p.type === 'minute')?.value ?? 0),
      seconds: Number(parts.find((p) => p.type === 'second')?.value ?? 0)
    }
  })

  let currentTime: string = $derived(timeFormatter.format(now))

  let hourAngle = $derived((time.hours % 12) * 30 + time.minutes * 0.5)

  let minuteAngle = $derived(time.minutes * 6 + time.seconds * 0.1)

  let secondAngle = $derived(time.seconds * 6)

  let currentDate = $derived(dateFormatter.format(now))

  onMount(() => {
    const timer = setInterval(() => {
      now = new Date()
    }, 1000)

    return () => clearInterval(timer)
  })
</script>

<section class="flex flex-col items-center justify-center gap-0.5 p-1">
  <div
    class="relative shrink-0 overflow-hidden"
    style:width={`${size}px`}
    style:height={`${size}px`}
    style:min-width={`${size}px`}
    style:min-height={`${size}px`}
    style:contain="strict"
  >
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      class="absolute inset-0 block size-full text-current overflow-hidden"
      role="img"
      aria-label={timeFormatter.format(now)}
    >
    <!-- Clock border -->
    <circle
      cx="50"
      cy="50"
      r="47"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      class="opacity-20"
    />

    <!-- Clock ticks -->
    {#each ticks as tick}
      <line
        x1="50"
        y1="5"
        x2="50"
        y2={tick % 5 === 0 ? 12 : 8}
        stroke="currentColor"
        stroke-width={tick % 5 === 0 ? 1.8 : 0.7}
        stroke-linecap="round"
        opacity={tick % 5 === 0 ? 0.8 : 0.25}
        transform="rotate({tick * 6} 50 50)"
      />
    {/each}

    <!-- Hour hand -->
    {#if showHours}
      <line
        x1="50"
        y1="55"
        x2="50"
        y2="27"
        stroke="currentColor"
        stroke-width="3.5"
        stroke-linecap="round"
        transform="rotate({hourAngle} 50 50)"
      />
    {/if}

    <!-- Minute hand -->
    {#if showMinutes}
      <line
        x1="50"
        y1="56"
        x2="50"
        y2="13"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        transform="rotate({minuteAngle} 50 50)"
      />
    {/if}

    <!-- Second hand -->
    {#if showSeconds}
      <line
        x1="50"
        y1="60"
        x2="50"
        y2="9"
        stroke-width="1"
        stroke-linecap="round"
        class="stroke-error"
        transform="rotate({secondAngle} 50 50)"
      />
    {/if}

    <!-- Center -->
    <circle cx="50" cy="50" r="3" fill="currentColor" />
  </svg>
  </div>

  {#if analogShowTime && currentTime}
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
