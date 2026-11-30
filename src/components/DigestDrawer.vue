<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  article: {
    type: Object,
    default: null
  },
  total: {
    type: Number,
    default: 4
  }
})

const emit = defineEmits(['close', 'next', 'discuss'])

const panelRef = ref(null)

function lockBackgroundScroll() {
  if (typeof window !== 'undefined') {
    window.__lenis?.stop()
  }
  if (typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden'
  }
}

function unlockBackgroundScroll() {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
  if (typeof window !== 'undefined') {
    window.__lenis?.start()
  }
}

function handleKeydown(e) {
  if (e.key === 'Escape' && props.article) {
    emit('close')
  }
}

watch(
  () => props.article,
  async (nextArticle, prevArticle) => {
    if (nextArticle) {
      if (!prevArticle) {
        lockBackgroundScroll()
      }
      await nextTick()
      if (panelRef.value) {
        panelRef.value.scrollTop = 0
      }
    } else if (prevArticle) {
      unlockBackgroundScroll()
    }
  }
)

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  unlockBackgroundScroll()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer-fade">
      <div
        v-if="article"
        class="digest-drawer-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="'digest-drawer-title-' + article.id"
        @click.self="$emit('close')"
      >
        <aside ref="panelRef" class="digest-drawer-panel" data-lenis-prevent>
          <!-- Sticky Top Bar -->
          <div class="drawer-top-bar">
            <span class="drawer-meta">
              DIGEST · {{ article.num }} / {{ String(total).padStart(2, '0') }} · {{ article.readTime }}
            </span>
            <button
              type="button"
              class="drawer-close-btn"
              aria-label="Close briefing"
              @click="$emit('close')"
            >
              <span>Close ✕</span>
            </button>
          </div>

          <!-- Article Body -->
          <article class="drawer-article">
            <div class="drawer-category">{{ article.category }} · {{ article.edition }}</div>
            <h2 :id="'digest-drawer-title-' + article.id" class="drawer-title">
              {{ article.title }}
            </h2>

            <p class="drawer-lead">{{ article.lead }}</p>

            <p
              v-for="(para, pIdx) in article.bodyParagraphs"
              :key="pIdx"
              class="drawer-body"
            >
              {{ para }}
            </p>

            <h3 v-if="article.subhead" class="drawer-subhead">
              {{ article.subhead }}
            </h3>

            <ol v-if="article.points && article.points.length" class="drawer-points">
              <li
                v-for="(point, idx) in article.points"
                :key="idx"
                class="drawer-point-item"
              >
                <span class="point-num">{{ String(idx + 1).padStart(2, '0') }}</span>
                <div class="point-content">
                  <strong class="point-heading">{{ point.heading }}</strong>
                  <p class="point-text">{{ point.text }}</p>
                </div>
              </li>
            </ol>

            <blockquote v-if="article.closing" class="drawer-closing">
              {{ article.closing }}
            </blockquote>
          </article>

          <!-- Drawer Footer Navigation -->
          <footer class="drawer-footer">
            <button
              type="button"
              class="drawer-next-btn"
              @click="$emit('next')"
            >
              <span>Next briefing →</span>
            </button>

            <button
              type="button"
              class="drawer-discuss-btn"
              @click="$emit('discuss')"
            >
              <span>Discuss this topic →</span>
            </button>
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.digest-drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(10, 10, 10, 0.55);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: flex-end;
}

.digest-drawer-panel {
  position: relative;
  width: min(680px, 100vw);
  height: 100%;
  background: #f2efe8;
  color: #0a0a0a;
  overflow-y: auto;
  padding: clamp(28px, 4vw, 52px);
  padding-top: 0;
  box-sizing: border-box;
  box-shadow: -20px 0 60px rgba(0, 0, 0, 0.22);
  display: flex;
  flex-direction: column;
}

.drawer-top-bar {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: clamp(20px, 3vh, 28px) 0 18px;
  background: #f2efe8;
  border-bottom: 1px solid rgba(10, 10, 10, 0.12);
}

.drawer-meta {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(10, 10, 10, 0.55);
  font-variant-numeric: tabular-nums;
}

.drawer-close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(10, 10, 10, 0.16);
  border-radius: 999px;
  padding: 7px 16px;
  background: transparent;
  color: #0a0a0a;
  font-family: var(--font-sans);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.drawer-close-btn:hover {
  background: #0a0a0a;
  color: #f2efe8;
  border-color: #0a0a0a;
}

.drawer-article {
  padding-top: 28px;
  flex: 1;
}

.drawer-category {
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(10, 10, 10, 0.54);
}

.drawer-title {
  font-family: var(--font-sans);
  font-size: clamp(1.75rem, 2.8vw, 2.4rem);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.03em;
  color: #0a0a0a;
  margin: 16px 0 24px;
}

.drawer-lead {
  font-family: var(--font-sans);
  font-size: 16.5px;
  line-height: 1.65;
  font-weight: 500;
  color: #0a0a0a;
  margin: 0 0 18px;
}

.drawer-body {
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: 1.7;
  color: rgba(10, 10, 10, 0.78);
  margin: 0 0 24px;
}

.drawer-subhead {
  font-family: var(--font-sans);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.015em;
  color: #0a0a0a;
  margin: 28px 0 16px;
}

.drawer-points {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.drawer-point-item {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr);
  gap: 12px;
  align-items: baseline;
}

.point-num {
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 600;
  color: #b58352;
  font-variant-numeric: tabular-nums;
}

.point-heading {
  display: block;
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
  color: #0a0a0a;
  margin-bottom: 4px;
}

.point-text {
  font-family: var(--font-sans);
  font-size: 14.5px;
  line-height: 1.65;
  color: rgba(10, 10, 10, 0.76);
  margin: 0;
}

.drawer-closing {
  border-left: 2px solid #d4a373;
  padding-left: 18px;
  margin: 28px 0 36px;
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: 1.65;
  color: #0a0a0a;
}

.drawer-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-top: 22px;
  border-top: 1px solid rgba(10, 10, 10, 0.12);
}

.drawer-next-btn {
  background: none;
  border: 1px solid rgba(10, 10, 10, 0.16);
  border-radius: 999px;
  padding: 10px 18px;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  color: #0a0a0a;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.drawer-next-btn:hover {
  border-color: #0a0a0a;
  background: rgba(10, 10, 10, 0.05);
}

.drawer-discuss-btn {
  background: #0a0a0a;
  color: #f2efe8;
  border: 1px solid #0a0a0a;
  border-radius: 999px;
  padding: 11px 22px;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.drawer-discuss-btn:hover {
  background: #d4a373;
  color: #0a0a0a;
  border-color: #d4a373;
}

/* Transitions */
.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 240ms ease;
}

.drawer-fade-enter-active .digest-drawer-panel,
.drawer-fade-leave-active .digest-drawer-panel {
  transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
}

.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}

.drawer-fade-enter-from .digest-drawer-panel,
.drawer-fade-leave-to .digest-drawer-panel {
  transform: translateX(36px);
}
</style>
