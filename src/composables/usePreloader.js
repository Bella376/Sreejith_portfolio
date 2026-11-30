import { reactive } from 'vue'
import portraitUrl from '../assets/portrait.webp'

export const preloaderState = reactive({
  preloadProgress: 0,
  coalesceT: 0,
  isEntered: false,
  isUnmounted: false
})

let started = false
let rafId = null
let unmountTimer = null

function lockScroll() {
  if (typeof window !== 'undefined') {
    window.__lenis?.stop()
  }
  if (typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden'
  }
}

function unlockScroll() {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
  if (typeof window !== 'undefined') {
    window.__lenis?.start()
  }
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

export function startPreloader() {
  if (started || typeof window === 'undefined') return
  started = true

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReduced) {
    preloaderState.preloadProgress = 100
    preloaderState.coalesceT = 1.0
    preloaderState.isEntered = true
    preloaderState.isUnmounted = true
    unlockScroll()
    return
  }

  lockScroll()

  let assetsReady = false

  const fontsReady = document.fonts && document.fonts.ready
    ? document.fonts.ready.catch(() => {})
    : Promise.resolve()

  const portraitReady = new Promise((resolve) => {
    const img = new Image()
    img.src = portraitUrl
    if (typeof img.decode === 'function') {
      img.decode().then(resolve).catch(resolve)
    } else {
      img.onload = resolve
      img.onerror = resolve
    }
  })

  Promise.all([fontsReady, portraitReady]).then(() => {
    assetsReady = true
  })

  const MIN_DURATION = 1750
  let lastTime = null
  let activeElapsed = 0
  let wasHeld = false
  let holdElapsed = 0

  function tick(now) {
    // Re-assert Lenis stop in case Lenis finished initializing after startPreloader
    if (!preloaderState.isEntered && window.__lenis) {
      window.__lenis.stop()
    }

    if (lastTime === null) {
      lastTime = now
    }
    // Clamp per-frame delta so main-thread init (canvas sampling) never skips the entrance
    const dt = Math.min(33, Math.max(0, now - lastTime))
    lastTime = now
    activeElapsed += dt

    let rawProgress = Math.min(100, (activeElapsed / MIN_DURATION) * 100)

    if (!assetsReady && rawProgress > 92) {
      rawProgress = 92
      wasHeld = true
    } else if (assetsReady && wasHeld) {
      holdElapsed += dt
      rawProgress = Math.min(100, 92 + (holdElapsed / 240) * 8)
    }

    preloaderState.preloadProgress = rawProgress
    preloaderState.coalesceT = easeOutCubic(Math.min(1, rawProgress / 100))

    if (rawProgress >= 100 && preloaderState.coalesceT >= 0.98) {
      preloaderState.preloadProgress = 100
      preloaderState.coalesceT = 1.0
      preloaderState.isEntered = true
      unlockScroll()

      unmountTimer = setTimeout(() => {
        preloaderState.isUnmounted = true
      }, 550)
      return
    }

    rafId = requestAnimationFrame(tick)
  }

  rafId = requestAnimationFrame(tick)
}

export function cleanupPreloader() {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  if (unmountTimer) {
    clearTimeout(unmountTimer)
    unmountTimer = null
  }
  unlockScroll()
}
