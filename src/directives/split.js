import { onceVisible, onceLoaded } from './once'

const stops = new WeakMap()

function wrap(node, counter) {
  Array.from(node.childNodes).forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment()
      const words = child.textContent.split(/ +/)
      words.forEach((word, i) => {
        if (word) {
          const mask = document.createElement('span')
          const inner = document.createElement('span')
          mask.className = 'split-mask'
          mask.setAttribute('aria-hidden', 'true')
          inner.className = 'split-word'
          inner.style.setProperty('--w', counter.n++)
          inner.textContent = word
          mask.appendChild(inner)
          frag.appendChild(mask)
        }
        if (i < words.length - 1) {
          frag.appendChild(document.createTextNode(' '))
        }
      })
      child.replaceWith(frag)
    } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
      wrap(child, counter)
    }
  })
}

export const split = {
  mounted(el, { value, modifiers }) {
    el.setAttribute('aria-label', el.textContent.trim())
    wrap(el, { n: 0 })
    if (value) el.style.setProperty('--split-delay', value + 'ms')
    const play = () => {
      el.dataset.split = 'in'
      setTimeout(() => {
        el.querySelectorAll('.split-mask').forEach((m) => {
          m.style.overflow = 'visible'
        })
      }, 1000)
    }
    const stop = modifiers.load ? onceLoaded(() => requestAnimationFrame(play)) : onceVisible(el, play)
    stops.set(el, stop)
  },
  unmounted(el) {
    const s = stops.get(el)
    if (s) s()
  }
}
