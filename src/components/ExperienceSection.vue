<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { CONTENT } from '../data/content'
import { setExperienceLensPointer, deactivateExperienceLens } from '../composables/useLens'
import VelocityMarquee from './VelocityMarquee.vue'

const activeHistoryIdx = ref(0)
const scrollDir = ref('down')
const nodeRefs = ref([])
const stageRef = ref(null)
let scrollAnimFrameId = null

watch(activeHistoryIdx, (next, prev) => {
  scrollDir.value = next >= prev ? 'down' : 'up'
})

const currentHistory = computed(() => {
  const list = CONTENT.experience.history || []
  return list[activeHistoryIdx.value] || list[0] || {}
})

const yearDigits = computed(() => {
  const val = String(currentHistory.value?.year || '01').padStart(2, '0')
  return val.split('')
})

function setNodeRef(el, idx) {
  if (el) {
    nodeRefs.value[idx] = el
  }
}

function updateTimelineScroll() {
  const lastIdx = nodeRefs.value.length - 1
  if (lastIdx >= 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 32) {
    activeHistoryIdx.value = lastIdx
    return
  }

  const triggerY = window.innerHeight * 0.45
  let closestIdx = 0
  let minDistance = Infinity

  nodeRefs.value.forEach((el, idx) => {
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nodeCenter = rect.top + rect.height * 0.35
    const dist = Math.abs(nodeCenter - triggerY)
    if (dist < minDistance) {
      minDistance = dist
      closestIdx = idx
    }
  })

  activeHistoryIdx.value = closestIdx
}

function handleScrollThrottled() {
  if (scrollAnimFrameId) return
  scrollAnimFrameId = requestAnimationFrame(() => {
    updateTimelineScroll()
    scrollAnimFrameId = null
  })
}

function scrollToNode(idx) {
  const el = nodeRefs.value[idx]
  if (!el) return
  const rect = el.getBoundingClientRect()
  const targetY = window.scrollY + rect.top - window.innerHeight * 0.36
  if (typeof window !== 'undefined' && window.__lenis) {
    window.__lenis.scrollTo(targetY, { duration: 0.9 })
  } else {
    window.scrollTo({ top: targetY, behavior: 'smooth' })
  }
}

function scrollToContact() {
  const target = document.querySelector('#contact')
  if (!target) return
  if (typeof window !== 'undefined' && window.__lenis) {
    window.__lenis.scrollTo(target, { duration: 1.1 })
  } else {
    target.scrollIntoView({ behavior: 'smooth' })
  }
}

function onPointerEnter(e) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const rect = stageRef.value ? stageRef.value.getBoundingClientRect() : null
  setExperienceLensPointer(e.clientX, e.clientY, true, rect)
}

function onPointerMove(e) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const rect = stageRef.value ? stageRef.value.getBoundingClientRect() : null
  setExperienceLensPointer(e.clientX, e.clientY, true, rect)
}

function onTouchMove(e) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const touch = e.touches && e.touches[0]
  if (!touch) return
  const rect = stageRef.value ? stageRef.value.getBoundingClientRect() : null
  setExperienceLensPointer(touch.clientX, touch.clientY, true, rect)
}

function onPointerLeave() {
  deactivateExperienceLens()
}

onMounted(() => {
  updateTimelineScroll()
  window.addEventListener('scroll', handleScrollThrottled, { passive: true })
  window.addEventListener('resize', handleScrollThrottled)
})

onUnmounted(() => {
  if (scrollAnimFrameId) cancelAnimationFrame(scrollAnimFrameId)
  window.removeEventListener('scroll', handleScrollThrottled)
  window.removeEventListener('resize', handleScrollThrottled)
})
</script>

<template>
  <section id="experience" class="exp-section" aria-label="Experience and History">
    <!-- 1. Hero Statement Stage (100vh Full Viewport) -->
    <div
      ref="stageRef"
      class="exp-hero-stage"
      @mouseenter="onPointerEnter"
      @mousemove="onPointerMove"
      @mouseleave="onPointerLeave"
      @touchstart.passive="onTouchMove"
      @touchmove.passive="onTouchMove"
      @touchend="onPointerLeave"
      @touchcancel="onPointerLeave"
    >
      <!-- Top Metadata Bar -->
      <div class="exp-meta-bar">
        <div class="meta-left">
          <span class="meta-index">{{ CONTENT.experience.index }}</span>
          <span class="meta-label">{{ CONTENT.experience.label }}</span>
        </div>
        <div class="meta-right">
          <span class="meta-since">{{ CONTENT.experience.since }}</span>
        </div>
      </div>

      <!-- 4-Layer Statement Stack -->
      <div class="exp-statement-wrap">
        <!-- Layer 1 (z-index: 1): Base Statement -->
        <div class="exp-layer exp-layer-base">
          <p class="exp-base" v-html="CONTENT.experience.baseStatement"></p>
        </div>

        <!-- Layer 2 (z-index: 2): Opaque #0a0a0a Cutout Mask -->
        <div class="exp-mask-bg" aria-hidden="true"></div>

        <!-- Layer 4 (z-index: 4): Clipped Alternate Statement -->
        <div class="exp-layer exp-layer-lens" aria-hidden="true">
          <p class="exp-lens-text" v-html="CONTENT.experience.lensStatement"></p>
        </div>
      </div>

      <!-- Bottom Row with LinkedIn CTA -->
      <div class="exp-bottom-row">
        <a
          :href="CONTENT.experience.ctaUrl"
          target="_blank"
          rel="noopener noreferrer"
          v-fill
          class="exp-cta-link"
        >
          <span>{{ CONTENT.experience.ctaLabel }}</span>
        </a>
      </div>
    </div>

    <!-- 2. Sticky Rolling Year + History Timeline Stage -->
    <div id="history-section" class="exp-history-stage history-section">
      <div class="history-grid">
        <!-- Left Column: Sticky Rolling Year Display -->
        <div class="history-sticky-col">
          <div class="sticky-year-wrap">
            <div class="year-odometer" :aria-label="yearDigits.join('')">
              <span
                v-for="(digit, colIdx) in yearDigits"
                :key="colIdx"
                class="digit-slot"
                aria-hidden="true"
              >
                <Transition :name="scrollDir === 'down' ? 'odometer-next' : 'odometer-prev'">
                  <span :key="digit" class="digit-char">{{ digit }}</span>
                </Transition>
              </span>
            </div>

            <div class="tenure-badge-row">
              <span class="tenure-text">{{ currentHistory.tenure }}</span>
              <span v-if="currentHistory.current" class="now-badge">NOW</span>
            </div>
          </div>
        </div>

        <!-- Right Column: Vertical Timeline Track & Nodes -->
        <div class="history-timeline-col">
          <div class="timeline-header">
            <span class="timeline-eyebrow">{{ CONTENT.experience.timelineLabel || 'CORE PRACTICE' }}</span>
          </div>

          <div class="timeline-track-wrap">
            <div class="timeline-nodes">
              <article
                v-for="(item, idx) in CONTENT.experience.history"
                :key="item.year"
                :ref="el => setNodeRef(el, idx)"
                class="timeline-node"
                :class="{ 'is-active': activeHistoryIdx === idx }"
                @click="scrollToNode(idx)"
              >
                <!-- Node 8px circular dot indicator positioned on the left track border -->
                <div class="node-indicator">
                  <div class="node-dot"></div>
                </div>

                <div class="node-body">
                  <div class="node-year-label">{{ item.year }}</div>
                  <h3 class="node-role">{{ item.role }}</h3>
                  <p class="node-org">{{ item.org }}</p>
                </div>
              </article>
            </div>
          </div>

          <div class="practice-cta-wrap">
            <a href="#contact" class="practice-contact-btn" @click.prevent="scrollToContact">
              <span>Contact me</span>
              <span class="btn-arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- 4. Bottom Velocity Marquee with Skew -->
    <VelocityMarquee :items="CONTENT.experience.marqueeItems" />
  </section>
</template>

<style scoped>
.exp-section {
  position: relative;
  background-color: #0a0a0a;
  color: #f2efe8;
  width: 100%;
  overflow-x: clip;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

/* 1. Hero Statement Stage (100vh Full Viewport) */
.exp-hero-stage {
  min-height: 100vh;
  height: 100vh;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: clamp(32px, 4.5vh, 48px) clamp(32px, 4.5vw, 64px) clamp(36px, 5vh, 56px);
  box-sizing: border-box;
  overflow: hidden;
  cursor: crosshair;
}

/* Top Metadata Bar */
.exp-meta-bar {
  position: relative;
  z-index: 5;
  pointer-events: auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  font-family: var(--font-mono);
  font-size: 13px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(242, 239, 232, 0.55);
}

.meta-left {
  display: flex;
  align-items: center;
  gap: 36px;
}

.meta-index {
  color: var(--accent, #d4a373);
  font-weight: 600;
}

.meta-label {
  font-weight: 500;
  letter-spacing: 0.16em;
}

.meta-since {
  font-size: 12px;
  letter-spacing: 0.08em;
  opacity: 0.75;
}

/* 4-Layer Statement Stack */
.exp-statement-wrap {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.exp-layer {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: clamp(32px, 4.5vh, 48px) clamp(32px, 4.5vw, 64px) clamp(36px, 5vh, 56px);
  box-sizing: border-box;
}

/* Layer 1 (z-index: 1): Base Statement */
.exp-layer-base {
  z-index: 1;
}

.exp-base {
  position: relative;
  z-index: 1;
  color: #f2efe8;
  width: 100%;
  max-width: min(1220px, 66vw);
  margin: 0;
  font-family: var(--font-sans);
  font-size: clamp(1.9rem, 3.35vw, 3.3rem);
  line-height: 1.13;
  letter-spacing: -0.025em;
  font-weight: 400;
}

.exp-base :deep(strong) {
  font-weight: 600;
  color: #ffffff;
}

/* Layer 2 (z-index: 2): Opaque #0a0a0a Cutout Mask */
.exp-mask-bg {
  position: absolute;
  inset: 0;
  background-color: #0a0a0a;
  z-index: 2;
  pointer-events: none;
  clip-path: circle(var(--lens-r, 0px) at var(--lens-x, 50%) var(--lens-y, 50%));
}

/* Layer 4 (z-index: 4): Clipped Alternate Statement */
.exp-layer-lens {
  z-index: 4;
  clip-path: circle(var(--lens-r, 0px) at var(--lens-x, 50%) var(--lens-y, 50%));
}

.exp-lens-text {
  position: relative;
  z-index: 4;
  background: transparent;
  color: #ffffff;
  pointer-events: none;
  width: 100%;
  max-width: min(1220px, 66vw);
  margin: 0;
  font-family: var(--font-sans);
  font-size: clamp(1.9rem, 3.35vw, 3.3rem);
  line-height: 1.13;
  letter-spacing: -0.025em;
  font-weight: 400;
}

.exp-lens-text :deep(strong) {
  font-weight: 600;
  color: #ffffff;
}

/* Bottom Row with LinkedIn CTA */
.exp-bottom-row {
  position: relative;
  z-index: 5;
  pointer-events: auto;
  display: flex;
  align-items: center;
  width: 100%;
}

.exp-cta-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 500;
  letter-spacing: 0.01em;
  color: #f2efe8;
  text-decoration: none;
  padding: 13px 26px;
  border-radius: 999px;
  border: 1px solid rgba(242, 239, 232, 0.24);
  background: rgba(255, 255, 255, 0.03);
  --fill-bg: #f2efe8;
  --fill-fg: #0a0a0a;
  transition: border-color 0.25s ease, transform 0.25s ease, color 0.25s ease;
}

.exp-cta-link:hover {
  border-color: #f2efe8;
  transform: translateY(-2px);
}

/* 3. History Timeline Stage */
.exp-history-stage {
  position: relative;
  background: #0a0a0a;
  padding: clamp(96px, 14vh, 160px) clamp(24px, 4.5vw, 64px) clamp(140px, 24vh, 240px);
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.history-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: clamp(32px, 5vw, 80px);
  align-items: stretch;
  position: relative;
}

/* Left Sticky Column */
.history-sticky-col {
  position: relative;
  align-self: stretch;
}

.sticky-year-wrap {
  position: sticky;
  top: 22vh;
  display: flex;
  flex-direction: column;
}

.year-odometer {
  display: inline-flex;
  align-items: center;
  font-family: inherit;
  font-size: clamp(7.5rem, 16.5vw, 15rem);
  font-weight: 700;
  line-height: 0.92;
  letter-spacing: -0.045em;
  font-variant-numeric: tabular-nums;
  color: #f2efe8;
}

.digit-slot {
  position: relative;
  display: inline-block;
  width: 0.6em;
  height: 0.98em;
  overflow: hidden;
  vertical-align: top;
}

.digit-char {
  display: block;
  width: 100%;
  text-align: center;
  will-change: transform, opacity;
}

/* Scrolling down (e.g., 2012 -> 2016): old digit exits upward, new digit enters from bottom */
.odometer-next-enter-active,
.odometer-next-leave-active,
.odometer-prev-enter-active,
.odometer-prev-leave-active {
  transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease;
}

.odometer-next-leave-active,
.odometer-prev-leave-active {
  position: absolute;
  inset: 0;
}

.odometer-next-enter-from {
  transform: translateY(105%);
  opacity: 0;
}
.odometer-next-leave-to {
  transform: translateY(-105%);
  opacity: 0;
}

/* Scrolling up (e.g., 2016 -> 2012): old digit exits downward, new digit enters from top */
.odometer-prev-enter-from {
  transform: translateY(-105%);
  opacity: 0;
}
.odometer-prev-leave-to {
  transform: translateY(105%);
  opacity: 0;
}

.tenure-badge-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 22px;
}

.tenure-text {
  font-family: inherit;
  font-size: clamp(1.1rem, 1.5vw, 1.35rem);
  font-weight: 400;
  text-transform: none;
  letter-spacing: -0.01em;
  color: rgba(242, 239, 232, 0.55);
}

.now-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(212, 163, 115, 0.16);
  color: var(--accent, #d4a373);
  border: 1px solid rgba(212, 163, 115, 0.45);
  font-size: 11px;
  font-weight: 700;
  font-family: inherit;
  letter-spacing: 0.08em;
}

/* Right Timeline Column */
.history-timeline-col {
  position: relative;
}

.timeline-header {
  margin-bottom: 44px;
}

.timeline-eyebrow {
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(242, 239, 232, 0.52);
}

.timeline-track-wrap {
  position: relative;
  border-left: 1px solid rgba(242, 239, 232, 0.16);
  padding-left: clamp(24px, 3vw, 36px);
  padding-bottom: 48px;
}

.practice-cta-wrap {
  margin-top: clamp(40px, 6vh, 64px);
  padding-left: clamp(24px, 3vw, 36px);
}

.practice-contact-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 15px 30px;
  border-radius: 999px;
  background: #d4a373;
  color: #0a0a0a;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
  text-decoration: none;
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.25s ease;
}

.practice-contact-btn:hover {
  background: #f2efe8;
  transform: translateY(-2px);
}

.practice-contact-btn .btn-arrow {
  transition: transform 0.25s ease;
}

.practice-contact-btn:hover .btn-arrow {
  transform: translateX(4px);
}

.timeline-nodes {
  display: flex;
  flex-direction: column;
  gap: clamp(64px, 10vh, 110px);
}

.timeline-node {
  position: relative;
  cursor: pointer;
  opacity: 0.34;
  transition: opacity 0.35s ease;
}

.timeline-node:hover {
  opacity: 0.75;
}

.timeline-node.is-active {
  opacity: 1;
}

.node-indicator {
  position: absolute;
  left: calc(-1 * clamp(24px, 3vw, 36px) - 4.5px);
  top: 4px;
  width: 8px;
  height: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.node-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #0a0a0a;
  border: 1.5px solid rgba(242, 239, 232, 0.32);
  box-sizing: border-box;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.timeline-node.is-active .node-dot {
  background: #f2efe8;
  border-color: #f2efe8;
  box-shadow: 0 0 10px rgba(242, 239, 232, 0.65);
}

.node-body {
  display: flex;
  flex-direction: column;
}

.node-year-label {
  font-family: inherit;
  font-size: 13px;
  font-weight: 400;
  color: rgba(242, 239, 232, 0.48);
  margin-bottom: 8px;
}

.node-role {
  font-family: inherit;
  font-size: clamp(1.35rem, 2.05vw, 1.85rem);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: #f2efe8;
  margin: 0 0 8px 0;
}

.node-org {
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 400;
  line-height: 1.5;
  color: rgba(242, 239, 232, 0.52);
  margin: 0;
}

@media (max-width: 900px) {
  .exp-hero-stage {
    height: auto;
    min-height: 100svh;
    padding: 32px 20px 96px;
    gap: 28px;
  }

  .exp-layer {
    padding: 0;
  }

  .exp-base,
  .exp-lens-text {
    max-width: 100%;
    font-size: clamp(1.5rem, 6vw, 2.2rem);
    line-height: 1.18;
  }

  .exp-history-stage {
    padding: 64px 20px 100px;
  }

  .history-grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .history-sticky-col {
    position: sticky;
    top: 0;
    z-index: 20;
    background: #0a0a0a;
    padding: 16px 0 14px;
    border-bottom: 1px solid rgba(242, 239, 232, 0.08);
  }

  .sticky-year-wrap {
    position: relative;
    top: 0;
  }

  .year-odometer {
    font-size: clamp(3.4rem, 15vw, 5rem);
  }

  .tenure-badge-row {
    margin-top: 8px;
  }

  .timeline-nodes {
    gap: 48px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .timeline-node,
  .node-dot,
  .odometer-next-enter-active,
  .odometer-next-leave-active,
  .odometer-prev-enter-active,
  .odometer-prev-leave-active {
    transition: none !important;
  }
}
</style>
