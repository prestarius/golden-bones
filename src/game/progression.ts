import { BASE_STEP_MS, HEART_SCORE_INTERVAL, MIN_STEP_MS } from './config'
import { pointsFor } from './rules'
import type { CollectibleKind } from './types'

export type Pace = 'calm' | 'normal' | 'fast'

export type Progress = {
  score: number
  normalBones: number
  nextHeartScore: number
  protected: boolean
}

export type CollectionResult = Progress & {
  points: number
  heartUnlocked: boolean
}

export function collect(progress: Progress, kind: CollectibleKind): CollectionResult {
  const points = pointsFor(kind)
  const score = progress.score + points
  const protectedNow = progress.protected || kind === 'heart'
  const heartUnlocked = !protectedNow && score >= progress.nextHeartScore

  return {
    score,
    normalBones: progress.normalBones + (kind === 'bone' ? 1 : 0),
    nextHeartScore: heartUnlocked ? progress.nextHeartScore + HEART_SCORE_INTERVAL : progress.nextHeartScore,
    protected: protectedNow,
    points,
    heartUnlocked,
  }
}

export function stepDuration(score: number, pace: Pace, calmWalk: boolean) {
  const base = pace === 'calm' ? 285 : pace === 'fast' ? 185 : BASE_STEP_MS
  const minimum = pace === 'calm' ? 250 : pace === 'fast' ? 135 : MIN_STEP_MS
  if (calmWalk) return base
  return Math.max(minimum, base - Math.floor(score / 10) * 6)
}

export function nextBestScore(bestScore: number, score: number) {
  return Math.max(bestScore, score)
}

export function pointsLabel(value: number) {
  const lastTwo = value % 100
  const last = value % 10
  if (value === 1) return 'punkt'
  if (last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14)) return 'punkty'
  return 'punktów'
}
