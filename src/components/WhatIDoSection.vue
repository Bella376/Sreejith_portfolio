<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { CONTENT } from '../data/content'
import { setWhatIDoPosition, setWhatIDoLens, deactivateWhatIDoLens, setWhatIDoIndex } from '../composables/useLens'
import { useLenis } from '../composables/useLenis'

const trackRef = ref(null)
const visualWrapRef = ref(null)
const tabsGridRef = ref(null)
const tabRefs = ref([])
const activeIndex = ref(0)
const stepProgress = ref(0)
let animFrameId = null

const { getLenis } = useLenis()
const items = CONTENT.whatIDo.items

function updateVisualPosition() {
  if (visualWrapRef.value) {
    const rect = visualWrapRef.value.getBoundingClientRect()
    setWhatIDoPosition(
      rect.left + rect.width * 0.5,
      rect.top + rect.height * 0.5,
      rect.width,
      rect.height
    )
  }
}

function handleScroll() {
  updateVisualPosition()

  const track = trackRef.value
  if (!track) return
  const rect = track.getBoundingClientRect()
  const totalScrollable = rect.height - window.innerHeight
  if (totalScrollable <= 0) return

  // 0 when section top hits viewport top; 1 when section bottom hits viewport bottom
  const progress = Math.min(1, Math.max(0, -rect.top / totalScrollable))
  const count = items.length
  const scaled = progress * count
  const nextIndex = Math.min(count - 1, Math.floor(scaled))
  const withinStep = progress >= 1 ? 1 : scaled - nextIndex

  activeIndex.value = nextIndex
  stepProgress.value = withinStep
}

watch(activeIndex, (idx) => {
  setWhatIDoIndex(idx)
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    const activeEl = tabRefs.value[idx]
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    }
  }
})

function goToStep(idx) {
  const track = trackRef.value
  if (!track) return
  const trackTop = window.scrollY + track.getBoundingClientRect().top
  const totalScrollable = track.offsetHeight - window.innerHeight
  const targetY = trackTop + ((idx + 0.12) / items.length) * totalScrollable
  const lenis = (typeof window !== 'undefined' && window.__lenis) ? window.__lenis : getLenis()
  if (lenis && typeof lenis.scrollTo === 'function') {
    lenis.scrollTo(targetY, { duration: 0.9 })
  } else {
    window.scrollTo({ top: targetY, behavior: 'smooth' })
  }
}

function onPointerEnter(e) {
  if (!window.matchMedia('(hover: hover)').matches) return
  setWhatIDoLens(e.clientX, e.clientY, true)
}

function onPointerMove(e) {
  setWhatIDoLens(e.clientX, e.clientY, true)
}

function onPointerLeave() {
  deactivateWhatIDoLens()
}

onMounted(() => {
  handleScroll()
  window.addEventListener('resize', handleScroll)
  window.addEventListener('scroll', handleScroll, { passive: true })

  function loop() {
    handleScroll()
    animFrameId = requestAnimationFrame(loop)
  }
  animFrameId = requestAnimationFrame(loop)
})

onUnmounted(() => {
  if (animFrameId) cancelAnimationFrame(animFrameId)
  window.removeEventListener('resize', handleScroll)
  window.removeEventListener('scroll', handleScroll)
  deactivateWhatIDoLens()
})
</script>

<template>
  <section ref="trackRef" class="what-track" id="what-i-do" aria-label="What I Do">
    <div class="what-stage">
      <!-- Top Metadata Row -->
      <div class="what-top-row">
        <div class="meta-left-group">
          <span class="meta-index">{{ CONTENT.whatIDo.index }}</span>
          <h2 class="meta-title">{{ CONTENT.whatIDo.label }}</h2>
        </div>
        <div class="meta-right-group">
          <span>{{ CONTENT.whatIDo.rightNote }}</span>
        </div>
      </div>

      <!-- Two-Column Editorial Row -->
      <div class="what-editorial-row">
        <!-- Left Column: Copy -->
        <div class="content-column">
          <!-- Animated Service Eyebrow, Title & Description -->
          <div class="service-content-wrapper">
            <Transition name="step-fade" mode="out-in">
              <div :key="activeIndex" class="service-text-block">
                <p class="lead-in-text">
                  {{ items[activeIndex].eyebrow }}
                </p>
                <h3 class="service-title">
                  {{ items[activeIndex].title }}
                </h3>
                <ul class="service-bullets">
                  <li
                    v-for="(bullet, bIdx) in items[activeIndex].bullets"
                    :key="bIdx"
                    class="service-bullet-item"
                  >
                    <span class="bullet-dot" aria-hidden="true"></span>
                    <span>{{ bullet }}</span>
                  </li>
                </ul>
              </div>
            </Transition>
          </div>
        </div>

        <!-- Right Column: 3D Particle Visual Container -->
        <div class="visual-column">
          <div
            ref="visualWrapRef"
            class="what-visual-wrap"
            @mouseenter="onPointerEnter"
            @mousemove="onPointerMove"
            @mouseleave="onPointerLeave"
          >
            <!-- Faint structural backdrop frame framing the 3D particles -->
            <div class="visual-frame-ghost" aria-hidden="true"></div>
          </div>
        </div>
      </div>

      <!-- Full-Width 2x5 Bottom Tabs Navigation (Cleanly above floating dock) -->
      <div class="services-tabs-wrap">
        <div ref="tabsGridRef" class="what-tabs-grid">
          <button
            v-for="(item, idx) in items"
            :key="item.num"
            :ref="(el) => { if (el) tabRefs[idx] = el }"
            class="tab-btn"
            :class="{ 'is-active': activeIndex === idx }"
            @click="goToStep(idx)"
          >
            <!-- 2px Top Track with Dynamic Fill Bar -->
            <div class="tab-progress-track">
              <div
                class="tab-progress-fill"
                :style="{
                  width: idx < activeIndex ? '100%' : (idx === activeIndex ? (stepProgress * 100) + '%' : '0%')
                }"
              ></div>
            </div>
            <div class="tab-label-row">
              <span class="tab-num">{{ item.num }}</span>
              <span class="tab-name">{{ item.tabTitle }}</span>
            </div>
          </button>
        </div>

        <!-- Skip to Next Section Link -->
        <div class="skip-link-wrap">
          <a href="#contact" class="skip-link" @click.prevent="goToStep(items.length)">
            <span>Skip to the next section</span>
            <span class="skip-arrow">↘</span>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* 1. TALL OUTER SCROLL TRACK */
.what-track {
  position: relative;
  height: calc(78vh * 10);
  background: #f2efe8;
  color: #0a0a0a;
}

/* 2. INNER STICKY VIEWPORT STAGE */
.what-stage {
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100svh;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: clamp(28px, 4vh, 44px) clamp(24px, 4.5vw, 64px) 96px; /* 96px bottom padding lifts 2x5 tabs above floating dock */
  box-sizing: border-box;
  overflow: hidden;
  z-index: 10;
}

/* TOP METADATA ROW */
.what-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: clamp(16px, 3vh, 36px);
  width: 100%;
  color: #0a0a0a;
}

.meta-left-group {
  display: flex;
  align-items: center;
  gap: clamp(32px, 8vw, 120px);
}

.meta-index {
  font-size: 11px;
  color: rgba(10, 10, 10, 0.45);
  font-variant-numeric: tabular-nums;
  font-family: var(--font-mono);
}

.meta-title {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #0a0a0a;
  margin: 0;
}

.meta-right-group {
  font-size: 12.5px;
  color: rgba(10, 10, 10, 0.45);
  letter-spacing: -0.01em;
}

/* TWO-COLUMN EDITORIAL ROW */
.what-editorial-row {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.15fr);
  align-items: center;
  gap: clamp(40px, 6vw, 96px);
  width: 100%;
  margin-bottom: clamp(20px, 3vh, 48px);
  flex: 1;
}

.content-column {
  display: flex;
  flex-direction: column;
  max-width: 580px;
}

.service-content-wrapper {
  min-height: 220px;
  position: relative;
}

.service-text-block {
  display: flex;
  flex-direction: column;
}

.lead-in-text {
  font-family: var(--font-sans);
  font-size: clamp(12.5px, 1vw, 14.5px);
  line-height: 1.45;
  color: rgba(10, 10, 10, 0.62);
  max-width: 52ch;
  margin: 0;
  letter-spacing: -0.01em;
}

.service-title {
  font-family: var(--font-sans);
  font-size: clamp(1.75rem, 2.9vw, 2.75rem);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.03em;
  color: #0a0a0a;
  margin: 10px 0 16px;
}

.service-bullets {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 560px;
}

.service-bullet-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-family: var(--font-sans);
  font-size: clamp(13px, 1vw, 14.5px);
  line-height: 1.42;
  color: rgba(10, 10, 10, 0.80);
}

.bullet-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #d4a373;
  flex-shrink: 0;
  margin-top: 0.52em;
}

/* 3. STEP CONTENT TRANSITION */
.step-fade-enter-active,
.step-fade-leave-active {
  transition: opacity 280ms cubic-bezier(0.16, 1, 0.3, 1), transform 280ms cubic-bezier(0.16, 1, 0.3, 1);
}

.step-fade-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.step-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* 4. BOTTOM TAB BAR (ABOVE FLOATING DOCK) */
.services-tabs-wrap {
  width: 100%;
  margin-top: auto;
}

.what-tabs-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  column-gap: clamp(14px, 2vw, 28px);
  row-gap: 14px;
  width: 100%;
  margin-bottom: 16px;
}

.tab-btn {
  background: none;
  border: none;
  padding: 0;
  text-align: left;
  display: flex;
  flex-direction: column;
  min-width: 0;
  cursor: pointer;
  position: relative;
}

/* 2px Track with Inner Fill Bar */
.tab-progress-track {
  width: 100%;
  height: 2px;
  background-color: rgba(10, 10, 10, 0.14);
  margin-bottom: 8px;
  position: relative;
  overflow: hidden;
  border-radius: 1px;
}

.tab-progress-fill {
  height: 100%;
  background-color: #0a0a0a;
  width: 0%;
  transition: width 80ms linear;
}

.tab-label-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
  width: 100%;
}

.tab-num {
  font-family: var(--font-mono);
  font-size: 11px;
  color: rgba(10, 10, 10, 0.42);
  line-height: 1;
  flex-shrink: 0;
  transition: color 0.2s ease;
}

.tab-btn.is-active .tab-num {
  color: #0a0a0a;
}

.tab-name {
  font-family: var(--font-sans);
  font-size: clamp(11.5px, 0.92vw, 13px);
  font-weight: 500;
  color: #0a0a0a;
  opacity: 0.45;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: opacity 0.2s ease, font-weight 0.2s ease;
}

.tab-btn.is-active .tab-name {
  opacity: 1;
  font-weight: 600;
}

.tab-btn:hover .tab-name {
  opacity: 0.75;
}

.skip-link-wrap {
  padding-top: 2px;
}

.skip-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-sans);
  font-size: 12px;
  color: rgba(10, 10, 10, 0.45);
  text-decoration: none;
  transition: color 0.2s ease;
}

.skip-link:hover {
  color: #0a0a0a;
}

.skip-arrow {
  font-size: 11px;
  transition: transform 0.2s ease;
}

.skip-link:hover .skip-arrow {
  transform: translate(2px, 2px);
}

/* RIGHT VISUAL COLUMN */
.visual-column {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  width: 100%;
}

.what-visual-wrap {
  position: relative;
  width: 100%;
  max-width: 580px;
  aspect-ratio: 730 / 510;
  cursor: default;
}

.visual-frame-ghost {
  position: absolute;
  inset: 0;
  border-radius: 12px;
  pointer-events: none;
}

/* RESPONSIVE LAYOUT */
@media (max-width: 1024px) {
  .what-editorial-row {
    grid-template-columns: 1fr;
    gap: 36px;
    margin-bottom: 24px;
  }

  .what-tabs-grid {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 12px 12px;
  }

  .content-column {
    max-width: 100%;
  }

  .visual-column {
    justify-content: center;
  }

  .what-visual-wrap {
    max-width: 480px;
    margin: 0 auto;
  }
}

@media (max-width: 767px) {
  .what-stage {
    padding: 24px 20px 88px;
    height: 100svh;
  }

  .what-top-row {
    margin-bottom: 10px;
  }

  .what-editorial-row {
    gap: 14px;
    margin-bottom: 10px;
  }

  .service-content-wrapper {
    min-height: auto;
  }

  .lead-in-text {
    font-size: 12px;
  }

  .service-title {
    font-size: clamp(1.5rem, 6.2vw, 2.1rem);
    margin: 6px 0 12px;
  }

  .service-bullets {
    gap: 5px;
  }

  .service-bullet-item {
    font-size: 12.5px;
    line-height: 1.35;
  }

  .what-visual-wrap {
    width: 100%;
    max-width: 240px;
    aspect-ratio: 730 / 510;
    margin: 0 auto;
  }

  .what-tabs-grid {
    display: flex;
    overflow-x: auto;
    gap: 16px;
    margin-bottom: 10px;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .what-tabs-grid::-webkit-scrollbar {
    display: none;
  }

  .what-tabs-grid .tab-btn {
    flex: 0 0 auto;
    min-width: 112px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tab-progress-fill {
    transition: none !important;
  }

  .step-fade-enter-active,
  .step-fade-leave-active {
    transition: opacity 100ms ease !important;
    transform: none !important;
  }
}
</style>
