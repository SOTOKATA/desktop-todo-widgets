import type { ICommand } from '../ICommand'
import DigitalClock from '../../../../components/clocks/DigitalClock.svelte'
import { boolExists, valueExists } from '../../argsTools'
import AnalogClock from '../../../../components/clocks/AnalogClock.svelte'

export const clockCommand: ICommand = {
  name: 'clock',
  execute: ({ args }) => {
    let size = valueExists(args, 'size');
    let sizeInt = parseInt(size)

    if (isNaN(sizeInt)) sizeInt = 100

    return {
      component: boolExists(args, 'analog') ? AnalogClock : DigitalClock,
      props: {
        timezone: valueExists(args, 'tz') || valueExists(args, 'timezone'),
        showTimezone: boolExists(args, 'show-timezone'),
        showSeconds: !boolExists(args, 'hide-s') && !boolExists(args, 'hide-seconds'),
        showMinutes: !boolExists(args, 'hide-m') && !boolExists(args, 'hide-minutes'),
        showHours: !boolExists(args, 'hide-h') && !boolExists(args, 'hide-hours'),
        showDate: boolExists(args, 'show-date'),
        showDay: !boolExists(args, 'hide-d') && !boolExists(args, 'hide-day'),
        showMonth: !boolExists(args, 'hide-mo') && !boolExists(args, 'hide-month'),
        showYear: !boolExists(args, 'hide-y') && !boolExists(args, 'hide-year'),
        analogShowTime: boolExists(args, 'show-time') || boolExists(args, 'show-t'),
        note: valueExists(args, 'note')?.trim(),
        size: sizeInt
      }
    }
  }
}
