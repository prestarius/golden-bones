export type Direction = 'up' | 'down' | 'left' | 'right'

export type Point = { x: number; y: number }

export type CollectibleKind = 'bone' | 'golden' | 'ball' | 'treat' | 'heart'

export type Collectible = Point & { kind: CollectibleKind }
