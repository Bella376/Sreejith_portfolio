<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import portraitWebp from '../assets/portrait.webp'
import { setLensPointer, deactivateLens, lens } from '../composables/useLens'

const boxStyle = ref({
  position: 'fixed',
  left: '0px',
  top: '0px',
  width: '0px',
  height: '0px'
})

let bounds = { left: 0, top: 0, right: 0, bottom: 0, size: 0 }
let animId = null
let blobPhase = 0

function updateBounds() {
  if (typeof window === 'undefined') return
  const w = window.innerWidth
  const h = window.innerHeight
  const isMobile = w < 1024
  // Exact 3D framing: worldScale = 5.6, xOffset = -0.28, yOffset = -0.58
  const worldScale = isMobile ? 5.0 : 5.6
  const xOffset = isMobile ? 0.0 : -0.28
  const yOffset = isMobile ? -0.45 : -0.58
  const H_vis = 6.213203435596427 // 2 * 7.5 * tan(22.5 deg)

  const sizePx = (worldScale / H_vis) * h
  const offsetX_px = (xOffset / H_vis) * h
  const offsetY_px = (yOffset / H_vis) * h

  const cx = w * 0.5 + offsetX_px
  const cy = h * 0.5 - offsetY_px

  const left = cx - sizePx * 0.5
  const top = cy - sizePx * 0.5

  bounds = {
    left,
    top,
    right: left + sizePx,
    bottom: top + sizePx,
    size: sizePx
  }

  boxStyle.value = {
    position: 'absolute',
    left: `${left.toFixed(1)}px`,
    top: `${top.toFixed(1)}px`,
    width: `${sizePx.toFixed(1)}px`,
    height: `${sizePx.toFixed(1)}px`
  }
}

function onWindowPointerMove(e) {
  if (!window.matchMedia('(hover: hover)').matches) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const mx = e.clientX
  const my = e.clientY

  const padX = bounds.size * 0.16
  const isOver =
    mx >= bounds.left + padX &&
    mx <= bounds.right - padX &&
    my >= bounds.top + bounds.size * 0.06 &&
    my <= bounds.bottom

  setLensPointer(mx, my, isOver)
}

function onWindowPointerLeave() {
  deactivateLens()
}

// Subtle breathing liquid morph of the noise filter
function animateBlob() {
  if (lens.active && lens.r > 1) {
    blobPhase += 0.02
    const turbEl = document.getElementById('blob-turbulence')
    if (turbEl) {
      const bf = 0.016 + Math.sin(blobPhase) * 0.002
      turbEl.setAttribute('baseFrequency', `${bf.toFixed(4)} ${(bf * 1.15).toFixed(4)}`)
    }
  }
  animId = requestAnimationFrame(animateBlob)
}

onMounted(() => {
  updateBounds()
  window.addEventListener('resize', updateBounds)
  window.addEventListener('mousemove', onWindowPointerMove, { passive: true })
  document.addEventListener('mouseleave', onWindowPointerLeave)
  animId = requestAnimationFrame(animateBlob)
})

onUnmounted(() => {
  if (animId) cancelAnimationFrame(animId)
  window.removeEventListener('resize', updateBounds)
  window.removeEventListener('mousemove', onWindowPointerMove)
  document.removeEventListener('mouseleave', onWindowPointerLeave)
  deactivateLens()
})
</script>

<template>
  <!-- Inline SVG Filter for organic fractal displacement -->
  <svg class="svg-filters" aria-hidden="true" width="0" height="0">
    <filter id="organic-blob-filter" x="-25%" y="-25%" width="150%" height="150%">
      <feTurbulence
        id="blob-turbulence"
        type="fractalNoise"
        baseFrequency="0.016"
        numOctaves="3"
        seed="4"
        result="noise"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="noise"
        scale="44"
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  </svg>

  <!-- Full-viewport fixed layer with organic blob filter + feathered radial mask -->
  <div class="portrait-lens-fixed-viewport" aria-hidden="true">
    <div :style="boxStyle" class="portrait-photo-frame">
      <img
        :src="portraitWebp"
        alt=""
        class="portrait-photo-img"
        loading="eager"
      />
    </div>
  </div>
</template>

<style scoped>
.svg-filters {
  position: absolute;
  width: 0;
  height: 0;
  pointer-events: none;
  visibility: hidden;
}

.portrait-lens-fixed-viewport {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 2;
  overflow: hidden;
  /* Organic liquid displacement filter */
  filter: url(#organic-blob-filter);
  /* Feathered radial alpha mask without hard circular cutoff */
  mask-image: radial-gradient(
    circle at var(--lens-x, -999px) var(--lens-y, -999px),
    #000000 0%,
    #000000 calc(var(--lens-r, 0px) * 0.52),
    rgba(0, 0, 0, 0.45) calc(var(--lens-r, 0px) * 0.82),
    transparent calc(var(--lens-r, 0px) * 1.15)
  );
  -webkit-mask-image: radial-gradient(
    circle at var(--lens-x, -999px) var(--lens-y, -999px),
    #000000 0%,
    #000000 calc(var(--lens-r, 0px) * 0.52),
    rgba(0, 0, 0, 0.45) calc(var(--lens-r, 0px) * 0.82),
    transparent calc(var(--lens-r, 0px) * 1.15)
  );
  will-change: mask-image, filter;
}

.portrait-photo-frame {
  position: absolute;
  pointer-events: none;
  user-select: none;
}

.portrait-photo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  /* Balanced tone matching surrounding particle halftone */
  filter: grayscale(1) contrast(1.12) brightness(0.78);
  display: block;
}

@media (hover: none), (prefers-reduced-motion: reduce) {
  .portrait-lens-fixed-viewport {
    display: none !important;
  }
}
</style>
