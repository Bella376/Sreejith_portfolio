<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import RotatingSeal from './RotatingSeal.vue'
import DotMatrixNumber from './DotMatrixNumber.vue'
import { setAboutLensPointer, deactivateAboutLens, setSealPosition } from '../composables/useLens'

const statementWrapRef = ref(null)
const sealWrapRef = ref(null)

const localX = ref(0)
const localY = ref(0)
const localR = ref(0)

let targetLocalX = 0
let targetLocalY = 0
let targetR = 0
let isHovering = false
let animFrameId = null

function updateSealPosition() {
  if (sealWrapRef.value) {
    const rect = sealWrapRef.value.getBoundingClientRect()
    setSealPosition(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5)
  }
}

function updateLocalCoordinates(e) {
  if (statementWrapRef.value) {
    const rect = statementWrapRef.value.getBoundingClientRect()
    targetLocalX = e.clientX - rect.left
    targetLocalY = e.clientY - rect.top
  }
}

function onPointerEnter(e) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  isHovering = true
  targetR = window.innerWidth < 900 ? 95 : 125

  updateLocalCoordinates(e)
  localX.value = targetLocalX
  localY.value = targetLocalY

  setAboutLensPointer(e.clientX, e.clientY, true)
}

function onPointerMove(e) {
  if (!isHovering) return

  updateLocalCoordinates(e)
  setAboutLensPointer(e.clientX, e.clientY, true)
}

function onTouchStart(e) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const touch = e.touches && e.touches[0]
  if (!touch) return
  isHovering = true
  targetR = window.innerWidth < 900 ? 95 : 125
  updateLocalCoordinates(touch)
  localX.value = targetLocalX
  localY.value = targetLocalY
  setAboutLensPointer(touch.clientX, touch.clientY, true)
}

function onTouchMove(e) {
  if (!isHovering) return
  const touch = e.touches && e.touches[0]
  if (!touch) return
  updateLocalCoordinates(touch)
  setAboutLensPointer(touch.clientX, touch.clientY, true)
}

function onPointerLeave() {
  isHovering = false
  targetR = 0
  deactivateAboutLens()
}

onMounted(() => {
  updateSealPosition()
  window.addEventListener('resize', updateSealPosition)
  window.addEventListener('scroll', updateSealPosition, { passive: true })

  function loop() {
    updateSealPosition()

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      localX.value += (targetLocalX - localX.value) * 0.16
      localY.value += (targetLocalY - localY.value) * 0.10
      localR.value += (targetR - localR.value) * 0.10

      if (statementWrapRef.value) {
        statementWrapRef.value.style.setProperty('--lens-x', `${localX.value.toFixed(1)}px`)
        statementWrapRef.value.style.setProperty('--lens-y', `${localY.value.toFixed(1)}px`)
        statementWrapRef.value.style.setProperty('--lens-r', `${localR.value.toFixed(1)}px`)
      }
    }

    animFrameId = requestAnimationFrame(loop)
  }

  animFrameId = requestAnimationFrame(loop)
})

onUnmounted(() => {
  if (animFrameId) cancelAnimationFrame(animFrameId)
  window.removeEventListener('resize', updateSealPosition)
  window.removeEventListener('scroll', updateSealPosition)
  deactivateAboutLens()
})
</script>

<template>
  <section class="section-about" id="about" aria-label="About Sreejith V.S">
    <!-- Top Metadata Row (Seamlessly inherits --page-fg) -->
    <div class="about-top-row" v-reveal="50">
      <div class="meta-left-group">
        <span class="meta-index">(01)</span>
        <h2 class="meta-title">ABOUT</h2>
      </div>
      <div class="meta-right-group">
        <span>Kerala, India · Serving India &amp; GCC</span>
      </div>
    </div>

    <!-- Two-Column Editorial Row -->
    <div class="about-editorial-row">
      <!-- Left Column: Dual-Layer Statement with Circular Hover Lens -->
      <div
        ref="statementWrapRef"
        class="statement-wrap"
        @mouseenter="onPointerEnter"
        @mousemove="onPointerMove"
        @mouseleave="onPointerLeave"
        @touchstart.passive="onTouchStart"
        @touchmove.passive="onTouchMove"
        @touchend="onPointerLeave"
        @touchcancel="onPointerLeave"
      >
        <!-- Base Layer (Always in document flow) -->
        <p class="statement-text statement-base" v-reveal="150">
          Turning business challenges into <strong>scalable IT solutions: IT strategy roadmaps, Agile &amp; Scrum leadership, and process automation</strong> that unlock efficiency. I bridge the business-to-tech gap for founders across India, UAE, and Saudi Arabia.
        </p>

        <!-- Overlay Lens Layer (Opaque --page-bg background with circular clip) -->
        <div class="statement-lens" aria-hidden="true">
          <p class="statement-text statement-alternate">
            Behind every engagement is a clear principle: <strong>align technology with real business goals, guide non-tech founders clearly, and ship reliable web, mobile, and SaaS platforms.</strong> Focused on measurable impact, not just reports.
          </p>
        </div>
      </div>

      <!-- Right Column: Rotating Seal aligned with TOP of statement -->
      <div ref="sealWrapRef" class="seal-column" v-reveal="250">
        <RotatingSeal :size="192" />
      </div>
    </div>

    <!-- Horizontal Divider & 4-Column Halftone Dotted Matrix Stats Row -->
    <div class="about-stats-row" v-reveal="250">
      <!-- Stat 1: 13+ years -->
      <div class="stat-card">
        <div class="stat-metric-row">
          <DotMatrixNumber text="13+" :font-size="56" :grid-step="4.0" :dot-radius="1.45" />
          <span class="stat-unit">years</span>
        </div>
        <p class="stat-description">leading Gravity since June 2013</p>
      </div>

      <!-- Stat 2: 19 certs -->
      <div class="stat-card">
        <div class="stat-metric-row">
          <DotMatrixNumber text="19" :font-size="56" :grid-step="4.0" :dot-radius="1.45" />
          <span class="stat-unit">certs</span>
        </div>
        <p class="stat-description">including CSPO &amp; Advanced Scrum</p>
      </div>

      <!-- Stat 3: 80K+ -->
      <div class="stat-card">
        <div class="stat-metric-row">
          <DotMatrixNumber text="80K+" :font-size="56" :grid-step="4.0" :dot-radius="1.45" />
        </div>
        <p class="stat-description">cyber attacks blocked for KCSS 2026</p>
      </div>

      <!-- Stat 4: 2 regions -->
      <div class="stat-card">
        <div class="stat-metric-row">
          <DotMatrixNumber text="2" :font-size="56" :grid-step="4.0" :dot-radius="1.45" />
          <span class="stat-unit">regions</span>
        </div>
        <p class="stat-description">India &amp; GCC (UAE, Saudi)</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.section-about {
  min-height: 100vh;
  position: relative;
  z-index: 10;
  background: transparent;
  color: var(--page-fg);
  padding: clamp(36px, 5vh, 56px) clamp(24px, 4.5vw, 64px) clamp(48px, 8vh, 80px);
  display: flex;
  flex-direction: column;
}

/* TOP METADATA ROW */
.about-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: clamp(48px, 7vh, 80px);
  width: 100%;
  color: var(--page-fg);
}

.meta-left-group {
  display: flex;
  align-items: center;
  gap: clamp(32px, 8vw, 120px);
}

.meta-index {
  font-size: 11px;
  color: var(--page-fg-muted);
  font-variant-numeric: tabular-nums;
  font-family: var(--font-mono);
}

.meta-title {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--page-fg);
  margin: 0;
}

.meta-right-group {
  font-size: 12.5px;
  color: var(--page-fg-muted);
  letter-spacing: -0.01em;
}

/* TWO-COLUMN EDITORIAL ROW */
.about-editorial-row {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) auto;
  align-items: start;
  gap: clamp(40px, 7vw, 110px);
  width: 100%;
}

/* LEFT COLUMN: DUAL-LAYER STATEMENT */
.statement-wrap {
  position: relative;
  max-width: 780px;
  padding: 6px;
  user-select: none;
  cursor: default;
}

.statement-text {
  font-size: clamp(1.75rem, 2.95vw, 2.95rem);
  line-height: 1.15;
  letter-spacing: -0.025em;
  font-weight: 400;
  color: var(--page-fg);
  margin: 0;
}

.statement-text strong {
  font-weight: 600;
}

.statement-base {
  position: relative;
  z-index: 1;
}

/* OVERLAY LENS LAYER */
.statement-lens {
  position: absolute;
  inset: 0;
  padding: 6px;
  background-color: var(--page-bg);
  color: var(--page-fg);
  z-index: 2;
  pointer-events: none;
  clip-path: circle(var(--lens-r, 0px) at var(--lens-x, 50%) var(--lens-y, 50%));
  will-change: clip-path;
}

.statement-alternate {
  position: relative;
}

/* RIGHT COLUMN: SEAL */
.seal-column {
  margin-top: -8px; /* Aligns top edge of 192px seal with the first line of the statement */
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
}

/* STATS ROW (4-Column Boxed Editorial Grid matching reference) */
.about-stats-row {
  margin-top: clamp(48px, 6vh, 64px);
  border-top: 1px solid var(--page-border, rgba(10, 10, 10, 0.12));
  border-bottom: 1px solid var(--page-border, rgba(10, 10, 10, 0.12));
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  width: 100%;
  margin-bottom: clamp(140px, 18vh, 220px);
}

.stat-card {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  padding: clamp(28px, 3.8vh, 38px) clamp(20px, 2.2vw, 36px);
  position: relative;
  transition: transform 0.25s ease;
}

/* Vertical divider lines between columns */
.stat-card + .stat-card {
  border-left: 1px solid var(--page-border, rgba(10, 10, 10, 0.12));
}

.stat-metric-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-height: 52px;
  color: var(--page-fg);
}

.stat-unit {
  font-family: var(--font-sans);
  font-size: 21px;
  font-weight: 350;
  color: var(--page-fg);
  letter-spacing: -0.015em;
  line-height: 1;
}

.stat-description {
  font-family: var(--font-sans);
  font-size: 13px;
  line-height: 1.45;
  color: var(--page-fg-muted);
  margin-top: 18px;
  font-weight: 400;
  letter-spacing: -0.01em;
}

/* RESPONSIVE LAYOUT */
@media (max-width: 900px) {
  .about-editorial-row {
    grid-template-columns: 1fr;
    gap: 48px;
  }

  .seal-column {
    margin-top: 0;
  }

  .about-stats-row {
    grid-template-columns: repeat(2, 1fr);
    margin-bottom: 80px;
  }

  .stat-card:nth-child(2) {
    border-left: 1px solid var(--page-border, rgba(10, 10, 10, 0.12));
  }

  .stat-card:nth-child(3) {
    border-left: none;
    border-top: 1px solid var(--page-border, rgba(10, 10, 10, 0.12));
  }

  .stat-card:nth-child(4) {
    border-left: 1px solid var(--page-border, rgba(10, 10, 10, 0.12));
    border-top: 1px solid var(--page-border, rgba(10, 10, 10, 0.12));
  }
}

@media (max-width: 540px) {
  .section-about {
    padding: 32px 20px 48px;
  }

  .about-top-row {
    margin-bottom: 32px;
  }

  .statement-text {
    font-size: clamp(1.4rem, 5.6vw, 1.95rem);
  }

  .seal-column {
    justify-content: center;
  }

  .about-stats-row {
    grid-template-columns: 1fr;
    margin-bottom: 60px;
  }

  .stat-card + .stat-card {
    border-left: none;
    border-top: 1px solid var(--page-border, rgba(10, 10, 10, 0.12));
  }
}

@media (prefers-reduced-motion: reduce) {
  .statement-lens {
    display: none !important;
  }
}
</style>
