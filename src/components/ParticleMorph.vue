<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import * as THREE from 'three'
import portraitWebp from '../assets/portrait.webp'
import gravityLogoMask from '../assets/gravity_logo_mask.png'
import whatIDoBrowserImg from '../assets/what_i_do_browser.png'
import { lens, sealState, whatIDoState, heroReveal } from '../composables/useLens'
import { preloaderState } from '../composables/usePreloader'
import { scrollState } from '../composables/useLenis'

const canvasRef = ref(null)
const isExperienceActive = ref(false)

let renderer = null
let scene = null
let camera = null
let pointsMesh = null
let pointsGeo = null
let shaderMat = null

let animFrameId = null
let isMobile = false
let pointCount = 50000

// Mouse coordinates for 3D tilt
let targetMouseX = 0
let targetMouseY = 0
let mouseX = 0
let mouseY = 0
let mouseMoved = false

// Initial entrance morph
let mixProgress = 0.0
let morphStartTime = null
const MORPH_DURATION = 2200

// Marquee ticker state
let marqueeOffset = 0.0
let lastFrameTime = null
let loopSpanWorld = 24.0

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function samplePortrait(img, count, isMobileView) {
  const size = 420
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, size, size)
  const imgData = ctx.getImageData(0, 0, size, size)
  const data = imgData.data

  const lumGrid = new Float32Array(size * size)
  const alphaGrid = new Uint8Array(size * size)

  for (let i = 0; i < size * size; i++) {
    const idx = i * 4
    alphaGrid[i] = data[idx + 3]
    if (alphaGrid[i] >= 128) {
      const r = data[idx]
      const g = data[idx + 1]
      const b = data[idx + 2]
      lumGrid[i] = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
    } else {
      lumGrid[i] = 0.0
    }
  }

  const validIndices = []
  const cdf = []
  let totalWeight = 0.0

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x
      const alpha = alphaGrid[idx]
      if (alpha < 128) continue

      const rawLum = lumGrid[idx]
      const rightIdx = x < size - 1 ? idx + 1 : idx
      const downIdx = y < size - 1 ? idx + size : idx

      const lumRight = lumGrid[rightIdx]
      const lumDown = lumGrid[downIdx]
      const edge = (Math.abs(rawLum - lumRight) + Math.abs(rawLum - lumDown)) * 2.8

      if (rawLum < 0.08 && edge < 0.06) continue

      const W = Math.pow(rawLum, 1.35) * 1.8 + edge * 2.2
      if (W > 0.0001) {
        totalWeight += W
        validIndices.push(idx)
        cdf.push(totalWeight)
      }
    }
  }

  const aStart = new Float32Array(count * 3)
  const aTarget = new Float32Array(count * 3)
  const aBrightness = new Float32Array(count)
  const aRandom = new Float32Array(count)

  const worldScale = isMobileView ? 3.8 : 5.5
  const xOffset = isMobileView ? 0.0 : -0.28
  const yOffset = isMobileView ? 0.55 : -0.58

  const validCount = validIndices.length

  for (let i = 0; i < count; i++) {
    let px = 0
    let py = 0
    let lum = 0.5

    if (validCount > 0) {
      const targetW = ((i + Math.random()) / count) * totalWeight
      let low = 0
      let high = validCount - 1
      while (low < high) {
        const mid = (low + high) >> 1
        if (cdf[mid] < targetW) {
          low = mid + 1
        } else {
          high = mid
        }
      }

      const chosenIdx = validIndices[low]
      const origX = chosenIdx % size
      const origY = Math.floor(chosenIdx / size)

      px = origX + (Math.random() - 0.5) * 0.85
      py = origY + (Math.random() - 0.5) * 0.85
      const rawLum = lumGrid[chosenIdx]
      lum = Math.min(1.0, Math.pow(rawLum, 1.25) * 1.08)
    } else {
      px = Math.random() * size
      py = Math.random() * size
    }

    aTarget[i * 3] = (px / size - 0.5) * worldScale + xOffset
    aTarget[i * 3 + 1] = -(py / size - 0.5) * worldScale + yOffset
    aTarget[i * 3 + 2] = (lum - 0.35) * 0.8

    aBrightness[i] = Math.min(1.0, Math.max(0.08, lum * 0.94 + 0.06))

    // Ambient start mist
    aStart[i * 3] = (Math.random() - 0.5) * 18.0
    aStart[i * 3 + 1] = (Math.random() - 0.5) * 11.0
    aStart[i * 3 + 2] = (Math.random() - 0.5) * 7.0 - 0.5

    aRandom[i] = Math.random()
  }

  return { aStart, aTarget, aBrightness, aRandom }
}

function sampleNameBanner(count, isMobileView) {
  const width = 1600
  const height = 260
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  const ctx = c.getContext('2d', { willReadFrequently: true })

  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, width, height)

  // Repeating marquee ticker unit
  const text = 'Sreejith V.S  ·  '
  ctx.font = '700 160px system-ui, -apple-system, "Segoe UI", sans-serif'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'

  const measuredW = ctx.measureText(text).width
  ctx.fillStyle = '#ffffff'
  ctx.fillText(text, 20, height / 2)

  const imgData = ctx.getImageData(0, 0, width, height)
  const data = imgData.data

  const validPoints = []
  for (let y = 0; y < height; y++) {
    for (let x = 20; x <= Math.min(width - 1, 20 + measuredW); x++) {
      const idx = (y * width + x) * 4
      if (data[idx] > 80) {
        validPoints.push({ x: x - 20, y })
      }
    }
  }

  const aNameTarget = new Float32Array(count * 3)

  // Visible viewport dimensions at z = 7.5, FOV = 45
  const visH = 2 * Math.tan((22.5 * Math.PI) / 180) * 7.5 // ~6.2132
  const aspect = typeof window !== 'undefined' ? window.innerWidth / window.innerHeight : 16 / 9
  const visW = visH * aspect

  // One unit repeat spans 78% of viewport width on desktop, 88% on mobile
  const unitWorldW = visW * (isMobileView ? 0.88 : 0.78)
  const scale = unitWorldW / (measuredW || 1)
  const yCenter = 0.58

  // We tile across 3 adjacent repeats (-1, 0, 1), totalSpan = 3 * unitWorldW
  const totalSpan = 3.0 * unitWorldW
  const len = validPoints.length > 0 ? validPoints.length : 1

  for (let i = 0; i < count; i++) {
    const tile = (i % 3) - 1 // -1, 0, 1
    let px = measuredW * 0.5
    let py = height * 0.5
    if (validPoints.length > 0) {
      const stepIdx = Math.floor(((i + Math.random()) / count) * len) % len
      const chosen = validPoints[stepIdx]
      px = chosen.x + (Math.random() - 0.5) * 0.5
      py = chosen.y + (Math.random() - 0.5) * 0.5
    }

    const xInUnit = (px / measuredW - 0.5) * unitWorldW
    const worldX = xInUnit + tile * unitWorldW
    const worldY = -(py - height * 0.5) * scale + yCenter
    const worldZ = (Math.random() - 0.5) * 0.15

    aNameTarget[i * 3]     = worldX
    aNameTarget[i * 3 + 1] = worldY
    aNameTarget[i * 3 + 2] = worldZ
  }

  return { aNameTarget, totalSpan }
}

function sampleGLogo(img, count) {
  const size = 300
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, size, size)
  const imgData = ctx.getImageData(0, 0, size, size)
  const data = imgData.data

  const cx = 152.5
  const cy = 152.5
  const halfSpan = 140.0

  const edgePoints = []
  const bodyPoints = []

  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const idx = (y * size + x) * 4
      if (data[idx] > 100) {
        const nx = (x - cx) / halfSpan
        const ny = -(y - cy) / halfSpan

        const up = data[((y - 1) * size + x) * 4]
        const down = data[((y + 1) * size + x) * 4]
        const left = data[(y * size + (x - 1)) * 4]
        const right = data[(y * size + (x + 1)) * 4]

        if (up < 80 || down < 80 || left < 80 || right < 80) {
          edgePoints.push({ x: nx, y: ny })
        } else {
          bodyPoints.push({ x: nx, y: ny })
        }
      }
    }
  }

  const aLogoTarget = new Float32Array(count * 3)
  const aLogoType = new Float32Array(count)

  const edgeLen = edgePoints.length > 0 ? edgePoints.length : 1
  const bodyLen = bodyPoints.length > 0 ? bodyPoints.length : 1

  // Light, airy G: ~6,500 particles (~13%) define the G contour & silhouette
  const gCount = Math.floor(count * 0.13)

  for (let i = 0; i < count; i++) {
    let nx = 0
    let ny = 0
    let nz = (Math.random() - 0.5) * 0.06
    let type = 0.0

    if (i < gCount) {
      type = 1.0
      // 75% edge points, 25% interior points for a delicate, clear contour
      if (Math.random() < 0.75 && edgePoints.length > 0) {
        const pt = edgePoints[Math.floor(Math.random() * edgeLen)]
        nx = pt.x + (Math.random() - 0.5) * 0.012
        ny = pt.y + (Math.random() - 0.5) * 0.012
      } else if (bodyPoints.length > 0) {
        const pt = bodyPoints[Math.floor(Math.random() * bodyLen)]
        nx = pt.x + (Math.random() - 0.5) * 0.02
        ny = pt.y + (Math.random() - 0.5) * 0.02
      }
    } else {
      // The rest are distributed as a faint, airy ambient halo inside the seal core
      type = 0.0
      const r = Math.sqrt(Math.random()) * 0.95
      const theta = Math.random() * Math.PI * 2
      nx = Math.cos(theta) * r
      ny = Math.sin(theta) * r
      nz = (Math.random() - 0.5) * 0.15
    }

    aLogoTarget[i * 3]     = nx
    aLogoTarget[i * 3 + 1] = ny
    aLogoTarget[i * 3 + 2] = nz
    aLogoType[i] = type
  }

  return { aLogoTarget, aLogoType }
}

let whatIDoShapes = []
let currentWhatIDoIdx = 0
let whatIDoSwitchT = 1.0

function sampleBlueprintCanvas(ctx, w, h, count) {
  const data = ctx.getImageData(0, 0, w, h).data
  const blackPoints = []
  const purplePoints = []

  const bgR = data[0]
  const bgG = data[1]
  const bgB = data[2]

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4
      const r = data[idx]
      const g = data[idx + 1]
      const b = data[idx + 2]
      const a = data[idx + 3]

      const diff = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB)
      if (diff > 28 && a > 80) {
        const nx = (x / w - 0.5) * 2.0
        const ny = -(y / h - 0.5) * 2.0

        if (b > r + 18 && b > 80) {
          purplePoints.push({ x: nx, y: ny })
        } else if (r < 125 && g < 125 && b < 125) {
          blackPoints.push({ x: nx, y: ny })
        }
      }
    }
  }

  const outData = new Float32Array(count * 4)

  const blackLen = blackPoints.length > 0 ? blackPoints.length : 1
  const purpleLen = purplePoints.length > 0 ? purplePoints.length : 1

  const purpleCount = purplePoints.length > 0 ? Math.floor(count * 0.40) : 0
  const blackCount = Math.floor(count * 0.58)

  for (let i = 0; i < count; i++) {
    let nx = 0
    let ny = 0
    const nz = (Math.random() - 0.5) * 0.04
    let accent = 0.0

    if (i < purpleCount && purplePoints.length > 0) {
      const pt = purplePoints[i % purpleLen]
      nx = pt.x + (Math.random() - 0.5) * 0.003
      ny = pt.y + (Math.random() - 0.5) * 0.003
      accent = 1.0
    } else if (i < purpleCount + blackCount && blackPoints.length > 0) {
      const pt = blackPoints[(i - purpleCount) % blackLen]
      nx = pt.x + (Math.random() - 0.5) * 0.0025
      ny = pt.y + (Math.random() - 0.5) * 0.0025
      accent = 0.0
    } else {
      const pt = (i % 2 === 0 && blackPoints.length > 0)
        ? blackPoints[i % blackLen]
        : (purplePoints.length > 0 ? purplePoints[i % purpleLen] : { x: 0, y: 0 })
      nx = pt.x + (Math.random() - 0.5) * 0.006
      ny = pt.y + (Math.random() - 0.5) * 0.006
      accent = (i % 2 === 0 || purplePoints.length === 0) ? 0.0 : 1.0
    }

    outData[i * 4] = nx
    outData[i * 4 + 1] = ny
    outData[i * 4 + 2] = nz
    outData[i * 4 + 3] = accent
  }

  return outData
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function sampleAllWhatIDoShapes(imgBrowser, count) {
  const w = 730
  const h = 510
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })

  const DARK = '#0a0a0a'
  const ACCENT = '#5e5ce6'
  const BG = '#f2efe8'

  const resetCanvas = () => {
    ctx.fillStyle = BG
    ctx.fillRect(0, 0, w, h)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }

  // 0: web — Browser wireframe with hero banner and modular grid cards
  resetCanvas()
  ctx.strokeStyle = DARK
  ctx.lineWidth = 6
  drawRoundedRect(ctx, 56, 48, 618, 414, 18)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(56, 102)
  ctx.lineTo(674, 102)
  ctx.stroke()
  for (let d = 0; d < 3; d++) {
    ctx.fillStyle = DARK
    ctx.beginPath()
    ctx.arc(92 + d * 24, 75, 5.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 6
  drawRoundedRect(ctx, 90, 128, 550, 134, 12)
  ctx.stroke()
  ctx.fillStyle = ACCENT
  ctx.fillRect(124, 162, 260, 20)
  ctx.fillRect(124, 198, 170, 14)
  for (let c = 0; c < 3; c++) {
    ctx.strokeStyle = DARK
    ctx.lineWidth = 5
    drawRoundedRect(ctx, 90 + c * 190, 286, 170, 142, 12)
    ctx.stroke()
    ctx.fillStyle = c === 1 ? ACCENT : DARK
    ctx.fillRect(114 + c * 190, 316, 122, 16)
    ctx.fillStyle = DARK
    ctx.fillRect(114 + c * 190, 350, 92, 12)
  }
  const shape0 = sampleBlueprintCanvas(ctx, w, h, count)

  // 1: server — Stacked rack-server blades with uptime status nodes and failover links
  resetCanvas()
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 5.5
  ctx.beginPath()
  ctx.moveTo(148, 124)
  ctx.lineTo(148, 386)
  ctx.moveTo(582, 124)
  ctx.lineTo(582, 386)
  ctx.stroke()
  for (let b = 0; b < 3; b++) {
    const by = 76 + b * 130
    ctx.fillStyle = BG
    drawRoundedRect(ctx, 180, by, 370, 96, 14)
    ctx.fill()
    ctx.strokeStyle = DARK
    ctx.lineWidth = 6.5
    ctx.stroke()
    ctx.fillStyle = DARK
    drawRoundedRect(ctx, 212, by + 28, 186, 18, 6)
    ctx.fill()
    drawRoundedRect(ctx, 212, by + 56, 124, 12, 5)
    ctx.fill()
    for (let led = 0; led < 3; led++) {
      ctx.fillStyle = led === 0 ? ACCENT : DARK
      ctx.beginPath()
      ctx.arc(452 + led * 32, by + 48, 9, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  for (const [fx, fy] of [[148, 124], [148, 254], [148, 386], [582, 124], [582, 254], [582, 386]]) {
    ctx.fillStyle = ACCENT
    ctx.beginPath()
    ctx.arc(fx, fy, 11, 0, Math.PI * 2)
    ctx.fill()
  }
  const shape1 = sampleBlueprintCanvas(ctx, w, h, count)

  // 2: erp — Central ERP hub connected symmetrically to Finance, Inventory, Manufacturing, and Operations
  resetCanvas()
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(365, 255)
  ctx.lineTo(156, 126)
  ctx.moveTo(365, 255)
  ctx.lineTo(574, 126)
  ctx.moveTo(365, 255)
  ctx.lineTo(156, 384)
  ctx.moveTo(365, 255)
  ctx.lineTo(574, 384)
  ctx.stroke()
  for (const [mx, my] of [[66, 62], [484, 62], [66, 326], [484, 326]]) {
    ctx.fillStyle = BG
    drawRoundedRect(ctx, mx, my, 180, 122, 16)
    ctx.fill()
    ctx.strokeStyle = DARK
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.fillStyle = ACCENT
    ctx.fillRect(mx + 24, my + 30, 132, 14)
    ctx.fillStyle = DARK
    ctx.fillRect(mx + 24, my + 60, 96, 10)
    ctx.fillRect(mx + 24, my + 82, 72, 10)
  }
  ctx.fillStyle = BG
  ctx.beginPath()
  ctx.arc(365, 255, 76, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = DARK
  ctx.lineWidth = 7
  ctx.stroke()
  ctx.fillStyle = ACCENT
  ctx.beginPath()
  ctx.arc(365, 255, 38, 0, Math.PI * 2)
  ctx.fill()
  const shape2 = sampleBlueprintCanvas(ctx, w, h, count)

  // 3: crm — Lead-funnel pipeline flowing into automated WhatsApp/customer touchpoint nodes
  resetCanvas()
  // Funnel stages on left
  const funnelWidths = [240, 184, 128]
  for (let f = 0; f < 3; f++) {
    const fw = funnelWidths[f]
    const fx = 66 + (240 - fw) * 0.5
    const fy = 92 + f * 124
    ctx.fillStyle = BG
    drawRoundedRect(ctx, fx, fy, fw, 82, 14)
    ctx.fill()
    ctx.strokeStyle = DARK
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.fillStyle = f === 1 ? ACCENT : DARK
    drawRoundedRect(ctx, fx + 22, fy + 30, fw - 44, 20, 6)
    ctx.fill()
  }
  // Flow connectors to right touchpoint nodes
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 5.5
  ctx.beginPath()
  ctx.moveTo(306, 133)
  ctx.lineTo(448, 133)
  ctx.moveTo(278, 257)
  ctx.lineTo(448, 257)
  ctx.moveTo(250, 381)
  ctx.lineTo(448, 381)
  ctx.stroke()
  for (const ty of [88, 212, 336]) {
    ctx.fillStyle = BG
    drawRoundedRect(ctx, 448, ty, 212, 88, 16)
    ctx.fill()
    ctx.strokeStyle = DARK
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.fillStyle = ACCENT
    ctx.beginPath()
    ctx.arc(492, ty + 44, 16, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = DARK
    ctx.fillRect(524, ty + 28, 110, 12)
    ctx.fillRect(524, ty + 50, 78, 10)
  }
  const shape3 = sampleBlueprintCanvas(ctx, w, h, count)

  // 4: cloud — Multi-zone cloud mesh linking primary cloud, hybrid nodes, and productivity clusters
  resetCanvas()
  ctx.fillStyle = BG
  ctx.strokeStyle = DARK
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.arc(286, 146, 56, Math.PI * 0.55, Math.PI * 1.45)
  ctx.arc(362, 114, 68, Math.PI * 1.05, Math.PI * 1.92)
  ctx.arc(444, 148, 52, Math.PI * 1.55, Math.PI * 0.48)
  ctx.lineTo(286, 202)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = ACCENT
  drawRoundedRect(ctx, 306, 134, 118, 22, 8)
  ctx.fill()
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 5.5
  ctx.beginPath()
  ctx.moveTo(365, 202)
  ctx.lineTo(365, 236)
  ctx.moveTo(166, 236)
  ctx.lineTo(564, 236)
  ctx.moveTo(166, 236)
  ctx.lineTo(166, 272)
  ctx.moveTo(365, 236)
  ctx.lineTo(365, 272)
  ctx.moveTo(564, 236)
  ctx.lineTo(564, 272)
  ctx.stroke()
  for (let s = 0; s < 3; s++) {
    const sx = 96 + s * 199
    ctx.fillStyle = BG
    drawRoundedRect(ctx, sx, 272, 140, 178, 12)
    ctx.fill()
    ctx.strokeStyle = DARK
    ctx.lineWidth = 6
    ctx.stroke()
    for (let u = 0; u < 3; u++) {
      const uy = 294 + u * 48
      ctx.fillStyle = DARK
      drawRoundedRect(ctx, sx + 18, uy, 74, 24, 5)
      ctx.fill()
      ctx.fillStyle = ACCENT
      ctx.beginPath()
      ctx.arc(sx + 112, uy + 12, 7, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  const shape4 = sampleBlueprintCanvas(ctx, w, h, count)

  // 5: security — Concentric zero-trust defense shield with protected endpoint nodes
  resetCanvas()
  ctx.strokeStyle = DARK
  ctx.lineWidth = 4.5
  ctx.beginPath()
  ctx.arc(365, 255, 206, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.arc(365, 255, 162, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = BG
  ctx.strokeStyle = DARK
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.moveTo(365, 108)
  ctx.lineTo(476, 152)
  ctx.lineTo(476, 258)
  ctx.quadraticCurveTo(476, 348, 365, 404)
  ctx.quadraticCurveTo(254, 348, 254, 258)
  ctx.lineTo(254, 152)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.moveTo(324, 256)
  ctx.lineTo(354, 286)
  ctx.lineTo(414, 218)
  ctx.stroke()
  for (const [nx, ny] of [[365, 49], [571, 255], [365, 461], [159, 255]]) {
    ctx.fillStyle = ACCENT
    ctx.beginPath()
    ctx.arc(nx, ny, 14, 0, Math.PI * 2)
    ctx.fill()
  }
  const shape5 = sampleBlueprintCanvas(ctx, w, h, count)

  // 6: dpdpa — Encrypted data vault with consent-gate checkpoints and governance boundaries
  resetCanvas()
  ctx.strokeStyle = DARK
  ctx.lineWidth = 5
  drawRoundedRect(ctx, 48, 48, 634, 414, 22)
  ctx.stroke()
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(126, 166)
  ctx.lineTo(258, 255)
  ctx.moveTo(126, 344)
  ctx.lineTo(258, 255)
  ctx.moveTo(472, 255)
  ctx.lineTo(604, 166)
  ctx.moveTo(472, 255)
  ctx.lineTo(604, 344)
  ctx.stroke()
  for (const [cx, cy] of [[126, 166], [126, 344], [604, 166], [604, 344]]) {
    ctx.fillStyle = BG
    ctx.beginPath()
    ctx.arc(cx, cy, 24, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = DARK
    ctx.lineWidth = 5.5
    ctx.stroke()
    ctx.fillStyle = ACCENT
    ctx.beginPath()
    ctx.arc(cx, cy, 10, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = BG
  ctx.strokeStyle = DARK
  ctx.lineWidth = 7
  drawRoundedRect(ctx, 258, 128, 214, 254, 24)
  ctx.fill()
  ctx.stroke()
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.arc(365, 222, 36, Math.PI, 0)
  ctx.stroke()
  ctx.fillStyle = ACCENT
  drawRoundedRect(ctx, 315, 224, 100, 78, 12)
  ctx.fill()
  ctx.fillStyle = BG
  ctx.beginPath()
  ctx.arc(365, 263, 12, 0, Math.PI * 2)
  ctx.fill()
  const shape6 = sampleBlueprintCanvas(ctx, w, h, count)

  // 7: ai — Neural decision graph connecting LLM assistant node to ERP/CRM analytics streams
  resetCanvas()
  const leftNodes = [120, 255, 390]
  const rightNodes = [148, 362]
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 4.5
  for (const ly of leftNodes) {
    ctx.beginPath()
    ctx.moveTo(132, ly)
    ctx.lineTo(365, 255)
    ctx.stroke()
  }
  for (const ry of rightNodes) {
    ctx.beginPath()
    ctx.moveTo(365, 255)
    ctx.lineTo(598, ry)
    ctx.stroke()
  }
  for (const ly of leftNodes) {
    ctx.fillStyle = BG
    ctx.beginPath()
    ctx.arc(132, ly, 30, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = DARK
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.fillStyle = ACCENT
    ctx.beginPath()
    ctx.arc(132, ly, 12, 0, Math.PI * 2)
    ctx.fill()
  }
  for (const ry of rightNodes) {
    ctx.fillStyle = BG
    drawRoundedRect(ctx, 514, ry - 42, 152, 84, 14)
    ctx.fill()
    ctx.strokeStyle = DARK
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.fillStyle = ACCENT
    ctx.fillRect(538, ry - 14, 104, 12)
    ctx.fillStyle = DARK
    ctx.fillRect(538, ry + 8, 72, 10)
  }
  ctx.fillStyle = BG
  ctx.beginPath()
  ctx.arc(365, 255, 72, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = DARK
  ctx.lineWidth = 7
  ctx.stroke()
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.arc(365, 255, 44, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = ACCENT
  ctx.beginPath()
  ctx.arc(365, 255, 18, 0, Math.PI * 2)
  ctx.fill()
  const shape7 = sampleBlueprintCanvas(ctx, w, h, count)

  // 8: software — Modular API gateway linking custom SaaS/Laravel core to external integrations
  resetCanvas()
  ctx.fillStyle = BG
  drawRoundedRect(ctx, 224, 96, 282, 318, 18)
  ctx.fill()
  ctx.strokeStyle = DARK
  ctx.lineWidth = 7
  ctx.stroke()
  ctx.fillStyle = ACCENT
  drawRoundedRect(ctx, 258, 134, 214, 48, 10)
  ctx.fill()
  ctx.fillStyle = DARK
  drawRoundedRect(ctx, 258, 210, 214, 62, 10)
  ctx.fill()
  drawRoundedRect(ctx, 258, 298, 214, 72, 10)
  ctx.fill()
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 5.5
  for (const py of [158, 255, 352]) {
    ctx.beginPath()
    ctx.moveTo(148, py)
    ctx.lineTo(224, py)
    ctx.moveTo(506, py)
    ctx.lineTo(582, py)
    ctx.stroke()
    ctx.fillStyle = BG
    drawRoundedRect(ctx, 62, py - 26, 86, 52, 10)
    ctx.fill()
    ctx.strokeStyle = DARK
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.fillStyle = BG
    drawRoundedRect(ctx, 582, py - 26, 86, 52, 10)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = ACCENT
    ctx.lineWidth = 5.5
  }
  const shape8 = sampleBlueprintCanvas(ctx, w, h, count)

  // 9: strategy — Phased executive roadmap trajectory with audit and milestone checkpoints
  resetCanvas()
  ctx.strokeStyle = DARK
  ctx.lineWidth = 5
  drawRoundedRect(ctx, 44, 44, 642, 422, 18)
  ctx.stroke()
  ctx.lineWidth = 2.5
  ctx.strokeStyle = DARK
  for (let gx = 152; gx < 650; gx += 108) {
    ctx.beginPath()
    ctx.moveTo(gx, 66)
    ctx.lineTo(gx, 444)
    ctx.stroke()
  }
  for (let gy = 148; gy < 430; gy += 106) {
    ctx.beginPath()
    ctx.moveTo(66, gy)
    ctx.lineTo(664, gy)
    ctx.stroke()
  }
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.moveTo(116, 376)
  ctx.lineTo(260, 294)
  ctx.lineTo(428, 224)
  ctx.lineTo(594, 126)
  ctx.stroke()
  ctx.fillStyle = ACCENT
  ctx.beginPath()
  ctx.moveTo(612, 115)
  ctx.lineTo(572, 114)
  ctx.lineTo(596, 152)
  ctx.closePath()
  ctx.fill()
  for (const [sx, sy] of [[116, 376], [260, 294], [428, 224], [594, 126]]) {
    ctx.fillStyle = BG
    ctx.beginPath()
    ctx.arc(sx, sy, 20, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = DARK
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.fillStyle = ACCENT
    ctx.beginPath()
    ctx.arc(sx, sy, 9, 0, Math.PI * 2)
    ctx.fill()
  }
  const shape9 = sampleBlueprintCanvas(ctx, w, h, count)

  return [shape0, shape1, shape2, shape3, shape4, shape5, shape6, shape7, shape8, shape9]
}

function sampleAmbientDust(count) {
  const aDust = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    aDust[i * 3] = (Math.random() - 0.5) * 17.0      // x in [-8.5, 8.5]
    aDust[i * 3 + 1] = (Math.random() - 0.5) * 10.0   // y in [-5.0, 5.0]
    aDust[i * 3 + 2] = (Math.random() - 0.5) * 4.0    // z in [-2.0, 2.0]
  }
  return aDust
}

function sampleExperienceArrow(count, isMobileView, aspect, aRandom) {
  // Generate a small, sleek, minimalist Left Arrow (←) from 3 thin vector line segments
  const aWaveTarget = new Float32Array(count * 3)

  const visH = 2 * Math.tan((22.5 * Math.PI) / 180) * 7.5
  const visW = visH * aspect

  // Position cleanly in the open right-hand space with generous margin from the right edge
  const centerX = isMobileView ? 0.0 : visW * 0.24
  const centerY = isMobileView ? -0.35 : -0.05

  // 3 thin vector line segments inside a compact bounding box (width = 1.55, height = 0.95):
  // 1. Shaft: (-0.75, 0.0) to (+0.78, 0.0)
  // 2. Upper Head Wing: (-0.75, 0.0) to (-0.22, +0.46)
  // 3. Lower Head Wing: (-0.75, 0.0) to (-0.22, -0.46)
  const lShaft = 1.53
  const lWing = Math.hypot(0.53, 0.46) // ~0.7018
  const totalL = lShaft + 2 * lWing
  const pShaft = lShaft / totalL // ~0.5215
  const pUpper = (lShaft + lWing) / totalL // ~0.7608

  for (let i = 0; i < count; i++) {
    const isArrow = aRandom ? (aRandom[i] < 0.18) : (i < count * 0.18)

    if (isArrow) {
      // Pick one of the 3 segments proportionally by length
      const rSeg = Math.random()
      const t = Math.random()
      let lx = 0, ly = 0

      if (rSeg < pShaft) {
        // Horizontal shaft
        lx = -0.75 + t * 1.53
        ly = 0.0
      } else if (rSeg < pUpper) {
        // Upper head wing
        lx = -0.75 + t * 0.53
        ly = 0.0 + t * 0.46
      } else {
        // Lower head wing
        lx = -0.75 + t * 0.53
        ly = 0.0 - t * 0.46
      }

      // Tight Gaussian/radial thickness jitter: ±0.022 world units in X/Y, ±0.04 in Z
      const jx = (Math.random() - 0.5) * 0.044
      const jy = (Math.random() - 0.5) * 0.044
      const jz = (Math.random() - 0.5) * 0.08

      aWaveTarget[i * 3]     = centerX + lx + jx
      aWaveTarget[i * 3 + 1] = centerY + ly + jy
      aWaveTarget[i * 3 + 2] = jz
    } else {
      // Subtle Ambient Dust: softly across the right half of the viewport at very low opacity
      // x in [0, visW * 0.48], y in [-visH * 0.42, visH * 0.42], z in [-1.5, 1.0]
      const ax = isMobileView
        ? (Math.random() - 0.5) * (visW * 0.85)
        : Math.random() * (visW * 0.48)
      const ay = (Math.random() - 0.5) * (visH * 0.84)
      const az = -1.5 + Math.random() * 2.5

      aWaveTarget[i * 3]     = ax
      aWaveTarget[i * 3 + 1] = ay
      aWaveTarget[i * 3 + 2] = az
    }
  }

  return aWaveTarget
}

function sampleExperienceWave(count, isMobileView, aspect, aRandom) {
  return sampleExperienceArrow(count, isMobileView, aspect, aRandom)
}

async function initScene() {
  const canvas = canvasRef.value
  if (!canvas) return

  isMobile = window.innerWidth < 1024
  pointCount = isMobile ? 18000 : 50000
  const dpr = Math.min(window.devicePixelRatio || 1, 2)

  // 1. Load portrait, G logo mask, and What I Do browser illustration
  const imgPortrait = new Image()
  imgPortrait.crossOrigin = 'anonymous'
  imgPortrait.src = portraitWebp

  const imgLogo = new Image()
  imgLogo.crossOrigin = 'anonymous'
  imgLogo.src = gravityLogoMask

  const imgBrowser = new Image()
  imgBrowser.crossOrigin = 'anonymous'
  imgBrowser.src = whatIDoBrowserImg

  await Promise.all([
    new Promise((resolve) => {
      if (imgPortrait.complete && imgPortrait.naturalWidth > 0) resolve()
      else {
        imgPortrait.onload = resolve
        imgPortrait.onerror = resolve
      }
    }),
    new Promise((resolve) => {
      if (imgLogo.complete && imgLogo.naturalWidth > 0) resolve()
      else {
        imgLogo.onload = resolve
        imgLogo.onerror = resolve
      }
    }),
    new Promise((resolve) => {
      if (imgBrowser.complete && imgBrowser.naturalWidth > 0) resolve()
      else {
        imgBrowser.onload = resolve
        imgBrowser.onerror = resolve
      }
    })
  ])

  // 2. Pre-sample Forms:
  // Form 0: Portrait
  // Form 1: Name Banner Marquee Ticker
  // Form 2: G Logo inside Rotating Seal
  // Form 3: Browser Window Blueprint in What I Do Section
  const { aStart, aTarget, aBrightness, aRandom } = samplePortrait(imgPortrait, pointCount, isMobile)
  const { aNameTarget, totalSpan } = sampleNameBanner(pointCount, isMobile)
  loopSpanWorld = totalSpan
  const { aLogoTarget, aLogoType } = sampleGLogo(imgLogo, pointCount)
  whatIDoShapes = sampleAllWhatIDoShapes(imgBrowser, pointCount)
  currentWhatIDoIdx = whatIDoState.activeIndex || 0
  const initialWhatIDo = whatIDoShapes[currentWhatIDoIdx] || whatIDoShapes[0]
  const aBrowserData = new Float32Array(initialWhatIDo)
  const aBrowserDataNext = new Float32Array(initialWhatIDo)
  whatIDoSwitchT = 1.0
  const aDustTarget = sampleAmbientDust(pointCount)
  const aWaveTarget = sampleExperienceArrow(pointCount, isMobile, window.innerWidth / window.innerHeight, aRandom)

  // Linear particle index for uncorrelated hash2
  const aIndex = new Float32Array(pointCount)
  for (let i = 0; i < pointCount; i++) {
    aIndex[i] = i
  }

  // 3. Renderer & Camera (PerspectiveCamera(45) at z = 7.5)
  renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance'
  })
  renderer.setPixelRatio(dpr)
  renderer.setSize(window.innerWidth, window.innerHeight)

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100)
  camera.position.z = 7.5

  // 4. Geometry & Shader
  pointsGeo = new THREE.BufferGeometry()
  const geo = pointsGeo
  geo.setAttribute('position', new THREE.BufferAttribute(aStart, 3))
  geo.setAttribute('aTarget', new THREE.BufferAttribute(aTarget, 3))
  geo.setAttribute('aNameTarget', new THREE.BufferAttribute(aNameTarget, 3))
  geo.setAttribute('aLogoTarget', new THREE.BufferAttribute(aLogoTarget, 3))
  geo.setAttribute('aLogoType', new THREE.BufferAttribute(aLogoType, 1))
  geo.setAttribute('aBrowserData', new THREE.BufferAttribute(aBrowserData, 4))
  geo.setAttribute('aBrowserDataNext', new THREE.BufferAttribute(aBrowserDataNext, 4))
  geo.setAttribute('aDustTarget', new THREE.BufferAttribute(aDustTarget, 3))
  geo.setAttribute('aWaveTarget', new THREE.BufferAttribute(aWaveTarget, 3))
  geo.setAttribute('aBrightness', new THREE.BufferAttribute(aBrightness, 1))
  geo.setAttribute('aRandom', new THREE.BufferAttribute(aRandom, 1))
  geo.setAttribute('aIndex', new THREE.BufferAttribute(aIndex, 1))

  const basePointSize = isMobile ? 0.095 : 0.11
  const initVisH = 2 * Math.tan((45 * Math.PI) / 180 / 2) * 7.5
  const initVisW = initVisH * camera.aspect

  shaderMat = new THREE.ShaderMaterial({
    uniforms: {
      uMix: { value: 0.0 },
      uPreloadT: { value: preloaderState.coalesceT },
      uVisW: { value: initVisW },
      uVisH: { value: initVisH },
      uMorphName: { value: 0.0 },
      uMorphLogo: { value: 0.0 },
      uMorphWhatIDo: { value: 0.0 },
      uMorphExp: { value: 0.0 },
      uHistoryFade: { value: 0.0 },
      uGlobalAlpha: { value: 1.0 },
      uFooterT: { value: 0.0 },
      uFooterCenterY: { value: 0.0 },
      uReducedMotion: { value: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1.0 : 0.0 },
      uSealCenter: { value: new THREE.Vector2(-999, -999) },
      uSealRadius: { value: 0.55 },
      uWhatIDoCenter: { value: new THREE.Vector2(-999, -999) },
      uWhatIDoScale: { value: new THREE.Vector2(1.5, 1.0) },
      uWhatIDoSwitch: { value: 1.0 },
      uWhatIDoLensActive: { value: 0.0 },
      uWhatIDoLensWorld: { value: new THREE.Vector2(-999, -999) },
      uWhatIDoLensRadius: { value: 0.0 },
      uScrollDrift: { value: 0.0 },
      uLoopSpan: { value: loopSpanWorld },
      uTime: { value: 0.0 },
      uSize: { value: basePointSize },
      uPixelRatio: { value: dpr },
      uColor: { value: new THREE.Color('#ffffff') },
      uCursorWorld: { value: new THREE.Vector2(-999, -999) },
      uHoverActive: { value: 0.0 },
      uHeroRevealWorld: { value: new THREE.Vector2(-999, -999) },
      uHeroRevealRadius: { value: 0.0 },
      uLensWorld: { value: new THREE.Vector2(-999, -999) },
      uLensRadiusWorld: { value: 0.0 },
      uLensActive: { value: 0.0 },
      uExpLensActive: { value: 0.0 }
    },
    vertexShader: `
      attribute vec3 aTarget;          // Form 0: Hero Portrait
      attribute vec3 aNameTarget;      // Form 1: Name Banner
      attribute vec3 aLogoTarget;      // Form 2: G Logo inside Rotating Seal
      attribute float aLogoType;       // 1.0 for G contour, 0.0 for ambient dust
      attribute vec4 aBrowserData;     // Form 3: xyz + accent flag
      attribute vec4 aBrowserDataNext; // Form 3 next service: xyz + accent flag
      attribute vec3 aDustTarget;      // Form 4: Ambient Dust / Scatter
      attribute vec3 aWaveTarget;      // Form 5: 3D Undulating Experience Wave
      attribute float aBrightness;
      attribute float aRandom;
      attribute float aIndex;

      uniform float uMix;
      uniform float uPreloadT;
      uniform float uVisW;
      uniform float uVisH;
      uniform float uMorphName;
      uniform float uMorphLogo;
      uniform float uMorphWhatIDo;
      uniform float uMorphExp;
      uniform float uHistoryFade;
      uniform float uGlobalAlpha;
      uniform float uFooterT;
      uniform float uFooterCenterY;
      uniform float uReducedMotion;
      uniform vec2 uSealCenter;
      uniform float uSealRadius;
      uniform vec2 uWhatIDoCenter;
      uniform vec2 uWhatIDoScale;
      uniform float uWhatIDoSwitch;
      uniform float uWhatIDoLensActive;
      uniform vec2 uWhatIDoLensWorld;
      uniform float uWhatIDoLensRadius;
      uniform float uScrollDrift;
      uniform float uLoopSpan;
      uniform float uTime;
      uniform float uSize;
      uniform float uPixelRatio;
      uniform vec3 uColor;

      uniform vec2 uCursorWorld;
      uniform float uHoverActive;
      uniform vec2 uHeroRevealWorld;
      uniform float uHeroRevealRadius;

      uniform vec2 uLensWorld;
      uniform float uLensRadiusWorld;
      uniform float uLensActive;
      uniform float uExpLensActive;

      varying float vAlpha;
      varying vec3 vColor;

      vec2 hash2(float p) {
        vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.xx + p3.yz) * p3.zy);
      }

      void main() {
        // 1. Preloader coalescence (Dispersed ambient field -> Form 0 Hero portrait)
        vec2 pRnd = hash2(aIndex + 7.13);
        float swirlAngle = uTime * 0.35 + aRandom * 6.2831853;
        vec3 preloadOrigin = vec3(
          (pRnd.x - 0.5) * uVisW * 1.15 + cos(swirlAngle) * 0.35,
          (pRnd.y - 0.5) * uVisH * 1.15 + sin(swirlAngle) * 0.35,
          (aRandom - 0.5) * 3.2
        );
        float pEase = smoothstep(aRandom * 0.32, 0.68 + aRandom * 0.32, uPreloadT);
        pEase = 1.0 - pow(1.0 - pEase, 3.0);
        vec3 pos0 = mix(preloadOrigin, aTarget, pEase);

        // 2. Form 1: News-ticker continuous marquee moving to the left
        vec3 pos1 = aNameTarget;
        float halfSpan = uLoopSpan * 0.5;
        float shiftedX = pos1.x - uScrollDrift;
        // Continuous modulo wrap across uLoopSpan (never clips letters!)
        pos1.x = mod(mod(shiftedX + halfSpan, uLoopSpan) + uLoopSpan, uLoopSpan) - halfSpan;

        // Morph 1: Form 0 -> Form 1 (Portrait -> Name Banner)
        float m1 = smoothstep(aRandom * 0.18, 0.82 + aRandom * 0.18, uMorphName);
        vec3 pos = mix(pos0, pos1, m1);

        // 3. Form 2: Light G Logo placed inside the Rotating Seal (Section 02)
        vec3 posLogo = vec3(
          uSealCenter.x + aLogoTarget.x * uSealRadius,
          uSealCenter.y + aLogoTarget.y * uSealRadius,
          aLogoTarget.z
        );

        // Morph 2: Name Banner -> G Logo inside the Rotating Seal
        float mLogo = smoothstep(aRandom * 0.20, 0.80 + aRandom * 0.20, uMorphLogo);

        // Organic scatter impulse during transition to seal
        float scatterWeight = sin(mLogo * 3.14159265);
        vec3 scatterOffset = aDustTarget * (scatterWeight * 0.85);
        scatterOffset.x += sin(uTime * 1.6 + aRandom * 6.28) * (scatterWeight * 0.28);
        scatterOffset.y += cos(uTime * 1.4 + aRandom * 6.28) * (scatterWeight * 0.28);

        pos = mix(pos, posLogo, mLogo) + scatterOffset;

        // Subtle organic breathing drift in the logo
        if (mLogo > 0.05 && uMorphWhatIDo < 0.1) {
          pos.x += sin(uTime * 1.8 + aRandom * 6.28) * (0.012 * mLogo);
          pos.y += cos(uTime * 1.5 + aRandom * 6.28) * (0.012 * mLogo);
        }

        // Interactive cursor flocking in Section 02 (only before What I Do)
        float flight = 0.0;
        if (uMorphLogo > 0.5 && uMorphWhatIDo < 0.2 && uLensActive > 0.001 && uLensRadiusWorld > 0.01) {
          flight = smoothstep(aRandom * 0.15, 0.85 + aRandom * 0.15, uLensActive);

          vec2 rnd = hash2(aIndex + 7.13);
          float rNorm = sqrt(rnd.x);
          float rLens = rNorm * (uLensRadiusWorld * 0.98);
          float theta = rnd.y * 6.2831853 + uTime * 0.25;

          vec3 posCursor = vec3(
            uLensWorld.x + cos(theta) * rLens,
            uLensWorld.y + sin(theta) * rLens,
            0.05
          );

          float transitArc = sin(flight * 3.14159265);
          vec3 transitDisp = vec3(
            sin(uTime * 3.2 + aRandom * 6.28) * 0.16,
            cos(uTime * 2.6 + aRandom * 6.28) * 0.16,
            0.0
          ) * transitArc;

          pos = mix(pos, posCursor, flight) + transitDisp;
        }

        // 4. Form 3: Per-Service Blueprint Illustration in Section (02) WHAT I DO
        float mWhatIDoSwitch = smoothstep(aRandom * 0.20, 0.80 + aRandom * 0.20, uWhatIDoSwitch);
        vec3 localBrowser = mix(aBrowserData.xyz, aBrowserDataNext.xyz, mWhatIDoSwitch);
        float switchArc = sin(mWhatIDoSwitch * 3.14159265);
        localBrowser.x += sin(uTime * 3.0 + aRandom * 6.28) * (switchArc * 0.06);
        localBrowser.y += cos(uTime * 2.6 + aRandom * 6.28) * (switchArc * 0.06);
        localBrowser.z += switchArc * (aRandom - 0.5) * 0.35;
        float browserAccent = mix(aBrowserData.w, aBrowserDataNext.w, mWhatIDoSwitch);

        vec3 posBrowser = vec3(
          uWhatIDoCenter.x + localBrowser.x * uWhatIDoScale.x,
          uWhatIDoCenter.y + localBrowser.y * uWhatIDoScale.y,
          localBrowser.z
        );

        // Morph 3: G logo -> Browser Illustration
        float mWhatIDo = smoothstep(aRandom * 0.18, 0.82 + aRandom * 0.18, uMorphWhatIDo);

        // Downward particle cascade shower as requested by user
        float cascadeWeight = sin(mWhatIDo * 3.14159265);
        vec3 cascade = vec3(
          sin(uTime * 2.4 + aRandom * 6.28) * (cascadeWeight * 0.35),
          -1.4 * cascadeWeight + cos(uTime * 1.8 + aRandom * 6.28) * (cascadeWeight * 0.25),
          0.0
        );

        // Interactive inspection lens on browser illustration (video frame 22)
        if (uMorphWhatIDo > 0.6 && uWhatIDoLensActive > 0.01 && uWhatIDoLensRadius > 0.01) {
          vec2 diff = posBrowser.xy - uWhatIDoLensWorld;
          float dist = length(diff);
          if (dist < uWhatIDoLensRadius) {
            float push = (uWhatIDoLensRadius - dist) * 0.85;
            posBrowser.xy += normalize(diff + vec2(0.001, 0.001)) * push;
            posBrowser.z += push * 0.25;
          }
        }

        pos = mix(pos, posBrowser, mWhatIDo) + cascade;

        // 5. Form 4: 3D Minimalist Sleek Arrow (Section 03 Experience)
        float mExp = smoothstep(aRandom * 0.18, 0.82 + aRandom * 0.18, uMorphExp);
        vec3 wavePos = aWaveTarget;

        // Gentle horizontal/organic breathing drift when idle
        if (aRandom < 0.18) {
          wavePos.x += sin(uTime * 1.1 + aRandom * 6.28) * 0.025;
          wavePos.y += cos(uTime * 0.9 + aRandom * 6.28) * 0.015;
        } else {
          wavePos.x += sin(uTime * 0.4 + aRandom * 6.28) * 0.04;
          wavePos.y += cos(uTime * 0.5 + aRandom * 6.28) * 0.04;
        }

        float lensT = smoothstep(0.0, 1.0, uExpLensActive);
        float expTravel = 0.0;
        if (mExp > 0.05 && uLensRadiusWorld > 0.001) {
          vec2 rnd = hash2(aIndex + 3.17);
          float r = sqrt(rnd.x) * uLensRadiusWorld * 0.97;
          float theta = rnd.y * 6.2831853 + uTime * 0.4;
          vec2 jitter = vec2(
            sin(uTime * 1.7 + rnd.y * 23.0),
            cos(uTime * 1.5 + rnd.x * 19.0)
          ) * 0.025 * lensT;
          vec3 discPos = vec3(
            uLensWorld.x + cos(theta) * r + jitter.x,
            uLensWorld.y + sin(theta) * r + jitter.y,
            (rnd.x - 0.5) * 0.12
          );

          expTravel = smoothstep(aRandom * 0.25, 0.75 + aRandom * 0.25, lensT);
          wavePos = mix(wavePos, discPos, expTravel);
        }

        pos = mix(pos, wavePos, mExp);

        // Hero cursor dispersion & photo reveal spotlight clearing
        float heroRevealDist = 999.0;
        if (uHeroRevealRadius > 0.001 && uMorphName < 0.25 && uFooterT <= 0.001) {
          vec2 rDiff = pos.xy - uHeroRevealWorld;
          heroRevealDist = length(rDiff);
          if (heroRevealDist < uHeroRevealRadius) {
            float push = smoothstep(uHeroRevealRadius, uHeroRevealRadius * 0.1, heroRevealDist) * 0.24;
            pos.xy += normalize(rDiff + vec2(0.001, 0.001)) * push;
            pos.z += push * 0.12;
          }
        } else if (uHoverActive > 0.01 && uMorphName < 0.2) {
          vec2 diff = pos.xy - uCursorWorld;
          float dist = length(diff);
          if (dist < 1.3) {
            float push = smoothstep(1.3, 0.1, dist) * 0.18;
            pos.xy += normalize(diff + vec2(0.001, 0.001)) * push;
            pos.z += push * 0.12;
          }
        }

        // 6. Form 5: Falling Particle Name + Continuous Horizontal Marquee in Closing Footer
        float footerEasedFall = 0.0;
        if (uFooterT > 0.001) {
          float activeTime = uReducedMotion > 0.5 ? 0.0 : uTime;
          float halfSpanF = uLoopSpan * 0.5;
          float driftedX = mod(mod(aNameTarget.x - activeTime * 0.42 + halfSpanF, uLoopSpan) + uLoopSpan, uLoopSpan) - halfSpanF;
          vec3 targetNamePos = vec3(driftedX, (aNameTarget.y - 0.58) + uFooterCenterY, aNameTarget.z);

          float fallT = smoothstep(aRandom * 0.38, 0.62 + aRandom * 0.38, uFooterT);
          footerEasedFall = uReducedMotion > 0.5 ? 1.0 : (1.0 - pow(1.0 - fallT, 3.0));

          vec3 fallOrigin = vec3(
            targetNamePos.x + (fract(aRandom * 37.3) - 0.5) * 1.4,
            targetNamePos.y + 2.6 + aRandom * 4.2,
            targetNamePos.z + (aRandom - 0.5) * 1.2
          );

          vec3 footerPos = mix(fallOrigin, targetNamePos, footerEasedFall);
          footerPos.y += sin(activeTime * 1.2 + aRandom * 6.2831) * 0.012 * footerEasedFall;
          pos = footerPos;
        }

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        // Particle Sizing:
        float normalSize = clamp(aBrightness * uSize * (200.0 / -mvPosition.z), 1.0, 3.2 * uPixelRatio);
        float nameSize = clamp(2.2 * uPixelRatio, 1.4, 2.6 * uPixelRatio);
        float logoSize = aLogoType > 0.5 ? clamp(1.2 * uPixelRatio, 1.0, 1.6 * uPixelRatio) : (0.9 * uPixelRatio);
        float lensSize = clamp(1.25 * uPixelRatio * (200.0 / -mvPosition.z * 0.04), 1.1, 2.4 * uPixelRatio);
        float browserSize = browserAccent > 0.5 ? clamp(1.65 * uPixelRatio, 1.25, 2.2 * uPixelRatio) : clamp(1.5 * uPixelRatio, 1.15, 2.0 * uPixelRatio);

        float expArrowSize = clamp(1.85 * uPixelRatio, 1.1, 2.1 * uPixelRatio);
        float expDustSize = clamp(1.15 * uPixelRatio, 0.8, 1.35 * uPixelRatio);
        float expBaseSize = (aRandom < 0.18) ? expArrowSize : expDustSize;
        float expSize = mix(expBaseSize, lensSize, expTravel);

        float isName = (1.0 - mLogo) * m1;
        float currentSize = mix(normalSize, nameSize, isName);
        currentSize = mix(currentSize, logoSize, mLogo);
        currentSize = mix(currentSize, lensSize, flight);
        currentSize = mix(currentSize, browserSize, mWhatIDo);
        currentSize = mix(currentSize, expSize, mExp);
        gl_PointSize = currentSize;

        // Particle Alpha:
        float heroAlpha = clamp(aBrightness * 1.15, 0.18, 0.98) * mix(0.32, 1.0, pEase);
        float nameAlpha = 0.88;
        float logoAlpha = aLogoType > 0.5 ? 0.42 : 0.05;
        float lensAlpha = 0.26;
        float browserAlpha = browserAccent > 0.5 ? 0.96 : 0.92;

        float expBaseAlpha = (aRandom < 0.18) ? 0.78 : 0.07;
        float expAlpha = mix(expBaseAlpha, 0.88, expTravel);
        if (uHistoryFade > 0.001) {
          expAlpha = mix(expAlpha, 0.0, uHistoryFade);
        }

        float currentAlpha = mix(heroAlpha, nameAlpha, isName);
        currentAlpha = mix(currentAlpha, logoAlpha, mLogo);
        currentAlpha = mix(currentAlpha, lensAlpha, flight);
        currentAlpha = mix(currentAlpha, browserAlpha, mWhatIDo);
        currentAlpha = mix(currentAlpha, expAlpha, mExp);
        vAlpha = currentAlpha * uGlobalAlpha;

        if (uHeroRevealRadius > 0.001 && uMorphName < 0.25 && uFooterT <= 0.001) {
          float revealFade = smoothstep(uHeroRevealRadius * 0.35, uHeroRevealRadius * 1.05, heroRevealDist);
          vAlpha *= mix(revealFade, 1.0, m1);
        }

        // Color blending:
        // Periwinkle banner color: rgb(0.369, 0.361, 0.902) (#5e5ce6)
        vec3 purpleColor = vec3(0.369, 0.361, 0.902);
        vec3 expColor = vec3(1.0); // crisp #ffffff
        vec3 whatIDoColor = mix(uColor, purpleColor, browserAccent);
        vec3 activeColor = mix(uColor, whatIDoColor, mWhatIDo * (1.0 - mExp));
        vColor = mix(activeColor, expColor, mExp);

        if (uFooterT > 0.001) {
          gl_PointSize = clamp(2.1 * uPixelRatio, 1.1, 2.3 * uPixelRatio);
          vAlpha = mix(0.25, 0.90, footerEasedFall) * uGlobalAlpha;
          vColor = vec3(1.0);
        }
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec2 coord = gl_PointCoord - vec2(0.5);
        float dist = length(coord);
        if (dist > 0.5) discard;
        float strength = smoothstep(0.5, 0.12, dist);
        gl_FragColor = vec4(vColor, vAlpha * strength);
      }
    `,
    transparent: true,
    depthWrite: false
  })

  pointsMesh = new THREE.Points(geo, shaderMat)
  pointsMesh.frustumCulled = false
  scene.add(pointsMesh)

  // 5. Entrance Trigger
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReduced) {
    mixProgress = 1.0
    shaderMat.uniforms.uMix.value = 1.0
  } else {
    const startMorph = () => {
      if (!morphStartTime) {
        morphStartTime = performance.now()
      }
    }
    if (document.documentElement.classList.contains('is-loaded')) {
      setTimeout(startMorph, 150)
    } else {
      window.addEventListener('app:loaded', () => setTimeout(startMorph, 100), { once: true })
      setTimeout(startMorph, 350)
    }
  }

  // 6. Interaction listeners
  window.addEventListener('mousemove', onMouseMove, { passive: true })
  window.addEventListener('resize', onResize)

  // 7. Render Loop
  const startTime = performance.now()
  lastFrameTime = startTime

  function tick(now) {
    const elapsed = (now - startTime) * 0.001
    const dt = lastFrameTime ? Math.min(0.1, (now - lastFrameTime) * 0.001) : 0.016
    lastFrameTime = now

    if (morphStartTime && mixProgress < 1.0) {
      const morphElapsed = now - morphStartTime
      const rawT = Math.min(1.0, morphElapsed / MORPH_DURATION)
      mixProgress = easeOutCubic(rawT)
      shaderMat.uniforms.uMix.value = mixProgress
    }

    // Scroll progress s = scrollY / vh
    const vh = window.innerHeight || 800
    const s = scrollState.y / vh

    // uMorphName = smoothstep(0.06, 0.40, s)
    let uMorphName = 0.0
    if (s > 0.06) {
      const p = Math.min(1.0, (s - 0.06) / 0.34)
      uMorphName = p * p * (3.0 - 2.0 * p)
    }

    // uMorphLogo = smoothstep(0.44, 0.82, s)
    let uMorphLogo = 0.0
    if (s > 0.44) {
      const p = Math.min(1.0, (s - 0.44) / 0.38)
      uMorphLogo = p * p * (3.0 - 2.0 * p)
    }

    // uMorphWhatIDo = smoothstep(1.02, 1.58, s)
    let uMorphWhatIDo = 0.0
    if (s > 1.02) {
      const p = Math.min(1.0, (s - 1.02) / 0.56)
      uMorphWhatIDo = p * p * (3.0 - 2.0 * p)
    }

    // Experience Section detection & History Section complete particle fade-out
    const expEl = document.getElementById('experience')
    const historyEl = document.getElementById('history-section') || document.querySelector('.history-section')
    let uMorphExp = 0.0
    let uHistoryFade = 0.0
    let historyFadeOut = 0.0

    if (expEl) {
      const rect = expEl.getBoundingClientRect()
      if (rect.top <= vh * 0.78) {
        const p = Math.min(1.0, Math.max(0.0, (vh * 0.78 - rect.top) / (vh * 0.60)))
        uMorphExp = p * p * (3.0 - 2.0 * p)
      }
    }

    if (historyEl) {
      const hRect = historyEl.getBoundingClientRect()
      const historyTop = hRect.top
      // fadeOut = smoothstep(vh * 0.95, vh * 0.45, historyTop)
      if (historyTop <= vh * 0.45) {
        historyFadeOut = 1.0
      } else if (historyTop >= vh * 0.95) {
        historyFadeOut = 0.0
      } else {
        const t = (vh * 0.95 - historyTop) / (vh * 0.50)
        historyFadeOut = t * t * (3.0 - 2.0 * t)
      }
      uHistoryFade = historyFadeOut
    } else if (expEl) {
      const rect = expEl.getBoundingClientRect()
      if (rect.top < -vh * 0.35) {
        const hFade = Math.min(1.0, Math.max(0.0, (-rect.top - vh * 0.35) / (vh * 0.65)))
        uHistoryFade = hFade * hFade * (3.0 - 2.0 * hFade)
        historyFadeOut = uHistoryFade
      }
    }

    let uGlobalAlpha = Math.max(0.0, Math.min(1.0, 1.0 - historyFadeOut))

    // Ensure zero particles float over #digest or #contact before footer enters view
    const digestEl = document.getElementById('digest')
    const contactEl = document.getElementById('contact')
    if (
      (digestEl && digestEl.getBoundingClientRect().top < vh * 0.92) ||
      (contactEl && contactEl.getBoundingClientRect().top < vh * 0.92)
    ) {
      uGlobalAlpha = 0.0
    }

    // Closing Footer Particle Name Stage detection
    const footerStageEl = document.getElementById('footer-name-stage') || document.querySelector('.footer-name-stage')
    let footerT = 0.0
    let footerCenterY = 0.0
    if (footerStageEl) {
      const fRect = footerStageEl.getBoundingClientRect()
      footerT = Math.min(1.0, Math.max(0.0, (vh - fRect.top) / (vh * 0.58)))
      if (footerT > 0.001) {
        const stageCenterPx = fRect.top + fRect.height * 0.5
        const visH = 2 * Math.tan((45 * Math.PI) / 180 / 2) * 7.5
        footerCenterY = (0.5 - stageCenterPx / vh) * visH
        const fp = Math.min(1.0, footerT / 0.35)
        const footerAlpha = fp * fp * (3.0 - 2.0 * fp)
        uGlobalAlpha = Math.max(uGlobalAlpha, footerAlpha)
      }
    }

    // bgT = smoothstep(0.52, 0.92, s): #ffffff -> #0a0a0a (vec3(0.04))
    let bgT = 0.0
    if (s > 0.52) {
      const p = Math.min(1.0, (s - 0.52) / 0.40)
      bgT = p * p * (3.0 - 2.0 * p)
    }
    const col = footerT > 0.001 ? 1.0 : 1.0 + (0.04 - 1.0) * bgT

    shaderMat.uniforms.uPreloadT.value = preloaderState.coalesceT
    if (camera) {
      const curVisH = 2 * Math.tan((45 * Math.PI) / 180 / 2) * 7.5
      shaderMat.uniforms.uVisH.value = curVisH
      shaderMat.uniforms.uVisW.value = curVisH * camera.aspect
    }
    shaderMat.uniforms.uMorphName.value = uMorphName
    shaderMat.uniforms.uMorphLogo.value = uMorphLogo
    shaderMat.uniforms.uMorphWhatIDo.value = uMorphWhatIDo
    shaderMat.uniforms.uMorphExp.value = uMorphExp
    shaderMat.uniforms.uHistoryFade.value = uHistoryFade
    shaderMat.uniforms.uGlobalAlpha.value = uGlobalAlpha
    shaderMat.uniforms.uFooterT.value = footerT
    shaderMat.uniforms.uFooterCenterY.value = footerCenterY
    shaderMat.uniforms.uSealCenter.value.set(sealState.worldX, sealState.worldY)
    shaderMat.uniforms.uSealRadius.value = sealState.worldR
    shaderMat.uniforms.uWhatIDoCenter.value.set(whatIDoState.worldX, whatIDoState.worldY)
    shaderMat.uniforms.uWhatIDoScale.value.set(whatIDoState.worldScaleX, whatIDoState.worldScaleY)

    // Smooth morph between the 6 What I Do service blueprints
    if (whatIDoShapes.length > 0) {
      const targetIdx = Math.max(0, Math.min(whatIDoShapes.length - 1, whatIDoState.activeIndex || 0))
      if (targetIdx !== currentWhatIDoIdx && pointsGeo) {
        const curNext = pointsGeo.attributes.aBrowserDataNext.array
        pointsGeo.attributes.aBrowserData.copyArray(curNext)
        pointsGeo.attributes.aBrowserData.needsUpdate = true

        const nextShape = whatIDoShapes[targetIdx]
        pointsGeo.attributes.aBrowserDataNext.copyArray(nextShape)
        pointsGeo.attributes.aBrowserDataNext.needsUpdate = true

        currentWhatIDoIdx = targetIdx
        whatIDoSwitchT = 0.0
      }
      if (whatIDoSwitchT < 1.0) {
        whatIDoSwitchT = Math.min(1.0, whatIDoSwitchT + dt * 2.2)
      }
      shaderMat.uniforms.uWhatIDoSwitch.value = whatIDoSwitchT
    }

    shaderMat.uniforms.uWhatIDoLensActive.value = whatIDoState.lensActive ? 1.0 : 0.0
    shaderMat.uniforms.uWhatIDoLensWorld.value.set(whatIDoState.lensWorldX, whatIDoState.lensWorldY)
    shaderMat.uniforms.uWhatIDoLensRadius.value = whatIDoState.lensWorldR
    shaderMat.uniforms.uColor.value.setRGB(col, col, col)

    // Continuous news ticker movement to the left: ~0.95 world units per sec
    const scrollVel = Math.abs(scrollState.velocity || 0)
    marqueeOffset += dt * 0.95 + scrollVel * 0.002
    shaderMat.uniforms.uScrollDrift.value = marqueeOffset

    // Hover lens state in Section 02 (About)
    const isAboutLens = lens.section === 'about' && lens.r > 0.5
    const lensFactor = Math.min(1.0, lens.r / 185.0)
    shaderMat.uniforms.uLensActive.value = isAboutLens ? lensFactor : 0.0
    if (isAboutLens) {
      shaderMat.uniforms.uLensWorld.value.set(lens.worldX, lens.worldY)
      shaderMat.uniforms.uLensRadiusWorld.value = lens.worldR
    }

    // Hover lens state in Section 04 (Experience)
    const isExpLens = lens.section === 'experience' && lens.r > 0.5
    const expLensFactor = Math.min(1.0, lens.r / 200.0)
    shaderMat.uniforms.uExpLensActive.value = isExpLens ? expLensFactor : 0.0
    if (isExpLens) {
      shaderMat.uniforms.uLensWorld.value.set(lens.worldX, lens.worldY)
      shaderMat.uniforms.uLensRadiusWorld.value = lens.worldR
    }

    isExperienceActive.value = uMorphExp > 0.05 && uHistoryFade < 0.95

    if (!isAboutLens && !isExpLens) {
      shaderMat.uniforms.uLensRadiusWorld.value = 0.0
    }

    if (uMorphName < 0.2 && heroReveal.active) {
      shaderMat.uniforms.uHeroRevealWorld.value.set(heroReveal.worldX, heroReveal.worldY)
      shaderMat.uniforms.uHeroRevealRadius.value = heroReveal.worldR
    } else {
      shaderMat.uniforms.uHeroRevealRadius.value = 0.0
    }

    // Smooth 3D cursor tilt with lerp 0.07 per frame
    mouseX += (targetMouseX - mouseX) * 0.07
    mouseY += (targetMouseY - mouseY) * 0.07

    if (pointsMesh) {
      const tiltScale = footerT > 0.001 ? 0.0 : (1.0 - uMorphName * 0.8)
      pointsMesh.rotation.y = (mouseX * 0.11 + Math.sin(elapsed * 0.35) * 0.02) * tiltScale
      pointsMesh.rotation.x = (-mouseY * 0.07 + Math.cos(elapsed * 0.3) * 0.015) * tiltScale
    }

    if (mouseMoved && camera) {
      const vFOV = (camera.fov * Math.PI) / 180
      const visibleHeight = 2 * Math.tan(vFOV / 2) * camera.position.z
      const visibleWidth = visibleHeight * camera.aspect
      const cursorX = (mouseX * visibleWidth) / 2
      const cursorY = (mouseY * visibleHeight) / 2
      shaderMat.uniforms.uCursorWorld.value.set(cursorX, cursorY)
      shaderMat.uniforms.uHoverActive.value = 1.0
    }

    shaderMat.uniforms.uTime.value = elapsed

    renderer.render(scene, camera)
    animFrameId = requestAnimationFrame(tick)
  }

  animFrameId = requestAnimationFrame(tick)
}

function onMouseMove(e) {
  mouseMoved = true
  targetMouseX = (e.clientX / window.innerWidth) * 2 - 1
  targetMouseY = -(e.clientY / window.innerHeight) * 2 + 1
}

function onResize() {
  if (!renderer || !camera || !shaderMat) return
  isMobile = window.innerWidth < 1024
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  renderer.setPixelRatio(dpr)
  renderer.setSize(window.innerWidth, window.innerHeight)
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  const basePointSize = isMobile ? 0.095 : 0.11
  shaderMat.uniforms.uSize.value = basePointSize
  shaderMat.uniforms.uPixelRatio.value = dpr

  if (pointsGeo && camera) {
    const { aNameTarget: newName, totalSpan: newSpan } = sampleNameBanner(pointCount, isMobile)
    loopSpanWorld = newSpan
    shaderMat.uniforms.uLoopSpan.value = newSpan
    pointsGeo.attributes.aNameTarget.copyArray(newName)
    pointsGeo.attributes.aNameTarget.needsUpdate = true

    const aRandomAttr = pointsGeo.attributes.aRandom ? pointsGeo.attributes.aRandom.array : null
    const newWave = sampleExperienceArrow(pointCount, isMobile, camera.aspect, aRandomAttr)
    pointsGeo.attributes.aWaveTarget.copyArray(newWave)
    pointsGeo.attributes.aWaveTarget.needsUpdate = true
  }
}

onMounted(() => {
  initScene()
})

onUnmounted(() => {
  if (animFrameId) cancelAnimationFrame(animFrameId)
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('resize', onResize)
  if (renderer) {
    renderer.dispose()
  }
})
</script>

<template>
  <div class="particle-fixed-layer" :style="{ zIndex: isExperienceActive ? 3 : 15 }" aria-hidden="true">
    <canvas ref="canvasRef" class="particle-canvas"></canvas>
  </div>
</template>

<style scoped>
.particle-fixed-layer {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 15;
  overflow: hidden;
}

.particle-canvas {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
