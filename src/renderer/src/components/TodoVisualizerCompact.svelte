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


  <!-- Controls -->
  <div class="relative w-full h-full min-w-0 overflow-auto no-scrollbar flow-root">
    <!-- Controls -->
    <div class="float-right relative z-20 flex items-center gap-2 ml-3 mb-1">
      {#if todo.completeUntil}
      <span class="badge-sm bg-black/20 px-2 py-0.5 rounded-md">
        {getDaysUntil(todo.completeUntil)}
      </span>
      {/if}

      {#if todo.pinned}
        <Pin size={14} class="opacity-70 shrink-0" />
      {/if}

      <input
        type="checkbox"
        class="checkbox checkbox-sm checkbox-ghost"
        bind:checked={completed}
        onchange={() => toggleCompleted()}
      />

      <button
        class="btn btn-circle btn-xs shrink-0 border-transparent
             bg-transparent hover:bg-transparent
             active:bg-transparent shadow-none"
        type="button"
        onclick={() => toggleClosed()}
      >
        {#if todo.closed}
          <ChevronUp size={14} />
        {:else}
          <ChevronDown size={14} />
        {/if}
      </button>
    </div>

    <!-- Description -->
    {#if todo.description && !todo.closed}
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div onclick={handleDescriptionClick}>
        {#if secret}
        <span
          class="absolute inset-0 z-10 flex items-center
                 justify-center opacity-70"
        >
          <LockKeyhole size={16} />
        </span>
        {/if}

        <div
          class="markdown opacity-90
               {completedTextClasses()}
               duration-200 transition-all
               {todo.secret ? 'hover:cursor-pointer' : ''}
               {secret ? 'blur-xs' : ''}"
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
  </div>
