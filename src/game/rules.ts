import type { CollectibleKind, Direction, Point } from './types'

const directionVectors: Record<Direction, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}

export function createStartingDog(startDirection: Direction, head: Point = { x: 6, y: 8 }): Point[] {
  const vector = directionVectors[startDirection]
  return [head, { x: head.x - vector.x, y: head.y - vector.y }, { x: head.x - vector.x * 2, y: head.y - vector.y * 2 }]
}

export function movePoint(point: Point, direction: Direction, cols: number, rows: number): Point {
  const vector = directionVectors[direction]
  return { x: (point.x + vector.x + cols) % cols, y: (point.y + vector.y + rows) % rows }
}

export function pointsFor(kind: CollectibleKind) {
  if (kind === 'golden') return 5
  if (kind === 'ball') return 3
  if (kind === 'treat') return 2
  if (kind === 'heart') return 0
  return 1
}

export function growthFor(kind: CollectibleKind, normalBonesBeforeCollection: number) {
  if (kind === 'golden') return 2
  if (kind === 'bone' && (normalBonesBeforeCollection + 1) % 3 === 0) return 1
  return 0
}

export function collidesWithBody(dog: Point[], nextHead: Point, growth: number) {
  const checkedLength = growth > 0 ? dog.length : Math.max(0, dog.length - 1)
  return dog.some((part, index) => index > 0 && index < checkedLength && part.x === nextHead.x && part.y === nextHead.y)
}

export function getFreeCells(dog: Point[], cols: number, rows: number) {
  const occupied = new Set(dog.map((part) => `${part.x}:${part.y}`))
  const cells: Point[] = []
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (!occupied.has(`${x}:${y}`)) cells.push({ x, y })
  return cells
}

export function chooseFreeCell(dog: Point[], cols: number, rows: number, random = Math.random): Point | null {
  const cells = getFreeCells(dog, cols, rows)
  return cells.length ? cells[Math.floor(random() * cells.length)] : null
}

export function oppositeDirection(direction: Direction): Direction {
  return { up: 'down', down: 'up', left: 'right', right: 'left' }[direction] as Direction
}

export function canChangeDirection(current: Direction, requested: Direction) {
  return oppositeDirection(current) !== requested
}
