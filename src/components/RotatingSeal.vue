<script setup>
defineProps({
  size: {
    type: Number,
    default: 192
  }
})
</script>

<template>
  <div
    class="rotating-seal-container"
    :style="{ width: `${size}px`, height: `${size}px` }"
    aria-hidden="true"
  >
    <!-- Outer Rotating Ring SVG -->
    <svg class="seal-svg" viewBox="0 0 192 192" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <path
          id="seal-path-192"
          d="M 96, 96 m -76, 0 a 76,76 0 1,1 152,0 a 76,76 0 1,1 -152,0"
        />
      </defs>
      <!-- Circular Text Path (r=76, font-size: 9.5px, tracking 0.22em) -->
      <text class="seal-text">
        <textPath href="#seal-path-192" startOffset="0%">
          GRAVITY INNOVATIVE SOLUTIONS · THRISSUR · NEWCASTLE · 
        </textPath>
      </text>
    </svg>

    <!-- Inner Core: 124px x 124px ring framing the live 3D particle "G" emblem -->
    <div class="seal-inner-core">
      <svg class="inner-core-svg" viewBox="0 0 192 192" xmlns="http://www.w3.org/2000/svg">
        <!-- Faint 1px solid border circle (r=62) -->
        <circle cx="96" cy="96" r="62" class="inner-border" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.rotating-seal-container {
  position: relative;
  display: grid;
  place-items: center;
  user-select: none;
  pointer-events: none;
}

.seal-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  animation: spinSeal 24s linear infinite;
  transform-origin: center center;
}

.seal-text {
  font-family: var(--font-sans);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.22em;
  fill: var(--page-fg);
  opacity: 0.72;
  text-transform: uppercase;
  transition: fill 0.1s;
}

.seal-inner-core {
  width: 124px;
  height: 124px;
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
}

.inner-core-svg {
  width: 192px;
  height: 192px;
  position: absolute;
}

.inner-border {
  fill: none;
  stroke: var(--page-fg);
  stroke-width: 1;
  opacity: 0.14;
}

@keyframes spinSeal {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .seal-svg {
    animation: none;
  }
}
</style>
