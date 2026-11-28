import type { Option } from './structureExtension/structureTypes'

export function getArg<T>(args: T[] | undefined, index: number): T | undefined {
  return args?.length > index ? args[index] : undefined
}

export function getOptionArg(option: Option | undefined, index: number) {
  return getArg(option?.args, index)
}

export function getOption(options: Option[], name: string) {
  return options.find(x => x.name === name)
}
