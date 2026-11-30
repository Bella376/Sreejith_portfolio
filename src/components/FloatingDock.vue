<script setup>
import { computed } from 'vue'
import { scrollState } from '../composables/useLenis'
import { preloaderState } from '../composables/usePreloader'

const props = defineProps({
  currentMode: {
    type: String,
    required: true
  },
  showDiagnostics: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:mode', 'toggle:diagnostics'])

const isSite = computed(() => props.currentMode === 'site')
const isStory = computed(() => props.currentMode === 'story')

// Adapt contrast when scrolled over light cream section
const isOverCream = computed(() => {
  if (typeof window === 'undefined') return false
  return scrollState.y > window.innerHeight * 0.4
})

function selectMode(mode) {
  emit('update:mode', mode)
}
</script>

<template>
  <div class="floating-dock-container floating-dock-fixed-layer" role="region" aria-label="Experience switcher">
    <div
      class="floating-dock-pill"
      :class="{ 'is-cream-surface': isOverCream, 'is-entered': preloaderState.isEntered }"
    >
      <!-- 1. Code / Diagnostics Toggle Button -->
      <button
        class="dock-btn icon-btn"
        :class="{ active: showDiagnostics }"
        @click="emit('toggle:diagnostics')"
        title="Toggle Diagnostics HUD"
        aria-label="Toggle Diagnostics HUD"
      >
        <span class="code-symbol">&lt;/&gt;</span>
      </button>

      <!-- 2. Site Mode Button -->
      <button
        class="dock-btn text-btn"
        :class="{ 'is-active': isSite }"
        @click="selectMode('site')"
        aria-label="Switch to Site view"
      >
        Site
      </button>

      <!-- 3. Story Mode Button -->
      <button
        class="dock-btn text-btn"
        :class="{ 'is-active': isStory }"
        @click="selectMode('story')"
        aria-label="Switch to 3D Story view"
      >
        Story
      </button>
    </div>
  </div>
</template>

<style scoped>
.floating-dock-pill {
  background: rgba(20, 20, 20, 0.88);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(242, 239, 232, 0.18);
  border-radius: 999px;
  padding: 5px;
  display: flex;
  align-items: center;
  gap: 4px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55);
  user-select: none;
  opacity: 0;
  transform: translateY(14px);
  pointer-events: none;
  transition: opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1),
              transform 0.7s cubic-bezier(0.22, 1, 0.36, 1),
              background 0.3s ease,
              border-color 0.3s ease,
              box-shadow 0.3s ease;
}

.floating-dock-pill.is-entered {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}

.floating-dock-pill.is-cream-surface {
  background: rgba(16, 16, 16, 0.92);
  border: 1px solid rgba(242, 239, 232, 0.22);
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.35);
}

.dock-btn {
  background: transparent;
  border: none;
  font-family: var(--font-sans);
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.icon-btn {
  color: rgba(242, 239, 232, 0.72);
  padding: 6px 12px;
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.05em;
}

.icon-btn.active,
.icon-btn:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.14);
}

.text-btn {
  color: rgba(242, 239, 232, 0.72);
  padding: 6px 16px;
  border-radius: 999px;
  font-weight: 500;
}

.text-btn:hover {
  color: #ffffff;
}

.text-btn.is-active {
  background: #f2efe8;
  color: #0a0a0a;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
}

.text-btn.is-active:hover {
  background: #ffffff;
  color: #0a0a0a;
}

.code-symbol {
  font-size: 11px;
}
</style>
