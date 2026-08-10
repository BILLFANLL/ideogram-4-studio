import { Component, Layers3 } from 'lucide-react'
import { useCanvasStore } from '../../store/canvasStore'
import { useSelectionStore } from '../../store/selectionStore'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui'
import { ComponentPalette } from './ComponentPalette'
import { LayersList } from './LayersList'

export function StudioSidebar() {
  const elements = useCanvasStore((state) => state.document.elements)
  const toggleVisibility = useCanvasStore((state) => state.toggleVisibility)
  const toggleLock = useCanvasStore((state) => state.toggleLock)
  const reorderElement = useCanvasStore((state) => state.reorderElement)
  const selectedIds = useSelectionStore((state) => state.selectedIds)
  const selectOnly = useSelectionStore((state) => state.selectOnly)
  const toggle = useSelectionStore((state) => state.toggle)

  return (
    <aside
      aria-label="Studio sidebar"
      className="glass-panel flex min-h-0 w-full flex-col border-r border-white/[0.065]"
    >
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-white/[0.065] px-3">
        <div className="grid size-6 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/20">
          <Component className="size-3.5 text-white" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-zinc-200">Design Library</p>
          <p className="text-[9px] text-zinc-600">7 Ideogram-native components</p>
        </div>
      </div>
      <Tabs defaultValue="components" className="flex min-h-0 flex-1 flex-col">
        <div className="p-3">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="components">
              <Component className="size-3" /> Components
            </TabsTrigger>
            <TabsTrigger value="layers">
              <Layers3 className="size-3" /> Layers
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="components" className="flex min-h-0 flex-1 flex-col">
          <ComponentPalette />
        </TabsContent>
        <TabsContent value="layers" className="flex min-h-0 flex-1 flex-col">
          <LayersList
            elements={elements}
            selectedIds={selectedIds}
            onSelect={(id, additive) => (additive ? toggle(id) : selectOnly(id))}
            onToggleVisibility={toggleVisibility}
            onToggleLock={toggleLock}
            onReorder={(id, direction) => reorderElement(id, direction)}
          />
        </TabsContent>
      </Tabs>
    </aside>
  )
}
