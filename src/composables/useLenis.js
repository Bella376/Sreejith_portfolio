import Lenis from 'lenis'
import { ref, reactive } from 'vue'

let lenisInstance = null
const isLenisReady = ref(false)

export const scrollState = reactive({
  y: 0,
  velocity: 0,
  direction: 0,
  progress: 0,
  bgT: 0
})

function updateThemeColors(scrollY) {
  if (typeof window === 'undefined') return
  const vh = window.innerHeight || 800
  const s = scrollY / vh

  // bgT = smoothstep(0.52, 0.92, s)
  let bgT = 0
  if (s > 0.52) {
    const p = Math.min(1.0, (s - 0.52) / 0.40)
    bgT = p * p * (3.0 - 2.0 * p)
  }
  scrollState.bgT = bgT

  // #0a0a0a (10, 10, 10) -> #f2efe8 (242, 239, 232)
  const bgR = Math.round(10 + (242 - 10) * bgT)
  const bgG = Math.round(10 + (239 - 10) * bgT)
  const bgB = Math.round(10 + (232 - 10) * bgT)

  // #f2efe8 (242, 239, 232) -> #0a0a0a (10, 10, 10)
  const fgR = Math.round(242 + (10 - 242) * bgT)
  const fgG = Math.round(239 + (10 - 239) * bgT)
  const fgB = Math.round(232 + (10 - 232) * bgT)

  document.documentElement.style.setProperty('--page-bg', `rgb(${bgR}, ${bgG}, ${bgB})`)
  document.documentElement.style.setProperty('--page-fg', `rgb(${fgR}, ${fgG}, ${fgB})`)
  document.documentElement.style.setProperty('--page-fg-muted', `rgba(${fgR}, ${fgG}, ${fgB}, 0.55)`)
  document.documentElement.style.setProperty('--page-border', `rgba(${fgR}, ${fgG}, ${fgB}, 0.12)`)
}

export function useLenis() {
  function initLenis() {
    if (lenisInstance) return lenisInstance

    if (typeof window === 'undefined') return null

    updateThemeColors(window.scrollY)

    const updateNativeScroll = () => {
      scrollState.y = window.scrollY
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      scrollState.progress = maxScroll > 0 ? window.scrollY / maxScroll : 0
      updateThemeColors(window.scrollY)
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.addEventListener('scroll', updateNativeScroll, { passive: true })
      return null
    }

    lenisInstance = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5
    })

    if (typeof window !== 'undefined') {
      window.__lenis = lenisInstance
    }

    lenisInstance.on('scroll', (e) => {
      scrollState.y = e.scroll
      scrollState.velocity = e.velocity
      scrollState.direction = e.direction
      scrollState.progress = e.progress
      updateThemeColors(e.scroll)
    })

    function raf(time) {
      if (lenisInstance) {
        lenisInstance.raf(time)
      }
      requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)

    isLenisReady.value = true
    return lenisInstance
  }

  function getLenis() {
    return lenisInstance
  }

  return {
    initLenis,
    getLenis,
    isLenisReady,
    scrollState
  }
}
