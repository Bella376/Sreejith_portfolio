<script setup>
import { preloaderState } from '../composables/usePreloader'
</script>

<template>
  <div
    class="preloader-hud"
    :class="{ 'is-exiting': preloaderState.isEntered }"
    aria-hidden="true"
  >
    <div class="hud-frame">
      <div class="hud-row hud-top">
        <span>SREEJITH V.S</span>
        <span>THRISSUR · NEWCASTLE</span>
      </div>
      <div class="hud-hairline-track">
        <div
          class="hud-hairline-fill"
          :style="{ transform: `scaleX(${preloaderState.preloadProgress / 100})` }"
        ></div>
      </div>
      <div class="hud-row hud-bottom">
        <span>INITIALIZING</span>
        <span class="hud-percent">{{ String(Math.round(preloaderState.preloadProgress)).padStart(2, '0') }}%</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.preloader-hud {
  position: fixed;
  inset: 0;
  z-index: 100;
  pointer-events: none;
  background: transparent;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: clamp(32px, 5vh, 56px) clamp(24px, 4.5vw, 64px);
  transition: opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1),
              transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}

.preloader-hud.is-exiting {
  opacity: 0;
  transform: translateY(10px);
}

.hud-frame {
  width: min(520px, 100%);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.hud-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(242, 239, 232, 0.56);
}

.hud-top span:first-child,
.hud-percent {
  color: #f2efe8;
  font-variant-numeric: tabular-nums;
}

.hud-hairline-track {
  width: 100%;
  height: 2px;
  background: rgba(242, 239, 232, 0.16);
  overflow: hidden;
}

.hud-hairline-fill {
  width: 100%;
  height: 100%;
  background: #d4a373;
  transform-origin: left center;
  will-change: transform;
}
</style>
