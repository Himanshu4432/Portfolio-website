// Orthographic package illustration. The detailed surfaces are painted once,
// then reprojected as the user turns the model and changes the layer spacing.
const { PI, sin, cos } = Math
const tau = 2 * PI

function gradient(ctx, x, y, x2, y2, colors) {
  const brush = ctx.createLinearGradient(x, y, x2, y2)
  colors.forEach((color, i) => brush.addColorStop(i / (colors.length - 1), color))
  return brush
}

function path(ctx, vertices, fill, stroke, width = 1) {
  ctx.beginPath()
  vertices.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  if (fill) {
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.stroke()
  }
}

function square(r, bevel = 8) {
  const a = r - bevel
  return [
    [-a, -r],
    [a, -r],
    [r, -a],
    [r, a],
    [a, r],
    [-a, r],
    [-r, a],
    [-r, -a],
    [-a, -r],
  ]
}

function dot(ctx, x, y, r, color) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, tau)
  ctx.fillStyle = color
  ctx.fill()
}

function glow(ctx, x, y, w, h, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(w, h)
  const brush = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  brush.addColorStop(0, color)
  brush.addColorStop(1, 'transparent')
  ctx.fillStyle = brush
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}

export function textures(makeCanvas) {
  let seed = 171
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  function paint(radius, draw) {
    const image = makeCanvas(1024, 1024)
    const ctx = image.getContext('2d')
    ctx.translate(512, 512)
    ctx.scale(512 / radius, 512 / radius)
    draw(ctx)
    return image
  }

  const lid = paint(163, (ctx) => {
    // Satin graphite, laser-etched traces, and a machined rim.
    path(
      ctx,
      square(163),
      gradient(ctx, -115, -160, 145, 185, ['#73777c', '#353539', '#202024', '#101115', '#27272b', '#111217']),
    )
    for (let i = 0; i < 5800; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff0b' : '#0000001a'
      ctx.fillRect(random() * 420 - 260, random() * 326 - 163, random() * 155, 0.26)
    }
    path(ctx, square(155), null, '#0009', 1.8)
    path(ctx, square(154), null, '#ffffff55', 0.65)
    path(ctx, square(122), null, '#aaa9', 0.55)
    for (let side = 0; side < 4; side++) {
      ctx.rotate(PI / 2)
      for (let i = -24; i <= 24; i++) {
        const x = i * 5
        ctx.fillStyle = i % 6 ? '#999a9e88' : '#ff773e'
        ctx.fillRect(x, -149, 1, i % 6 ? 4 : 8)
      }
      for (let n = 0; n < 13; n++) {
        const d = 66 + n * 4
        path(
          ctx,
          [
            [d, -120],
            [d, -d - 2],
            [120, -d - 2],
          ],
          null,
          '#bbb9b73b',
          0.7,
        )
      }
      for (let n = 0; n < 4; n++) {
        const x = 126 + n * 5
        for (let j = 0; j < 4; j++) dot(ctx, x, -126 - j * 5, 1, '#121316')
      }
      dot(ctx, 112, -112, 3.8, '#08090a')
      dot(ctx, 112, -112, 2, '#aaa8a3')
    }
    ctx.fillStyle = '#d7d8dd'
    ctx.font = 'bold 9px monospace'
    ctx.fillText('HKS  /  01', -112, 110)
    for (let i = 0; i < 32; i++) {
      ctx.fillRect(47 + i * 2, 102, random() * 1.4 + 0.25, 8)
    }
    path(
      ctx,
      [
        [-147, 146],
        [-147, 131],
        [-132, 146],
      ],
      '#ff6527',
    )
    glow(ctx, 0, -2, 117, 98, '#f54e112f')
    // Custom chamfered silicon-core "H" monogram matching mark.svg
    const leftRail = [
      [-45, -34],
      [-32, -47],
      [-18, -47],
      [-18, 47],
      [-45, 47],
    ]
    const rightRail = [
      [18, -47],
      [45, -47],
      [45, 34],
      [32, 47],
      [18, 47],
    ]
    const centerCore = [
      [-10, -18],
      [10, -18],
      [18, -10],
      [18, 10],
      [10, 18],
      [-10, 18],
      [-18, 10],
      [-18, -10],
    ]
    for (const rail of [leftRail, rightRail]) {
      path(
        ctx,
        rail.map(([x, y]) => [x + 1.5, y + 3]),
        '#050506',
        '#080809',
        1.5,
      )
      path(
        ctx,
        rail,
        gradient(ctx, -45, -47, 45, 47, ['#f6f7fa', '#c5c8d1', '#9599a5']),
        '#ffffff99',
        0.9,
      )
    }
    path(
      ctx,
      centerCore.map(([x, y]) => [x + 1.5, y + 3]),
      '#050506',
      '#080809',
      1.5,
    )
    path(
      ctx,
      centerCore,
      gradient(ctx, -18, -18, 18, 18, ['#ffa657', '#ff6422', '#e84307']),
      '#ffb175',
      1,
    )
  })

  const die = paint(145, (ctx) => {
    ctx.fillStyle = '#eb4306'
    ctx.fillRect(-145, -145, 290, 290)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const x = -135 + i * 34,
          y = -135 + j * 34
        ctx.fillStyle = random() > 0.5 ? '#982500' : '#b02d00'
        ctx.fillRect(x, y, 32, 32)
        for (let n = 0; n < 7; n++)
          for (let m = 0; m < 7; m++) {
            ctx.fillStyle = ['#e54901', '#ff6a03', '#ffa124', '#ffca53', '#ff850a'][Math.floor(random() * 5)]
            ctx.fillRect(x + 1 + n * 4.4, y + 1 + m * 4.4, 3.8, 3.8)
          }
        ctx.fillStyle = '#ffcf6d'
        ctx.fillRect(x, y, 32, 0.85)
        ctx.fillRect(x, y, 0.85, 32)
        if ((i + j) % 2 === 0) ctx.fillRect(x + 3, y + 23, 25, 1.5)
      }
    for (let i = 0; i < 4; i++) {
      ctx.rotate(PI / 2)
      for (let n = -64; n <= 64; n++) {
        ctx.fillStyle = n % 4 ? '#ff9f22' : '#fff3a1'
        ctx.fillRect(2.12 * n, -144, 1.4, 7)
      }
    }
    glow(ctx, 5, 12, 192, 156, '#ffb71a96')
    path(ctx, square(139, 5), null, '#ffe481', 1.6)
  })

  const board = paint(192, (ctx) => {
    path(ctx, square(192), gradient(ctx, -192, -192, 192, 192, ['#47484a', '#14151a', '#0b0d12', '#35363a']))
    for (let i = 0; i < 4; i++) {
      ctx.rotate(PI / 2)
      for (let n = -42; n <= 42; n++) {
        const x = n * 4.1,
          t = Math.abs(x)
        const k = 109 + t * 0.31 + random() * 10
        path(
          ctx,
          [
            [x, -186],
            [x, -k],
            [x * 0.74, -k + t * 0.26],
            [x * 0.74, 0],
          ],
          null,
          n % 7 === 0 ? '#ff671f' : n % 4 ? '#ac7953' : '#ffbe7f',
          0.82,
        )
        ctx.fillStyle = n % 2 ? '#d0996c' : '#ffd391'
        ctx.fillRect(x, -190, 2.1, 6)
        dot(ctx, x, -k, 1.4, '#c69168')
      }
      for (let n = -6; n <= 6; n++) {
        const x = n * 24
        ctx.fillStyle = '#090909'
        ctx.fillRect(x - 9, -180, 21, 12)
        ctx.fillStyle = gradient(ctx, x, -180, x, -171, ['#9c9b94', '#222531', '#101015'])
        ctx.fillRect(x - 9, -180, 19, 9)
        ctx.fillStyle = '#c0b7a7'
        ctx.fillRect(x - 9, -180, 3, 9)
        ctx.fillRect(x + 7, -180, 3, 9)
      }
      dot(ctx, 175, -175, 8, '#080808')
      dot(ctx, 175, -175, 5, '#958578')
      dot(ctx, 175, -175, 3, '#1a1b1d')
    }
    path(ctx, square(148), '#241b18', '#dc7542', 2)
    for (let i = -17; i <= 17; i++)
      for (let j = -17; j <= 17; j++) {
        dot(ctx, i * 8, j * 8, 2.05, '#ed8e54')
      }
    glow(ctx, 0, 0, 240, 240, '#ff5604e0')
  })
  return { lid, die, board }
}

export function processor(ctx, surfaces, angle, pitch, spread, phase = 0) {
  const c = cos(angle),
    s = sin(angle)
  const point = (u, v, level) => [380 + u * c - v * s, level + (u * s + v * c) * pitch]
  const width = Math.abs(c) + Math.abs(s)
  const amp = phase ? 0.45 + 0.55 * spread : 0
  const baseFloat = phase ? sin(phase - 1.5) * 1.1 * amp : 0
  const coreFloat = phase ? sin(phase - 0.75) * 1.8 * amp : 0
  const capFloat = phase ? sin(phase) * 2.5 * amp : 0
  const base = 324 + spread * 91 + baseFloat
  const core = base - 24 - spread * 112 + (coreFloat - baseFloat)
  const cap = core - 52 - spread * 88 + (capFloat - coreFloat)

  function slab(y, r, h, material, texture, edge = '#bebbb5', bevel = 8) {
    const outline = square(r, bevel)
    const top = outline.map(([x, z]) => point(x, z, y))
    // Draw only the camera-facing side walls of the octagonal package.
    for (let i = 0; i < 8; i++) {
      const a = top[i],
        b = top[i + 1]
      if (a[0] <= b[0]) continue
      const [x1, y1] = outline[i],
        [x2, y2] = outline[i + 1]
      const color = material[i % material.length]
      const lit = typeof color === 'string' ? color : gradient(ctx, a[0], a[1], b[0], b[1], color)
      path(ctx, [a, b, [b[0], b[1] + h], [a[0], a[1] + h]], lit, lit, 0.8)
      if (h > 8) {
        const n = Math.floor(Math.hypot(x1 - x2, y1 - y2) / 5)
        for (let j = 1; j < n; j++) {
          const t = j / n,
            x = a[0] + t * (b[0] - a[0]),
            yy = a[1] + t * (b[1] - a[1])
          ctx.fillStyle = j % 3 ? '#00000055' : '#ffffff18'
          ctx.fillRect(x, yy + 1, 1, h - 2)
        }
      }
    }
    path(ctx, top, Array.isArray(material[0]) ? material[0][0] : material[0])
    if (texture) {
      ctx.save()
      ctx.clip()
      ctx.transform(c, s * pitch, -s, c * pitch, 380, y)
      ctx.drawImage(texture, -r, -r, 2 * r, 2 * r)
      ctx.restore()
    }
    path(ctx, top, null, edge, 1.3)
  }
  const metal = [
    ['#646469', '#15171b', '#343538', '#111316'],
    '#888785',
    ['#191a20', '#383a40', '#131416', '#454649'],
    '#434348',
  ]
  const dark = ['#111115', '#45464a', '#29292b', '#1e1f22']
  const copper = ['#cd450a', '#ffb16c', '#ff6726', '#e07a36']
  const light = ['#ff6a05', '#ffd26d', '#ff9a17', '#fffc96']
  ctx.save()
  ctx.clearRect(0, 0, 760, 650)
  ctx.lineJoin = 'round'
  glow(ctx, 380, base + 56, 364, 178, '#000000fc')
  // Contact array below the substrate.
  for (let side = 0; side < 4; side++) {
    const a = (side * PI) / 2
    if (cos(a) * c - sin(a) * s < 0) continue
    for (let i = -20; i <= 20; i++) {
      const [x, y] = point(i * 8.65 * cos(a) - 176 * sin(a), 176 * cos(a) + i * 8.65 * sin(a), base + 40)
      ctx.fillStyle = gradient(ctx, x - 2, y, x + 2, y, ['#8e482a', '#ffca88', '#985130'])
      ctx.fillRect(x - 1.9, y, 3.8, 19)
    }
  }
  slab(base + 33, 186, 12, metal)
  slab(base + 28, 187, 5, copper, null, '#ffc38d')
  slab(base + 16, 191, 13, dark)
  slab(base + 12, 191, 4, metal)
  slab(base, 192, 12, metal, surfaces.board)
  if (spread > 0) {
    ctx.save()
    ctx.globalAlpha = spread
    // Registration lines between stacked layers.
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        ctx.setLineDash([3, 5])
        path(ctx, [point(x * 159, z * 159, cap + 20), point(x * 159, z * 159, base)], null, '#ff954eac', 1.2)
        ctx.setLineDash([])
        dot(ctx, ...point(x * 159, z * 159, base), 2.2, '#ff9656')
      }
    ctx.restore()
  }
  glow(ctx, 380, core + 24, 223 * width, 136, '#ff530078')
  slab(core + 17, 145, 6, copper, null, '#ffbf66')
  slab(core + 5, 146, 13, light, null, '#fff5aa')
  slab(core, 145, 6, light, surfaces.die, '#fff6bf')
  ctx.globalCompositeOperation = 'lighter'
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const [u, v] = point(x * 139, z * 139, core + 7)
      if (v >= core) glow(ctx, u, v, 82, 33, '#ff6000a8')
    }
  glow(ctx, 380, core + 46, 180 * width, 85, '#ff4b005e')
  ctx.globalCompositeOperation = 'source-over'
  slab(cap + 44, 157, 6, dark)
  slab(cap + 40, 161, 5, copper, null, '#ffad68')
  slab(cap + 29, 163, 11, metal)
  slab(cap + 26, 164, 4, dark)
  slab(cap + 22, 164, 4, copper, null, '#ffb767')
  slab(cap + 5, 166, 17, metal)
  slab(cap, 163, 6, metal, surfaces.lid, '#b6b7b9')
  ctx.restore()
}
