import { beforeEach, describe, expect, it } from 'vitest'

import type { GenerationRecord } from '@/types'

import {
  createCanvasDocument,
  mergeCanvasPersistedState,
  migrateCanvasPersistedState,
  useCanvasStore,
} from './canvasStore'
import { mergeHistoryPersistedState, useHistoryStore } from './historyStore'
import { useSelectionStore } from './selectionStore'
import { DEFAULT_COMFY_SETTINGS, useSettingsStore } from './settingsStore'
import { mergeWorkflowPersistedState, useWorkflowStore } from './workflowStore'

const generationRecord = (id: string, createdAt: string): GenerationRecord => ({
  id,
  promptId: `prompt-${id}`,
  imageUrl: `https://example.test/${id}.png`,
  prompt: id,
  workflow: {},
  seed: 1,
  quality: 'Quality',
  width: 1024,
  height: 1024,
  createdAt,
})

describe('canvas store', () => {
  beforeEach(() => {
    useCanvasStore.setState({
      document: createCanvasDocument({ name: 'Test canvas' }),
      hasExplicitCanvas: false,
      clipboard: [],
      clipboardRootIds: [],
      pasteCount: 0,
      past: [],
      future: [],
      canUndo: false,
      canRedo: false,
      hasClipboard: false,
    })
    useSelectionStore.getState().clearSelection()
  })

  it('adds, updates, undoes, and redoes immutable element snapshots', () => {
    const id = useCanvasStore.getState().addElement('image-region')
    useCanvasStore.getState().updateElement(id, { bbox: { x: 320 } })

    expect(useCanvasStore.getState().document.elements.find((item) => item.id === id)?.bbox.x).toBe(
      320,
    )

    useCanvasStore.getState().undo()
    expect(useCanvasStore.getState().document.elements.find((item) => item.id === id)?.bbox.x).toBe(
      160,
    )

    useCanvasStore.getState().redo()
    expect(useCanvasStore.getState().document.elements.find((item) => item.id === id)?.bbox.x).toBe(
      320,
    )
  })

  it('creates an explicit canvas from API-native resolution inputs', () => {
    useCanvasStore.getState().createNewDocument({
      name: 'Portrait campaign',
      format: {
        aspect_ratio: '9:16 (Portrait Widescreen)',
        megapixels: 1,
        multiple: 8,
      },
    })

    expect(useCanvasStore.getState().hasExplicitCanvas).toBe(true)
    expect(useCanvasStore.getState().document).toMatchObject({
      name: 'Portrait campaign',
      width: 768,
      height: 1376,
      format: {
        aspect_ratio: '9:16 (Portrait Widescreen)',
        megapixels: 1,
        multiple: 8,
      },
    })
  })

  it('rescales element geometry when the API-native canvas format changes', () => {
    const id = useCanvasStore.getState().addElement('shape')
    useCanvasStore.getState().setCanvasFormat({
      aspect_ratio: '9:16 (Portrait Widescreen)',
      megapixels: 1,
      multiple: 8,
    })

    const state = useCanvasStore.getState()
    expect([state.document.width, state.document.height]).toEqual([768, 1376])
    expect(state.document.elements.find((element) => element.id === id)?.bbox).toMatchObject({
      x: 120,
      y: 215,
      width: 210,
      height: 376.25,
    })
  })

  it('persists canvas-wide creative direction through undo and redo', () => {
    expect(useCanvasStore.getState().document.creativeDirection).toMatchObject({
      prompt: '',
      medium: 'auto',
      style: 'none',
    })

    useCanvasStore.getState().updateCreativeDirection({
      prompt: 'A premium product hero image',
      style: 'studio-ghibli-animation',
    })
    expect(useCanvasStore.getState().document.creativeDirection).toMatchObject({
      prompt: 'A premium product hero image',
      medium: 'illustration',
      style: 'studio-ghibli-animation',
    })

    useCanvasStore.getState().undo()
    expect(useCanvasStore.getState().document.creativeDirection.prompt).toBe('')
    useCanvasStore.getState().redo()
    expect(useCanvasStore.getState().document.creativeDirection.prompt).toBe(
      'A premium product hero image',
    )
  })

  it('groups, ungroups, and retains child selection', () => {
    const first = useCanvasStore.getState().addElement('image-region')
    const second = useCanvasStore.getState().addElement('text-region')
    const groupId = useCanvasStore.getState().groupElements([first, second])

    expect(groupId).not.toBeNull()
    expect(
      useCanvasStore.getState().document.elements.filter((element) => element.parentId === groupId),
    ).toHaveLength(2)

    const childIds = useCanvasStore.getState().ungroupElements(groupId ? [groupId] : [])
    expect(childIds).toEqual(expect.arrayContaining([first, second]))
    expect(useSelectionStore.getState().selectedIds).toEqual(
      expect.arrayContaining([first, second]),
    )
  })

  it('copies selected groups with descendants and remaps their parent ids', () => {
    const first = useCanvasStore.getState().addElement('shape')
    const second = useCanvasStore.getState().addElement('sticker')
    const groupId = useCanvasStore.getState().groupElements([first, second])
    useCanvasStore.getState().copyElements(groupId ? [groupId] : [])
    const [pastedGroupId] = useCanvasStore.getState().pasteElements()

    expect(pastedGroupId).toBeTruthy()
    expect(
      useCanvasStore
        .getState()
        .document.elements.filter((element) => element.parentId === pastedGroupId),
    ).toHaveLength(2)
  })

  it('hydrates safely with empty storage and rejects unknown persisted versions', () => {
    const canvas = useCanvasStore.getState()
    const workflow = useWorkflowStore.getState()
    const history = useHistoryStore.getState()

    expect(mergeCanvasPersistedState(undefined, canvas)).toMatchObject({
      document: canvas.document,
      hasExplicitCanvas: false,
    })
    expect(mergeWorkflowPersistedState(undefined, workflow).config).toEqual(workflow.config)
    expect(mergeHistoryPersistedState(undefined, history).records).toEqual(history.records)
    expect(migrateCanvasPersistedState({ document: canvas.document }, 3)).toEqual({})
  })
})

describe('history store', () => {
  beforeEach(() => {
    useHistoryStore.getState().clearHistory()
    useSettingsStore.getState().replaceSettings({
      ...DEFAULT_COMFY_SETTINGS,
      historyLimit: 2,
    })
  })

  it('orders newest records first and observes the configured limit', () => {
    useHistoryStore.getState().addRecord(generationRecord('old', '2026-01-01T00:00:00.000Z'))
    useHistoryStore.getState().addRecord(generationRecord('new', '2026-01-03T00:00:00.000Z'))
    useHistoryStore.getState().addRecord(generationRecord('middle', '2026-01-02T00:00:00.000Z'))

    expect(useHistoryStore.getState().records.map(({ id }) => id)).toEqual(['new', 'middle'])
    expect(useHistoryStore.getState().latest?.id).toBe('new')
  })
})

describe('settings appearance', () => {
  beforeEach(() => useSettingsStore.getState().setTheme('dark'))

  it('switches themes and restores the dark default on reset', () => {
    useSettingsStore.getState().setTheme('light')
    expect(useSettingsStore.getState().theme).toBe('light')

    useSettingsStore.getState().resetSettings()
    expect(useSettingsStore.getState().theme).toBe('dark')
  })
})
