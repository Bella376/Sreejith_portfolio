import { onceVisible } from './once'

const stops = new WeakMap()

export const reveal = {
  mounted(el, { value }) {
    el.dataset.reveal = 'wait'
    if (value) el.style.setProperty('--reveal-delay', value + 'ms')
    stops.set(el, onceVisible(el, () => {
      el.dataset.reveal = 'in'
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -5% 0px'
    }))
  },
  unmounted(el) {
    const s = stops.get(el)
    if (s) s()
  }
}
