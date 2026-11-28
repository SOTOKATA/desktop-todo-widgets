import type { IStructure, Option } from './structureTypes'
import { InvalidArgumentException } from '../commandExtension/exceptions/commandException'
import type { Task } from '../../calendarTask'
import WeekCalendar from '../../../components/calendars/WeekCalendar.svelte'
import MonthCalendar from '../../../components/calendars/MonthCalendar.svelte'

export const calendarStructure: IStructure = {
  name: 'calendar',
  execute: ({ options, args, parseMarkdown }) => {
    if (args.length < 1) throw new InvalidArgumentException('calendar', 1)

    const type = args[0]

    const size = args.length === 2 ? args[1] : 'md'

    const tasks = options
      .filter((option) => option.name === 'task')
      .map((task) => processTask(task, parseMarkdown))

    const excludeOption = options.find(x => x.name === 'exclude')

    if (type == 'week')
      return {
        component: WeekCalendar,
        props: { tasks, exclude: excludeOption ? processExclude(excludeOption) : undefined }
      }

    if (type === 'month') {
      return {
        component: MonthCalendar,
        props: { tasks, exclude: excludeOption ? processExclude(excludeOption) : undefined, size }
      }
    }

    return `<span class="text-error font-medium">Invalid calendar type (variants: week, month)</span>`
  }
}

function processExclude(exclude: Option): number[] {
  return exclude.args.map(x => parseInt(x))
}

function processTask(task: Option, parseMarkdown: (markdown: string) => string): Task {
  if (task.args.length < 3) throw new InvalidArgumentException('calendar task', 3)

  const date = task.args[0]
  if (!isCalendarDate(date))
    throw new Error(`Invalid task date "${date}" (expected DD.MM.YYYY)`)

  const time = task.args[1]

  if (!time.includes('-') && time.length !== 11)
    throw new Error(`Invalid time format "${time}" (XX:XX-XX:XX)`)

  const startsAt = time.split('-')[0]
  const endsAt = time.split('-')[1]

  const title = task.args[2]

  const type = task.args.length >= 4 ? task.args[3] : 'normal'

  return {
    date,
    description: task.body ? parseMarkdown(task.body) : '',
    title,
    type,
    startsAt,
    endsAt,
    id: crypto.randomUUID()
  }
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
