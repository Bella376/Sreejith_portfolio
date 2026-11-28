const RADIUS = 170

export const proximity = {
  mounted(el) {
    if (!matchMedia('(hover: hover)').matches) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    requestAnimationFrame(() => {
      const chars = []
      const words = el.querySelectorAll('.split-word')
      const roots = words.length ? Array.from(words) : [el]
      roots.forEach((root) => {
        Array.from(root.childNodes).forEach((child) => {
          if (child.nodeType !== Node.TEXT_NODE) return
          const frag = document.createDocumentFragment()
          for (const ch of child.textContent) {
            if (ch === ' ') {
              frag.appendChild(document.createTextNode(' '))
              continue
            }
            const s = document.createElement('span')
            s.className = 'prox-char'
            s.textContent = ch
            frag.appendChild(s)
            chars.push(s)
          }
          child.replaceWith(frag)
        })
      })

      let frame = 0
      let ev = null
      const apply = () => {
        frame = 0
        if (!ev) return
        for (const c of chars) {
          const r = c.getBoundingClientRect()
          const dx = ev.clientX - (r.left + r.width / 2)
          const dy = ev.clientY - (r.top + r.height / 2)
          const k = Math.max(0, 1 - Math.hypot(dx, dy) / RADIUS)
          c.style.transform = k ? 'translateY(' + (-k * 0.16).toFixed(3) + 'em) rotate(' + (-Math.sign(dx) * k * 5).toFixed(2) + 'deg)' : ''
        }
      }

      const move = (e) => {
        ev = e
        if (!frame) frame = requestAnimationFrame(apply)
      }
      const leave = () => chars.forEach((c) => { c.style.transform = '' })

      el.addEventListener('mousemove', move)
      el.addEventListener('mouseleave', leave)
      el._prox = { move, leave }
    })
  },
  unmounted(el) {
    if (!el._prox) return
    el.removeEventListener('mousemove', el._prox.move)
    el.removeEventListener('mouseleave', el._prox.leave)
  }
}
