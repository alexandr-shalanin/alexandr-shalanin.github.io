import { PROJECTS } from './projectsConfig'

export interface FolderLayout {
  /** Zero-based column inside the logical row. */
  col: number
  /** Number of columns in the stack. */
  cols: number
  /** Logical row, top to bottom before the active row is pulled forward. */
  logicalRow: number
  /** Distance from the front edge: 0 = active/front row, 1 = one row back. */
  rowDepth: number
  /** Number of folders in this folder's logical row. */
  rowItemCount: number
  totalRows: number
}

export interface StackLayout {
  cols: number
  totalRows: number
  folders: Record<string, FolderLayout>
}

/**
 * Pack the folders into the widest grid that still keeps a readable tab.
 * A short final row is avoided by growing `cols` so the grid stays even
 * (4 projects become 2×2 rather than 3 + 1).
 */
export function getStackShape(containerWidth: number): {
  cols: number
  totalRows: number
} {
  const count = PROJECTS.length
  const minTabWidth = containerWidth < 640 ? 140 : 192

  if (containerWidth >= count * minTabWidth) {
    return { cols: count, totalRows: 1 }
  }

  const maxPerRow = Math.max(2, Math.floor(containerWidth / minTabWidth))
  const totalRows = Math.ceil(count / maxPerRow)
  const cols = Math.ceil(count / totalRows)

  return { cols, totalRows }
}

/**
 * Resolve every folder's logical slot and visual depth. The active folder's
 * row is always the front row (depth 0); the other rows stack behind it in
 * ascending order.
 */
export function getStackLayout(
  containerWidth: number,
  activeId: string,
): StackLayout {
  const { cols, totalRows } = getStackShape(containerWidth)
  const activeIndex = Math.max(
    0,
    PROJECTS.findIndex((project) => project.id === activeId),
  )
  const activeLogicalRow = Math.floor(activeIndex / cols)

  const logicalRows = Array.from({ length: totalRows }, (_, index) => index)
  const bottomToTop = [
    ...logicalRows.filter((row) => row !== activeLogicalRow),
    activeLogicalRow,
  ]
  const frontToBack = [...bottomToTop].reverse()
  const depthByRow = new Map(
    frontToBack.map((row, depth) => [row, depth] as const),
  )

  const folders: Record<string, FolderLayout> = {}

  PROJECTS.forEach((project, index) => {
    const logicalRow = Math.floor(index / cols)

    folders[project.id] = {
      col: index % cols,
      cols,
      logicalRow,
      rowDepth: depthByRow.get(logicalRow) ?? 0,
      rowItemCount: Math.min(cols, PROJECTS.length - logicalRow * cols),
      totalRows,
    }
  })

  return { cols, totalRows, folders }
}

/** Active folder on top; the front row above every row behind it. */
export function getFolderZIndex(
  projectId: string,
  frontId: string,
  layout: StackLayout,
): number {
  if (projectId === frontId) {
    return 100
  }

  const folder = layout.folders[projectId]

  if (!folder) {
    return 0
  }

  return 60 - folder.rowDepth * 30 + folder.col
}
