<script setup>
import { computed } from 'vue'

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

const isStory = computed(() => props.currentMode === 'story')

function toggleMode() {
  const nextMode = isStory.value ? 'site' : 'story'
  emit('update:mode', nextMode)
}
</script>

<template>
  <div class="floating-dock-container" role="region" aria-label="Controls dock">
    <div class="floating-pill">
      <!-- Site / 3D Story Switcher -->
      <button
        class="dock-item mode-toggle"
        @click="toggleMode"
        :aria-label="isStory ? 'Switch to Dossier Overview' : 'Switch to 3D Story'"
      >
        <span class="mode-badge" :class="{ 'is-active': !isStory }">SITE</span>
        <span class="mode-divider">/</span>
        <span class="mode-badge" :class="{ 'is-active': isStory }">3D STORY</span>
      </button>

      <div class="dock-sep"></div>

      <!-- System Diagnostics Toggle -->
      <button
        class="dock-item diagnostics-btn"
        :class="{ active: showDiagnostics }"
        @click="emit('toggle:diagnostics')"
        title="Toggle System Diagnostics HUD"
        aria-label="Toggle System Diagnostics HUD"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="4 17 10 11 4 5"></polyline>
          <line x1="12" y1="19" x2="20" y2="19"></line>
        </svg>
        <span class="dock-btn-label">DIAGNOSTICS</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.floating-dock-container {
  position: fixed;
  bottom: 28px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
}

.floating-pill {
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(14, 14, 14, 0.88);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  padding: 8px 18px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.floating-pill:hover {
  border-color: rgba(212, 163, 115, 0.4);
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.7);
}

.dock-item {
  background: none;
  border: none;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 2px 4px;
}

.mode-toggle {
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.1em;
  gap: 6px;
}

.mode-badge {
  opacity: 0.45;
  transition: opacity 0.2s, color 0.2s;
}

.mode-badge.is-active {
  opacity: 1;
  color: var(--accent);
  font-weight: 700;
}

.mode-divider {
  opacity: 0.25;
}

.dock-sep {
  width: 1px;
  height: 16px;
  background: rgba(255, 255, 255, 0.18);
}

.diagnostics-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.6);
  transition: color 0.2s;
}

.diagnostics-btn.active,
.diagnostics-btn:hover {
  color: var(--accent);
}

.dock-btn-label {
  font-size: 10.5px;
}

@media (max-width: 600px) {
  .floating-dock-container {
    bottom: 18px;
  }
  .floating-pill {
    padding: 6px 14px;
    gap: 10px;
  }
}
</style>
