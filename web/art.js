// Original high-DPI canvas artwork in a 550 × 370 design space.
export function draw(c) {
  c.scale(2, 2)
  const pi = Math.PI
  const grad = (x, y, u, v, colors) => {
    const g = c.createLinearGradient(x, y, u, v)
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col))
    return g
  }
  function oval(x, y, w, h, color, stroke = false, width = 1) {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, pi * 2)
    if (stroke) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  function poly(color, ...pts) {
    c.beginPath()
    pts.forEach(([x, y]) => c.lineTo(x, y))
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  function rect(x, y, w, h, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  let seed = 36
  function rnd() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function star(x, y, r, col) {
    c.fillStyle = col
    c.beginPath()
    c.moveTo(x, y - r)
    c.quadraticCurveTo(x, y, x + r * 0.72, y)
    c.quadraticCurveTo(x, y, x, y + r)
    c.quadraticCurveTo(x, y, x - r * 0.72, y)
    c.quadraticCurveTo(x, y, x, y - r)
    c.fill()
  }
  c.save()
  c.translate(285, 192)
  c.rotate(-0.16)
  for (let i = 0; i < 7; i++) oval(42, 8, 207 + i * 30, 124 + i * 15, '#c3ffe42b', true)
  c.shadowColor = '#00211d99'
  c.shadowBlur = 55
  c.shadowOffsetY = 31
  rect(-144, -50, 288, 177, 14, '#f0b692')
  c.shadowColor = 'transparent'
  poly('#c9795b', [-144, -41], [0, -158], [144, -41], [0, 65])
  c.save()
  c.rotate(0.22)
  rect(-108, -125, 216, 182, 9, grad(5, -125, 0, 65, ['#fffee6', '#e2f0c3']))
  for (let i = 0; i < 3; i++) rect(-85, -85 + i * 18, 133 - i * 11, 5, 3, '#3b7969')
  c.restore()
  poly(grad(-140, -38, 100, 89, ['#ffdaab', '#e99070']), [-144, -43], [1, 41], [-140, 122])
  poly(grad(146, 15, -22, 118, ['#ffcca2', '#e48c6a']), [144, -43], [0, 41], [141, 122])
  poly(
    grad(0, 10, 0, 124, ['#ffe3b5', '#ffb78d']),
    [-141, 122],
    [0, 17],
    [141, 122],
    [136, 127],
    [-136, 127],
  )
  oval(0, 38, 34, 34, '#a34736')
  oval(0, 34, 34, 34, '#e95e35')
  oval(0, 34, 28, 28, '#a13620', true, 2)
  oval(0, 31, 7, 7, '#ffe6ad')
  poly('#ffe6ad', [-3, 33], [3, 33], [6, 47], [-6, 47])
  c.restore()
  star(84, 92, 21, '#d4ffc6')
  star(460, 36, 13, '#d4ffc6')
  star(492, 245, 24, '#d4ffc6')
}
