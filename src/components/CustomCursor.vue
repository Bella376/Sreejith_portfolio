<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { lens } from '../composables/useLens'

const cursorRef = ref(null)
const isHoveringInteractive = ref(false)
const isVisible = ref(false)
const isEnabled = ref(false)

let mouseX = -100
let mouseY = -100
let curX = -100
let curY = -100
let hasPosition = false
let animId = null

function onMouseMove(e) {
  mouseX = e.clientX
  mouseY = e.clientY

  if (!hasPosition) {
    curX = mouseX
    curY = mouseY
    hasPosition = true
  }

  isVisible.value = true

  const target = e.target
  if (target && target.closest('a, button, [role="button"], input, .fill, .location-globe-widget')) {
    isHoveringInteractive.value = true
  } else {
    isHoveringInteractive.value = false
  }
}

function onMouseLeave() {
  isVisible.value = false
}

onMounted(() => {
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!hasFinePointer || prefersReduced) {
    isEnabled.value = false
    return
  }

  isEnabled.value = true

  window.addEventListener('mousemove', onMouseMove, { passive: true })
  document.addEventListener('mouseleave', onMouseLeave)

  function loop() {
    // Tight 0.32 lerp smoothing for responsive cursor tracking
    curX += (mouseX - curX) * 0.32
    curY += (mouseY - curY) * 0.32

    if (cursorRef.value) {
      cursorRef.value.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`
    }
    animId = requestAnimationFrame(loop)
  }

  animId = requestAnimationFrame(loop)
})

onUnmounted(() => {
  if (animId) cancelAnimationFrame(animId)
  window.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mouseleave', onMouseLeave)
})
</script>

<template>
  <div
    v-if="isEnabled"
    ref="cursorRef"
    class="custom-cursor-dot"
    :class="{
      'is-visible': isVisible,
      'is-interactive': isHoveringInteractive,
      'is-lens-active': lens.active
    }"
    aria-hidden="true"
  ></div>
</template>

<style scoped>
.custom-cursor-dot {
  position: fixed;
  top: -6px;
  left: -6px;
  width: 12px;
  height: 12px;
  background-color: #ffffff;
  border-radius: 50%;
  pointer-events: none;
  z-index: 100000;
  mix-blend-mode: difference;
  will-change: transform;
  opacity: 0;
  transition: width 0.18s cubic-bezier(0.2, 0.7, 0.2, 1),
              height 0.18s cubic-bezier(0.2, 0.7, 0.2, 1),
              top 0.18s cubic-bezier(0.2, 0.7, 0.2, 1),
              left 0.18s cubic-bezier(0.2, 0.7, 0.2, 1),
              opacity 0.18s ease,
              background-color 0.18s ease;
}

.custom-cursor-dot.is-visible {
  opacity: 1;
}

.custom-cursor-dot.is-interactive {
  width: 22px;
  height: 22px;
  top: -11px;
  left: -11px;
  background-color: rgba(255, 255, 255, 0.95);
}

.custom-cursor-dot.is-lens-active {
  opacity: 0;
  transform: scale(0.3);
}

@media (hover: none), (prefers-reduced-motion: reduce) {
  .custom-cursor-dot {
    display: none !important;
  }
}
</style>
