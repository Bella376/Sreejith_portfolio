<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const canvasRef = ref(null)
const isHovered = ref(false)

let animId = null
let rotLonDeg = 68.0 // Center India in front initially

// Verified Continent Polygons [lon, lat]
const continents = [
  // North America
  [[-168,65],[-140,70],[-95,72],[-60,55],[-75,40],[-81,25],[-97,20],[-84,10],[-78,9],[-92,16],[-105,20],[-117,32],[-125,49],[-152,60]],
  // South America
  [[-80,10],[-62,10],[-35,-6],[-39,-18],[-53,-33],[-68,-54],[-74,-46],[-71,-18],[-81,-5]],
  // Europe
  [[-9,36],[-9,43],[-4,48],[2,51],[8,54],[10,58],[5,61],[18,69],[30,70],[42,66],[40,45],[28,41],[24,37],[16,38],[12,44],[3,43]],
  // Africa
  [[-17,15],[-13,28],[-5,35],[10,37],[32,31],[43,12],[51,11],[41,-2],[40,-15],[35,-25],[20,-35],[15,-28],[12,-6],[9,4],[-8,5]],
  // Asia + India
  [[28,41],[42,45],[42,66],[70,72],[110,74],[145,70],[170,65],[155,52],[140,42],[130,33],[121,25],[109,20],[103,2],[98,16],[88,22],[85,19],[80,13],[77.5,8],[73,19],[68,24],[62,25],[56,26],[48,30],[36,35]],
  // Australia
  [[114,-22],[122,-14],[136,-12],[142,-11],[150,-23],[153,-28],[147,-38],[137,-35],[129,-32],[115,-34]]
]

function pointInPoly(pt, poly) {
  const x = pt[0], y = pt[1]
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1]
    const xj = poly[j][0], yj = poly[j][1]
    const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)
    if (intersect) inside = !inside
  }
  return inside
}

function isLand(lon, lat) {
  for (let c = 0; c < continents.length; c++) {
    if (pointInPoly([lon, lat], continents[c])) return true
  }
  return false
}

// Precompute land dots on a 3.2° grid
const cachedLandPoints = []

for (let lat = -60; lat <= 75; lat += 3.2) {
  const phi = lat * (Math.PI / 180)
  const cosPhi = Math.cos(phi)
  const sinPhi = Math.sin(phi)

  for (let lon = -180; lon < 180; lon += 3.2) {
    if (isLand(lon, lat)) {
      cachedLandPoints.push({
        lonDeg: lon,
        phi,
        cosPhi,
        sinPhi
      })
    }
  }
}

// Thrissur, India coordinates
const thrissurLat = 10.5276
const thrissurLon = 76.2144
const thPhi = thrissurLat * (Math.PI / 180)
const thCosPhi = Math.cos(thPhi)
const thSinPhi = Math.sin(thPhi)

// Exact tilt: 14 deg
const TILT = 14 * (Math.PI / 180)
const COS_TILT = Math.cos(TILT)
const SIN_TILT = Math.sin(TILT)
const DEG2RAD = Math.PI / 180

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const dpr = Math.min(window.devicePixelRatio || 1, 2)

  // 62x62px canvas, R = 27px centered at (31, 31)
  const CSS_SIZE = 62
  const R = 27
  const CX = 31
  const CY = 31

  canvas.width = CSS_SIZE * dpr
  canvas.height = CSS_SIZE * dpr
  ctx.scale(dpr, dpr)

  let pulseTimer = 0

  function render() {
    ctx.clearRect(0, 0, CSS_SIZE, CSS_SIZE)

    // Base sphere fill #101010 and outer border
    ctx.save()
    ctx.beginPath()
    ctx.arc(CX, CY, R, 0, Math.PI * 2)
    ctx.fillStyle = '#101010'
    ctx.fill()
    ctx.strokeStyle = 'rgba(242, 239, 232, 0.30)'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.clip() // Clip graticules and land to sphere

    // Increment rotation
    const speed = isHovered.value ? 0.55 : 0.22
    rotLonDeg += speed
    pulseTimer += 0.05

    // Faint graticule lines (lat = -30, 0, 30 and 6 meridians)
    ctx.strokeStyle = 'rgba(242, 239, 232, 0.08)'
    ctx.lineWidth = 0.8

    // Parallels
    ;[-30, 0, 30].forEach((lat) => {
      ctx.beginPath()
      let first = true
      for (let d = -90; d <= 90; d += 6) {
        const dLon = d * DEG2RAD
        const phi = lat * DEG2RAD
        const x0 = Math.cos(phi) * Math.sin(dLon)
        const y0 = Math.sin(phi)
        const z0 = Math.cos(phi) * Math.cos(dLon)
        const y1 = y0 * COS_TILT - z0 * SIN_TILT
        const z1 = y0 * SIN_TILT + z0 * COS_TILT
        if (z1 > 0) {
          const sx = CX + x0 * R
          const sy = CY - y1 * R
          if (first) {
            ctx.moveTo(sx, sy)
            first = false
          } else {
            ctx.lineTo(sx, sy)
          }
        }
      }
      ctx.stroke()
    })

    // Meridians
    ;[0, 60, 120, 180, 240, 300].forEach((mOffset) => {
      ctx.beginPath()
      let first = true
      for (let lat = -70; lat <= 70; lat += 5) {
        const dLon = ((mOffset - rotLonDeg) % 360) * DEG2RAD
        const phi = lat * DEG2RAD
        const x0 = Math.cos(phi) * Math.sin(dLon)
        const y0 = Math.sin(phi)
        const z0 = Math.cos(phi) * Math.cos(dLon)
        const y1 = y0 * COS_TILT - z0 * SIN_TILT
        const z1 = y0 * SIN_TILT + z0 * COS_TILT
        if (z1 > 0) {
          const sx = CX + x0 * R
          const sy = CY - y1 * R
          if (first) {
            ctx.moveTo(sx, sy)
            first = false
          } else {
            ctx.lineTo(sx, sy)
          }
        }
      }
      ctx.stroke()
    })

    // Draw cached land dots
    const len = cachedLandPoints.length
    for (let i = 0; i < len; i++) {
      const p = cachedLandPoints[i]
      const dLon = (p.lonDeg - rotLonDeg) * DEG2RAD

      const x0 = p.cosPhi * Math.sin(dLon)
      const y0 = p.sinPhi
      const z0 = p.cosPhi * Math.cos(dLon)

      const y1 = y0 * COS_TILT - z0 * SIN_TILT
      const z1 = y0 * SIN_TILT + z0 * COS_TILT

      if (z1 > 0.04) {
        const sx = CX + x0 * R
        const sy = CY - y1 * R

        const alpha = 0.28 + 0.68 * z1
        ctx.fillStyle = `rgba(235, 232, 224, ${alpha.toFixed(2)})`

        ctx.beginPath()
        ctx.arc(sx, sy, 1.15, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Draw Thrissur, India Location Marker
    const thDLon = (thrissurLon - rotLonDeg) * DEG2RAD
    const thX0 = thCosPhi * Math.sin(thDLon)
    const thY0 = thSinPhi
    const thZ0 = thCosPhi * Math.cos(thDLon)

    const thY1 = thY0 * COS_TILT - thZ0 * SIN_TILT
    const thZ1 = thY0 * SIN_TILT + thZ0 * COS_TILT

    if (thZ1 > 0.02) {
      const thSx = CX + thX0 * R
      const thSy = CY - thY1 * R

      // Pulsing ring
      const ringT = (pulseTimer % 2.4) / 2.4
      const ringR = 2.0 + ringT * 4.8
      const ringAlpha = Math.max(0, 1 - ringT) * 0.45

      ctx.beginPath()
      ctx.arc(thSx, thSy, ringR, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(34, 197, 94, ${ringAlpha.toFixed(2)})`
      ctx.lineWidth = 1
      ctx.stroke()

      // 2.5px bright #22c55e dot
      ctx.beginPath()
      ctx.arc(thSx, thSy, 2.5, 0, Math.PI * 2)
      ctx.fillStyle = '#22c55e'
      ctx.fill()

      // 1px #ffffff center
      ctx.beginPath()
      ctx.arc(thSx, thSy, 1.0, 0, Math.PI * 2)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
    }

    ctx.restore()

    animId = requestAnimationFrame(render)
  }

  animId = requestAnimationFrame(render)
})

onUnmounted(() => {
  if (animId) cancelAnimationFrame(animId)
})
</script>

<template>
  <div
    class="location-globe-widget"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
    aria-label="3D globe indicating Thrissur, India"
  >
    <div class="globe-orbital-wrapper" :class="{ 'is-hovered': isHovered }">
      <canvas ref="canvasRef" class="globe-canvas"></canvas>
    </div>
  </div>
</template>

<style scoped>
.location-globe-widget {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
}

.globe-orbital-wrapper {
  width: 62px;
  height: 62px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s cubic-bezier(0.2, 0.7, 0.2, 1);
  user-select: none;
}

.globe-orbital-wrapper.is-hovered {
  transform: scale(1.08);
}

.globe-canvas {
  width: 62px;
  height: 62px;
  display: block;
}
</style>
