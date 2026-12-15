import { shallowRef } from 'vue'

type Effect = 'stars' | 'heart' | 'off'
const key = 'codeseed:effects'
export const effect = shallowRef<Effect>('stars')

export function restoreEffect() {
  try {
    const value = localStorage.getItem(key)
    if (value === 'stars' || value === 'heart' || value === 'off') effect.value = value
  } catch { /* 无存储权限时沿用当前选择 */ }
}

export function setEffect(value: Effect) {
  effect.value = value
  try { localStorage.setItem(key, value) } catch {}
}

// 只在鼠标移动或点击时创建，动画结束即移除。
export function sparkle(x: number, y: number, dx: number, dy: number, size: number, color: string, heart = false) {
  const el = document.createElement('span')
  el.setAttribute('aria-hidden', 'true')
  el.className = 'pointer-spark'
  el.textContent = heart ? '♥' : '✦'
  el.style.cssText = `left:${x}px;top:${y}px;font-size:${size}px;color:${color}`
  document.body.append(el)
  const anim = el.animate([
    { transform: 'scale(.25)', opacity: .75 },
    { transform: `translate(${dx * .32}px,${dy * .32}px) scale(1)`, opacity: 1, offset: .24 },
    { transform: `translate(${dx}px,${dy}px) scale(.4) rotate(${heart ? -12 : 48}deg)`, opacity: 0 },
  ], { duration: heart ? 970 : 590, easing: 'ease-out' })
  anim.onfinish = anim.oncancel = () => el.remove()
}
