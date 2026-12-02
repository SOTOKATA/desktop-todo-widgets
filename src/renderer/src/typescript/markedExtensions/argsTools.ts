import type { Option } from './structureExtension/structureTypes'

export function getArg<T>(args: T[] | undefined, index: number): T | undefined {
  return args?.length > index ? args[index] : undefined
}

export function getOptionArg(option: Option | undefined, index: number) {
  return getArg(option?.args, index)
}

export function getOption(options: Option[], name: string) {
  return options.find((x) => x.name === name)
}

export function boolExists(args: string[], trueName: string): boolean {
  return args.includes(trueName)
}

export function valueExists(args: string[], name: string): string | undefined {
  const rawArg = args.find((x) => x.startsWith(`${name}:`))

  if (!rawArg || rawArg.length < name.length + 1) return undefined

  return rawArg.substring(name.length + 1)
}
