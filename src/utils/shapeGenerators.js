const clamp = (v, a, b) => Math.min(Math.max(v, a), b)

// forms[k].top = section top in document px.
// Each morph runs while that top moves from the bottom of the screen to 30% from the top.
export function morphState(forms, scrollY, vh) {
  if (!forms || forms.length < 2) return [0, 0, 0]
  for (let k = 1; k < forms.length; k++) {
    const p = clamp((scrollY + vh - forms[k].top) / (vh * 0.7), 0, 1)
    if (p < 1) return [k - 1, k, p]
  }
  return [forms.length - 2, forms.length - 1, 1]
}

// source: an img or a canvas with transparent background
export function sampleSource(source, size = 256, worldW = 6, count = 15000) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  ctx.drawImage(source, 0, 0, size, size)
  const { data } = ctx.getImageData(0, 0, size, size)
  const pts = []

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (data[(y * size + x) * 4 + 3] > 110) {
        pts.push([x, y])
      }
    }
  }

  const out = new Float32Array(count * 3)
  if (pts.length === 0) {
    // fallback points
    for (let i = 0; i < count; i++) {
      out[i * 3] = (Math.random() - 0.5) * worldW
      out[i * 3 + 1] = (Math.random() - 0.5) * worldW
      out[i * 3 + 2] = (Math.random() - 0.5) * 0.2
    }
    return out
  }

  for (let i = 0; i < count; i++) {
    const [x, y] = pts[(Math.random() * pts.length) | 0]
    out[i * 3] = (x / size - 0.5) * worldW + (Math.random() - 0.5) * 0.05
    out[i * 3 + 1] = -(y / size - 0.5) * worldW + (Math.random() - 0.5) * 0.05
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.25
  }
  return out
}

export function createHeroLineForm(count = 15000, worldW = 6) {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const t = (i / count) * 2 - 1
    const x = t * (worldW * 0.8)
    const wave = Math.sin(t * Math.PI * 4) * 0.25 + Math.cos(t * Math.PI * 8) * 0.08
    const y = wave + (Math.random() - 0.5) * 0.15
    const z = (Math.random() - 0.5) * 0.3
    out[i * 3] = x
    out[i * 3 + 1] = y
    out[i * 3 + 2] = z
  }
  return out
}

export function createEmblemCanvas(size = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.strokeStyle = '#ffffff'

  // Draw geometric GIS Gravity emblem: outer circle + nested interlocking diamond & core
  const mid = size / 2
  ctx.lineWidth = 14
  ctx.beginPath()
  ctx.arc(mid, mid, 100, 0, Math.PI * 2)
  ctx.stroke()

  ctx.lineWidth = 10
  ctx.beginPath()
  ctx.moveTo(mid, mid - 75)
  ctx.lineTo(mid + 75, mid)
  ctx.lineTo(mid, mid + 75)
  ctx.lineTo(mid - 75, mid)
  ctx.closePath()
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(mid, mid, 30, 0, Math.PI * 2)
  ctx.fill()

  return c
}

export function createNetworkCanvas(size = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.strokeStyle = '#ffffff'

  const mid = size / 2
  // Draw global network globe with latitude & longitude arches
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.arc(mid, mid, 95, 0, Math.PI * 2)
  ctx.stroke()

  // Longitude ellipse
  ctx.beginPath()
  ctx.ellipse(mid, mid, 40, 95, 0, 0, Math.PI * 2)
  ctx.stroke()

  // Latitude lines
  ctx.beginPath()
  ctx.moveTo(mid - 85, mid - 40)
  ctx.lineTo(mid + 85, mid - 40)
  ctx.moveTo(mid - 95, mid)
  ctx.lineTo(mid + 95, mid)
  ctx.moveTo(mid - 85, mid + 40)
  ctx.lineTo(mid + 85, mid + 40)
  ctx.stroke()

  // Hub nodes (Thrissur and Newcastle)
  ctx.beginPath()
  ctx.arc(mid - 35, mid - 20, 12, 0, Math.PI * 2)
  ctx.arc(mid + 45, mid + 15, 12, 0, Math.PI * 2)
  ctx.fill()

  return c
}

export function createTextCanvas(text = 'SREEJITH V.S', size = 256) {
  const c = document.createElement('canvas')
  c.width = size * 2
  c.height = size
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '900 68px "Inter", "Arial", sans-serif'
  ctx.fillText(text, c.width / 2, c.height / 2 - 20)

  ctx.font = '700 28px "JetBrains Mono", monospace'
  ctx.fillText('GRAVITY INNOVATIVE', c.width / 2, c.height / 2 + 35)

  return c
}
