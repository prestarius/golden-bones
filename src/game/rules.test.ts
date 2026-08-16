import { describe, expect, it } from 'vitest'
import { canChangeDirection, chooseFreeCell, collidesWithBody, createStartingDog, growthFor, movePoint, pointsFor } from './rules'

describe('reguły planszy', () => {
  it('zawija ruch na każdej krawędzi', () => {
    expect(movePoint({ x: 0, y: 4 }, 'left', 20, 16)).toEqual({ x: 19, y: 4 })
    expect(movePoint({ x: 19, y: 4 }, 'right', 20, 16)).toEqual({ x: 0, y: 4 })
    expect(movePoint({ x: 4, y: 0 }, 'up', 20, 16)).toEqual({ x: 4, y: 15 })
    expect(movePoint({ x: 4, y: 15 }, 'down', 20, 16)).toEqual({ x: 4, y: 0 })
  })

  it('ustawia ciało za głową dla każdego kierunku startowego', () => {
    expect(createStartingDog('left')).toEqual([{ x: 6, y: 8 }, { x: 7, y: 8 }, { x: 8, y: 8 }])
    expect(createStartingDog('up')).toEqual([{ x: 6, y: 8 }, { x: 6, y: 9 }, { x: 6, y: 10 }])
  })

  it('blokuje natychmiastowy ruch w przeciwnym kierunku', () => {
    expect(canChangeDirection('right', 'left')).toBe(false)
    expect(canChangeDirection('right', 'up')).toBe(true)
  })
})

describe('punktacja i wzrost', () => {
  it('przyznaje właściwe punkty', () => {
    expect(pointsFor('bone')).toBe(1)
    expect(pointsFor('treat')).toBe(2)
    expect(pointsFor('ball')).toBe(3)
    expect(pointsFor('golden')).toBe(5)
    expect(pointsFor('heart')).toBe(0)
  })

  it('wydłuża ogon po każdej trzeciej zwykłej kości', () => {
    expect(growthFor('bone', 0)).toBe(0)
    expect(growthFor('bone', 1)).toBe(0)
    expect(growthFor('bone', 2)).toBe(1)
  })

  it('złota kość daje dokładnie dwa segmenty wzrostu', () => {
    expect(growthFor('golden', 0)).toBe(2)
  })
})

describe('kolizje i wolne pola', () => {
  const dog = [{ x: 3, y: 2 }, { x: 2, y: 2 }, { x: 2, y: 3 }, { x: 3, y: 3 }]

  it('pozwala wejść na opuszczaną końcówkę ogona bez wzrostu', () => {
    expect(collidesWithBody(dog, { x: 3, y: 3 }, 0)).toBe(false)
  })

  it('traktuje końcówkę jako zajętą podczas wzrostu', () => {
    expect(collidesWithBody(dog, { x: 3, y: 3 }, 1)).toBe(true)
  })

  it('wykrywa zajęty środkowy segment', () => {
    expect(collidesWithBody(dog, { x: 2, y: 3 }, 0)).toBe(true)
  })

  it('zwraca ostatnie wolne pole i null dla pełnej planszy', () => {
    expect(chooseFreeCell([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }], 2, 2, () => 0)).toEqual({ x: 1, y: 1 })
    expect(chooseFreeCell([{ x: 0, y: 0 }], 1, 1, () => 0)).toBeNull()
  })
})
