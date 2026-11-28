<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useLenis } from '../composables/useLenis'
import { CONTENT } from '../data/content'

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  separator: {
    type: String,
    default: '·'
  }
})

const marqueeList = computed(() => {
  return props.items && props.items.length ? props.items : CONTENT.marqueeItems
})

const trackRef = ref(null)
const { getLenis } = useLenis()

let animId = null
let x = 0
let skew = 0
let lastScrollY = 0
let lastScrollTime = 0
let fallbackVelocity = 0

function handleFallbackScroll() {
  const now = performance.now()
  const currentY = window.scrollY
  const dt = Math.max(1, now - lastScrollTime)
  fallbackVelocity = (currentY - lastScrollY) / dt * 15
  lastScrollY = currentY
  lastScrollTime = now
}

onMounted(() => {
  const track = trackRef.value
  if (!track) return

  const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (isReduced) return

  lastScrollY = window.scrollY
  lastScrollTime = performance.now()
  window.addEventListener('scroll', handleFallbackScroll, { passive: true })

  function tick() {
    const lenis = getLenis()
    const v = (lenis && typeof lenis.velocity === 'number') ? lenis.velocity : fallbackVelocity
    const dir = v < 0 ? -1 : 1

    x -= (0.6 + Math.abs(v) * 0.35) * dir
    const half = track.scrollWidth / 2

    if (x <= -half) x += half
    if (x > 0) x -= half

    const targetSkew = Math.max(-12, Math.min(12, -v * 0.4))
    skew += (targetSkew - skew) * 0.1

    track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`

    // decay fallback velocity gently
    fallbackVelocity *= 0.92

    animId = requestAnimationFrame(tick)
  }

  animId = requestAnimationFrame(tick)
})

onUnmounted(() => {
  if (animId) cancelAnimationFrame(animId)
  window.removeEventListener('scroll', handleFallbackScroll)
})
</script>

<template>
  <div class="marquee-wrapper" aria-hidden="true">
    <div ref="trackRef" class="marquee-track">
      <!-- First copy -->
      <div class="marquee-group">
        <span v-for="(item, idx) in marqueeList" :key="`a-${idx}`" class="marquee-item">
          {{ item }}
          <span class="marquee-sep">{{ separator }}</span>
        </span>
      </div>
      <!-- Second duplicated copy for seamless loop -->
      <div class="marquee-group">
        <span v-for="(item, idx) in marqueeList" :key="`b-${idx}`" class="marquee-item">
          {{ item }}
          <span class="marquee-sep">{{ separator }}</span>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.marquee-wrapper {
  width: 100%;
  overflow: hidden;
  padding: 22px 0;
  background: #0a0a0a;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
  user-select: none;
  pointer-events: none;
}

.marquee-track {
  display: flex;
  width: max-content;
  will-change: transform;
  transform-origin: center center;
}

.marquee-group {
  display: flex;
  align-items: center;
  gap: 32px;
  padding-right: 32px;
}

.marquee-item {
  font-family: var(--font-sans);
  font-size: clamp(1.1rem, 2.2vw, 1.8rem);
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(242, 239, 232, 0.42);
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 32px;
}

.marquee-sep {
  font-size: 1.1em;
  color: rgba(242, 239, 232, 0.25);
}

@media (prefers-reduced-motion: reduce) {
  .marquee-track {
    transform: none !important;
  }
}
</style>
