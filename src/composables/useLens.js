import { reactive } from 'vue'

const H_VIS = 6.213203435596427 // 2 * 7.5 * tan(22.5 deg) at camera z = 7.5

export const heroReveal = reactive({
  active: false,
  worldX: -999,
  worldY: -999,
  worldR: 0
})

export function setHeroRevealWorld(clientX, clientY, radiusPx, opacity) {
  if (typeof window === 'undefined') return
  const h = window.innerHeight || 1
  const w = window.innerWidth || 1
  heroReveal.active = radiusPx > 0.5 && opacity > 0.02
  heroReveal.worldX = ((clientX - w * 0.5) / h) * H_VIS
  heroReveal.worldY = -((clientY - h * 0.5) / h) * H_VIS
  heroReveal.worldR = (radiusPx / h) * H_VIS * Math.max(0, Math.min(1, opacity))
}

export const sealState = reactive({
  screenX: -999,
  screenY: -999,
  worldX: 0,
  worldY: 0,
  worldR: 0.55
})

export function setSealPosition(cx, cy) {
  sealState.screenX = cx
  sealState.screenY = cy
  if (typeof window !== 'undefined') {
    const h = window.innerHeight || 1
    const w = window.innerWidth || 1
    sealState.worldX = ((cx - w * 0.5) / h) * H_VIS
    sealState.worldY = -((cy - h * 0.5) / h) * H_VIS
    sealState.worldR = (52 / h) * H_VIS // 52px radius inside 124px core
  }
}

export const whatIDoState = reactive({
  activeIndex: 0,
  screenX: -999,
  screenY: -999,
  worldX: 0,
  worldY: 0,
  worldScaleX: 2.2,
  worldScaleY: 1.5,
  lensActive: false,
  lensWorldX: 0,
  lensWorldY: 0,
  lensWorldR: 0
})

export function setWhatIDoIndex(idx) {
  whatIDoState.activeIndex = idx
}

export function setWhatIDoPosition(cx, cy, width, height) {
  whatIDoState.screenX = cx
  whatIDoState.screenY = cy
  if (typeof window !== 'undefined') {
    const h = window.innerHeight || 1
    const w = window.innerWidth || 1
    whatIDoState.worldX = ((cx - w * 0.5) / h) * H_VIS
    whatIDoState.worldY = -((cy - h * 0.5) / h) * H_VIS
    whatIDoState.worldScaleX = (width / h) * H_VIS * 0.5
    whatIDoState.worldScaleY = (height / h) * H_VIS * 0.5
  }
}

export function setWhatIDoLens(clientX, clientY, active) {
  whatIDoState.lensActive = active
  if (typeof window !== 'undefined') {
    const h = window.innerHeight || 1
    const w = window.innerWidth || 1
    whatIDoState.lensWorldX = ((clientX - w * 0.5) / h) * H_VIS
    whatIDoState.lensWorldY = -((clientY - h * 0.5) / h) * H_VIS
    whatIDoState.lensWorldR = (90 / h) * H_VIS // 90px lens radius inside illustration
  }
}

export function deactivateWhatIDoLens() {
  whatIDoState.lensActive = false
  whatIDoState.lensWorldR = 0
}

export const lens = reactive({
  x: -999,
  y: -999,
  r: 0,
  active: false,
  section: 'hero',
  worldX: -999,
  worldY: -999,
  worldR: 0,
  worldVelX: 0,
  worldVelY: 0
})

let tx = -999
let ty = -999
let prevTx = -999
let prevTy = -999
let velX = 0
let velY = 0

let tr = 0
let sx = -999
let sy = -999
let sr = 0
let ticking = false
let currentSection = 'hero'

export function setLensPointer(clientX, clientY, isOverPortrait) {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  currentSection = 'hero'
  lens.section = 'hero'

  if (prevTx !== -999) {
    const rawVelX = clientX - prevTx
    const rawVelY = clientY - prevTy
    velX += (rawVelX - velX) * 0.25
    velY += (rawVelY - velY) * 0.25
  }

  prevTx = clientX
  prevTy = clientY

  tx = clientX
  ty = clientY
  tr = isOverPortrait ? 92 : 0

  if (sx === -999) {
    sx = tx
    sy = ty
  }

  if (!ticking) {
    ticking = true
    requestAnimationFrame(tick)
  }
}

export function setAboutLensPointer(clientX, clientY, active) {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  currentSection = 'about'
  lens.section = 'about'

  if (prevTx !== -999) {
    const rawVelX = clientX - prevTx
    const rawVelY = clientY - prevTy
    velX += (rawVelX - velX) * 0.25
    velY += (rawVelY - velY) * 0.25
  }

  prevTx = clientX
  prevTy = clientY

  tx = clientX
  ty = clientY
  tr = active ? (window.innerWidth < 900 ? 130 : 195) : 0 // Target radius for Section 02 statement lens

  if (sx === -999) {
    sx = tx
    sy = ty
  }

  if (!ticking) {
    ticking = true
    requestAnimationFrame(tick)
  }
}

export function deactivateLens() {
  tr = 0
  if (!ticking) {
    ticking = true
    requestAnimationFrame(tick)
  }
}

export function deactivateAboutLens() {
  tr = 0
  if (!ticking) {
    ticking = true
    requestAnimationFrame(tick)
  }
}

let stageOffsetX = 0
let stageOffsetY = 0

export function setExperienceLensPointer(clientX, clientY, active, stageRect) {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  currentSection = 'experience'
  lens.section = 'experience'

  if (stageRect) {
    stageOffsetX = stageRect.left
    stageOffsetY = stageRect.top
  } else {
    stageOffsetX = 0
    stageOffsetY = 0
  }

  if (prevTx !== -999) {
    const rawVelX = clientX - prevTx
    const rawVelY = clientY - prevTy
    velX += (rawVelX - velX) * 0.25
    velY += (rawVelY - velY) * 0.25
  }

  prevTx = clientX
  prevTy = clientY

  tx = clientX
  ty = clientY
  tr = active ? (window.innerWidth < 900 ? 135 : 210) : 0 // Target radius for Experience statement lens

  if (sx === -999) {
    sx = tx
    sy = ty
  }

  if (!ticking) {
    ticking = true
    requestAnimationFrame(tick)
  }
}

export function deactivateExperienceLens() {
  tr = 0
  if (!ticking) {
    ticking = true
    requestAnimationFrame(tick)
  }
}

function tick() {
  const lerpPos = (currentSection === 'about' || currentSection === 'experience') ? 0.16 : 0.13
  const lerpRadius = currentSection === 'experience' ? 0.11 : (currentSection === 'about' ? 0.10 : 0.08)

  sx += (tx - sx) * lerpPos
  sy += (ty - sy) * lerpPos
  sr += (tr - sr) * lerpRadius

  velX *= 0.90
  velY *= 0.90

  lens.x = sx
  lens.y = sy
  lens.r = sr
  lens.active = sr > 0.5
  lens.section = currentSection

  // Expose CSS variables on root
  document.documentElement.style.setProperty('--lens-x', `${sx.toFixed(1)}px`)
  document.documentElement.style.setProperty('--lens-y', `${sy.toFixed(1)}px`)
  document.documentElement.style.setProperty('--lens-r', `${sr.toFixed(1)}px`)

  if (currentSection === 'experience') {
    const relX = sx - stageOffsetX
    const relY = sy - stageOffsetY
    const stageEl = document.querySelector('.exp-hero-stage')
    if (stageEl) {
      stageEl.style.setProperty('--lens-x', `${relX.toFixed(1)}px`)
      stageEl.style.setProperty('--lens-y', `${relY.toFixed(1)}px`)
      stageEl.style.setProperty('--lens-r', `${sr.toFixed(1)}px`)
    }
  }

  // Convert to Three.js world coordinates
  const w = window.innerWidth || 1
  const h = window.innerHeight || 1
  lens.worldX = ((sx - w * 0.5) / h) * H_VIS
  lens.worldY = -((sy - h * 0.5) / h) * H_VIS
  lens.worldR = (sr / h) * H_VIS

  lens.worldVelX = (velX / h) * H_VIS
  lens.worldVelY = -(velY / h) * H_VIS

  if (
    Math.abs(tx - sx) > 0.08 ||
    Math.abs(ty - sy) > 0.08 ||
    Math.abs(tr - sr) > 0.08 ||
    Math.abs(velX) > 0.1 ||
    Math.abs(velY) > 0.1
  ) {
    requestAnimationFrame(tick)
  } else {
    ticking = false
    if (sr <= 0.08) {
      lens.r = 0
      lens.active = false
    }
  }
}
