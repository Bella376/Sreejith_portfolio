export const fill = {
  mounted(el) {
    if (!matchMedia('(hover: hover)').matches) return
    el.classList.add('fill')
    const aim = (e) => {
      const r = el.getBoundingClientRect()
      el.style.setProperty('--fx', (e.clientX - r.left) + 'px')
      el.style.setProperty('--fy', (e.clientY - r.top) + 'px')
      el.style.setProperty('--fd', (Math.hypot(r.width, r.height) * 2) + 'px')
    }
    const on = (e) => {
      aim(e)
      el.classList.add('is-filled')
    }
    const off = (e) => {
      aim(e)
      el.classList.remove('is-filled')
    }
    el.addEventListener('mouseenter', on)
    el.addEventListener('mouseleave', off)
    el._fill = { on, off }
  },
  unmounted(el) {
    if (!el._fill) return
    el.removeEventListener('mouseenter', el._fill.on)
    el.removeEventListener('mouseleave', el._fill.off)
  }
}
