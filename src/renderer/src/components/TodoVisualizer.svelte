<script lang="ts">
  import { getDaysUntil } from '../typescript/adaptiveDate'
  import { Pin, LockKeyhole } from '@lucide/svelte'
  import type { Todo } from '@app-types/Todo'
  import { globals, onSettingsUpdate } from '../typescript/globals.svelte'
  import { createCustomMarked } from '../typescript/markedExtensions/customMarked'
  import { onDestroy, onMount } from 'svelte'
  import { todoColors } from '../typescript/todoColors'
  import DOMPurify from 'dompurify'
  import { ChevronUp, ChevronDown } from '@lucide/svelte'
  import { toggleMarkdownCheckbox } from '../typescript/markedExtensions/markdownCheckbox'
  import { mountStructureComponents } from '../typescript/markedExtensions/structureExtension/structureComponentMount'
  import TodoVisualizerNormal from "./TodoVisualizerNormal.svelte";
  import TodoVisualizerCompact from "./TodoVisualizerCompact.svelte";

  interface Props {
    todo: Todo
    onUpdateTodo: (id: string, data: Partial<Todo>) => Promise<void>
    onChangeVisibilityTodo?: (id: string, closed: boolean) => Promise<void>
  }

  let { todo, onUpdateTodo, onChangeVisibilityTodo }: Props = $props()
  const commandIntervals = new Set<ReturnType<typeof setInterval>>()

  function clearCommandIntervals(): void {
    for (const interval of commandIntervals) clearInterval(interval)
    commandIntervals.clear()
  }

  function completedTextClasses(): string {
    return completed ? ' line-through italic ' : ''
  }

  // svelte-ignore state_referenced_locally
  let completed: boolean = $state(todo.completed ?? false)

  async function toggleCompleted(): Promise<void> {
    await updateTodo({ completed })
  }

  async function updateTodo(data: Partial<Todo>): Promise<void> {
    await onUpdateTodo(todo.id, data)
    Object.assign(todo, data)
  }

  async function toggleClosed(): Promise<void> {
    todo.closed = !todo.closed
    if (todo.closed) clearCommandIntervals()

    await onChangeVisibilityTodo?.(todo.id, todo.closed)
  }

  function bgClasses(): string {
    if (todo.completed) return 'bg-success/30 border border-success/40'

    if (todo.type === 'critical' || getDaysUntil(todo.completeUntil) === 'Today')
      return todoColors.critical
    else if (todo.type === 'important' || getDaysUntil(todo.completeUntil) === 'Tomorrow')
      return todoColors.important
    else if (todo.type === 'accent') return todoColors.accent
    else return todoColors.normal
  }

  let unsubscribeSettingsUpdate: (() => void) | undefined = $state()
  onMount(() => {
    unsubscribeSettingsUpdate = onSettingsUpdate(
      (s) =>
        (customMarked = createCustomMarked(s.markdownSettings, (id) => commandIntervals.add(id)))
    )
  })

  onDestroy(() => {
    unsubscribeSettingsUpdate?.()
    clearCommandIntervals()
  })

  let customMarked = $state(createCustomMarked(globals.settings.markdownSettings, (id) => commandIntervals.add(id)))

  function handleSecretClick(event: MouseEvent): boolean {
    const target = event.target as HTMLElement
    const secret = target.closest('[data-secret]') as HTMLElement | null

    if (!secret) return false

    secret.classList.toggle('blur-xs')
    secret.classList.toggle('blur-none')

    return true
  }

  function toggleSecret(): void {
    if (!todo.secret) return
    secret = !secret
  }

  async function toggleDescriptionCheckbox(event: MouseEvent): Promise<boolean> {
    const target = event.target as HTMLElement
    const item = target.closest('li[data-task-item]')
    if (!item || !todo.description) return false

    const taskItems = Array.from(item.parentElement?.querySelectorAll('li[data-task-item]') ?? [])
    const targetIndex = taskItems.indexOf(item)
    if (targetIndex < 0) return false


    const description = toggleMarkdownCheckbox(todo.description, targetIndex)

    const taskItem = taskItems[targetIndex]

    taskItem.classList.toggle('line-through')
    taskItem.classList.toggle('italic')

    if (description === todo.description) return false

    await updateTodo({ description })

    return true
  }

  function handleLinkClick(event: MouseEvent): boolean {
    if ((event.target as HTMLElement).closest('a') && !secret) return true

    event.preventDefault()
    return false
  }

  async function handleDescriptionClick(event: MouseEvent): Promise<void> {
    if (secret) {
      toggleSecret()
      return
    }

    if (handleSecretClick(event)) return
    if (handleLinkClick(event)) return
    if (await toggleDescriptionCheckbox(event)) return

    if (todo.secret) toggleSecret()
  }

  let renderedDescription = $derived(
    todo.description && !todo.closed ? customMarked.parse(todo.description) : ''
  )
  let secret: boolean = $derived(todo.secret)
</script>

<section
  class="flex flex-col {bgClasses()} duration-250 transition-colors px-3 py-2 rounded-md w-full h-full pe-8"
  data-menu-type
  data-id={todo.id}
>
  {#if todo.title}
    <TodoVisualizerNormal
      {renderedDescription}
      {handleDescriptionClick}
      {toggleCompleted}
      bind:completed
      {todo}
      {completedTextClasses}
      {toggleClosed}
      {secret}
    />
  {:else}
    <TodoVisualizerCompact
      {renderedDescription}
      {handleDescriptionClick}
      {toggleCompleted}
      bind:completed
      {todo}
      {completedTextClasses}
      {toggleClosed}
      {secret}
    />
  {/if}
</section>
