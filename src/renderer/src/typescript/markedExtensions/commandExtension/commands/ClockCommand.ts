import type { ICommand } from '../ICommand'
import DigitalClock from '../../../../components/clocks/DigitalClock.svelte'
import { boolExists, valueExists } from '../../argsTools'

export const clockCommand: ICommand = {
  name: 'clock',
  execute: ({ args }) => {
    return {
      component: DigitalClock,
      props: {
        timezone: valueExists(args, 'tz') || valueExists(args, 'timezone'),
        showTimezone: boolExists(args, 'show-timezone'),
        showSeconds: !boolExists(args, 'hide-s') && !boolExists(args, 'hide-seconds'),
        showMinutes: !boolExists(args, 'hide-m') && !boolExists(args, 'hide-minutes'),
        showHours: !boolExists(args, 'hide-h') && !boolExists(args, 'hide-hours')
      }
    }
  }
}
