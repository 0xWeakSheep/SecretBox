// All paths use the original 1672 × 941 artwork coordinates.
const seams = [
  [930, 382, 1113, 484],
  [1516, 269, 1205, 479],
]
const edges = [
  [923, 332],
  [1546, 199],
  [1514, 625],
  [859, 678],
  [1191, 449],
  [1119, 514],
]
export function ambience({ c, t, dots, px, py, cursor, glow, tau }) {
  c.globalCompositeOperation = 'lighter'
  // Follow the blue fibre behind the envelope, then fade out at the water.
  for (const [a, b, d, k] of dots) {
    const f = (b + t * (0.023 + 0.025 * d)) % 1
    const x = 770 + (f - 0.35) ** 2 * 2260 + (a - 0.5) * (68 + 190 * k) + px * k * 42
    const y = 752 - f * 766 + 22 * Math.sin(t * 0.6 + a * 20) + py * d * 24
    c.globalAlpha = Math.max(0, Math.sin(f * Math.PI) * (0.56 + 0.44 * Math.sin(a * 85 + t * 1.8)))
    c.fillStyle = '#9acbff'
    c.beginPath()
    c.arc(x, y, 0.5 + 1.25 * d, 0, tau)
    c.fill()
    if (d > 0.7) glow(x, y, 7, '#2277fc77')
  }
  // Light collects at the clasp and disperses as soft horizontal caustics.
  const phase = t % 5
  if (phase < 2.6) {
    const u = phase / 2.6
    c.globalAlpha = Math.sin(u * Math.PI) * 0.85
    for (const [x, y, endX, endY] of seams) {
      const sx = x + (endX - x) * u,
        sy = y + (endY - y) * u
      c.save()
      c.translate(sx, sy)
      c.rotate(Math.atan2(endY - y, endX - x))
      glow(0, 0, 92, '#3497ff77', 0.22)
      glow(0, 0, 48, '#f2faffdc', 0.09)
      c.restore()
    }
  }
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.18 + i / 3) % 1
    c.globalAlpha = Math.sin(u * Math.PI) * 0.42
    c.strokeStyle = '#89bcff'
    c.lineWidth = 1.3
    c.beginPath()
    c.ellipse(1102, 743, 95 + 441 * u, 6 + 52 * u * u, -0.012, 0, tau)
    c.stroke()
  }
  for (const [x, y] of edges) {
    c.globalAlpha = Math.max(0, Math.cos(t * 1.39 + x)) ** 16 * 0.8
    glow(x, y, 31, '#d6edff', 0.065)
    glow(x, y, 2.4, '#bfdcff', 8)
    glow(x, y, 10, '#95c2ff')
  }
  c.globalAlpha = 1
  glow(cursor.x, cursor.y, 195, '#3878ff34')
}
