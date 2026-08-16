import './style.css'
import { BOARD_COLS as COLS, BOARD_ROWS as ROWS, HEART_SCORE_INTERVAL } from './game/config'
import { collect, nextBestScore, pointsLabel, stepDuration, type Pace, type Progress } from './game/progression'
import { canChangeDirection, chooseFreeCell, collidesWithBody, createStartingDog, growthFor, movePoint } from './game/rules'
import type { Collectible, CollectibleKind, Direction, Point } from './game/types'
import { AudioService } from './runtime/audio'
import { readBoolean, readInteger, writeValue } from './runtime/storage'

type Particle = Point & { life: number; text: string; color: string }
type Theme = { name: string; icon: string; ground: string; grid: string; cloud: string; flowerColors: string[]; accent: string; paper: string }
type GameMode = 'classic' | 'calm' | 'endless'
type RoundState = 'ready' | 'countdown' | 'playing' | 'paused' | 'ending' | 'gameover' | 'victory'
type Mission = { icon: string; label: string; target: number; key: 'score' | 'balls' | 'wraps' | 'golden' }

const flowers = [{ x: 1, y: 2 }, { x: 18, y: 2 }, { x: 2, y: 14 }, { x: 18, y: 14 }]
const themes: Theme[] = [
  { name: 'Łąka', icon: '🌿', ground: '#cce5d7', grid: '#6b9e84', cloud: '#fff8ef', flowerColors: ['#ee9da0', '#f4c66f', '#d79bd1', '#ee9da0'], accent: '#cc873c', paper: '#fffaf3' },
  { name: 'Plaża', icon: '🏖️', ground: '#f3dfb6', grid: '#b7996c', cloud: '#fff9ed', flowerColors: ['#ea8c82', '#e9b44e', '#8dbcc7', '#ea8c82'], accent: '#bc7841', paper: '#fff8e9' },
  { name: 'Jesienny las', icon: '🍂', ground: '#decba9', grid: '#987d5a', cloud: '#fff5df', flowerColors: ['#c86b4a', '#e0a33f', '#9b7564', '#c86b4a'], accent: '#a96735', paper: '#fff8ec' },
  { name: 'Śnieżny ogród', icon: '❄️', ground: '#dceaf0', grid: '#88a8b4', cloud: '#ffffff', flowerColors: ['#b99bd7', '#e89eb1', '#93b9c7', '#b99bd7'], accent: '#6d91a2', paper: '#f8fcff' },
]
const canvas = document.createElement('canvas')
canvas.setAttribute('aria-label', 'Plansza gry Golden Bones')
const ctx = canvas.getContext('2d')!
const backgroundCanvas = document.createElement('canvas')
const backgroundCtx = backgroundCanvas.getContext('2d')!
let backgroundKey = ''

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
  <main class="shell">
    <header class="topbar">
      <div class="brand"><span class="brand-mark">🐾</span><div><p class="eyebrow">mała psia przygoda</p><h1>Golden <span>Bones</span></h1></div></div>
      <div class="hud" aria-label="Wynik gry">
        <div class="hud-score"><span>🦴 PUNKTY</span><strong id="score" aria-live="polite">0</strong></div>
        <div class="hud-details"><strong id="best">⭐ Rekord: 0</strong><span id="save">♡ Serduszko</span><div class="heart-track" aria-hidden="true"><i id="heart-progress"></i></div><small id="heart-label">0/${HEART_SCORE_INTERVAL}</small></div>
        <button id="pause" class="round-button" type="button" aria-label="Wstrzymaj grę" disabled>Ⅱ</button>
      </div>
    </header>
    <section class="game-card">
      <div class="canvas-wrap"><div class="paper-tape tape-one"></div><div class="paper-tape tape-two"></div><div id="game-layer" class="game-layer"></div></div>
      <div class="under-board"><div class="controls-hint"><kbd>↑ ↓ ← →</kbd> lub <kbd>WASD</kbd><i></i><span>na tablecie przesuń palcem</span></div><div class="dpad" aria-label="Sterowanie kierunkiem"><button type="button" data-direction="left" aria-label="W lewo">←</button><button type="button" data-direction="up" aria-label="W górę">↑</button><button type="button" data-direction="down" aria-label="W dół">↓</button><button type="button" data-direction="right" aria-label="W prawo">→</button></div><div id="mission" class="mission-chip">⭐ Misja: zdobądź 25 punktów</div></div>
    </section>
    <footer><div class="footer-copy"><span>Goldenek chce zebrać wszystkie kości!</span><strong>Stworzone dla Oli 💛</strong></div><div class="footer-actions"><div id="themes" class="theme-swatches" aria-label="Wybierz krainę"></div><div class="footer-tools"><span class="tools-label">Dla rodzica</span><a class="tool-button github-link" href="https://github.com/prestarius/golden-bones" target="_blank" rel="noreferrer" aria-label="Otwórz repozytorium gry na GitHubie"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.21-3.37-1.21-.45-1.19-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.15-4.56-5.11 0-1.13.39-2.05 1.03-2.77-.1-.26-.45-1.31.1-2.74 0 0 .84-.28 2.75 1.06A9.3 9.3 0 0 1 12 6.8c.85 0 1.71.12 2.51.35 1.91-1.34 2.75-1.06 2.75-1.06.55 1.43.2 2.48.1 2.74.64.72 1.03 1.64 1.03 2.77 0 3.97-2.35 4.85-4.58 5.1.36.32.68.92.68 1.86 0 1.34-.01 2.42-.01 2.75 0 .27.18.59.69.49A10.24 10.24 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z"/></svg><span>GitHub</span></a><button id="sound" class="tool-button sound-control" type="button" aria-label="Wyłącz dźwięk" aria-pressed="true"><span class="sound-icon" aria-hidden="true">♫</span><span class="sound-copy">Dźwięk<small>Włączony</small></span></button></div></div></footer>
    <div id="announcer" class="sr-only" aria-live="assertive"></div>
  </main>`

const wrap = document.querySelector<HTMLDivElement>('.canvas-wrap')!
wrap.prepend(canvas)
const layer = document.querySelector<HTMLDivElement>('#game-layer')!
const scoreEl = document.querySelector<HTMLElement>('#score')!
const heartProgress = document.querySelector<HTMLElement>('#heart-progress')!
const heartLabel = document.querySelector<HTMLElement>('#heart-label')!
const pauseButton = document.querySelector<HTMLButtonElement>('#pause')!
const missionEl = document.querySelector<HTMLElement>('#mission')!
const announcer = document.querySelector<HTMLElement>('#announcer')!
const soundButton = document.querySelector<HTMLButtonElement>('#sound')!
const themesEl = document.querySelector<HTMLElement>('#themes')!
let dog: Point[] = []
let collectible: Collectible = { x: 12, y: 8, kind: 'bone' }
let direction: Direction = 'right'
let nextDirection: Direction = 'right'
let score = 0
let normalBones = 0
let roundState: RoundState = 'ready'
let timer = 0
let lastTime = 0
let swipeStart: Point | null = null
let particles: Particle[] = []
let bestScore = readInteger(localStorage, 'golden-bones-best', 0, 0, Number.MAX_SAFE_INTEGER)
let puppySave = false
let roundBeatRecord = false
let nextHeartScore = HEART_SCORE_INTERVAL
let themeIndex = readInteger(localStorage, 'golden-bones-theme', 0, 0, themes.length - 1)
let pausedByVisibility = false
let directionQueued = false
let transitionToken = 0
let pace: Pace = 'normal'
let gameMode: GameMode = 'classic'
let accessory = readInteger(localStorage, 'golden-bones-accessory', 0, 0, 3)
let achievements = readInteger(localStorage, 'golden-bones-achievements', 0, 0, 15)
let balls = 0
let wraps = 0
let goldenBones = 0
let previousDog: Point[] = []
let interpolation = 1
let lastFrameTime = 0
const audio = new AudioService(readBoolean(localStorage, 'golden-bones-sound', true))
const missions: Mission[] = [
  { icon: '⭐', label: 'zdobądź 25 punktów', target: 25, key: 'score' },
  { icon: '🎾', label: 'znajdź 3 piłeczki', target: 3, key: 'balls' },
  { icon: '🌈', label: 'przejdź 5 razy przez krawędź', target: 5, key: 'wraps' },
  { icon: '✨', label: 'zbierz 2 złote kości', target: 2, key: 'golden' },
]
let currentMission = missions[0]
let reducedMotion = readBoolean(localStorage, 'golden-bones-reduced-motion', window.matchMedia('(prefers-reduced-motion: reduce)').matches)
let heartReminderFor = 0
if (accessory > 0 && !(achievements & (1 << (accessory - 1)))) accessory = 0
document.documentElement.classList.toggle('reduce-motion', reducedMotion)

function reset() {
  dog = createStartingDog('right')
  previousDog = dog.map((part) => ({ ...part }))
  direction = 'right'; nextDirection = 'right'; directionQueued = false; score = 0; roundState = 'ready'; timer = 0
  normalBones = 0; puppySave = false; roundBeatRecord = false; nextHeartScore = HEART_SCORE_INTERVAL; particles = []
  updateHud(); placeCollectible(); showStart(); draw(performance.now(), 0)
}

function updateBest() {
  const bestEl = document.querySelector<HTMLElement>('#best')
  if (bestEl) bestEl.textContent = `⭐ Rekord: ${bestScore}`
}

function updateSave() {
  const saveEl = document.querySelector<HTMLElement>('#save')
  if (!saveEl) return
  const progress = puppySave ? HEART_SCORE_INTERVAL : Math.min(HEART_SCORE_INTERVAL, score % HEART_SCORE_INTERVAL)
  heartProgress.style.width = `${progress / HEART_SCORE_INTERVAL * 100}%`
  heartLabel.textContent = puppySave ? 'ochrona gotowa' : `${progress}/${HEART_SCORE_INTERVAL}`
  if (puppySave) { saveEl.textContent = '💖 Ochrona aktywna'; return }
  if (collectible.kind === 'heart') { saveEl.textContent = '💖 Serduszko czeka'; return }
  saveEl.textContent = `♡ Do serduszka: ${Math.max(0, nextHeartScore - score)}`
}

function updateHud() {
  scoreEl.textContent = String(score)
  updateBest()
  updateSave()
  const value = currentMission.key === 'score' ? score : currentMission.key === 'balls' ? balls : currentMission.key === 'wraps' ? wraps : goldenBones
  missionEl.textContent = `${currentMission.icon} Misja: ${currentMission.label} · ${Math.min(value, currentMission.target)}/${currentMission.target}`
  if (value >= currentMission.target) completeMission()
}

function updateThemePicker() {
  const theme = themes[themeIndex]
  document.documentElement.style.setProperty('--accent', theme.accent)
  document.documentElement.style.setProperty('--paper', theme.paper)
  themesEl.innerHTML = themes.map((item, index) => `<button type="button" class="theme-swatch${index === themeIndex ? ' is-active' : ''}" data-theme="${index}" aria-label="Kraina: ${item.name}" aria-pressed="${index === themeIndex}" style="--swatch:${item.ground}">${item.icon}</button>`).join('')
  themesEl.querySelectorAll<HTMLButtonElement>('button').forEach((button) => button.addEventListener('click', () => {
    themeIndex = Number(button.dataset.theme)
    writeValue(localStorage, 'golden-bones-theme', themeIndex)
    updateThemePicker(); draw(performance.now(), 0)
  }))
}

function placeCollectible(forcedKind?: CollectibleKind) {
  const roll = Math.random()
  const kind: CollectibleKind = forcedKind ?? (roll < 0.08 ? 'golden' : roll < 0.18 ? 'ball' : roll < 0.28 ? 'treat' : 'bone')
  const cell = chooseFreeCell(dog, COLS, ROWS)
  if (!cell) { showVictory(); return false }
  collectible = { ...cell, kind }
  updateSave()
  return true
}

function showStart() {
  roundState = 'ready'
  pauseButton.disabled = true
  const stickerNames = ['Pierwszy spacer', 'Łowca piłek', 'Podróżnik', 'Złoty nosek']
  layer.innerHTML = `<div class="modal modal-wide" role="dialog" aria-modal="true" aria-labelledby="start-title"><div class="modal-icon">🐶</div><p class="eyebrow">mała psia przygoda</p><h2 id="start-title">Pomóż Goldenkowi <em>znaleźć kości!</em></h2><p>Zbieraj smakołyki, przechodź przez krawędzie i nie zaplącz puszystego ogonka.</p>
    <div class="game-options">
      <label>Tryb<select id="mode"><option value="classic">Klasyczna przygoda</option><option value="calm">Spokojny spacer</option><option value="endless">Zabawa bez końca</option></select></label>
      <label>Tempo<select id="pace"><option value="calm">Spokojne</option><option value="normal" selected>Normalne</option><option value="fast">Szybkie</option></select></label>
    </div>
    <label class="motion-setting"><input id="reduced-motion" type="checkbox" ${reducedMotion ? 'checked' : ''}> Mniej ruchomych efektów</label>
    <details class="tutorial"><summary>Jak grać?</summary><div><span>① Steruj strzałkami, WASD lub gestem.</span><span>② Krawędź przenosi na drugą stronę.</span><span>③ Co 50 punktów czeka serduszko-ratunek.</span></div></details>
    <div class="collection-panel"><strong>Album naklejek</strong><div>${stickerNames.map((name, index) => `<span class="sticker${achievements & (1 << index) ? ' earned' : ''}" title="${name}">${['🐾','🎾','🌈','✨'][index]}</span>`).join('')}</div><strong>Garderoba</strong><div class="accessories">${['Bez dodatku','Obroża','Kokardka','Czapka'].map((name, index) => { const unlocked = index === 0 || Boolean(achievements & (1 << (index - 1))); return `<button type="button" data-accessory="${index}" class="${accessory === index ? 'is-active' : ''}" aria-label="${unlocked ? name : `${name} — zdobądź naklejkę`}" aria-pressed="${accessory === index}" ${unlocked ? '' : 'disabled'}>${unlocked ? ['🐶','🔴','🎀','🧢'][index] : '🔒'}<small>${name}</small></button>` }).join('')}</div></div>
    <div class="modal-bottom"><span>⭐ Rekord: <strong>${bestScore}</strong></span><button id="start" class="primary">Zaczynamy! <span>→</span></button></div></div>`
  const modeSelect = layer.querySelector<HTMLSelectElement>('#mode')!
  const paceSelect = layer.querySelector<HTMLSelectElement>('#pace')!
  const motionInput = layer.querySelector<HTMLInputElement>('#reduced-motion')!
  modeSelect.value = gameMode
  paceSelect.value = pace
  layer.querySelectorAll<HTMLButtonElement>('[data-accessory]').forEach((button) => button.addEventListener('click', () => {
    accessory = Number(button.dataset.accessory); writeValue(localStorage, 'golden-bones-accessory', accessory); showStart()
  }))
  const startButton = layer.querySelector<HTMLButtonElement>('#start')!
  startButton.addEventListener('click', () => { gameMode = modeSelect.value as GameMode; pace = paceSelect.value as Pace; reducedMotion = motionInput.checked; document.documentElement.classList.toggle('reduce-motion', reducedMotion); writeValue(localStorage, 'golden-bones-reduced-motion', reducedMotion); start() })
  startButton.focus()
}

function showGameOver() {
  if (roundState !== 'ending') return
  roundState = 'gameover'
  pauseButton.disabled = true
  const messages = ['Zaplątał się w ogonek', 'Ale świetna zabawa!', 'Ten ogonek był naprawdę puszysty!']
  announcer.textContent = `Koniec rundy. Zdobyto ${score} ${pointsLabel(score)}.`
  layer.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="over-title"><div class="modal-icon">🐾</div><p class="eyebrow">ups, Goldenek!</p><h2 id="over-title">${messages[Math.floor(Math.random() * messages.length)]}</h2><p>Udało Ci się zdobyć:</p><div class="final-score"><strong>${score}</strong> ${pointsLabel(score)}</div><p class="new-record">${roundBeatRecord ? '🏆 Nowy rekord!' : `⭐ Rekord: ${bestScore}`}</p><div class="modal-actions"><button id="menu" class="secondary">Menu</button><button id="restart" class="primary">Jeszcze raz <span>↻</span></button></div></div>`
  layer.querySelector<HTMLButtonElement>('#restart')!.addEventListener('click', () => start())
  layer.querySelector<HTMLButtonElement>('#menu')!.addEventListener('click', () => reset())
  layer.querySelector<HTMLButtonElement>('#restart')!.focus()
}

function showVictory() {
  roundState = 'victory'
  pauseButton.disabled = true
  layer.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="victory-title"><div class="modal-icon">🏆</div><p class="eyebrow">niesamowity spacer!</p><h2 id="victory-title">Goldenek zebrał<br><em>wszystko!</em></h2><p>Cała plansza należy do Ciebie. Zdobyte punkty: <strong>${score}</strong>.</p><button class="primary">Zagraj ponownie <span>↻</span></button></div>`
  const button = layer.querySelector<HTMLButtonElement>('button')!
  button.addEventListener('click', () => start()); button.focus()
}

function start(initialDirection: Direction = 'right') {
  transitionToken++
  score = 0; normalBones = 0; puppySave = false; roundBeatRecord = false; nextHeartScore = HEART_SCORE_INTERVAL
  balls = 0; wraps = 0; goldenBones = 0; heartReminderFor = 0; currentMission = missions[Math.floor(Math.random() * missions.length)]
  dog = createStartingDog(initialDirection); previousDog = dog.map((part) => ({ ...part })); direction = initialDirection; nextDirection = initialDirection; directionQueued = false; timer = 0; particles = []
  placeCollectible(); updateHud(); beginCountdown('Gotowi?')
}

function beginCountdown(label = 'Wracamy!') {
  const token = ++transitionToken
  roundState = 'countdown'; pauseButton.disabled = true
  let count = 3
  const show = () => {
    if (token !== transitionToken) return
    layer.innerHTML = `<div class="countdown" aria-live="assertive"><small>${label}</small><strong>${count || 'START!'}</strong></div>`
    audio.beep(count ? 440 + count * 70 : 760, .06)
    if (count-- > 0) window.setTimeout(show, 520)
    else window.setTimeout(() => {
      if (token !== transitionToken) return
      layer.innerHTML = ''; roundState = 'playing'; pauseButton.disabled = false; pauseButton.textContent = 'Ⅱ'; pauseButton.setAttribute('aria-label', 'Wstrzymaj grę')
      timer = 0; lastTime = performance.now(); lastFrameTime = lastTime; requestAnimationFrame(loop)
    }, 420)
  }
  show()
}

function loop(time: number) {
  if (roundState !== 'playing') return
  const speed = stepDuration(score, pace, gameMode === 'calm')
  const delta = Math.min(time - lastTime, speed)
  timer += delta; lastTime = time; interpolation = reducedMotion ? 1 : Math.min(1, timer / speed)
  if (timer >= speed) { timer -= speed; tick(); interpolation = 0 }
  draw(time, Math.min(time - lastFrameTime, 50)); lastFrameTime = time
  requestAnimationFrame(loop)
}

function tick() {
  previousDog = dog.map((part) => ({ ...part }))
  direction = nextDirection
  directionQueued = false
  const head = movePoint(dog[0], direction, COLS, ROWS)
  const crossedEdge = Math.abs(head.x - dog[0].x) > 1 || Math.abs(head.y - dog[0].y) > 1
  if (crossedEdge) wraps++
  const isCollecting = head.x === collectible.x && head.y === collectible.y
  const collectedKind = isCollecting ? collectible.kind : null
  const growth = collectedKind ? growthFor(collectedKind, normalBones) : 0
  const hitTail = collidesWithBody(dog, head, growth)
  if (hitTail) {
    if (puppySave || gameMode === 'endless') {
      puppySave = false
      updateSave()
      particles.push({ x: head.x, y: head.y, life: 1, text: gameMode === 'endless' ? '🐾 Hop na start!' : '💖 Uratowany!', color: '#d7798a' })
      announcer.textContent = gameMode === 'endless' ? 'Goldenek wraca bezpiecznie na start.' : 'Serduszko uratowało Goldenka.'
      audio.beep(420, 0.12)
      rescueDog()
      return
    }
    gentleGameOver(head); return
  }
  dog.unshift(head)
  if (isCollecting && collectedKind) {
    const result = collect({ score, normalBones, nextHeartScore, protected: puppySave }, collectedKind)
    const { points } = result
    score = result.score; normalBones = result.normalBones; nextHeartScore = result.nextHeartScore; puppySave = result.protected
    if (collectedKind === 'ball') balls++
    if (collectedKind === 'golden') goldenBones++
    const updatedBest = nextBestScore(bestScore, score)
    if (updatedBest > bestScore) { bestScore = updatedBest; roundBeatRecord = true; writeValue(localStorage, 'golden-bones-best', bestScore) }
    if (growth === 0) dog.pop()
    if (growth === 2) dog.push({ ...dog[dog.length - 1] })
    placeCollectible(result.heartUnlocked ? 'heart' : undefined)
    particles.push({ x: head.x, y: head.y, life: 1, text: collectedKind === 'heart' ? '💖 Ochrona!' : collectedKind === 'golden' ? '+5!' : `+${points}`, color: collectedKind === 'heart' ? '#d7798a' : collectedKind === 'golden' ? '#d48a34' : '#fff4dd' })
    announcer.textContent = collectedKind === 'heart' ? 'Ochrona aktywna.' : `Zdobyto ${points} ${pointsLabel(points)}. Wynik ${score}.`
    audio.beep(collectedKind === 'heart' ? 820 : collectedKind === 'golden' ? 900 : 720, 0.07)
    const remainingToHeart = nextHeartScore - score
    if (!puppySave && collectible.kind !== 'heart' && remainingToHeart > 0 && remainingToHeart <= 5 && heartReminderFor !== nextHeartScore) {
      heartReminderFor = nextHeartScore
      particles.push({ x: head.x, y: head.y, life: 1.5, text: `💗 Jeszcze ${remainingToHeart}!`, color: '#fff4dd' })
      announcer.textContent = `Jeszcze ${remainingToHeart} ${pointsLabel(remainingToHeart)} do serduszka.`
    }
    updateHud()
  } else dog.pop()
  updateHud()
}

function rescueDog() {
  dog = createStartingDog('right')
  direction = 'right'
  nextDirection = 'right'
  directionQueued = false
  timer = 0
  if (dog.some((part) => part.x === collectible.x && part.y === collectible.y)) placeCollectible()
  previousDog = dog.map((part) => ({ ...part }))
  beginCountdown('Goldenek uratowany!')
}

function gentleGameOver(point: Point) {
  if (roundState === 'ending') return
  roundState = 'ending'
  pauseButton.disabled = true
  const token = ++transitionToken
  particles.push(
    { x: point.x, y: point.y, life: 1.25, text: '💖', color: '#d7798a' },
    { x: point.x + .35, y: point.y - .25, life: 1.1, text: '✦', color: '#f7c970' },
    { x: point.x - .3, y: point.y + .2, life: 1.15, text: '✦', color: '#fff4dd' },
  )
  audio.beep(220, 0.16)
  draw(performance.now(), 0)
  window.setTimeout(() => { if (token === transitionToken) showGameOver() }, 500)
}

function missionValue() { return currentMission.key === 'score' ? score : currentMission.key === 'balls' ? balls : currentMission.key === 'wraps' ? wraps : goldenBones }

function completeMission() {
  const index = missions.indexOf(currentMission)
  const bit = 1 << index
  if (!(achievements & bit)) {
    achievements |= bit; writeValue(localStorage, 'golden-bones-achievements', achievements)
    particles.push({ x: dog[0]?.x ?? 10, y: dog[0]?.y ?? 8, life: 1.8, text: `${currentMission.icon} Naklejka!`, color: '#fff4dd' })
    announcer.textContent = `Misja ukończona. Zdobywasz naklejkę: ${currentMission.label}.`
  }
  missionEl.classList.toggle('is-complete', missionValue() >= currentMission.target)
}

function pauseGame(automatic = false) {
  if (roundState !== 'playing') return
  roundState = 'paused'; transitionToken++; pausedByVisibility = automatic; pauseButton.textContent = '▶'; pauseButton.setAttribute('aria-label', 'Wznów grę')
  layer.innerHTML = `<div class="modal pause-modal" role="dialog" aria-modal="true" aria-labelledby="pause-title"><div class="modal-icon">🐾</div><h2 id="pause-title">Chwila na głaskanie</h2><p>Goldenek cierpliwie zaczeka.</p><button id="resume" class="primary">Wracamy! <span>▶</span></button></div>`
  layer.querySelector<HTMLButtonElement>('#resume')!.addEventListener('click', () => beginCountdown())
  layer.querySelector<HTMLButtonElement>('#resume')!.focus()
}

function draw(now = performance.now(), deltaMs = 16) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2); const rect = canvas.getBoundingClientRect(); const width = rect.width; const height = rect.height
  const bitmapWidth = Math.round(width * dpr); const bitmapHeight = Math.round(height * dpr)
  if (canvas.width !== bitmapWidth || canvas.height !== bitmapHeight) { canvas.width = bitmapWidth; canvas.height = bitmapHeight }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height)
  const theme = themes[themeIndex]
  const cell = Math.min(width / COLS, height / ROWS); const ox = (width - cell * COLS) / 2; const oy = (height - cell * ROWS) / 2
  drawStaticBackground(width, height, dpr, ox, oy, cell, theme)
  ctx.drawImage(backgroundCanvas, 0, 0, width, height)
  drawCollectible(ox + collectible.x * cell + cell / 2, oy + collectible.y * cell + cell / 2, cell, collectible.kind, now)
  particles.forEach((particle) => { particle.life -= deltaMs / 1000; ctx.globalAlpha = Math.max(0, Math.min(1, particle.life)); ctx.fillStyle = particle.color; ctx.font = `700 ${Math.max(12, cell * .42)}px system-ui`; ctx.textAlign = 'center'; ctx.fillText(particle.text, ox + particle.x * cell + cell / 2, oy + particle.y * cell + cell / 2 - (1 - Math.min(1, particle.life)) * cell); ctx.globalAlpha = 1 })
  particles = particles.filter((particle) => particle.life > 0)
  const renderedDog = dog.map((part, index) => renderedPositions(part, previousDog[index] ?? part))
  const tail = dog[dog.length - 1]
  const beforeTail = dog[dog.length - 2]
  if (tail && beforeTail && renderedDog.length > 1) {
    let tailX = tail.x - beforeTail.x
    let tailY = tail.y - beforeTail.y
    if (tailX > 1) tailX = -1
    if (tailX < -1) tailX = 1
    if (tailY > 1) tailY = -1
    if (tailY < -1) tailY = 1
    for (const renderedTail of renderedDog[renderedDog.length - 1]) drawTail(ox + renderedTail.x * cell + cell / 2, oy + renderedTail.y * cell + cell / 2, cell, Math.atan2(tailY, tailX), now)
  }
  for (let index = dog.length - 1; index >= 0; index--) {
    for (const renderedPart of renderedDog[index]) drawDogPart(ox + renderedPart.x * cell + cell / 2, oy + renderedPart.y * cell + cell / 2, cell, index === 0, direction, now, index)
  }
}

function renderedPositions(part: Point, old: Point): Point[] {
  const canInterpolate = Math.abs(part.x - old.x) <= 1 && Math.abs(part.y - old.y) <= 1
  if (canInterpolate || interpolation >= 1) return [{ x: canInterpolate ? old.x + (part.x - old.x) * interpolation : part.x, y: canInterpolate ? old.y + (part.y - old.y) * interpolation : part.y }]
  const wrapX = part.x - old.x > 1 ? -1 : part.x - old.x < -1 ? 1 : 0
  const wrapY = part.y - old.y > 1 ? -1 : part.y - old.y < -1 ? 1 : 0
  return [
    { x: old.x + wrapX * interpolation, y: old.y + wrapY * interpolation },
    { x: part.x - wrapX * (1 - interpolation), y: part.y - wrapY * (1 - interpolation) },
  ]
}

function drawStaticBackground(width: number, height: number, dpr: number, ox: number, oy: number, cell: number, theme: Theme) {
  const key = `${Math.round(width * dpr)}:${Math.round(height * dpr)}:${themeIndex}`
  if (backgroundKey === key) return
  backgroundKey = key
  backgroundCanvas.width = Math.round(width * dpr); backgroundCanvas.height = Math.round(height * dpr)
  backgroundCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  backgroundCtx.fillStyle = theme.ground; backgroundCtx.fillRect(0, 0, width, height)
  backgroundCtx.globalAlpha = .1; backgroundCtx.strokeStyle = theme.grid; backgroundCtx.lineWidth = 1
  for (let x = 0; x <= COLS; x++) { backgroundCtx.beginPath(); backgroundCtx.moveTo(ox + x * cell, oy); backgroundCtx.lineTo(ox + x * cell, oy + ROWS * cell); backgroundCtx.stroke() }
  for (let y = 0; y <= ROWS; y++) { backgroundCtx.beginPath(); backgroundCtx.moveTo(ox, oy + y * cell); backgroundCtx.lineTo(ox + COLS * cell, oy + y * cell); backgroundCtx.stroke() }
  backgroundCtx.fillStyle = theme.grid; backgroundCtx.globalAlpha = .055
  for (let y = 1; y < ROWS; y += 2) for (let x = (y % 4) + 1; x < COLS; x += 4) { backgroundCtx.beginPath(); backgroundCtx.arc(ox + x * cell, oy + y * cell, Math.max(1, cell * .025), 0, Math.PI * 2); backgroundCtx.fill() }
  backgroundCtx.globalAlpha = 1
  drawWorldDecorations(backgroundCtx, ox, oy, cell, theme)
}

function drawWorldDecorations(target: CanvasRenderingContext2D, ox: number, oy: number, cell: number, theme: Theme) {
  target.save()
  target.globalAlpha = .42
  target.fillStyle = theme.cloud
  for (const cloud of [{ x: 4, y: 0 }, { x: 16, y: 16 }]) {
    target.beginPath()
    target.arc(ox + cloud.x * cell, oy + cloud.y * cell, cell * .36, 0, Math.PI * 2)
    target.arc(ox + (cloud.x + .42) * cell, oy + (cloud.y - .16) * cell, cell * .5, 0, Math.PI * 2)
    target.arc(ox + (cloud.x + .95) * cell, oy + cloud.y * cell, cell * .32, 0, Math.PI * 2)
    target.fill()
  }
  flowers.forEach((flower, index) => {
    const x = ox + flower.x * cell
    const y = oy + flower.y * cell
    target.strokeStyle = '#6b9e84'
    target.lineWidth = Math.max(1.5, cell * .07)
    target.beginPath(); target.moveTo(x, y); target.lineTo(x, y + cell * .38); target.stroke()
    target.fillStyle = theme.flowerColors[index]
    for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { target.beginPath(); target.arc(x + Math.cos(angle) * cell * .19, y + Math.sin(angle) * cell * .19, cell * .15, 0, Math.PI * 2); target.fill() }
    target.fillStyle = '#f7c970'; target.beginPath(); target.arc(x, y, cell * .11, 0, Math.PI * 2); target.fill()
  })
  target.restore()
}

function drawCollectible(x: number, y: number, size: number, kind: CollectibleKind, now: number) { const pulse = 1 + Math.sin(now / (kind === 'heart' ? 150 : 260)) * .07; ctx.save(); ctx.translate(x, y); ctx.scale(pulse, pulse); ctx.shadowColor = '#735b4144'; ctx.shadowBlur = size * .18; ctx.shadowOffsetY = size * .1; x = 0; y = 0; size *= 1.12; if (kind === 'heart') { ctx.fillStyle = '#e78399'; ctx.strokeStyle = '#aa5b70'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, size * .29); ctx.bezierCurveTo(-size * .66, -size * .08, -size * .31, -size * .52, 0, -size * .19); ctx.bezierCurveTo(size * .31, -size * .52, size * .66, -size * .08, 0, size * .29); ctx.fill(); ctx.stroke(); ctx.restore(); return } if (kind === 'ball') { ctx.fillStyle = '#d6e75a'; ctx.strokeStyle = '#77933c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, size * .31, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#fffdf0'; ctx.beginPath(); ctx.arc(x, y, size * .23, -.9, 1.8); ctx.stroke(); ctx.restore(); return } if (kind === 'treat') { ctx.fillStyle = '#d8955c'; ctx.strokeStyle = '#9d603b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - size * .32, y - size * .18, size * .64, size * .36, size * .12); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff0cc'; ctx.beginPath(); ctx.arc(x - size * .14, y, size * .045, 0, Math.PI * 2); ctx.arc(x + size * .14, y, size * .045, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return } ctx.shadowColor = 'transparent'; drawBone(x, y, size, kind === 'golden'); if (kind === 'golden') { ctx.fillStyle = '#fff7be'; ctx.font = `${size * .28}px system-ui`; ctx.fillText('✦', size * .31, -size * .22) } ctx.restore() }

function drawBone(x: number, y: number, size: number, golden = false) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.25); ctx.fillStyle = golden ? '#ffd15e' : '#fff4dd'; ctx.strokeStyle = golden ? '#ca8a2a' : '#d89e56'; ctx.lineWidth = golden ? 3 : 2; ctx.beginPath(); ctx.moveTo(-size * .26, -size * .1); ctx.lineTo(size * .23, size * .1); ctx.arc(size * .3, size * .16, size * .11, 0, Math.PI * 2); ctx.arc(size * .25, size * .03, size * .11, 0, Math.PI * 2); ctx.lineTo(-size * .2, -size * .18); ctx.arc(-size * .3, -size * .22, size * .11, 0, Math.PI * 2); ctx.arc(-size * .34, -size * .08, size * .11, 0, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke(); if (golden) { ctx.globalAlpha = .35; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(size * .05, -size * .16, size * .18, 0, Math.PI * 2); ctx.fill() } ctx.restore() }

function drawTail(x: number, y: number, size: number, angle: number, now: number) { const wag = Math.sin(now / 145) * .2; ctx.save(); ctx.translate(x, y); ctx.rotate(angle + wag); ctx.lineCap = 'round'; ctx.strokeStyle = '#a86e39'; ctx.lineWidth = size * .27; ctx.beginPath(); ctx.moveTo(size * .12, 0); ctx.quadraticCurveTo(size * .5, size * .2, size * .7, -size * .17); ctx.stroke(); ctx.strokeStyle = '#e4a94d'; ctx.lineWidth = size * .19; ctx.stroke(); ctx.strokeStyle = '#f3ca75'; ctx.lineWidth = size * .07; ctx.beginPath(); ctx.moveTo(size * .48, size * .04); ctx.quadraticCurveTo(size * .61, 0, size * .69, -size * .17); ctx.stroke(); ctx.restore() }

function drawDogPart(x: number, y: number, size: number, head: boolean, facing: Direction, now: number, index: number) { const r = size * (head ? .45 : .36); const bob = roundState === 'playing' ? Math.sin(now / 150 + index) * size * .025 : 0; const rotation = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[facing]; ctx.save(); ctx.translate(x, y + bob); if (head) ctx.rotate(rotation); ctx.fillStyle = head ? '#f4c66f' : index % 2 ? '#e7ad55' : '#dfa34b'; ctx.strokeStyle = '#a86e39'; ctx.lineWidth = Math.max(1.5, size * .045); ctx.beginPath(); ctx.ellipse(0, 0, head ? r * 1.05 : r, head ? r : r * .93, index % 2 ? .08 : -.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); if (head) { ctx.fillStyle = '#c88b47'; ctx.beginPath(); ctx.ellipse(-r * .72, -r * .16, r * .29, r * .62, -.35, 0, Math.PI * 2); ctx.ellipse(r * .72, -r * .16, r * .29, r * .62, .35, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-r * .27, -r * .13, r * .18, 0, Math.PI * 2); ctx.arc(r * .27, -r * .13, r * .18, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#4b3930'; ctx.beginPath(); ctx.arc(-r * .24, -r * .11, r * .085, 0, Math.PI * 2); ctx.arc(r * .24, -r * .11, r * .085, 0, Math.PI * 2); ctx.arc(0, r * .19, r * .13, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-r * .21, -r * .15, r * .032, 0, Math.PI * 2); ctx.arc(r * .27, -r * .15, r * .032, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#704d38'; ctx.lineWidth = size * .035; ctx.beginPath(); ctx.arc(0, r * .24, r * .25, .25, Math.PI - .25); ctx.stroke(); ctx.fillStyle = '#e9868e'; ctx.beginPath(); ctx.ellipse(0, r * .47, r * .1, r * .16, 0, 0, Math.PI * 2); ctx.fill(); if (accessory === 1) { ctx.fillStyle = '#d85d5d'; ctx.fillRect(-r * .58, r * .56, r * 1.16, r * .13) } if (accessory === 2) { ctx.font = `${r * .65}px system-ui`; ctx.fillText('🎀', -r * .35, -r * .58) } if (accessory === 3) { ctx.font = `${r * .72}px system-ui`; ctx.fillText('🧢', -r * .38, -r * .55) } } else { ctx.fillStyle = '#f5d27f'; ctx.beginPath(); ctx.ellipse(r * .12, r * .12, r * .48, r * .34, -.35, 0, Math.PI * 2); ctx.fill(); if (index % 2) { ctx.strokeStyle = '#9a6739'; ctx.lineWidth = size * .06; ctx.beginPath(); ctx.moveTo(-r * .6, r * .72); ctx.lineTo(-r * .72, r * .95); ctx.moveTo(r * .35, r * .72); ctx.lineTo(r * .48, r * .95); ctx.stroke() } } ctx.restore() }

function setDirection(newDirection: Direction) { if (!directionQueued && canChangeDirection(direction, newDirection)) { nextDirection = newDirection; directionQueued = true } }

window.addEventListener('keydown', (event) => {
  const target = event.target instanceof Element ? event.target : null
  if (target?.closest('button, a, input, select, textarea, summary')) return
  const keys: Record<string, Direction> = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' }
  const chosenDirection = keys[event.key]
  if (chosenDirection) {
    event.preventDefault()
    if (roundState === 'playing') setDirection(chosenDirection)
    else if (roundState === 'ready' || roundState === 'gameover') start(chosenDirection)
  } else if (event.key === 'Escape' && roundState === 'playing') { event.preventDefault(); pauseGame() }
  else if ((event.key === ' ' || event.key === 'Enter') && (roundState === 'ready' || roundState === 'gameover')) { event.preventDefault(); start() }
})
canvas.addEventListener('touchstart', (event) => { const touch = event.changedTouches[0]; swipeStart = { x: touch.clientX, y: touch.clientY } }, { passive: true })
canvas.addEventListener('touchend', (event) => { if (!swipeStart) return; const touch = event.changedTouches[0]; const dx = touch.clientX - swipeStart.x; const dy = touch.clientY - swipeStart.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) { const chosenDirection: Direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); if (roundState === 'playing') setDirection(chosenDirection); else if (roundState === 'ready' || roundState === 'gameover') start(chosenDirection) }; swipeStart = null }, { passive: true })
canvas.addEventListener('touchcancel', () => { swipeStart = null }, { passive: true })
document.querySelectorAll<HTMLButtonElement>('[data-direction]').forEach((button) => button.addEventListener('click', () => {
  const chosenDirection = button.dataset.direction as Direction
  if (roundState === 'playing') setDirection(chosenDirection)
  else if (roundState === 'ready' || roundState === 'gameover') start(chosenDirection)
}))
function updateSoundButton() { const enabled = audio.isEnabled(); const icon = soundButton.querySelector<HTMLElement>('.sound-icon'); const status = soundButton.querySelector<HTMLElement>('small'); if (icon) icon.textContent = enabled ? '♫' : '🔇'; if (status) status.textContent = enabled ? 'Włączony' : 'Wyłączony'; soundButton.setAttribute('aria-pressed', String(enabled)); soundButton.setAttribute('aria-label', enabled ? 'Wyłącz dźwięk' : 'Włącz dźwięk') }
soundButton.addEventListener('click', () => { const enabled = !audio.isEnabled(); audio.setEnabled(enabled); writeValue(localStorage, 'golden-bones-sound', enabled); updateSoundButton(); if (enabled) audio.beep(600, .06) })
pauseButton.addEventListener('click', () => { if (roundState === 'playing') pauseGame(); else if (roundState === 'paused') beginCountdown() })
document.addEventListener('visibilitychange', () => { if (document.hidden && roundState === 'playing') pauseGame(true) })
const resizeObserver = new ResizeObserver(() => draw(performance.now(), 0))
resizeObserver.observe(wrap)
updateBest()
updateSoundButton()
updateThemePicker()
reset()

if ('serviceWorker' in navigator && import.meta.env.PROD) window.addEventListener('load', () => { void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`) })
