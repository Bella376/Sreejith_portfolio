<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  mode: {
    type: String,
    default: 'site'
  }
})

const emit = defineEmits(['close'])

const fps = ref(60)
const domCount = ref(0)
const viewport = ref({ w: window.innerWidth, h: window.innerHeight })
let frameCount = 0
let lastTime = performance.now()
let animId = null

function updateHUD() {
  frameCount++
  const now = performance.now()
  if (now - lastTime >= 1000) {
    fps.value = Math.round((frameCount * 1000) / (now - lastTime))
    frameCount = 0
    lastTime = now
    domCount.value = document.getElementsByTagName('*').length
    viewport.value = { w: window.innerWidth, h: window.innerHeight }
  }
  animId = requestAnimationFrame(updateHUD)
}

onMounted(() => {
  domCount.value = document.getElementsByTagName('*').length
  animId = requestAnimationFrame(updateHUD)
})

onUnmounted(() => {
  if (animId) cancelAnimationFrame(animId)
})
</script>

<template>
  <div v-if="visible" class="hud-overlay" role="complementary" aria-label="System Diagnostics">
    <div class="hud-card">
      <div class="hud-header">
        <div class="hud-title">
          <span class="live-dot"></span>
          <span>SYSTEM DIAGNOSTICS & TELEMETRY</span>
        </div>
        <button class="hud-close" @click="emit('close')" aria-label="Close diagnostics">✕</button>
      </div>

      <div class="hud-grid">
        <div class="hud-item">
          <span class="label">ENGINEERING PROFILE</span>
          <span class="val">Sreejith V.S // CEO</span>
        </div>
        <div class="hud-item">
          <span class="label">FRAMEWORK / STACK</span>
          <span class="val">Vue 3 + Vite + Three.js</span>
        </div>
        <div class="hud-item">
          <span class="label">EXPERIENCE MODE</span>
          <span class="val accent">{{ mode.toUpperCase() }}</span>
        </div>
        <div class="hud-item">
          <span class="label">FRAME CADENCE</span>
          <span class="val" :class="{ 'good': fps >= 55, 'warn': fps < 55 }">{{ fps }} FPS</span>
        </div>
        <div class="hud-item">
          <span class="label">ACTIVE DOM NODES</span>
          <span class="val">{{ domCount }} elements</span>
        </div>
        <div class="hud-item">
          <span class="label">VIEWPORT DIMENSIONS</span>
          <span class="val">{{ viewport.w }} × {{ viewport.h }} px</span>
        </div>
        <div class="hud-item">
          <span class="label">PARTICLE QUOTA</span>
          <span class="val accent">15,000 Points</span>
        </div>
        <div class="hud-item">
          <span class="label">SMOOTH SCROLL INERTIA</span>
          <span class="val">Lenis Velocity Engine</span>
        </div>
      </div>

      <div class="hud-footer">
        <span>ALL SYSTEMS OPERATIONAL • ZERO EXTERNAL TRACKERS</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hud-overlay {
  position: fixed;
  bottom: 84px;
  right: 24px;
  z-index: 10000;
  max-width: 420px;
  width: calc(100vw - 48px);
}

.hud-card {
  background: rgba(10, 10, 10, 0.95);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(212, 163, 115, 0.4);
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.6);
  font-family: var(--font-mono);
  font-size: 11px;
}

.hud-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding-bottom: 12px;
  margin-bottom: 14px;
}

.hud-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.1em;
}

.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 8px #10b981;
}

.hud-close {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
  cursor: pointer;
}

.hud-close:hover {
  color: #fff;
}

.hud-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 16px;
  margin-bottom: 14px;
}

.hud-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.label {
  color: rgba(255, 255, 255, 0.4);
  font-size: 9px;
  letter-spacing: 0.12em;
}

.val {
  color: #f4f3ef;
  font-size: 12px;
  font-weight: 500;
}

.val.accent {
  color: var(--accent);
}

.val.good {
  color: #34d399;
}

.val.warn {
  color: #f59e0b;
}

.hud-footer {
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding-top: 10px;
  text-align: center;
  color: rgba(255, 255, 255, 0.4);
  font-size: 9.5px;
  letter-spacing: 0.14em;
}
</style>
