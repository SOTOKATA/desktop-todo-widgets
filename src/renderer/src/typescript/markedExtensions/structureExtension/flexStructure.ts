import type { IStructure } from './structureTypes'
import { boolExists, valueExists } from '../argsTools'

export const flexStructure: IStructure = {
  name: 'flex',
  execute: ({ options, args, parseMarkdown }) => {
    const flexCol: boolean = boolExists(args, 'flex-col');

    const gap: string = valueExists(args, 'gap')

    const divs = options.filter(x => x.name === 'div' && x.body)

    return `<div class="flex flex-${flexCol ? 'col' : 'row'} ${gap ? 'gap-' + gap : ''}">${divs.map(x => divLine(x.body, parseMarkdown)).join('')}</div>`
  }
}

function divLine(body: string, parseMarkdown: (md: string) => string): string {
  return `<div>${parseMarkdown(body)}</div>`
}
