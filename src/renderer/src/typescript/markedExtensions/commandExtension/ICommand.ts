import type { CommandArguments } from './commandArguments'
import type { IComponentLink } from '../structureExtension/structureTypes'

export interface ICommand {
  name: string
  execute: (env: CommandArguments) => string | IComponentLink
}
