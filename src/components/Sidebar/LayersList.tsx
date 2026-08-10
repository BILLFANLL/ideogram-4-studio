import { ChevronDown, ChevronUp, Eye, EyeOff, Lock, Unlock } from 'lucide-react'
import type { MouseEvent } from 'react'
import type { CanvasElement } from '../../types'
import { Button, ScrollArea, Tooltip, cn } from '../ui'
import { getElementDefinition } from './elementMeta'

interface LayersListProps {
  elements: CanvasElement[]
  selectedIds: string[]
  onSelect: (id: string, additive: boolean) => void
  onToggleVisibility: (id: string) => void
  onToggleLock: (id: string) => void
  onReorder: (id: string, direction: 'up' | 'down') => void
}

export function LayersList({
  elements,
  selectedIds,
  onSelect,
  onToggleVisibility,
  onToggleLock,
  onReorder,
}: LayersListProps) {
  const ordered = [...elements].sort((a, b) => b.zIndex - a.zIndex)
  const choose = (event: MouseEvent, id: string) =>
    onSelect(id, event.metaKey || event.ctrlKey || event.shiftKey)

  if (!ordered.length) {
    return (
      <div className="grid flex-1 place-items-center px-6 text-center">
        <div>
          <div className="mx-auto mb-3 grid size-10 place-items-center rounded-xl border border-dashed border-white/10 text-zinc-600">
            0
          </div>
          <p className="text-xs font-medium text-zinc-400">No layers yet</p>
          <p className="mt-1 text-[11px] leading-relaxed text-zinc-600">
            Drag a component onto the canvas to begin.
          </p>
        </div>
      </div>
    )
  }

  return (
    <ScrollArea className="min-h-0 flex-1 px-2 pb-3">
      <div
        role="listbox"
        aria-label="Canvas layers"
        aria-multiselectable="true"
        className="space-y-0.5"
      >
        {ordered.map((element) => {
          const definition = getElementDefinition(element.type)
          const Icon = definition.icon
          const selected = selectedIds.includes(element.id)
          return (
            <div
              role="option"
              aria-selected={selected}
              tabIndex={0}
              key={element.id}
              onClick={(event) => choose(event, element.id)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                onSelect(element.id, event.metaKey || event.ctrlKey || event.shiftKey)
              }}
              className={cn(
                'group flex h-9 cursor-default items-center gap-2 rounded-lg border border-transparent px-1.5 outline-none transition hover:bg-white/[0.045]',
                selected && 'border-violet-400/20 bg-violet-500/10',
              )}
            >
              <Icon aria-hidden className={cn('size-3.5 shrink-0', definition.accent)} />
              <span
                className={cn(
                  'min-w-0 flex-1 truncate text-xs text-zinc-400',
                  selected && 'text-zinc-100',
                )}
              >
                {element.name}
              </span>
              <span className="flex items-center opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                <Tooltip content="Move up">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Move ${element.name} up`}
                    onClick={(e) => {
                      e.stopPropagation()
                      onReorder(element.id, 'up')
                    }}
                  >
                    <ChevronUp className="size-3" />
                  </Button>
                </Tooltip>
                <Tooltip content="Move down">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Move ${element.name} down`}
                    onClick={(e) => {
                      e.stopPropagation()
                      onReorder(element.id, 'down')
                    }}
                  >
                    <ChevronDown className="size-3" />
                  </Button>
                </Tooltip>
              </span>
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label={`${element.visible ? 'Hide' : 'Show'} ${element.name}`}
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleVisibility(element.id)
                }}
              >
                {element.visible ? (
                  <Eye className="size-3.5" />
                ) : (
                  <EyeOff className="size-3.5 text-zinc-600" />
                )}
              </Button>
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label={`${element.locked ? 'Unlock' : 'Lock'} ${element.name}`}
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleLock(element.id)
                }}
              >
                {element.locked ? (
                  <Lock className="size-3.5 text-amber-300" />
                ) : (
                  <Unlock className="size-3.5 text-zinc-600" />
                )}
              </Button>
            </div>
          )
        })}
      </div>
    </ScrollArea>
  )
}
