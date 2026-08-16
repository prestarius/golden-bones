import { describe, expect, it } from 'vitest'
import { collect, nextBestScore, pointsLabel, stepDuration, type Progress } from './progression'

const fresh = (overrides: Partial<Progress> = {}): Progress => ({
  score: 0,
  normalBones: 0,
  nextHeartScore: 50,
  protected: false,
  ...overrides,
})

describe('postęp rundy', () => {
  it('odblokowuje serduszko po przekroczeniu progu punktami bonusowymi', () => {
    const result = collect(fresh({ score: 48 }), 'ball')
    expect(result.score).toBe(51)
    expect(result.heartUnlocked).toBe(true)
    expect(result.nextHeartScore).toBe(100)
  })

  it('odkłada kolejne serduszko, gdy ochrona jest aktywna', () => {
    const result = collect(fresh({ score: 49, protected: true }), 'bone')
    expect(result.heartUnlocked).toBe(false)
    expect(result.nextHeartScore).toBe(50)
  })

  it('zebranie serduszka aktywuje ochronę bez punktów', () => {
    const result = collect(fresh({ score: 50 }), 'heart')
    expect(result.score).toBe(50)
    expect(result.protected).toBe(true)
  })
})

describe('tempo i rekord', () => {
  it('nie schodzi poniżej minimalnego tempa', () => {
    expect(stepDuration(10000, 'normal', false)).toBe(175)
    expect(stepDuration(10000, 'fast', false)).toBe(135)
  })

  it('spokojny spacer zachowuje stałe tempo', () => {
    expect(stepDuration(0, 'calm', true)).toBe(stepDuration(500, 'calm', true))
  })

  it('rekord pozostaje najwyższym wynikiem', () => {
    expect(nextBestScore(10, 9)).toBe(10)
    expect(nextBestScore(10, 10)).toBe(10)
    expect(nextBestScore(10, 11)).toBe(11)
  })

  it('poprawnie odmienia punkty', () => {
    expect([1, 2, 5, 12, 22].map((value) => pointsLabel(value))).toEqual(['punkt', 'punkty', 'punktów', 'punktów', 'punkty'])
  })
})
