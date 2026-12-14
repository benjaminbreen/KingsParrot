import * as T from 'three'
import { random } from './cases.js'
import { boroughRoads } from './boroughPlan.js'

// Bake grass, lane ruts, orchard walls and the long kitchen gardens once.
// This bank is largely beyond the City's shadow camera.
export function boroughGround(group, plan, footprints, maps) {
  let canvas
  if (typeof document !== 'undefined') {
    canvas = document.createElement('canvas')
    canvas.width = 2048
    canvas.height = 768
    const c = canvas.getContext('2d'),
      r = random(3209)
    c.scale(canvas.width / 520, canvas.height / 185)
    c.translate(280, -185)
    c.lineCap = c.lineJoin = 'round'
    function path(points, w, color) {
      c.beginPath()
      for (const [x, z] of points) c.lineTo(x, z)
      if (w) {
        c.strokeStyle = color
        c.lineWidth = w
        c.stroke()
      } else {
        c.fillStyle = color
        c.fill()
      }
    }
    function rect(x, z, w, d, color) {
      c.fillStyle = color
      c.fillRect(x - w / 2, z - d / 2, w, d)
    }
    function circle(x, z, r, color) {
      c.fillStyle = color
      c.beginPath()
      c.arc(x, z, r, 0, Math.PI * 2)
      c.fill()
    }
    function shade(x, z, h) {
      const g = c.createRadialGradient(x, z, 0, x, z, h)
      g.addColorStop(0, '#21191b84')
      g.addColorStop(0.56, '#24131740')
      g.addColorStop(1, '#23141900')
      rect(x, z, h * 2, h * 2, g)
    }
    const tone = c.createLinearGradient(0, 185, 0, 366)
    tone.addColorStop(0, '#907766')
    tone.addColorStop(0.28, '#a48765')
    tone.addColorStop(0.72, '#869051')
    tone.addColorStop(1, '#8c925a')
    rect(-20, 277.5, 520, 185, tone)
    for (let i = 0; i < 1700; i++) {
      const x = r() * 520 - 280,
        z = r() * 185 + 185
      circle(x, z, r() * 8, r() < 0.5 ? '#621e1311' : '#bdba6817')
    }
    for (const { x, z, w, d, rows, angle } of plan.plots) {
      c.save()
      c.translate(x, z)
      c.rotate(angle)
      rect(0, 0, w, d, '#46362f')
      rect(0, 0, w - 0.57, d - 0.57, '#bcab71')
      rect(0, 0, w - 1, d - 1, rows ? '#917049' : '#6f7e47')
      for (let i = 0; i < w - 2.25; i += 1.16) {
        const x = -w * 0.5 + i + 1.34
        if (rows) {
          rect(x, 0, 0.81, d - 2, '#624833')
          rect(x + 0.15, 0, 0.61, d - 2, r() > 0.4 ? '#ab864f' : '#8e7952')
          if (r() < 0.4)
            for (let j = 0; j < d - 3; j += 0.67)
              circle(x, j - d * 0.5 + 1.42, r() * 0.17 + 0.19, '#636832')
        }
      }
      rect(0, 0.15, w - 1.4, 0.65, '#ad9064')
      c.restore()
    }
    for (const [, w, line] of boroughRoads) {
      path(line, w + 1.5, '#52362745')
      path(line, w + 0.52, '#7f6955')
      path(line, w, '#c2aa83')
      path(line, w * 0.75, '#8c7561')
      path(line, w * 0.61, '#b49c7a')
      path(line, w * 0.34, '#776458')
      path(line, w * 0.23, '#b69971')
    }
    rect(-20, 187.5, 520, 5, '#a78d74')
    for (const [x, z, w, d] of [
      [-205, 201, 24, 12],
      [-126, 303, 36, 15],
      [-109, 198, 23, 10],
      [-150, 249, 22, 28],
      [-87, 267, 38, 20],
      [66, 203, 39, 26],
    ]) {
      rect(x, z, w, d, '#b9a082')
      rect(x, z, w - 1, d - 1, '#ad9070')
    }
    // A diagonal path from the south porch and a low wall around the churchyard.
    rect(-166, 215, 42, 27, '#858652')
    path(
      [
        [-159, 217],
        [-152, 214],
        [-139, 215],
      ],
      3.1,
      '#bbaa89',
    )
    path(
      [
        [-170, 217],
        [-167, 230],
        [-161, 239],
      ],
      3.4,
      '#bba276',
    )
    circle(-251, 221, 14.6, '#ad8a5e')
    circle(-251, 221, 9.4, '#bda377')
    for (const { x, z, w, d, angle, h } of footprints) {
      c.save()
      c.translate(x, z)
      c.rotate(angle)
      for (const [f, ink] of [
        [1.76, '#23161915'],
        [1.1, '#24172021'],
        [0.74, '#2613243b'],
        [0.42, '#2317206b'],
      ]) {
        rect(0, 0, w + 2 * f, d + 2 * f, ink)
      }
      c.restore()
      const a = Math.cos(angle) * w * 0.5,
        b = Math.sin(angle) * w * 0.5,
        l = Math.cos(angle) * d * 0.5,
        q = Math.sin(angle) * d * 0.5
      const shape = [
        [x - a + q, z - b - l],
        [x + a + q, z + b - l],
        [x + a - q, z + b + l],
        [x - a - q, z - b + l],
      ]
      const edge = (f) => shape.map(([u, v]) => [u + h * f, v - h * f * 0.6])
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4
        const [u, v] = shape[i],
          [u1, v1] = shape[j]
        if (v1 - v + 0.6 * (u1 - u) < 0) continue
        const tips = edge(0.8)
        path([shape[i], shape[j], tips[j], tips[i]], 0, '#28192458')
      }
    }
    for (const [x, z, k] of [...plan.trees, ...plan.greens]) {
      shade(x, z, k * 1.21)
      shade(x + k, z - k * 0.67, k * 1.52)
    }
    for (let i = 0; i < 19000; i++) {
      rect(
        r() * 523 - 281,
        185 + r() * 186,
        r() * 1.56 + 0.1,
        0.1 + r() * 0.43,
        i % 2 ? '#33201930' : '#ffe4a82e',
      )
    }
  }
  const map = canvas ? new T.CanvasTexture(canvas) : null
  if (map) {
    map.anisotropy = 4
    map.colorSpace = T.SRGBColorSpace
    map.userData.unique = true
  }
  const mat = new T.MeshLambertMaterial({ map, color: 0xfffaff })
  if (map && maps[7])
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.cobbles = { value: maps[7] }
      shader.fragmentShader =
        'uniform sampler2D cobbles;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
      #include <map_fragment>
      diffuseColor.rgb*=vec3(.28,.32,.32)+1.38*texture2D(cobbles,vMapUv*vec2(91.,32.)).rgb;
      `,
        )
    }
  const mesh = new T.Mesh(new T.PlaneGeometry(520, 185), mat)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(-20, 1, 277.5)
  mesh.receiveShadow = true
  group.add(mesh)
}
