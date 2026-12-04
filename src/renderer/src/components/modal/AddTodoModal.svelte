<script lang="ts">
  import Input from '../Input.svelte'
  import { type TodoType, createTodo, TodoTypes } from '@app-types/Todo'
  import { localTodoFromTodo } from '@app-types/LocalTodo'
  import Checkbox from '../Checkbox.svelte'
  import { KeyRound } from '@lucide/svelte'
  import MarkdownRenderer from '../MarkdownRenderer.svelte'
  import WindowMockup from '../windows/WindowMockup.svelte'
  import ButtonSelect from '../ButtonSelect.svelte'
  import { relativeTypeButtonClass } from './utils'
  import MarkdownEditor from '../MarkdownEditor.svelte'
  import { Pane, PaneGroup, PaneResizer } from 'paneforge'

  const placeholderDescription: string = `- Milk 1L
- Bread
- Eggs (12)`

  let isProcess = $state(false)
  let title = $state('')
  let description = $state(placeholderDescription)
  let completeUntil = $state('')
  let type: TodoType = $state('neutral')
  let secret: boolean = $state(false)

  async function addTodo(): Promise<void> {
    if (!title.trim() || new Date(completeUntil) < new Date() || isProcess) return

    isProcess = true

    let todo = createTodo({
      title: title.trim(),
      description: description.trim(),
      type,
      secret,
      completeUntil
    })

    await window.databaseAPI.todoAPI.create(todo)

    await window.localTodoStorageAPI.set(localTodoFromTodo(todo))

    await window.todoModalAPI.close()
  }
</script>

<WindowMockup title="Add Todo" classHeader="bg-base-100!" classContent="bg-base-100!">
  <div class="relative flex-1 min-h-0 min-w-0 overflow-hidden">
    <div class="absolute inset-3 overflow-hidden">
      <PaneGroup
        direction="horizontal"
        autoSaveId="change-todo-layout"
        class="h-full w-full overflow-hidden"
      >
        <Pane defaultSize={50} minSize={30}>
          <form
            class="flex h-full min-h-0 min-w-0 flex-col gap-3 overflow-hidden"
            onsubmit={(event) => {
              event.preventDefault()
              void addTodo()
            }}
          >
            <div>
              <Input
                label="Title"
                id="title"
                type="text"
                bind:value={title}
                placeholder="Product list"
              />
            </div>

            <div class="min-h-0 min-w-0 flex-1 overflow-hidden">
              <MarkdownEditor bind:content={description} />
            </div>

            <div>
              <Input
                label="Complete until"
                id="complete_until"
                type="datetime-local"
                min={new Date().toISOString()}
                bind:value={completeUntil}
              />
            </div>

            <div>
              <ButtonSelect
                label="Type"
                collection={TodoTypes}
                getValue={(item) => item.value}
                getLabel={(item) => item.label}
                getButtonClass={(item) => relativeTypeButtonClass(type, item.value)}
                bind:value={type}
              />
            </div>

            <div>
              <Checkbox label="Secret" icon={KeyRound} id="secret" bind:value={secret} />
            </div>

            <div class="flex justify-end gap-3 pt-2">
              <button class="btn btn-sm btn-primary" disabled={isProcess}>Add</button>
              <button
                class="btn btn-sm btn-ghost"
                type="button"
                onclick={() => window.todoModalAPI.close()}>Cancel</button
              >
            </div>
          </form>
        </Pane>

        <PaneResizer
          class="group relative mx-1 flex w-2 shrink-0
               cursor-col-resize items-center justify-center
               outline-none"
        >
          <div
            class="h-12 w-1 rounded-full bg-base-300
                 transition-all duration-150
                 group-hover:h-20
                 group-hover:bg-primary
                 group-active:bg-primary"
          ></div>
        </PaneResizer>

        <Pane defaultSize={50} minSize={20}>
          <div
            class="mockup-window relative flex h-full w-full
                 min-h-0 min-w-0 flex-col
                 overflow-hidden bg-base-200"
          >
            <div class="absolute top-3 right-4">
              <div class="badge badge-sm badge-primary rounded-md">Description Preview</div>
            </div>

            <div class="flex-1 min-h-0 overflow-auto px-3">
              <MarkdownRenderer content={description} />
            </div>
          </div>
        </Pane>
      </PaneGroup>
    </div>
  </div>
</WindowMockup>
