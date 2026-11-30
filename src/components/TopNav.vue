<script setup>
import { CONTENT } from '../data/content'
import { preloaderState } from '../composables/usePreloader'

defineEmits(['open:contact'])
</script>

<template>
  <header
    class="top-nav-bar top-nav-fixed-layer"
    :class="{ 'is-entered': preloaderState.isEntered }"
    role="banner"
  >
    <!-- Col 1: Left Brand Name + subtle double dots -->
    <div class="col-brand">
      <a href="#hero" class="brand-link">
        <span class="brand-name">{{ CONTENT.client.name }}</span>
        <span class="brand-dots" aria-hidden="true">
          <span class="dot"></span>
          <span class="dot"></span>
        </span>
      </a>
    </div>

    <!-- Col 2: Center-Left Title (hide < 1024px) -->
    <div class="col-title">
      <span>{{ CONTENT.client.role }} · {{ CONTENT.client.company }}</span>
    </div>

    <!-- Col 3: Center-Right Availability Status (hide < 768px) -->
    <div class="col-status">
      <span class="pulse-dot" aria-hidden="true"></span>
      <span class="status-text">Open for strategic advisory</span>
    </div>

    <!-- Col 4: Right Nav Links + Menu Pill -->
    <nav class="col-nav" aria-label="Main Navigation">
      <a href="#about" class="nav-link">About</a>
      <a href="#what-i-do" class="nav-link">Practice</a>
      <a href="#digest" class="nav-link">Digest</a>
      <a href="#contact" class="nav-link" @click.prevent="$emit('open:contact')">Contact</a>
      <button class="menu-pill-btn" aria-label="Open Navigation Menu">
        <span>Menu</span>
        <span class="menu-dots" aria-hidden="true">
          <span class="dot"></span>
          <span class="dot"></span>
        </span>
      </button>
    </nav>
  </header>
</template>

<style scoped>
.top-nav-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 40;
  height: 76px;
  padding: 0 clamp(20px, 3vw, 48px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  letter-spacing: 0.01em;
  background: transparent;
  pointer-events: none;
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1),
              transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}

.top-nav-bar.is-entered {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}

/* Col 1 */
.col-brand {
  display: flex;
  align-items: center;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--fg-light);
  text-decoration: none;
}

.brand-name {
  font-weight: 500;
  letter-spacing: -0.01em;
}

.brand-dots {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  opacity: 0.45;
}

.dot {
  width: 3.5px;
  height: 3.5px;
  border-radius: 50%;
  background: var(--fg-light);
}

/* Col 2 */
.col-title {
  color: var(--fg-muted);
  font-size: 13px;
  font-weight: 400;
}

/* Col 3 */
.col-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--fg-muted);
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--status-green);
  box-shadow: 0 0 8px rgba(34, 197, 94, 0.7);
  animation: pulse-glow 2.5s infinite ease-in-out;
}

@keyframes pulse-glow {
  0%, 100% {
    opacity: 0.8;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.2);
  }
}

/* Col 4 */
.col-nav {
  display: flex;
  align-items: center;
  gap: 24px;
}

.nav-link {
  color: var(--fg-muted);
  text-decoration: none;
  font-size: 13px;
  transition: color 0.2s ease;
}

.nav-link:hover {
  color: var(--fg-light);
}

.menu-pill-btn {
  background: transparent;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  padding: 6px 16px;
  color: var(--fg-light);
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: border-color 0.2s, background-color 0.2s;
}

.menu-pill-btn:hover {
  border-color: rgba(242, 239, 232, 0.35);
  background: rgba(242, 239, 232, 0.04);
}

.menu-dots {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  opacity: 0.45;
}

@media (max-width: 1024px) {
  .col-title {
    display: none;
  }
}

@media (max-width: 768px) {
  .col-status {
    display: none;
  }
  .col-nav {
    gap: 16px;
  }
  .nav-link {
    display: none;
  }
}
</style>
