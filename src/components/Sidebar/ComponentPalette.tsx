import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Input, ScrollArea } from '../ui'
import { DraggableComponent } from './DraggableComponent'
import { ELEMENT_DEFINITIONS } from './elementMeta'

export function ComponentPalette() {
  const [query, setQuery] = useState('')
  const components = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return normalized
      ? ELEMENT_DEFINITIONS.filter((item) => item.label.toLowerCase().includes(normalized))
      : ELEMENT_DEFINITIONS
  }, [query])

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative px-3 pb-3">
        <Search aria-hidden className="absolute left-5.5 top-2.5 size-3.5 text-zinc-600" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search canvas components"
          placeholder="Search components"
          className="h-8 pl-8 text-xs"
        />
      </div>
      <ScrollArea className="min-h-0 flex-1 px-3 pb-3">
        <div className="grid grid-cols-2 gap-2">
          {components.map((definition) => (
            <DraggableComponent key={definition.type} definition={definition} />
          ))}
        </div>
        {!components.length && (
          <p className="py-10 text-center text-xs text-zinc-600">No matching components</p>
        )}
      </ScrollArea>
    </div>
  )
}
