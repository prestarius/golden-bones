import './style.css'

type Direction = 'up' | 'down' | 'left' | 'right'
type Point = { x: number; y: number }
type CollectibleKind = 'bone' | 'golden' | 'ball' | 'treat' | 'heart'
type Collectible = Point & { kind: CollectibleKind }
type Particle = Point & { life: number; text: string; color: string }
type Theme = { name: string; icon: string; ground: string; grid: string; cloud: string; flowerColors: string[] }

const COLS = 20
const ROWS = 16
const STEP_MS = 230
const flowers = [{ x: 1, y: 2 }, { x: 18, y: 2 }, { x: 2, y: 14 }, { x: 18, y: 14 }]
const themes: Theme[] = [
  { name: 'Łąka', icon: '🌿', ground: '#cce5d7', grid: '#6b9e84', cloud: '#fff8ef', flowerColors: ['#ee9da0', '#f4c66f', '#d79bd1', '#ee9da0'] },
  { name: 'Zachód', icon: '🌅', ground: '#f2d4c7', grid: '#bf8f7c', cloud: '#fff6ec', flowerColors: ['#e78d8b', '#e8b451', '#d99bc7', '#e78d8b'] },
  { name: 'Jagódki', icon: '🫐', ground: '#d8d6ed', grid: '#8b88ba', cloud: '#fbfaff', flowerColors: ['#a985cc', '#f0b8cf', '#f3cb67', '#a985cc'] },
]
const canvas = document.createElement('canvas')
canvas.setAttribute('aria-label', 'Plansza gry Golden Bones')
const ctx = canvas.getContext('2d')!

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
  <main class="shell">
    <header class="topbar">
      <div class="brand"><span class="brand-mark">🐾</span><div><p class="eyebrow">mała psia przygoda</p><h1>Golden <span>Bones</span></h1></div></div>
      <div class="score-card"><span>🦴 KOŚCI</span><strong id="score">0</strong><small id="best">⭐ Rekord: 0</small><small id="save">♡ Serduszko za: 50 punktów</small></div>
    </header>
    <section class="game-card">
      <div class="canvas-wrap"><div class="paper-tape tape-one"></div><div class="paper-tape tape-two"></div><div id="game-layer" class="game-layer"></div></div>
      <div class="controls-hint"><span>↑ ↓ ← →</span> lub <span>WASD</span><i></i><span>przesuń palcem na planszy</span></div>
    </section>
    <footer><div class="footer-copy"><span>Goldenek chce zebrać wszystkie kości!</span><strong>Stworzone dla Oli 💛</strong></div><div class="footer-actions"><a class="github-link" href="https://github.com/prestarius/golden-bones" target="_blank" rel="noreferrer" aria-label="Otwórz repozytorium gry na GitHubie"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.21-3.37-1.21-.45-1.19-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.15-4.56-5.11 0-1.13.39-2.05 1.03-2.77-.1-.26-.45-1.31.1-2.74 0 0 .84-.28 2.75 1.06A9.3 9.3 0 0 1 12 6.8c.85 0 1.71.12 2.51.35 1.91-1.34 2.75-1.06 2.75-1.06.55 1.43.2 2.48.1 2.74.64.72 1.03 1.64 1.03 2.77 0 3.97-2.35 4.85-4.58 5.1.36.32.68.92.68 1.86 0 1.34-.01 2.42-.01 2.75 0 .27.18.59.69.49A10.24 10.24 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z"/></svg></a><button id="theme" type="button" aria-label="Zmień otoczenie gry">🌿 Łąka</button><button id="sound" type="button" aria-label="Włącz lub wyłącz dźwięk">♫</button></div></footer>
  </main>`

const wrap = document.querySelector<HTMLDivElement>('.canvas-wrap')!
wrap.prepend(canvas)
const layer = document.querySelector<HTMLDivElement>('#game-layer')!
const scoreEl = document.querySelector<HTMLElement>('#score')!
const soundButton = document.querySelector<HTMLButtonElement>('#sound')!
const themeButton = document.querySelector<HTMLButtonElement>('#theme')!
let dog: Point[] = []
let collectible: Collectible = { x: 12, y: 8, kind: 'bone' }
let direction: Direction = 'right'
let nextDirection: Direction = 'right'
let score = 0
let normalBones = 0
let running = false
let soundOn = true
let timer = 0
let lastTime = 0
let swipeStart: Point | null = null
let particles: Particle[] = []
let bestScore = Number(localStorage.getItem('golden-bones-best') ?? 0)
let puppySave = true
let ending = false
let roundBeatRecord = false
let nextHeartScore = 50
let themeIndex = Math.max(0, Math.min(themes.length - 1, Number(localStorage.getItem('golden-bones-theme') ?? 0)))

function reset() {
  dog = [{ x: 6, y: 8 }, { x: 5, y: 8 }, { x: 4, y: 8 }]
  direction = 'right'; nextDirection = 'right'; score = 0; running = false
  scoreEl.textContent = '0'; normalBones = 0; puppySave = false; ending = false; roundBeatRecord = false; nextHeartScore = 50; updateBest(); placeCollectible(); particles = []; showStart(); draw()
}

function updateBest() {
  const bestEl = document.querySelector<HTMLElement>('#best')
  if (bestEl) bestEl.textContent = `⭐ Rekord: ${bestScore}`
}

function updateSave() {
  const saveEl = document.querySelector<HTMLElement>('#save')
  if (!saveEl) return
  if (puppySave) { saveEl.textContent = '💖 Ochrona: TAK'; return }
  if (collectible.kind === 'heart') { saveEl.textContent = '💖 Serduszko czeka!'; return }
  saveEl.textContent = `♡ Serduszko za: ${Math.max(0, nextHeartScore - score)} punktów`
}

function updateThemeButton() {
  const theme = themes[themeIndex]
  themeButton.textContent = `${theme.icon} ${theme.name}`
}

function placeCollectible(forcedKind?: CollectibleKind) {
  const roll = Math.random()
  const kind: CollectibleKind = forcedKind ?? (roll < 0.08 ? 'golden' : roll < 0.18 ? 'ball' : roll < 0.28 ? 'treat' : 'bone')
  do { collectible = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS), kind } }
  while (dog.some((part) => part.x === collectible.x && part.y === collectible.y))
  updateSave()
}

function showStart() {
  layer.innerHTML = `<div class="modal"><div class="modal-icon">🐶</div><p class="eyebrow">mała psia przygoda</p><h2>Pomóż Goldenkowi<br><em>znaleźć kości!</em></h2><p>Zbieraj kości, piłeczki i przysmaki. Uważaj tylko na swój puszysty ogonek.</p><div class="modal-best">⭐ Twój rekord: <strong>${bestScore}</strong></div><button id="start" class="primary">Zaczynamy! <span>→</span></button></div>`
  layer.querySelector('button')!.addEventListener('click', start)
}

function showGameOver() {
  if (!ending) return
  ending = false
  running = false
  const messages = ['Zaplątał się w ogonek', 'Ale świetna zabawa!', 'Ten ogonek był naprawdę puszysty!']
  layer.innerHTML = `<div class="modal"><div class="modal-icon">🐾</div><p class="eyebrow">ups, Goldenek!</p><h2>${messages[Math.floor(Math.random() * messages.length)]}</h2><p>Udało Ci się zdobyć:</p><div class="final-score"><strong>${score}</strong> punktów</div><p class="new-record">${roundBeatRecord ? '🏆 Nowy rekord!' : `⭐ Rekord: ${bestScore}`}</p><button id="restart" class="primary">Jeszcze raz <span>↻</span></button></div>`
  layer.querySelector('button')!.addEventListener('click', start)
}

function start() { score = 0; normalBones = 0; puppySave = false; ending = false; roundBeatRecord = false; nextHeartScore = 50; scoreEl.textContent = '0'; dog = [{ x: 6, y: 8 }, { x: 5, y: 8 }, { x: 4, y: 8 }]; direction = 'right'; nextDirection = 'right'; placeCollectible(); particles = []; running = true; layer.innerHTML = ''; beep(520, 0.08); lastTime = performance.now(); requestAnimationFrame(loop) }

function loop(time: number) { if (!running) return; timer += time - lastTime; lastTime = time; const speed = Math.max(175, STEP_MS - Math.floor(score / 5) * 8); if (timer >= speed) { timer = 0; tick() }; draw(); requestAnimationFrame(loop) }

function tick() {
  direction = nextDirection
  const head = { ...dog[0] }
  if (direction === 'up') head.y--; if (direction === 'down') head.y++; if (direction === 'left') head.x--; if (direction === 'right') head.x++
  if (head.x < 0) head.x = COLS - 1
  if (head.x >= COLS) head.x = 0
  if (head.y < 0) head.y = ROWS - 1
  if (head.y >= ROWS) head.y = 0
  const hitTail = dog.some((part, index) => index > 0 && part.x === head.x && part.y === head.y)
  if (hitTail) {
    if (puppySave) {
      puppySave = false
      updateSave()
      particles.push({ x: head.x, y: head.y, life: 1, text: '💖 Uratowany!', color: '#d7798a' })
      beep(420, 0.12)
      rescueDog()
      return
    }
    gentleGameOver(head); return
  }
  dog.unshift(head)
  if (head.x === collectible.x && head.y === collectible.y) {
    const collectedKind = collectible.kind
    const points = collectedKind === 'golden' ? 5 : collectedKind === 'ball' ? 3 : collectedKind === 'treat' ? 2 : collectedKind === 'heart' ? 0 : 1
    if (collectedKind === 'bone') normalBones++
    if (collectedKind === 'heart') puppySave = true
    score += points
    scoreEl.textContent = String(score)
    if (score > bestScore) { bestScore = score; roundBeatRecord = true; localStorage.setItem('golden-bones-best', String(bestScore)); updateBest() }
    const growth = collectedKind === 'golden' ? 2 : collectedKind === 'bone' && normalBones % 3 === 0 ? 1 : 0
    const unlockHeart = collectedKind !== 'heart' && score >= nextHeartScore
    if (unlockHeart) nextHeartScore += 50
    placeCollectible(unlockHeart ? 'heart' : undefined)
    particles.push({ x: head.x, y: head.y, life: 1, text: collectedKind === 'heart' ? '💖 Ochrona!' : collectedKind === 'golden' ? '+5!' : `+${points}`, color: collectedKind === 'heart' ? '#d7798a' : collectedKind === 'golden' ? '#d48a34' : '#fff4dd' })
    beep(collectedKind === 'heart' ? 820 : collectedKind === 'golden' ? 900 : 720, 0.07)
    if (growth === 0) dog.pop()
    if (growth === 2) { dog.push({ ...dog[dog.length - 1] }); dog.push({ ...dog[dog.length - 1] }) }
  } else dog.pop()
}

function rescueDog() {
  dog = [{ x: 6, y: 8 }, { x: 5, y: 8 }, { x: 4, y: 8 }]
  direction = 'right'
  nextDirection = 'right'
  timer = 0
  if (dog.some((part) => part.x === collectible.x && part.y === collectible.y)) placeCollectible()
}

function gentleGameOver(point: Point) {
  if (ending) return
  ending = true
  running = false
  particles.push(
    { x: point.x, y: point.y, life: 1.25, text: '💖', color: '#d7798a' },
    { x: point.x + .35, y: point.y - .25, life: 1.1, text: '✦', color: '#f7c970' },
    { x: point.x - .3, y: point.y + .2, life: 1.15, text: '✦', color: '#fff4dd' },
  )
  beep(220, 0.16)
  draw()
  window.setTimeout(showGameOver, 500)
}

function draw() {
  const dpr = window.devicePixelRatio || 1; const rect = canvas.getBoundingClientRect(); const width = rect.width; const height = rect.height
  if (canvas.width !== width * dpr || canvas.height !== height * dpr) { canvas.width = width * dpr; canvas.height = height * dpr }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height)
  const theme = themes[themeIndex]
  ctx.fillStyle = theme.ground; ctx.fillRect(0, 0, width, height)
  const cell = Math.min(width / COLS, height / ROWS); const ox = (width - cell * COLS) / 2; const oy = (height - cell * ROWS) / 2
  ctx.globalAlpha = 0.18; ctx.strokeStyle = theme.grid; ctx.lineWidth = 1
  for (let x = 0; x <= COLS; x++) { ctx.beginPath(); ctx.moveTo(ox + x * cell, oy); ctx.lineTo(ox + x * cell, oy + ROWS * cell); ctx.stroke() }
  for (let y = 0; y <= ROWS; y++) { ctx.beginPath(); ctx.moveTo(ox, oy + y * cell); ctx.lineTo(ox + COLS * cell, oy + y * cell); ctx.stroke() }; ctx.globalAlpha = 1
  drawWorldDecorations(ox, oy, cell, theme)
  drawCollectible(ox + collectible.x * cell + cell / 2, oy + collectible.y * cell + cell / 2, cell, collectible.kind)
  particles.forEach((particle) => { particle.life -= 0.025; ctx.globalAlpha = Math.max(0, particle.life); ctx.fillStyle = particle.color; ctx.font = `700 ${Math.max(12, cell * .42)}px DM Sans`; ctx.textAlign = 'center'; ctx.fillText(particle.text, ox + particle.x * cell + cell / 2, oy + particle.y * cell + cell / 2 - (1 - particle.life) * cell); ctx.globalAlpha = 1 })
  particles = particles.filter((particle) => particle.life > 0)
  const tail = dog[dog.length - 1]
  const beforeTail = dog[dog.length - 2]
  if (tail && beforeTail) {
    let tailX = tail.x - beforeTail.x
    let tailY = tail.y - beforeTail.y
    if (tailX > 1) tailX = -1
    if (tailX < -1) tailX = 1
    if (tailY > 1) tailY = -1
    if (tailY < -1) tailY = 1
    drawTail(ox + tail.x * cell + cell / 2, oy + tail.y * cell + cell / 2, cell, Math.atan2(tailY, tailX))
  }
  dog.slice().reverse().forEach((part, index) => drawDogPart(ox + part.x * cell + cell / 2, oy + part.y * cell + cell / 2, cell, index === dog.length - 1))
}

function drawWorldDecorations(ox: number, oy: number, cell: number, theme: Theme) {
  ctx.save()
  ctx.globalAlpha = .42
  ctx.fillStyle = theme.cloud
  for (const cloud of [{ x: 4, y: 0 }, { x: 16, y: 16 }]) {
    ctx.beginPath()
    ctx.arc(ox + cloud.x * cell, oy + cloud.y * cell, cell * .36, 0, Math.PI * 2)
    ctx.arc(ox + (cloud.x + .42) * cell, oy + (cloud.y - .16) * cell, cell * .5, 0, Math.PI * 2)
    ctx.arc(ox + (cloud.x + .95) * cell, oy + cloud.y * cell, cell * .32, 0, Math.PI * 2)
    ctx.fill()
  }
  flowers.forEach((flower, index) => {
    const x = ox + flower.x * cell
    const y = oy + flower.y * cell
    ctx.strokeStyle = '#6b9e84'
    ctx.lineWidth = Math.max(1.5, cell * .07)
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + cell * .38); ctx.stroke()
    ctx.fillStyle = theme.flowerColors[index]
    for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { ctx.beginPath(); ctx.arc(x + Math.cos(angle) * cell * .19, y + Math.sin(angle) * cell * .19, cell * .15, 0, Math.PI * 2); ctx.fill() }
    ctx.fillStyle = '#f7c970'; ctx.beginPath(); ctx.arc(x, y, cell * .11, 0, Math.PI * 2); ctx.fill()
  })
  ctx.restore()
}

function drawCollectible(x: number, y: number, size: number, kind: CollectibleKind) { if (kind === 'heart') { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#e78399'; ctx.strokeStyle = '#aa5b70'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, size * .29); ctx.bezierCurveTo(-size * .66, -size * .08, -size * .31, -size * .52, 0, -size * .19); ctx.bezierCurveTo(size * .31, -size * .52, size * .66, -size * .08, 0, size * .29); ctx.fill(); ctx.stroke(); ctx.restore(); return } if (kind === 'ball') { ctx.fillStyle = '#f28c7c'; ctx.strokeStyle = '#a9534b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, size * .29, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#fff4dd'; ctx.beginPath(); ctx.arc(x, y, size * .2, -.9, 1.8); ctx.stroke(); return } if (kind === 'treat') { ctx.fillStyle = '#d8955c'; ctx.strokeStyle = '#9d603b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - size * .3, y - size * .17, size * .6, size * .34, size * .12); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff0cc'; ctx.beginPath(); ctx.arc(x - size * .14, y, size * .045, 0, Math.PI * 2); ctx.arc(x + size * .14, y, size * .045, 0, Math.PI * 2); ctx.fill(); return } drawBone(x, y, size, kind === 'golden') }

function drawBone(x: number, y: number, size: number, golden = false) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.25); ctx.fillStyle = golden ? '#ffd15e' : '#fff4dd'; ctx.strokeStyle = golden ? '#ca8a2a' : '#d89e56'; ctx.lineWidth = golden ? 3 : 2; ctx.beginPath(); ctx.moveTo(-size * .26, -size * .1); ctx.lineTo(size * .23, size * .1); ctx.arc(size * .3, size * .16, size * .11, 0, Math.PI * 2); ctx.arc(size * .25, size * .03, size * .11, 0, Math.PI * 2); ctx.lineTo(-size * .2, -size * .18); ctx.arc(-size * .3, -size * .22, size * .11, 0, Math.PI * 2); ctx.arc(-size * .34, -size * .08, size * .11, 0, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke(); if (golden) { ctx.globalAlpha = .35; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(size * .05, -size * .16, size * .18, 0, Math.PI * 2); ctx.fill() } ctx.restore() }

function drawTail(x: number, y: number, size: number, angle: number) { const wag = Math.sin(performance.now() / 130) * .2; ctx.save(); ctx.translate(x, y); ctx.rotate(angle + wag); ctx.strokeStyle = '#c88b47'; ctx.lineWidth = size * .16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(size * .43, size * .22, size * .43, -size * .12); ctx.stroke(); ctx.fillStyle = '#e4a94d'; ctx.beginPath(); ctx.arc(size * .43, -size * .12, size * .13, 0, Math.PI * 2); ctx.fill(); ctx.restore() }

function drawDogPart(x: number, y: number, size: number, head: boolean) { const r = size * (head ? .39 : .34); const bob = running ? Math.sin(performance.now() / 150 + x / size) * size * .025 : 0; ctx.save(); ctx.translate(x, y + bob); ctx.fillStyle = head ? '#f4c66f' : '#e4a94d'; ctx.strokeStyle = '#a86e39'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); if (head) { ctx.fillStyle = '#c88b47'; ctx.beginPath(); ctx.ellipse(-r * .82, -r * .18, r * .3, r * .63, -.35, 0, Math.PI * 2); ctx.ellipse(r * .82, -r * .18, r * .3, r * .63, .35, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-r * .3, -r * .1, r * .17, 0, Math.PI * 2); ctx.arc(r * .3, -r * .1, r * .17, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#4b3930'; ctx.beginPath(); ctx.arc(-r * .28, -r * .08, r * .08, 0, Math.PI * 2); ctx.arc(r * .28, -r * .08, r * .08, 0, Math.PI * 2); ctx.arc(0, r * .24, r * .12, 0, Math.PI * 2); ctx.fill(); } else { ctx.fillStyle = '#fff0cc'; ctx.beginPath(); ctx.arc(r * .15, r * .22, r * .55, 0, Math.PI * 2); ctx.fill() } ctx.restore() }

function setDirection(newDirection: Direction) { const opposite: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'right', right: 'left' }; if (opposite[direction] !== newDirection) nextDirection = newDirection }
function beep(frequency: number, duration: number) { if (!soundOn) return; const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!AudioContextClass) return; const audio = new AudioContextClass(); const oscillator = audio.createOscillator(); const gain = audio.createGain(); oscillator.frequency.value = frequency; oscillator.type = 'sine'; gain.gain.setValueAtTime(.05, audio.currentTime); gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + duration); oscillator.connect(gain).connect(audio.destination); oscillator.start(); oscillator.stop(audio.currentTime + duration) }

window.addEventListener('keydown', (event) => { const keys: Record<string, Direction> = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' }; if (keys[event.key]) { event.preventDefault(); if (!ending) { setDirection(keys[event.key]); if (!running) start() } } else if ((event.key === ' ' || event.key === 'Enter') && !running && !ending) { event.preventDefault(); start() } })
canvas.addEventListener('touchstart', (event) => { const touch = event.changedTouches[0]; swipeStart = { x: touch.clientX, y: touch.clientY } }, { passive: true })
canvas.addEventListener('touchend', (event) => { if (!swipeStart) return; const touch = event.changedTouches[0]; const dx = touch.clientX - swipeStart.x; const dy = touch.clientY - swipeStart.y; if (!ending && Math.max(Math.abs(dx), Math.abs(dy)) > 24) { setDirection(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); if (!running) start() }; swipeStart = null }, { passive: true })
soundButton.addEventListener('click', () => { soundOn = !soundOn; soundButton.textContent = soundOn ? '♫' : '🔇' })
themeButton.addEventListener('click', () => { themeIndex = (themeIndex + 1) % themes.length; localStorage.setItem('golden-bones-theme', String(themeIndex)); updateThemeButton(); draw() })
window.addEventListener('resize', draw)
updateBest()
updateThemeButton()
reset()
