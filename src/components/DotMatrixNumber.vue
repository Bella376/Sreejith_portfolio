<script setup>
import { ref, onMounted, watch } from 'vue'

const props = defineProps({
  text: {
    type: String,
    required: true
  },
  dotRadius: {
    type: Number,
    default: 1.45
  },
  gridStep: {
    type: Number,
    default: 4.0
  },
  fontSize: {
    type: Number,
    default: 56
  }
})

const dots = ref([])
const svgWidth = ref(0)
const svgHeight = ref(0)

function generateDots() {
  if (typeof document === 'undefined') return

  const font = `800 ${props.fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  ctx.font = font
  const metrics = ctx.measureText(props.text)

  const w = Math.ceil(metrics.width) + 24
  const h = Math.ceil(props.fontSize * 1.35)
  canvas.width = w
  canvas.height = h

  ctx.font = font
  ctx.fillStyle = '#ffffff'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.fillText(props.text, 8, h / 2)

  const imgData = ctx.getImageData(0, 0, w, h).data
  const step = props.gridStep
  const result = []

  let minX = w
  let maxX = 0
  let minY = h
  let maxY = 0

  for (let y = step / 2; y < h; y += step) {
    for (let x = step / 2; x < w; x += step) {
      const px = Math.floor(x)
      const py = Math.floor(y)
      const idx = (py * w + px) * 4
      const alpha = imgData[idx + 3]

      if (alpha > 85) {
        result.push({ x, y })
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }

  if (result.length === 0) return

  const pad = 2
  const finalW = maxX - minX + pad * 2
  const finalH = maxY - minY + pad * 2

  dots.value = result.map(d => ({
    x: Number((d.x - minX + pad).toFixed(1)),
    y: Number((d.y - minY + pad).toFixed(1))
  }))

  svgWidth.value = Math.ceil(finalW)
  svgHeight.value = Math.ceil(finalH)
}

onMounted(() => {
  generateDots()
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(generateDots)
  }
})

watch(() => props.text, generateDots)
</script>

<template>
  <svg
    class="dot-matrix-svg"
    :viewBox="`0 0 ${svgWidth} ${svgHeight}`"
    :style="{ width: `${svgWidth}px`, height: `${svgHeight}px` }"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle
      v-for="(dot, idx) in dots"
      :key="idx"
      :cx="dot.x"
      :cy="dot.y"
      :r="dotRadius"
      class="matrix-dot"
    />
  </svg>
</template>

<style scoped>
.dot-matrix-svg {
  display: inline-block;
  vertical-align: middle;
  overflow: visible;
  flex-shrink: 0;
}

.matrix-dot {
  fill: currentColor;
}
</style>
