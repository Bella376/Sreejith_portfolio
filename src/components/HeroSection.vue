<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import LocationGlobe from './LocationGlobe.vue'
import { CONTENT } from '../data/content'
import { scrollState } from '../composables/useLenis'
import { setHeroRevealWorld } from '../composables/useLens'
import { preloaderState } from '../composables/usePreloader'
import portraitUrl from '../assets/portrait.webp'

defineEmits(['open:contact'])

const istTime = ref('')
const timeDiffText = ref('5h 30m ahead of Newcastle')

const heroOpacity = computed(() => {
  if (typeof window === 'undefined') return 1
  const vh = window.innerHeight || 800
  if (scrollState.y <= 0) return 1
  // Fades out cleanly between 0 and 0.18 * vh so the particle name banner has clear space
  return Math.max(0, Math.min(1, 1 - (scrollState.y / (vh * 0.18))))
})

let timer = null
let revealAnimId = null
let portraitRect = { left: 0, top: 0, width: 0, height: 0 }
let canReveal = false

let targetX = 0
let targetY = 0
let targetRadius = 0
let targetOpacity = 0

let revealX = 0
let revealY = 0
let revealR = 0
let revealOpacity = 0
let tiltX = 0
let tiltY = 0
let hasPointerInit = false

const photoRevealStyle = ref({
  left: '0px',
  top: '0px',
  width: '0px',
  height: '0px',
  '--reveal-x': '50%',
  '--reveal-y': '50%',
  '--reveal-r': '0px',
  '--reveal-opacity': '0',
  '--tilt-x': '0px',
  '--tilt-y': '0px'
})

function getPortraitScreenRect() {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const fovRad = (45 * Math.PI) / 180
  const visH = 2 * Math.tan(fovRad / 2) * 7.5
  const pxPerUnit = vh / visH

  // Match the exact constants used in ParticleMorph.vue samplePortrait()
  const isMob = vw < 1024
  const worldScale = isMob ? 3.8 : 5.5
  const xOffset = isMob ? 0.0 : -0.28
  const yOffset = isMob ? 0.55 : -0.58

  const sizePx = worldScale * pxPerUnit
  const centerX = vw * 0.5 + xOffset * pxPerUnit
  const centerY = vh * 0.5 - yOffset * pxPerUnit // Three.js +Y is up, screen +Y is down

  return {
    left: centerX - sizePx * 0.5,
    top: centerY - sizePx * 0.5,
    width: sizePx,
    height: sizePx
  }
}

function updatePortraitRect() {
  portraitRect = getPortraitScreenRect()
  if (!hasPointerInit) {
    revealX = portraitRect.left + portraitRect.width * 0.5
    revealY = portraitRect.top + portraitRect.height * 0.5
    targetX = revealX
    targetY = revealY
  }
}

function onHeroMouseMove(e) {
  if (!canReveal) return
  if (window.scrollY >= window.innerHeight * 0.35) {
    targetRadius = 0
    targetOpacity = 0
    return
  }

  const cx = e.clientX
  const cy = e.clientY
  const inBounds =
    cx >= portraitRect.left &&
    cx <= portraitRect.left + portraitRect.width &&
    cy >= portraitRect.top &&
    cy <= portraitRect.top + portraitRect.height

  targetX = cx
  targetY = cy
  if (!hasPointerInit) {
    revealX = cx
    revealY = cy
    hasPointerInit = true
  }

  if (inBounds) {
    targetRadius = window.innerWidth < 900 ? 115 : 155
    targetOpacity = 1
  } else {
    targetRadius = 0
    targetOpacity = 0
  }
}

function onHeroTouch(e) {
  if (!canReveal) return
  if (window.scrollY >= window.innerHeight * 0.35) {
    targetRadius = 0
    targetOpacity = 0
    return
  }
  const touch = e.touches && e.touches[0]
  if (!touch) return
  const cx = touch.clientX
  const cy = touch.clientY
  const inBounds =
    cx >= portraitRect.left &&
    cx <= portraitRect.left + portraitRect.width &&
    cy >= portraitRect.top &&
    cy <= portraitRect.top + portraitRect.height

  targetX = cx
  targetY = cy
  if (!hasPointerInit) {
    revealX = cx
    revealY = cy
    hasPointerInit = true
  }

  if (inBounds) {
    targetRadius = window.innerWidth < 900 ? 115 : 155
    targetOpacity = 1
  } else {
    targetRadius = 0
    targetOpacity = 0
  }
}

function onHeroMouseLeave() {
  targetRadius = 0
  targetOpacity = 0
}

function onHeroScroll() {
  if (window.scrollY >= window.innerHeight * 0.35) {
    targetRadius = 0
    targetOpacity = 0
  }
}

function tickReveal() {
  revealX += (targetX - revealX) * 0.16
  revealY += (targetY - revealY) * 0.16
  revealR += (targetRadius - revealR) * 0.11
  revealOpacity += (targetOpacity - revealOpacity) * 0.14

  const vw = window.innerWidth || 1
  const vh = window.innerHeight || 1
  const normX = (revealX / vw) * 2 - 1
  const normY = (revealY / vh) * 2 - 1
  const targetTiltX = Math.max(-6, Math.min(6, normX * 6))
  const targetTiltY = Math.max(-6, Math.min(6, normY * 6))
  tiltX += (targetTiltX - tiltX) * 0.08
  tiltY += (targetTiltY - tiltY) * 0.08

  photoRevealStyle.value = {
    left: `${portraitRect.left.toFixed(1)}px`,
    top: `${portraitRect.top.toFixed(1)}px`,
    width: `${portraitRect.width.toFixed(1)}px`,
    height: `${portraitRect.height.toFixed(1)}px`,
    '--reveal-x': `${(revealX - portraitRect.left).toFixed(1)}px`,
    '--reveal-y': `${(revealY - portraitRect.top).toFixed(1)}px`,
    '--reveal-r': `${revealR.toFixed(1)}px`,
    '--reveal-opacity': revealOpacity.toFixed(3),
    '--tilt-x': `${tiltX.toFixed(2)}px`,
    '--tilt-y': `${tiltY.toFixed(2)}px`
  }

  setHeroRevealWorld(revealX, revealY, revealR, revealOpacity)
  revealAnimId = requestAnimationFrame(tickReveal)
}

function updateTime() {
  const now = new Date()
  istTime.value = now.toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })

  // Dynamic timezone offset calculation vs Newcastle (UK)
  const kolkataDate = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))
  const londonDate = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/London' }))
  const diffMinutes = Math.round((kolkataDate - londonDate) / 60000)
  const diffHours = Math.floor(diffMinutes / 60)
  const remMinutes = diffMinutes % 60

  timeDiffText.value = remMinutes > 0
    ? `${diffHours}h ${remMinutes}m ahead of Newcastle`
    : `${diffHours}h ahead of Newcastle`
}

onMounted(() => {
  updateTime()
  timer = setInterval(updateTime, 30000)

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  canReveal = !prefersReduced

  if (canReveal) {
    updatePortraitRect()
    window.addEventListener('resize', updatePortraitRect)
    window.addEventListener('mousemove', onHeroMouseMove, { passive: true })
    window.addEventListener('touchstart', onHeroTouch, { passive: true })
    window.addEventListener('touchmove', onHeroTouch, { passive: true })
    window.addEventListener('touchend', onHeroMouseLeave, { passive: true })
    window.addEventListener('touchcancel', onHeroMouseLeave, { passive: true })
    window.addEventListener('scroll', onHeroScroll, { passive: true })
    document.addEventListener('mouseleave', onHeroMouseLeave)
    revealAnimId = requestAnimationFrame(tickReveal)
  }
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
  if (revealAnimId) cancelAnimationFrame(revealAnimId)
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', updatePortraitRect)
    window.removeEventListener('mousemove', onHeroMouseMove)
    window.removeEventListener('touchstart', onHeroTouch)
    window.removeEventListener('touchmove', onHeroTouch)
    window.removeEventListener('touchend', onHeroMouseLeave)
    window.removeEventListener('touchcancel', onHeroMouseLeave)
    window.removeEventListener('scroll', onHeroScroll)
    document.removeEventListener('mouseleave', onHeroMouseLeave)
  }
  setHeroRevealWorld(-999, -999, 0, 0)
})
</script>

<template>
  <section
    class="hero-screen hero-foreground-layer"
    :class="{ 'is-entered': preloaderState.isEntered }"
    id="hero"
    aria-label="Hero"
  >
    <!-- Soft Feathered Cursor Photo Reveal Layer (1:1 aligned with 3D particle portrait) -->
    <div
      class="hero-photo-reveal"
      :style="photoRevealStyle"
      aria-hidden="true"
    >
      <img :src="portraitUrl" alt="" draggable="false" />
    </div>
    <!-- Bottom-Left Location / Live Time Block with 3D Rotating Dotted Globe -->
    <div
      class="bottom-left-block"
      :style="{
        opacity: heroOpacity,
        pointerEvents: heroOpacity <= 0.02 ? 'none' : 'auto',
        visibility: heroOpacity <= 0.005 ? 'hidden' : 'visible'
      }"
      v-reveal="100"
    >
      <LocationGlobe />

      <div class="location-time-info">
        <div class="line-primary">
          <span class="city-name">Thrissur</span>
          <span class="time-stamp">{{ istTime }}</span>
        </div>
        <div class="line-secondary">
          <span>{{ timeDiffText }}</span>
        </div>
      </div>
    </div>

    <!-- Bottom-Right Hero Copy & CTAs -->
    <div
      class="bottom-right-copy"
      :style="{
        opacity: heroOpacity,
        pointerEvents: heroOpacity <= 0.02 ? 'none' : 'auto',
        visibility: heroOpacity <= 0.005 ? 'hidden' : 'visible'
      }"
    >
      <!-- Diagonal Arrow above headline -->
      <div class="diagonal-arrow" aria-hidden="true">↘</div>

      <!-- Headline: strictly 2 lines on desktop, weight 300 -->
      <h1 class="hero-title" v-split.load v-proximity>
        {{ CONTENT.hero.headlineLine1 }}<br />{{ CONTENT.hero.headlineLine2 }}
      </h1>

      <!-- Subtext -->
      <p class="hero-subtext" v-reveal="250">
        {{ CONTENT.hero.subtext }}
      </p>

      <!-- Action Row -->
      <div class="hero-actions-row" v-reveal="400">
        <button class="btn-talk fill" @click="$emit('open:contact')">
          <span>Let's talk</span>
        </button>
        <a href="#about" class="link-work">
          <span>See the work</span>
          <span class="work-arrow">↘</span>
        </a>
      </div>
    </div>

    <!-- Right-Edge Scroll Ruler (subtle vertical tick marks) -->
    <aside class="right-scroll-ruler" aria-hidden="true">
      <div class="ruler-line"></div>
      <div class="ruler-line"></div>
      <div class="ruler-line active"></div>
      <div class="ruler-line"></div>
      <div class="ruler-line"></div>
      <div class="ruler-line"></div>
    </aside>
  </section>
</template>

<style scoped>
.hero-screen {
  position: relative;
  width: 100vw;
  height: 100vh;
  height: 100svh;
  overflow: hidden;
  pointer-events: none;
}

.hero-photo-reveal {
  position: absolute;
  z-index: 1;
  pointer-events: none;
  user-select: none;
  overflow: hidden;
  opacity: var(--reveal-opacity, 0);
  -webkit-mask-image: radial-gradient(
    circle var(--reveal-r, 0px) at var(--reveal-x, 50%) var(--reveal-y, 50%),
    rgba(0, 0, 0, 1) 0%,
    rgba(0, 0, 0, 0.92) 48%,
    rgba(0, 0, 0, 0.42) 74%,
    rgba(0, 0, 0, 0) 100%
  );
  mask-image: radial-gradient(
    circle var(--reveal-r, 0px) at var(--reveal-x, 50%) var(--reveal-y, 50%),
    rgba(0, 0, 0, 1) 0%,
    rgba(0, 0, 0, 0.92) 48%,
    rgba(0, 0, 0, 0.42) 74%,
    rgba(0, 0, 0, 0) 100%
  );
  will-change: mask-image, -webkit-mask-image, opacity;
}

.hero-photo-reveal img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  filter: grayscale(100%) contrast(1.12) brightness(0.94);
  transform: translate3d(var(--tilt-x, 0px), var(--tilt-y, 0px), 0);
}

/* BOTTOM-LEFT BLOCK */
.bottom-left-block {
  position: absolute;
  z-index: 10;
  left: clamp(20px, 3vw, 48px);
  bottom: clamp(88px, 12vh, 130px);
  display: flex;
  align-items: center;
  gap: 14px;
  pointer-events: auto;
  user-select: none;
}

.hero-screen .bottom-left-block,
.hero-screen .bottom-right-copy,
.hero-screen .right-scroll-ruler {
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1),
              transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-screen.is-entered .bottom-left-block,
.hero-screen.is-entered .bottom-right-copy,
.hero-screen.is-entered .right-scroll-ruler {
  opacity: 1;
  transform: translateY(0);
}

.hero-screen .hero-actions-row {
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1) 100ms,
              transform 0.7s cubic-bezier(0.22, 1, 0.36, 1) 100ms;
}

.hero-screen.is-entered .hero-actions-row {
  opacity: 1;
  transform: translateY(0);
}

.location-time-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.line-primary {
  display: flex;
  align-items: center;
  gap: 8px;
}

.city-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--fg-light);
  letter-spacing: -0.01em;
}

.time-stamp {
  font-size: 13px;
  color: var(--fg-muted);
  font-variant-numeric: tabular-nums;
  font-family: var(--font-mono);
}

.line-secondary {
  font-size: 12px;
  color: var(--fg-muted);
  letter-spacing: -0.01em;
}

/* BOTTOM-RIGHT COPY BLOCK */
.bottom-right-copy {
  position: absolute;
  z-index: 10;
  right: clamp(20px, 5vw, 72px);
  bottom: clamp(88px, 12vh, 130px);
  max-width: 560px; /* Exact 2-line lock */
  pointer-events: auto;
}

.diagonal-arrow {
  font-size: 18px;
  color: var(--fg-muted);
  margin-bottom: 24px;
  line-height: 1;
}

.hero-title {
  font-weight: 300; /* Regular/Light weight */
  font-size: clamp(2rem, 3.05vw, 3.1rem);
  line-height: 1.08;
  letter-spacing: -0.03em;
  color: var(--fg-light);
  white-space: normal;
}

.hero-subtext {
  font-size: 14px;
  line-height: 1.55;
  color: var(--fg-muted);
  margin-top: 18px;
  max-width: 40ch;
}

.hero-actions-row {
  display: flex;
  align-items: center;
  gap: 22px;
  margin-top: 26px;
}

.btn-talk {
  background: var(--accent);
  color: var(--accent-fg);
  border: none;
  padding: 11px 24px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.btn-talk:hover {
  transform: translateY(-1px);
}

.link-work {
  color: var(--fg-light);
  font-size: 13px;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: opacity 0.2s ease;
}

.link-work:hover {
  opacity: 0.8;
}

.work-arrow {
  font-size: 14px;
}

/* RIGHT-EDGE SCROLL RULER */
.right-scroll-ruler {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
}

.ruler-line {
  width: 8px;
  height: 1px;
  background: rgba(242, 239, 232, 0.18);
  transition: width 0.3s, background-color 0.3s;
}

.ruler-line.active {
  width: 14px;
  background: var(--accent);
}

@media (max-width: 900px) {
  .bottom-right-copy {
    position: static;
    margin-top: 0;
    padding: 0;
    max-width: 100%;
    bottom: auto;
  }
  .diagonal-arrow {
    margin-bottom: 12px;
  }
  .hero-title {
    font-size: clamp(1.85rem, 7.2vw, 2.5rem);
  }
  .hero-subtext {
    font-size: 13.5px;
    margin-top: 12px;
  }
  .hero-actions-row {
    margin-top: 20px;
  }
  .bottom-left-block {
    position: static;
    padding: 0;
    margin-bottom: 0;
  }
  .hero-screen {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 20px;
    padding: 96px 20px 104px;
    height: auto;
    min-height: 100svh;
  }
  .right-scroll-ruler {
    display: none;
  }
}
</style>
