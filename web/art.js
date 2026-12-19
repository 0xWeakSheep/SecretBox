// Thin, projected wavefronts and bubbles catch the light beneath the glass.
export function ambience({ c, t, dots, px, py, cursor, glow, tau }) {
  for (let i = 0; i < 4; i++) {
    const f = (t * 0.155 + i / 4) % 1
    c.strokeStyle = 'rgba(255,255,255,' + Math.sin(f * Math.PI) * 0.86 + ')'
    c.lineWidth = 2
    c.beginPath()
    c.ellipse(1110, 757, f * 492 + 10, f * 84 + 2, -0.06, 0, tau)
    c.stroke()
  }
  for (const [a, b, d, k] of dots.slice(0, 19)) {
    const x = 550 + a * 1100 + 45 * Math.sin(t * 0.35 + k * 20) + px * d * 106
    const y = 960 - ((b * 1020 + t * (10 + 20 * k)) % 1020) + py * 70 * b
    const r = 3 + d * d * 16
    const glass = c.createRadialGradient(x - r * 0.3, y - r * 0.5, 0, x, y, r)
    glass.addColorStop(0, '#ffffffd4')
    glass.addColorStop(0.26, '#ffffff25')
    glass.addColorStop(0.75, '#b0f3ec10')
    glass.addColorStop(0.9, '#1b625b40')
    glass.addColorStop(1, '#ffffffca')
    c.fillStyle = glass
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fill()
  }
  c.globalCompositeOperation = 'lighter'
  for (const [x, y] of [
    [941, 306],
    [1148, 507],
    [1510, 345],
    [1100, 621],
    [904, 610],
    [1052, 205],
  ]) {
    c.globalAlpha = Math.max(0, Math.cos(t * 1.7 + x)) ** 12
    glow(x, y, 29, '#fff', 0.08)
    glow(x, y, 2.5, '#fff', 10)
    glow(x, y, 10, '#fff')
  }
  c.globalAlpha = 1
  glow(cursor.x, cursor.y, 223, '#dcfff950')
}
