<script lang="ts">
  import { getDaysUntil } from '../typescript/adaptiveDate'
  import DOMPurify from 'dompurify'
  import { ChevronDown, ChevronUp, LockKeyhole, Pin } from '@lucide/svelte'
  import type { Todo } from '@app-types/Todo'
  import { mountStructureComponents } from '../typescript/markedExtensions/structureExtension/structureComponentMount'

  interface Props {
    completed: boolean
    todo: Todo
    toggleCompleted: () => void
    completedTextClasses: () => string
    handleDescriptionClick: (event: MouseEvent) => void
    toggleClosed: () => void
    secret: boolean
    renderedDescription: string | Promise<string>
  }

  let {
    completed = $bindable(),
    todo,
    secret,
    toggleCompleted,
    completedTextClasses,
    handleDescriptionClick,
    toggleClosed,
    renderedDescription
  }: Props = $props()
</script>

<label class="relative flex flex-row gap-3 w-full items-center justify-between">
  <div class="flex flex-row gap-3 items-center min-w-0">
    <input
      type="checkbox"
      class="checkbox checkbox-sm checkbox-ghost"
      bind:checked={completed}
      onchange={() => toggleCompleted()}
    />
    <span class="font-semibold cursor-pointer truncate {completedTextClasses()}">
      {todo.title}
    </span>
  </div>

  {#if todo.completeUntil}
    <span class="absolute left-1/2 -translate-x-1/2 badge-sm bg-black/20 px-2 py-0.5 rounded-md">
      {getDaysUntil(todo.completeUntil)}
    </span>
  {/if}

  <div class="flex flex-row gap-3 items-center ms-auto">
    {#if todo.pinned}
      <Pin size={14} class="opacity-70" />
    {/if}
  </div>

  <button
    class="btn btn-circle btn-xs shrink-0 border-transparent bg-transparent hover:bg-transparent active:bg-transparent shadow-none"
    type="button"
    onclick={() => toggleClosed()}
  >
    {#if todo.closed}
      <ChevronUp size={14} />
    {:else}
      <ChevronDown size={14} />
    {/if}
  </button>
</label>

{#if todo.description && !todo.closed}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="flex flex-row gap-3 w-full items-center overflow-scroll no-scrollbar w-full h-full relative"
    onclick={(e) => {
      handleDescriptionClick(e)
    }}
  >
    {#if secret}
      <span class="absolute flex flex-col w-full h-full items-center justify-center opacity-70">
        <LockKeyhole size={16} />
      </span>
    {/if}
    <input type="checkbox" readonly class="checkbox checkbox-sm checkbox-ghost invisible" />
    <div
      class="markdown opacity-90 {completedTextClasses()} duration-200 transition-all w-full h-full
            {todo.secret ? 'hover:cursor-pointer' : ''} {secret ? 'blur-xs' : ''}"
      use:mountStructureComponents
    >
      {#await renderedDescription then rDescription}
        {@html DOMPurify.sanitize(rDescription, {
          ADD_ATTR: ['target']
        })}
      {/await}
    </div>
  </div>
{/if}
