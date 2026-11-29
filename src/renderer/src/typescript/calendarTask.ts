export type RepeatFrequency = 'never' | 'week' | 'month' | 'year'

export interface Task {
  id: string
  title: string
  type: string
  description: string
  repeat: RepeatFrequency
  repeatUntil?: string
  date: string
  startsAt: string
  endsAt: string
}
