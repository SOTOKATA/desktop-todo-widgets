import type { IStructure, Option } from './structureTypes'
import { InvalidArgumentException } from '../commandExtension/exceptions/commandException'
import type { RepeatFrequency, Task } from '../../calendarTask'
import WeekCalendar from '../../../components/calendars/WeekCalendar.svelte'
import MonthCalendar from '../../../components/calendars/MonthCalendar.svelte'
import UniCalendar from '../../../components/calendars/UniCalendar.svelte'
import { boolExists, valueExists } from '../argsTools'

export const calendarStructure: IStructure = {
  name: 'calendar',
  execute: ({ options, args, parseMarkdown }) => {
    if (args.length < 1) throw new InvalidArgumentException('calendar', 1)

    const type = args[0]

    const size = valueExists(args, 'size') ?? 'md'

    const hideEmptyDays = boolExists(args, 'hide-nothing')

    const layout = valueExists(args, 'layout')

    const tasks = options
      .filter((option) => option.name === 'task')
      .map((task) => processTask(task, parseMarkdown))

    const excludeOption = options.find((x) => x.name === 'exclude')

    const props = {
      tasks,
      exclude: excludeOption ? processExclude(excludeOption) : undefined,
      size,
      hideEmptyDays,
      flexType: layout
    }

    if (type == 'week')
      return {
        component: WeekCalendar,
        props
      }
    else if (type === 'month')
      return {
        component: MonthCalendar,
        props
      }
    else if (type === 'week&month' || type === 'month&week')
      return {
        component: UniCalendar,
        props: { reversed: type === 'month&week', ...props }
      }

    return `<span class="text-error font-medium">Invalid calendar type (variants: week, month, week&month)</span>`
  }
}

function processExclude(exclude: Option): number[] {
  return exclude.args.map((x) => parseInt(x))
}

function processTask(task: Option, parseMarkdown: (markdown: string) => string): Task {
  if (task.args.length < 3) throw new InvalidArgumentException('calendar task', 3)

  const date = task.args[0]
  if (!isCalendarDate(date)) throw new Error(`Invalid task date "${date}" (expected DD.MM.YYYY)`)

  const time = task.args[1]

  if (!time.includes('-') && time.length !== 11)
    throw new Error(`Invalid time format "${time}" (XX:XX-XX:XX)`)

  const startsAt = time.split('-')[0]
  const endsAt = time.split('-')[1]

  const title = task.args[2]

  const repeatValue = task.args.length >= 4 ? task.args[3] : 'never'
  const repeatMatch = repeatValue.match(/^(never|week|month|year)(?::(\d{2}\.\d{2}\.\d{4}))?$/)
  if (!repeatMatch) {
    throw new Error(
      `Invalid task repeat "${repeatValue}" (expected never, week, month, year, optionally followed by :DD.MM.YYYY)`
    )
  }

  const repeat = repeatMatch[1] as RepeatFrequency
  const repeatUntil = repeatMatch[2]
  if (repeatUntil && !isCalendarDate(repeatUntil)) {
    throw new Error(`Invalid repeat end date "${repeatUntil}" (expected DD.MM.YYYY)`)
  }
  if (repeatUntil && compareCalendarDates(repeatUntil, date) < 0) {
    throw new Error(`Repeat end date "${repeatUntil}" must be on or after the task date "${date}"`)
  }

  const type = task.args.length >= 5 ? task.args[4] : 'normal'

  return {
    date,
    description: task.body ? parseMarkdown(task.body) : '',
    title,
    type,
    repeat,
    repeatUntil,
    startsAt,
    endsAt,
    id: crypto.randomUUID()
  }
}

function compareCalendarDates(left: string, right: string): number {
  const toTimestamp = (value: string) => {
    const [day, month, year] = value.split('.').map(Number)
    return new Date(year, month - 1, day).getTime()
  }

  return toTimestamp(left) - toTimestamp(right)
}

function isCalendarDate(value: string): boolean {
  const match = value.match(/^(\d{2})\.(\d{2})\.(\d{4})$/)
  if (!match) return false

  const [, day, month, year] = match
  const date = new Date(Number(year), Number(month) - 1, Number(day))

  return (
    date.getFullYear() === Number(year) &&
    date.getMonth() === Number(month) - 1 &&
    date.getDate() === Number(day)
  )
}
