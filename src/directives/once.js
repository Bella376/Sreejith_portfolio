const pool = new Map()

export function onceVisible(el, run, { threshold = 0.2, rootMargin = '0px' } = {}) {
  const key = threshold + '|' + rootMargin
  let shared = pool.get(key)
  if (!shared) {
    const callbacks = new WeakMap()
    const io = new IntersectionObserver((list) => {
      for (const e of list) {
        if (!e.isIntersecting) continue
        io.unobserve(e.target)
        const cb = callbacks.get(e.target)
        callbacks.delete(e.target)
        if (cb) cb()
      }
    }, { threshold, rootMargin })
    shared = { io, callbacks }
    pool.set(key, shared)
  }
  shared.callbacks.set(el, run)
  shared.io.observe(el)
  return () => {
    shared.io.unobserve(el)
    shared.callbacks.delete(el)
  }
}

export function onceLoaded(run) {
  if (document.documentElement.classList.contains('is-loaded')) {
    run()
    return () => {}
  }
  window.addEventListener('app:loaded', run, { once: true })
  return () => window.removeEventListener('app:loaded', run)
}
